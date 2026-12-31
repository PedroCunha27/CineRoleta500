import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = (process.env.TMDB_API_KEY || '').trim();
if (!API_KEY) {
  console.error('Erro: defina a variável de ambiente TMDB_API_KEY (Secret do GitHub).');
  process.exit(1);
}

const TMDB_API = 'https://api.themoviedb.org/3';
const OSCARS_CSV_URL = 'https://raw.githubusercontent.com/DLu/oscar_data/main/oscars.csv';
const AWARDS_CSV_URL = 'https://raw.githubusercontent.com/fluzao/film-awards-db/main/data/awards-db.csv';

const DATA_DIR = path.resolve('data');
const OUT_FILE = path.join(DATA_DIR, 'top500.json');
const CACHE_FILE = path.join(DATA_DIR, 'title-id-cache.json');

const CSV_1001_CANDIDATES = [
  path.join(DATA_DIR, '1001-filmes-2026.csv'),
  path.resolve('1001-filmes-2026.csv')
];

const CONCURRENCY = 5;
const REQUEST_DELAY_MS = 140;

const SPECIAL_1001_MAP = {
  'KEEPER OF PROMISES|1962': [{ title: 'O Pagador de Promessas', year: 1962 }],
  'BARREN LIVES|1963': [{ title: 'Vidas Secas', year: 1963 }],
  'BLACK GOD, WHITE DEVIL|1964': [{ title: 'Deus e o Diabo na Terra do Sol', year: 1964 }],
  'EARTH ENTRANCED|1967': [{ title: 'Terra em Transe', year: 1967 }],
  'LIMITE|1931': [{ title: 'Limite', year: 1931 }],
  'LA REGLE DU JEU|1939': [{ title: 'The Rules of the Game', year: 1939 }],
  'A BOUT DE SOUFFLE|1959': [{ title: 'Breathless', year: 1960 }],
  'LE VOYAGE DANS LA LUNE|1902': [{ title: 'A Trip to the Moon', year: 1902 }],
  'THE BICYCLE THIEF|1948': [{ title: 'Bicycle Thieves', year: 1948 }],
  'OAKLAHOMA!|1955': [{ title: 'Oklahoma!', year: 1955 }],
  // 3 títulos que não resolviam automaticamente:
  'JEANNE DIELMAN, 23, QUAI DU COMMERCE, 1080 BRUXELLES|1975': [
    { title: 'Jeanne Dielman, 23, quai du Commerce, 1080 Bruxelles', year: 1975, tmdbId: 44012, mediaType: 'movie' }
  ],
  'LOVERS ROCK|2020': [
    { title: 'Lovers Rock', year: 2020, imdbId: 'tt10551102', tmdbId: 90705, mediaType: 'tv', season: 1, episode: 2, forceOverride: true }
  ],
  'THE SORROW AND THE PITY|1969': [
    { title: 'The Sorrow and the Pity', year: 1969, imdbId: 'tt0066904', tmdbId: 128062, mediaType: 'tv' }
  ]
};

const OSCAR_DETAIL_PT = {
  'BEST PICTURE': 'Melhor Filme',
  'DIRECTING': 'Melhor Direção',
  'ACTOR IN A LEADING ROLE': 'Melhor Ator',
  'ACTOR': 'Melhor Ator',
  'ACTRESS IN A LEADING ROLE': 'Melhor Atriz',
  'ACTRESS': 'Melhor Atriz',
  'ACTOR IN A SUPPORTING ROLE': 'Melhor Ator Coadjuvante',
  'ACTRESS IN A SUPPORTING ROLE': 'Melhor Atriz Coadjuvante',
  'WRITING (Original Screenplay)': 'Melhor Roteiro Original',
  'WRITING (Adapted Screenplay)': 'Melhor Roteiro Adaptado',
  'ANIMATED FEATURE FILM': 'Melhor Animação',
  'INTERNATIONAL FEATURE FILM': 'Melhor Filme Internacional',
  'FOREIGN LANGUAGE FILM': 'Melhor Filme Internacional',
  'CINEMATOGRAPHY': 'Fotografia',
  'FILM EDITING': 'Montagem',
  'MUSIC (Original Score)': 'Trilha Sonora Original',
  'MUSIC (Original Song)': 'Canção Original',
  'COSTUME DESIGN': 'Figurino',
  'PRODUCTION DESIGN': 'Direção de Arte',
  'ART DIRECTION': 'Direção de Arte',
  'MAKEUP AND HAIRSTYLING': 'Maquiagem e Cabelo',
  'VISUAL EFFECTS': 'Efeitos Visuais',
  'SOUND': 'Som',
  'SOUND MIXING': 'Mixagem de Som',
  'SOUND EDITING': 'Edição de Som',
  'DOCUMENTARY (Feature)': 'Melhor Documentário',
  'CASTING': 'Melhor Elenco'
};

const CANNES_PT = {
  "Palme d'Or": 'Palma de Ouro',
  'Grand Prix': 'Grand Prix',
  'Jury Prize': 'Prêmio do Júri',
  'Best Director': 'Melhor Direção',
  'Best Actor': 'Melhor Ator',
  'Best Actress': 'Melhor Atriz',
  'Best Screenplay': 'Melhor Roteiro',
  "Caméra d'Or": 'Câmera de Ouro',
  'In Competition': 'Competição Oficial'
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanSearchQuery(s) {
  return String(s || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/[\u2013\u2014]/g, '-')
    .trim();
}

function normText(s) {
  return cleanSearchQuery(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, ' ')
    .trim()
    .toLowerCase();
}

// ==================== LIMPEZA E PADRONIZAÇÃO DE STREAMINGS ====================
const CHANNEL_REGEX = /\b(channel|canal|canais)\b/i;
const VARIANT_SUFFIX_REGEX = /\b(standard\s+with\s+ads|basic\s+with\s+ads|with\s+ads|ad[-\s]?supported|padr[aã]o\s+com\s+an[uú]ncios|b[aá]sico\s+com\s+an[uú]ncios|com\s+an[uú]ncios|premium|standard|essential|basic|kids)\b/i;

function canonicalizeProviderName(rawName) {
  const cleaned = String(rawName || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;
  if (CHANNEL_REGEX.test(cleaned)) return null;

  const lower = cleaned.toLowerCase();

  if (lower.includes('netflix')) return 'Netflix';
  if (lower.includes('amazon prime video') || lower === 'prime video' || lower.startsWith('prime video ')) {
    return 'Amazon Prime Video';
  }
  if (lower === 'disney plus' || lower.startsWith('disney+') || lower.startsWith('disney plus')) {
    return 'Disney+';
  }
  if (/^(hbo\s+)?max(\b|\s|$)/i.test(cleaned) || lower === 'hbo go') {
    return 'HBO Max';
  }
  if (lower.startsWith('apple tv+') || lower.startsWith('apple tv plus')) {
    return 'Apple TV+';
  }
  if (/^paramount(\s*\+|\s+plus|\s+premium|\s+essential|\s+basic|\s+standard|$)/i.test(cleaned)) {
    return 'Paramount+';
  }
  if (lower.startsWith('globoplay')) return 'Globoplay';
  if (lower.startsWith('telecine')) return 'Telecine';
  if (lower.includes('google play movies') || lower.includes('google play filmes')) {
    return 'Google Play Filmes';
  }
  if (lower.startsWith('mercado play')) return 'Mercado Play';
  if (lower.startsWith('mubi')) return 'MUBI';
  if (lower.startsWith('looke')) return 'Looke';
  if (lower.startsWith('crunchyroll')) return 'Crunchyroll';

  const stripped = cleaned
    .replace(/\s*[-–(]?\s*\b(standard\s+with\s+ads|basic\s+with\s+ads|with\s+ads|ad[-\s]?supported|padr[aã]o\s+com\s+an[uú]ncios|b[aá]sico\s+com\s+an[uú]ncios|com\s+an[uú]ncios|premium|standard|essential|basic|kids)\b\s*\)?\s*$/gi, '')
    .replace(/\s+[-–]\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return stripped || null;
}

function providerQualityScore(rawName, canonical) {
  if (rawName.toLowerCase() === canonical.toLowerCase()) return 3;
  if (!VARIANT_SUFFIX_REGEX.test(rawName)) return 2;
  return 1;
}

function cleanProviders(list) {
  if (!Array.isArray(list)) return [];
  const byKey = new Map();

  for (const p of list) {
    const raw = String(p?.provider_name || '').trim();
    if (!raw || CHANNEL_REGEX.test(raw)) continue;

    const canonical = canonicalizeProviderName(raw);
    if (!canonical) continue;

    const key = normText(canonical);
    const score = providerQualityScore(raw, canonical);
    const existing = byKey.get(key);

    if (!existing) {
      byKey.set(key, {
        id: p.provider_id ?? null,
        name: canonical,
        logo_path: p.logo_path || null,
        _score: score
      });
    } else if (score > existing._score) {
      byKey.set(key, {
        id: p.provider_id ?? existing.id,
        name: canonical,
        logo_path: p.logo_path || existing.logo_path,
        _score: score
      });
    } else if (!existing.logo_path && p.logo_path) {
      existing.logo_path = p.logo_path;
    }
  }

  return Array.from(byKey.values()).map(({ _score, ...item }) => item);
}

function detectDelimiter(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const firstLineEnd = clean.search(/\r?\n/);
  const headerLine = firstLineEnd === -1 ? clean : clean.slice(0, firstLineEnd);

  const counts = { '\t': 0, ',': 0, ';': 0 };
  let inQuotes = false;
  for (let i = 0; i < headerLine.length; i++) {
    const ch = headerLine[i];
    if (ch === '"') {
      if (inQuotes && headerLine[i + 1] === '"') i++;
      else inQuotes = !inQuotes;
    } else if (!inQuotes && Object.prototype.hasOwnProperty.call(counts, ch)) {
      counts[ch] += 1;
    }
  }

  let best = ',';
  let max = -1;
  for (const [delim, count] of Object.entries(counts)) {
    if (count > max) {
      max = count;
      best = delim;
    }
  }
  return best;
}

function parseCsv(text, forcedDelimiter = null) {
  const clean = text.replace(/^\uFEFF/, '');
  const delimiter = forcedDelimiter || detectDelimiter(clean);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }

  if (rows.length === 0) return { delimiter, header: [], rows: [] };
  const header = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim());
  const dataRows = rows.slice(1).map((cols) => {
    const obj = {};
    for (let i = 0; i < header.length; i++) obj[header[i]] = cols[i] ?? '';
    return obj;
  });

  return { delimiter, header, rows: dataRows };
}

async function fetchText(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'CineRoleta-GitHub-Action/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (i === retries - 1) throw err;
      await sleep(1000 * (i + 1));
    }
  }
}

async function tmdbGet(endpoint, params = {}, retries = 4) {
  const url = new URL(`${TMDB_API}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') url.searchParams.set(k, String(v));
  }
  for (let i = 0; i < retries; i++) {
    const res = await fetch(url);
    if (res.status === 429) {
      const waitSec = Number(res.headers.get('retry-after')) || 2 * (i + 1);
      await sleep(waitSec * 1000);
      continue;
    }
    if (!res.ok) {
      if (res.status >= 500 && i < retries - 1) {
        await sleep(1200 * (i + 1));
        continue;
      }
      throw new Error(`TMDB ${endpoint} HTTP ${res.status}`);
    }
    return res.json();
  }
  throw new Error(`TMDB ${endpoint} excedeu tentativas`);
}

function classifyMainOscarCategory(canonical, rawCategory, cls) {
  if (String(cls || '').trim() === 'SciTech') return null;
  const c = String(canonical || '').trim().toUpperCase();
  const r = String(rawCategory || '').trim().toUpperCase();

  if (
    c === 'BEST PICTURE' || c === 'BEST MOTION PICTURE' ||
    c === 'OUTSTANDING PICTURE' || c === 'OUTSTANDING PRODUCTION' ||
    c === 'OUTSTANDING MOTION PICTURE' || c === 'UNIQUE AND ARTISTIC PICTURE' ||
    r === 'BEST PICTURE' || r === 'BEST MOTION PICTURE'
  ) return 'Melhor Filme';

  if (c === 'DIRECTING' || /^DIRECTING\b/.test(c) || r === 'DIRECTING' || r === 'BEST DIRECTOR') {
    return 'Melhor Direção';
  }
  if (c === 'ACTOR IN A LEADING ROLE' || c === 'ACTOR') return 'Melhor Ator';
  if (c === 'ACTRESS IN A LEADING ROLE' || c === 'ACTRESS') return 'Melhor Atriz';
  if (c === 'ACTOR IN A SUPPORTING ROLE') return 'Melhor Ator Coadjuvante';
  if (c === 'ACTRESS IN A SUPPORTING ROLE') return 'Melhor Atriz Coadjuvante';

  if (
    c === 'WRITING (ORIGINAL SCREENPLAY)' ||
    c === 'WRITING (SCREENPLAY WRITTEN DIRECTLY FOR THE SCREEN)' ||
    c === 'WRITING (STORY AND SCREENPLAY)' ||
    /ORIGINAL SCREENPLAY|DIRECTLY FOR THE SCREEN|STORY AND SCREENPLAY/.test(r)
  ) return 'Melhor Roteiro Original';

  if (
    c === 'WRITING (ADAPTED SCREENPLAY)' ||
    c === 'WRITING (ADAPTATION)' ||
    c.startsWith('WRITING (SCREENPLAY BASED ON') ||
    (c === 'WRITING (SCREENPLAY)' && !/ORIGINAL|TITLE WRITING/.test(r)) ||
    /ADAPTED SCREENPLAY|SCREENPLAY BASED ON/.test(r)
  ) return 'Melhor Roteiro Adaptado';

  if ((c.includes('ANIMATED FEATURE') || r.includes('ANIMATED FEATURE')) && !c.includes('SHORT')) {
    return 'Melhor Animação';
  }

  if (
    c === 'INTERNATIONAL FEATURE FILM' ||
    c === 'FOREIGN LANGUAGE FILM' ||
    c === 'SPECIAL FOREIGN LANGUAGE FILM AWARD' ||
    /INTERNATIONAL FEATURE|FOREIGN LANGUAGE FILM/.test(r)
  ) return 'Melhor Filme Internacional';

  return null;
}

function translateOscarLabel(canonical, rawCategory, cls) {
  const main = classifyMainOscarCategory(canonical, rawCategory, cls);
  if (main) return main;
  const key = String(canonical || '').trim().toUpperCase();
  for (const [k, pt] of Object.entries(OSCAR_DETAIL_PT)) {
    if (key === k.toUpperCase()) return pt;
  }
  return String(rawCategory || canonical || 'Oscar').trim();
}

function translateCannesLabel(cat) {
  return CANNES_PT[cat] || cat;
}

async function loadJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i], i);
      await sleep(REQUEST_DELAY_MS);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

async function read1001FromCsv() {
  let csvPath = null;
  for (const candidate of CSV_1001_CANDIDATES) {
    try {
      await fs.access(candidate);
      csvPath = candidate;
      break;
    } catch {
      // continua procurando
    }
  }

  if (!csvPath) {
    throw new Error(`CSV não encontrado. Esperado em: ${CSV_1001_CANDIDATES.join(' ou ')}`);
  }

  const text = await fs.readFile(csvPath, 'utf8');
  const { delimiter, header, rows } = parseCsv(text);
  console.log(`CSV 1001 lido (${csvPath}): delimitador=${JSON.stringify(delimiter)}, colunas=[${header.join(', ')}], linhas=${rows.length}`);

  const findCol = (names) => header.find((h) => names.includes(h.toLowerCase()));
  const titleCol = findCol(['titulo', 'title']);
  const yearCol = findCol(['ano', 'year']);
  const idCol = findCol(['tmdb_id', 'tmdbid']);

  if (!titleCol || !yearCol) {
    throw new Error(`Colunas obrigatórias não encontradas no CSV 1001 (achei: ${header.join(', ')}).`);
  }

  const entries = [];
  const seen = new Set();

  for (const row of rows) {
    const rawTitle = String(row[titleCol] || '').trim();
    const year = Number(String(row[yearCol] || '').trim());
    const rawTmdbId = idCol ? Number(String(row[idCol] || '').trim()) : null;
    const tmdbId = Number.isFinite(rawTmdbId) && rawTmdbId > 0 ? Math.trunc(rawTmdbId) : null;

    if (!rawTitle || !Number.isFinite(year) || year < 1895 || year > 2027) continue;

    const overrideKey = `${rawTitle.toUpperCase()}|${year}`;
    const mapped = SPECIAL_1001_MAP[overrideKey] || [{ title: rawTitle, year }];
    for (const item of mapped) {
      const k = `${normText(item.title)}|${item.year}`;
      if (!seen.has(k)) {
        seen.add(k);
        entries.push({
          title: item.title,
          year: item.year,
          tmdbId: item.tmdbId || tmdbId || null,
          imdbId: item.imdbId || null,
          mediaType: item.mediaType || 'movie',
          season: item.season || null,
          episode: item.episode || null,
          forceOverride: Boolean(item.forceOverride)
        });
      }
    }
  }

  return entries;
}

async function resolveTmdbBySearch(title, year, cache) {
  const key = `1001|${normText(title)}|${year}`;
  if (Object.prototype.hasOwnProperty.call(cache, key) && cache[key]) return cache[key];

  let best = null;
  const targetNorm = normText(title);
  const cleanedTitle = cleanSearchQuery(title);
  const noParensTitle = cleanedTitle.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const asciiTitle = cleanedTitle.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const trySearch = async (queryText, useYear) => {
    if (!queryText) return;
    const params = { query: queryText, language: 'en-US', include_adult: 'false', page: 1 };
    if (useYear) params.primary_release_year = year;
    const data = await tmdbGet('/search/movie', params);
    const list = data.results || [];
    for (const m of list) {
      const mYear = m.release_date ? Number(m.release_date.slice(0, 4)) : null;
      const yearDiff = mYear ? Math.abs(mYear - year) : 99;
      if (yearDiff > 2) continue;

      const tEn = normText(m.title);
      const tOrig = normText(m.original_title);
      const titleMatch = tEn === targetNorm || tOrig === targetNorm;
      const partialMatch =
        tEn.includes(targetNorm) || targetNorm.includes(tEn) ||
        tOrig.includes(targetNorm) || targetNorm.includes(tOrig);

      const score =
        (titleMatch ? 100 : partialMatch ? 40 : 0) +
        (yearDiff === 0 ? 80 : yearDiff === 1 ? 35 : 10) +
        Math.min(20, (m.popularity || 0) / 5);

      if (!best || score > best.score) best = { id: m.id, score };
    }
  };

  await trySearch(cleanedTitle, true);
  if (!best || best.score < 120) await trySearch(cleanedTitle, false);
  if ((!best || best.score < 120) && noParensTitle !== cleanedTitle) {
    await trySearch(noParensTitle, true);
  }
  if ((!best || best.score < 120) && asciiTitle !== cleanedTitle) {
    await trySearch(asciiTitle, true);
  }

  if (best && best.score >= 80) {
    cache[key] = best.id;
    return best.id;
  }
  return null;
}

async function resolveMediaByImdb(imdbId, cache) {
  const key = `imdb_media|${imdbId}`;
  if (Object.prototype.hasOwnProperty.call(cache, key) && cache[key]) return cache[key];
  const data = await tmdbGet(`/find/${encodeURIComponent(imdbId)}`, { external_source: 'imdb_id' });
  const movieId = data.movie_results?.[0]?.id || null;
  if (movieId) {
    const found = { tmdbId: movieId, mediaType: 'movie' };
    cache[key] = found;
    return found;
  }
  const tvId = data.tv_results?.[0]?.id || null;
  if (tvId) {
    const found = { tmdbId: tvId, mediaType: 'tv' };
    cache[key] = found;
    return found;
  }
  const ep = data.tv_episode_results?.[0] || null;
  if (ep?.show_id) {
    const found = {
      tmdbId: ep.show_id,
      mediaType: 'tv',
      season: ep.season_number || null,
      episode: ep.episode_number || null
    };
    cache[key] = found;
    return found;
  }
  return null;
}

// Usado pelo loop do Oscar (não afeta os títulos de TV dos 1001 Filmes)
async function resolveTmdbByImdb(imdbId, cache) {
  const found = await resolveMediaByImdb(imdbId, cache);
  return found?.mediaType === 'movie' ? found.tmdbId : null;
}

const makeCatalogKey = (tmdbId, mediaType = 'movie') =>
  mediaType === 'tv' ? `tv-${tmdbId}` : tmdbId;

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const prevCatalog = await loadJsonSafe(OUT_FILE, { movies: [] });
  const cache = await loadJsonSafe(CACHE_FILE, {});

  // 1) Top 500 TMDB
  console.log('1/5 Buscando Top 500 TMDB…');
  const top500Ids = [];
  const top500Rank = new Map();
  for (let p = 1; p <= 30 && top500Ids.length < 500; p++) {
    const data = await tmdbGet('/movie/top_rated', { language: 'pt-BR', page: p });
    const results = data.results || [];
    if (results.length === 0) break;
    for (const m of results) {
      if (!top500Rank.has(m.id) && top500Ids.length < 500) {
        top500Ids.push(m.id);
        top500Rank.set(m.id, top500Ids.length);
      }
    }
    await sleep(REQUEST_DELAY_MS);
  }
  console.log(`Top 500 coletado: ${top500Ids.length} filmes únicos.`);

  // 2) Oscar CSV (DLu/oscar_data)
  console.log('2/5 Baixando Oscar CSV (DLu/oscar_data)…');
  const oscarByImdb = new Map();
  const oscarWinnerImdbs = new Set();
  try {
    const oscarText = await fetchText(OSCARS_CSV_URL);
    const { delimiter, header, rows } = parseCsv(oscarText);
    console.log(`Oscar CSV: delimitador=${JSON.stringify(delimiter)}, colunas=[${header.join(', ')}], linhas=${rows.length}`);

    for (const row of rows) {
      if (String(row.Class || '').trim() === 'SciTech') continue;
      const filmIds = String(row.FilmId || '')
        .split('|')
        .map((s) => s.trim())
        .filter((s) => /^tt\d+$/.test(s));
      if (filmIds.length === 0) continue;

      const winner = String(row.Winner || '').trim().toLowerCase() === 'true';
      const mainCat = classifyMainOscarCategory(row.CanonicalCategory, row.Category, row.Class);
      const label = translateOscarLabel(row.CanonicalCategory, row.Category, row.Class);
      const year = String(row.Year || '').trim().slice(0, 4);
      const nominee = String(row.Nominees || '').replace(/\|/g, ', ').trim();

      for (const imdbId of filmIds) {
        if (!oscarByImdb.has(imdbId)) {
          oscarByImdb.set(imdbId, { mainCats: new Set(), wins: 0, noms: 0, details: [], seenKey: new Set() });
        }
        const entry = oscarByImdb.get(imdbId);
        const dedupKey = `${row.Ceremony}|${label}|${winner}|${nominee}`;
        if (!entry.seenKey.has(dedupKey)) {
          entry.seenKey.add(dedupKey);
          entry.noms += 1;
          if (winner) entry.wins += 1;
          entry.details.push({ category: label, year, winner, nominee });
        }
        if (winner && mainCat) {
          entry.mainCats.add(mainCat);
          oscarWinnerImdbs.add(imdbId);
        }
      }
    }
    console.log(`Oscar processado: ${oscarWinnerImdbs.size} filmes vencedores em categorias principais.`);
  } catch (err) {
    console.warn('AVISO: falha ao baixar Oscar CSV:', err.message);
  }

// 3) 1001 Filmes (CSV local)
  console.log('3/5 Lendo 1001 Filmes do CSV local…');
  const ids1001 = new Set();
  const unresolved1001 = [];
  const mediaByKey = new Map();
  try {
    const entries1001 = await read1001FromCsv();
    console.log(`Entradas carregadas do CSV 1001: ${entries1001.length}`);
    await runPool(entries1001, CONCURRENCY, async (item) => {
      try {
        let resolved = null;

        if (item.forceOverride && item.tmdbId) {
          resolved = {
            tmdbId: item.tmdbId,
            mediaType: item.mediaType || 'movie',
            season: item.season || null,
            episode: item.episode || null
          };
          if (item.imdbId) cache[`imdb_media|${item.imdbId}`] = resolved;
        }
        if (!resolved && item.imdbId) {
          resolved = await resolveMediaByImdb(item.imdbId, cache);
        }
        if (!resolved && item.tmdbId) {
          resolved = {
            tmdbId: item.tmdbId,
            mediaType: item.mediaType || 'movie',
            season: item.season || null,
            episode: item.episode || null
          };
        }
        if (!resolved) {
          const id = await resolveTmdbBySearch(item.title, item.year, cache);
          if (id) resolved = { tmdbId: id, mediaType: 'movie' };
        }

        if (resolved) {
          const key = makeCatalogKey(resolved.tmdbId, resolved.mediaType);
          ids1001.add(key);
          mediaByKey.set(key, resolved);
        } else {
          unresolved1001.push(`${item.title} (${item.year})`);
        }
      } catch (err) {
        unresolved1001.push(`${item.title} (${item.year}) [erro: ${err.message}]`);
      }
    });
    console.log(`1001 Filmes resolvidos na TMDB: ${ids1001.size}`);
    if (unresolved1001.length > 0) {
      console.warn(`Não resolvidos (${unresolved1001.length}): ${unresolved1001.slice(0, 25).join(' | ')}`);
    }
  } catch (err) {
    console.warn('AVISO: falha no CSV 1001; preservando IDs anteriores se existirem:', err.message);
    for (const m of prevCatalog.movies || []) {
      if (Array.isArray(m.sources) && m.sources.includes('1001')) ids1001.add(m.id);
    }
  }

  // Resolver vencedores do Oscar para TMDB IDs
  const idsOscarMain = new Set();
  const oscarCatsByTmdb = new Map();
  const oscarWinnerList = Array.from(oscarWinnerImdbs);
  if (oscarWinnerList.length > 0) {
    await runPool(oscarWinnerList, CONCURRENCY, async (imdbId) => {
      try {
        const id = await resolveTmdbByImdb(imdbId, cache);
        if (!id) return;
        idsOscarMain.add(id);
        const cur = oscarCatsByTmdb.get(id) || new Set();
        for (const c of oscarByImdb.get(imdbId).mainCats) cur.add(c);
        oscarCatsByTmdb.set(id, cur);
      } catch (err) {
        console.warn(`Falha /find ${imdbId}:`, err.message);
      }
    });
    console.log(`Oscar resolvidos na TMDB: ${idsOscarMain.size}`);
  } else {
    for (const m of prevCatalog.movies || []) {
      if (Array.isArray(m.sources) && m.sources.includes('oscar')) {
        idsOscarMain.add(m.id);
        oscarCatsByTmdb.set(m.id, new Set(m.oscar_categories || []));
      }
    }
  }

  await fs.writeFile(CACHE_FILE, JSON.stringify(cache), 'utf8');

  // 4) Cannes & Golden Globes (fluzao/film-awards-db)
  console.log('4/5 Baixando Cannes e Globo de Ouro (film-awards-db)…');
  const cannesByTmdb = new Map();
  const cannesByImdb = new Map();
  const globeByTmdb = new Map();
  const globeByImdb = new Map();
  try {
    const awardsText = await fetchText(AWARDS_CSV_URL);
    const { delimiter, rows } = parseCsv(awardsText);
    console.log(`Awards DB CSV: delimitador=${JSON.stringify(delimiter)}, linhas=${rows.length}`);

    const addRow = (map, key, row, label) => {
      if (!key) return;
      if (!map.has(key)) map.set(key, { wins: 0, noms: 0, details: [], seen: new Set() });
      const e = map.get(key);
      const isWin = row.result === 'won';
      const dk = `${row.ceremony}|${label}|${isWin}|${row.nominees || ''}`;
      if (e.seen.has(dk)) return;
      e.seen.add(dk);
      e.noms += 1;
      if (isWin) e.wins += 1;
      e.details.push({
        category: label,
        year: row.ceremony_year || '',
        winner: isWin,
        nominee: (row.nominees || '').replace(/\|/g, ', ')
      });
    };

    for (const row of rows) {
      if (row.work_type !== 'film') continue;
      const tmdbKey = row.tmdb ? String(row.tmdb).trim() : '';
      const imdbKey = row.imdb ? String(row.imdb).trim() : '';
      if (row.award === 'Cannes') {
        const isMain = row.result === 'won' || row.category === 'In Competition';
        if (!isMain) continue;
        const label = translateCannesLabel(row.category || row.category_label);
        if (tmdbKey) addRow(cannesByTmdb, tmdbKey, row, label);
        else if (imdbKey) addRow(cannesByImdb, imdbKey, row, label);
      } else if (row.award === 'Golden Globes') {
        const label = row.category || row.category_label || 'Globo de Ouro';
        if (tmdbKey) addRow(globeByTmdb, tmdbKey, row, label);
        else if (imdbKey) addRow(globeByImdb, imdbKey, row, label);
      }
    }
  } catch (err) {
    console.warn('AVISO: falha ao baixar film-awards-db:', err.message);
  }

  // 5) Deduplicação por TMDB ID e detalhes
  const allIds = Array.from(new Set([...top500Ids, ...ids1001, ...idsOscarMain]));
  console.log(`5/5 Buscando detalhes na TMDB para ${allIds.length} filmes únicos…`);

  const detailsList = await runPool(allIds, CONCURRENCY, async (catalogKey, i) => {
    if ((i + 1) % 100 === 0) console.log(`  Progresso TMDB: ${i + 1}/${allIds.length}`);
    const meta = mediaByKey.get(catalogKey) || (
      typeof catalogKey === 'string' && catalogKey.startsWith('tv-')
        ? { tmdbId: Number(catalogKey.slice(3)), mediaType: 'tv' }
        : { tmdbId: Number(catalogKey), mediaType: 'movie' }
    );
    const isTv = meta.mediaType === 'tv';
    const isEpisode = isTv && Boolean(meta.season && meta.episode);
    const endpoint = isTv ? `/tv/${meta.tmdbId}` : `/movie/${meta.tmdbId}`;

    try {
      const d = await tmdbGet(endpoint, {
        language: 'pt-BR',
        append_to_response: 'credits,watch/providers,external_ids'
      });
      const ep = isEpisode
        ? await tmdbGet(`/tv/${meta.tmdbId}/season/${meta.season}/episode/${meta.episode}`, {
            language: 'pt-BR',
            append_to_response: 'credits,external_ids'
          }).catch(() => null)
        : null;

      let overview = (isEpisode ? (ep?.overview || '') : (d.overview || '')).trim();
      if (!overview) {
        if (isEpisode) {
          const epEn = await tmdbGet(`/tv/${meta.tmdbId}/season/${meta.season}/episode/${meta.episode}`, { language: 'en-US' }).catch(() => null);
          overview = (epEn?.overview || d.overview || '').trim();
        }
        if (!overview) {
          const en = await tmdbGet(endpoint, { language: 'en-US' }).catch(() => null);
          overview = (en?.overview || '').trim();
        }
      }
      const br = d['watch/providers']?.results?.BR || {};
      const directors = isEpisode && ep
        ? Array.from(new Set([
            ...(ep.credits?.crew || []).filter((c) => c.job === 'Director').map((c) => c.name),
            ...(d.created_by || []).map((c) => c.name)
          ].filter(Boolean)))
        : isTv
          ? Array.from(new Set([
              ...(d.created_by || []).map((c) => c.name),
              ...(d.credits?.crew || []).filter((c) => c.job === 'Director' || c.job === 'Series Director').map((c) => c.name)
            ].filter(Boolean)))
          : (d.credits?.crew || []).filter((c) => c.job === 'Director').map((c) => c.name);
      const rawCast = (isEpisode && ep)
        ? [...(ep.credits?.cast || []), ...(ep.credits?.guest_stars || [])]
        : (d.credits?.cast || []);
      const seenCast = new Set();
      const cast = [];
      for (const c of rawCast) {
        if (!c?.name || seenCast.has(c.name)) continue;
        seenCast.add(c.name);
        cast.push({
          name: c.name,
          character: c.character || '',
          profile_path: c.profile_path || null
        });
        if (cast.length === 4) break;
      }
      const countries = (d.origin_country && d.origin_country.length)
        ? d.origin_country
        : (d.production_countries || []).map((c) => c.iso_3166_1);
      const imdbId = ep?.external_ids?.imdb_id || d.external_ids?.imdb_id || d.imdb_id || null;
      const releaseDate = isEpisode
        ? (ep?.air_date || d.first_air_date || null)
        : isTv
          ? (d.first_air_date || null)
          : (d.release_date || null);
      const runtime = isEpisode
        ? (ep?.runtime || d.episode_run_time?.[0] || null)
        : isTv
          ? (Array.isArray(d.episode_run_time) && d.episode_run_time.length && d.number_of_episodes
              ? d.episode_run_time[0] * d.number_of_episodes
              : (d.episode_run_time?.[0] || null))
          : (d.runtime || null);

      const sources = [];
      if (!isTv && top500Rank.has(meta.tmdbId)) sources.push('tmdb');
      if (ids1001.has(catalogKey)) sources.push('1001');
      if (!isTv && idsOscarMain.has(meta.tmdbId)) sources.push('oscar');

      const awards = {};
      if (imdbId && oscarByImdb.has(imdbId)) {
        const o = oscarByImdb.get(imdbId);
        o.details.sort((a, b) => Number(b.winner) - Number(a.winner));
        awards.oscar = { wins: o.wins, noms: o.noms, details: o.details };
      }
      const cannes = (!isTv ? cannesByTmdb.get(String(meta.tmdbId)) : null) || (imdbId ? cannesByImdb.get(imdbId) : null);
      if (cannes) {
        cannes.details.sort((a, b) => Number(b.winner) - Number(a.winner));
        awards.cannes = { wins: cannes.wins, noms: cannes.noms, details: cannes.details };
      }
      const globe = (!isTv ? globeByTmdb.get(String(meta.tmdbId)) : null) || (imdbId ? globeByImdb.get(imdbId) : null);
      if (globe) {
        globe.details.sort((a, b) => Number(b.winner) - Number(a.winner));
        awards.golden_globe = { wins: globe.wins, noms: globe.noms, details: globe.details };
      }

      return {
        id: isTv ? `tv-${d.id}` : d.id,
        tmdb_id: d.id,
        media_type: isTv ? 'tv' : 'movie',
        rank: !isTv && top500Rank.has(meta.tmdbId) ? top500Rank.get(meta.tmdbId) : null,
        sources,
        oscar_categories: !isTv ? Array.from(oscarCatsByTmdb.get(meta.tmdbId) || []) : [],
        imdb_id: imdbId,
        title: (isEpisode ? ep?.name : (isTv ? d.name : d.title)) || (isTv ? (d.name || d.original_name) : d.original_title),
        original_title: (isEpisode ? ep?.name : (isTv ? d.original_name : d.original_title)) || (isTv ? (d.name || d.original_name) : d.title),
        year: releaseDate ? Number(releaseDate.slice(0, 4)) : null,
        release_date: releaseDate,
        vote_average: (isEpisode && ep?.vote_average) ? ep.vote_average : (d.vote_average || 0),
        vote_count: (isEpisode && ep?.vote_count) ? ep.vote_count : (d.vote_count || 0),
        runtime,
        genres: (d.genres || []).map((g) => g.name),
        origin_countries: countries,
        overview,
        poster_path: d.poster_path || ep?.still_path || null,
        backdrop_path: ep?.still_path || d.backdrop_path || null,
        directors,
        cast,
        watch_br: {
          link: br.link || null,
          flatrate: cleanProviders(br.flatrate),
          free: cleanProviders(br.free),
          rent: cleanProviders(br.rent),
          buy: cleanProviders(br.buy)
        },
        awards
      };
    } catch (err) {
      console.warn(`Erro no item ${catalogKey}:`, err.message);
      return null;
    }
  });

  const movies = detailsList.filter(Boolean);
  movies.sort((a, b) => {
    const ra = a.rank ?? Number.POSITIVE_INFINITY;
    const rb = b.rank ?? Number.POSITIVE_INFINITY;
    if (ra !== rb) return ra - rb;
    if (b.vote_average !== a.vote_average) return b.vote_average - a.vote_average;
    return (b.year || 0) - (a.year || 0);
  });

  if (movies.length < 400) {
    throw new Error(`Catálogo muito pequeno (${movies.length}); abortando para não sobrescrever top500.json.`);
  }

  const payload = {
    generated_at: new Date().toISOString(),
    source: 'TMDB Top 500 + 1001 Filmes (ed. 2026) + Oscar (principais)',
    count: movies.length,
    movies
  };

  await fs.writeFile(OUT_FILE, JSON.stringify(payload), 'utf8');
  console.log(`Concluído! ${movies.length} filmes únicos salvos em data/top500.json.`);
}

main().catch((err) => {
  console.error('Falha fatal:', err);
  process.exit(1);
});
