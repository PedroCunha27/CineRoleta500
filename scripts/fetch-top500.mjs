// scripts/fetch-top500.mjs
// Busca os 500 melhores filmes da TMDB (movie/top_rated) em pt-BR,
// coleta posição no ranking (rank), direção (directors), elenco principal (4),
// imdb_id, países, gêneros e onde assistir no BR (JustWatch),
// enriquece com premiações (Oscar - categorias principais incl. Best Casting,
// Competição Oficial de Cannes e Golden Globe - cinema),
// cruza com a lista local "1001 Filmes (edição 2026)" se o CSV existir em data/sources/,
// aplica limpeza NÃO-DESTRUTIVA dos streamings e salva em data/top500.json.
//
// Fontes:
// - Oscar: https://github.com/DLu/oscar_data (oscars.csv, BSD-2-Clause)
// - Cannes e Golden Globe (cinema): https://github.com/fluzao/film-awards-db (data/awards-db.csv)
// - 1001 Filmes 2026 (opcional): data/sources/1001-filmes-2026.csv (numero,titulo,ano)
// - Fallback opcional (filmes recentes sem registro no CSV do Oscar): OMDb API (Secret OMDB_API_KEY)
//
// Requisitos: Node.js 20+ e variável de ambiente TMDB_API_KEY (v3 API Key ou v4 Read Access Token).

import fs from 'node:fs/promises';
import path from 'node:path';

const API_BASE = 'https://api.themoviedb.org/3';
const TARGET_COUNT = 500;
const MIN_VOTE_COUNT = 400;
const MAX_PAGES = 50;
const BATCH_SIZE = 5;
const BATCH_DELAY_MS = 250;
const RESOLVE_BATCH_SIZE = 4;
const RESOLVE_DELAY_MS = 260;

const OUT_FILE = path.resolve(process.cwd(), 'data', 'top500.json');
const SOURCES_DIR = path.resolve(process.cwd(), 'data', 'sources');
const LIST_1001_CSV = path.join(SOURCES_DIR, '1001-filmes-2026.csv');
const LIST_1001_CACHE = path.join(SOURCES_DIR, '1001-filmes-2026-resolved.json');
const LIST_1001_UNMATCHED = path.join(SOURCES_DIR, '1001-filmes-2026-unmatched.json');

const OSCAR_CSV_URL = 'https://raw.githubusercontent.com/DLu/oscar_data/main/oscars.csv';
const FILM_AWARDS_CSV_URL = 'https://raw.githubusercontent.com/fluzao/film-awards-db/main/data/awards-db.csv';

const API_KEY = (process.env.TMDB_API_KEY || '').trim();
const OMDB_API_KEY = (process.env.OMDB_API_KEY || '').trim();
// Defina false se quiser voltar a contar todas as categorias competitivas (incl. curtas)
const OSCAR_MAIN_ONLY = true;

if (!API_KEY) {
  console.error('Erro: defina a variável de ambiente TMDB_API_KEY (ou o Secret TMDB_API_KEY no GitHub).');
  process.exit(1);
}

const IS_BEARER = API_KEY.startsWith('eyJ') || API_KEY.length > 45;

function buildUrl(endpoint, params = {}) {
  const url = new URL(`${API_BASE}${endpoint}`);
  if (!IS_BEARER) url.searchParams.set('api_key', API_KEY);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }
  return url.toString();
}

const headers = IS_BEARER
  ? { Authorization: `Bearer ${API_KEY}`, Accept: 'application/json' }
  : { Accept: 'application/json' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(endpoint, params = {}, attempt = 1) {
  const res = await fetch(buildUrl(endpoint, params), { headers });

  if (res.status === 429 && attempt <= 5) {
    const retrySec = Number(res.headers.get('retry-after') || '2');
    console.warn(`Rate limit (429) em ${endpoint}. Aguardando ${retrySec}s (tentativa ${attempt}/5)...`);
    await sleep((retrySec + 0.5) * 1000);
    return fetchJson(endpoint, params, attempt + 1);
  }

  if (res.status >= 500 && attempt <= 3) {
    console.warn(`Erro ${res.status} em ${endpoint}. Tentando novamente (${attempt}/3)...`);
    await sleep(1000 * attempt);
    return fetchJson(endpoint, params, attempt + 1);
  }

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`TMDB HTTP ${res.status} em ${endpoint}: ${txt.slice(0, 200)}`);
  }
  return res.json();
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

// ==================== PARSER CSV (ZERO DEPENDÊNCIAS, AUTO-DELIMITADOR) ====================
function detectDelimiter(headerLine) {
  let tabs = 0;
  let commas = 0;
  let semis = 0;
  let inQuotes = false;
  for (let i = 0; i < headerLine.length; i++) {
    const ch = headerLine[i];
    if (ch === '"') {
      if (inQuotes && headerLine[i + 1] === '"') i++;
      else inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === '\t') tabs++;
      else if (ch === ',') commas++;
      else if (ch === ';') semis++;
    }
  }
  if (tabs > commas && tabs > semis) return '\t';
  if (semis > commas) return ';';
  return ',';
}

function parseCsvRows(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const firstNl = clean.search(/\r?\n/);
  const firstLine = firstNl >= 0 ? clean.slice(0, firstNl) : clean;
  const delim = detectDelimiter(firstLine);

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
    } else if (ch === delim) {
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

  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }

  if (rows.length === 0) return { delimiter: delim, items: [] };
  const header = rows[0].map((h) => h.trim());
  const items = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const obj = {};
    for (let c = 0; c < header.length; c++) {
      obj[header[c]] = (cols[c] ?? '').trim();
    }
    items.push(obj);
  }
  return { delimiter: delim, items };
}

async function fetchText(url, label) {
  const res = await fetch(url, {
    headers: { Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8' },
    signal: AbortSignal.timeout(30000)
  });
  if (!res.ok) throw new Error(`${label} HTTP ${res.status}`);
  return res.text();
}

// ==================== RESOLUÇÃO DO CSV "1001 FILMES (EDIÇÃO 2026)" ====================
function normalizeTitleForSearch(raw) {
  return String(raw || '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeTitleForCompare(raw) {
  return normalizeTitleForSearch(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stripDiacritics(raw) {
  return normalizeTitleForSearch(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function scoreSearchCandidate(candidate, targetNorm, targetYear) {
  const titles = [candidate.title, candidate.original_title]
    .filter(Boolean)
    .map(normalizeTitleForCompare);

  const exactMatch = titles.includes(targetNorm);
  const partialMatch = !exactMatch && titles.some((t) =>
    t && targetNorm && (t.startsWith(targetNorm) || targetNorm.startsWith(t))
  );

  const candYear = candidate.release_date ? Number(String(candidate.release_date).slice(0, 4)) : null;
  const yearDiff = (candYear && targetYear) ? Math.abs(candYear - targetYear) : 99;

  if (!exactMatch && !partialMatch && yearDiff > 1) return -1;

  let score = 0;
  if (exactMatch) score += 100;
  else if (partialMatch) score += 55;

  if (yearDiff === 0) score += 60;
  else if (yearDiff === 1) score += 35;
  else if (yearDiff === 2) score += 10;
  else score -= 40;

  // Desempate sutil por relevância na TMDB
  score += Math.min(20, Math.log10((candidate.vote_count || 0) + 1) * 5);
  return score;
}

async function resolveSingle1001Movie(title, year) {
  const cleanTitle = normalizeTitleForSearch(title);
  const asciiTitle = stripDiacritics(title);
  const targetNorm = normalizeTitleForCompare(title);

  const attempts = [
    { query: cleanTitle, year, language: 'en-US', include_adult: false },
    { query: cleanTitle, language: 'en-US', include_adult: false }
  ];
  if (asciiTitle.toLowerCase() !== cleanTitle.toLowerCase()) {
    attempts.push({ query: asciiTitle, year, language: 'en-US', include_adult: false });
    attempts.push({ query: asciiTitle, language: 'en-US', include_adult: false });
  }

  let best = null;
  let bestScore = -1;

  for (const params of attempts) {
    const data = await fetchJson('/search/movie', params);
    const results = data?.results || [];
    for (const c of results.slice(0, 10)) {
      const s = scoreSearchCandidate(c, targetNorm, year);
      if (s > bestScore) {
        bestScore = s;
        best = c;
      }
    }
    if (bestScore >= 145) break; // Match exato + mesmo ano
  }

  if (!best || bestScore < 80) return null;

  return {
    tmdb_id: best.id,
    matched_title: best.original_title || best.title,
    matched_year: best.release_date ? Number(String(best.release_date).slice(0, 4)) : null,
    score: Math.round(bestScore)
  };
}

async function load1001ListMap() {
  const byTmdbId = new Map();
  let csvLoaded = false;
  let totalInCsv = 0;
  let resolvedCount = 0;
  let unmatchedCount = 0;
  let newlyResolved = 0;

  if (!(await fileExists(LIST_1001_CSV))) {
    console.log(`  1001 Filmes: arquivo não encontrado em ${LIST_1001_CSV} (pulando cruzamento).`);
    return { byTmdbId, csvLoaded, totalInCsv, resolvedCount, unmatchedCount, newlyResolved };
  }

  const csvText = await fs.readFile(LIST_1001_CSV, 'utf-8');
  const { items } = parseCsvRows(csvText);
  csvLoaded = true;
  totalInCsv = items.length;

  let cache = {};
  if (await fileExists(LIST_1001_CACHE)) {
    try {
      cache = JSON.parse(await fs.readFile(LIST_1001_CACHE, 'utf-8')) || {};
    } catch {
      cache = {};
    }
  }

  const pending = [];
  for (const row of items) {
    const numero = Number(row.numero || row.number || 0) || null;
    const titulo = String(row.titulo || row.title || '').trim();
    const ano = Number(row.ano || row.year || 0) || null;
    if (!titulo) continue;

    const key = `${numero ?? ''}|${normalizeTitleForSearch(titulo)}|${ano ?? ''}`;
    const cached = cache[key];
    if (cached && (cached.tmdb_id || cached.status === 'unmatched')) {
      if (cached.tmdb_id) {
        byTmdbId.set(Number(cached.tmdb_id), { numero, titulo, ano });
        resolvedCount++;
      } else {
        unmatchedCount++;
      }
    } else {
      pending.push({ key, numero, titulo, ano });
    }
  }

  if (pending.length > 0) {
    console.log(`  1001 Filmes: resolvendo ${pending.length} títulos pendentes na TMDB (com cache)...`);
    const unmatchedList = [];

    for (let i = 0; i < pending.length; i += RESOLVE_BATCH_SIZE) {
      const slice = pending.slice(i, i + RESOLVE_BATCH_SIZE);
      await Promise.all(
        slice.map(async (entry) => {
          try {
            const match = await resolveSingle1001Movie(entry.titulo, entry.ano);
            if (match) {
              cache[entry.key] = {
                numero: entry.numero,
                titulo: entry.titulo,
                ano: entry.ano,
                tmdb_id: match.tmdb_id,
                matched_title: match.matched_title,
                matched_year: match.matched_year,
                score: match.score
              };
              byTmdbId.set(Number(match.tmdb_id), {
                numero: entry.numero,
                titulo: entry.titulo,
                ano: entry.ano
              });
              resolvedCount++;
              newlyResolved++;
            } else {
              cache[entry.key] = {
                numero: entry.numero,
                titulo: entry.titulo,
                ano: entry.ano,
                tmdb_id: null,
                status: 'unmatched'
              };
              unmatchedCount++;
              unmatchedList.push({ numero: entry.numero, titulo: entry.titulo, ano: entry.ano });
            }
          } catch (err) {
            console.warn(`  Aviso ao buscar "${entry.titulo}" (${entry.ano}): ${err.message}`);
          }
        })
      );

      const done = Math.min(i + RESOLVE_BATCH_SIZE, pending.length);
      if (done % 100 === 0 || done === pending.length) {
        console.log(`    1001 Filmes progresso: ${done}/${pending.length}`);
      }
      await sleep(RESOLVE_DELAY_MS);
    }

    await fs.mkdir(SOURCES_DIR, { recursive: true });
    await fs.writeFile(LIST_1001_CACHE, JSON.stringify(cache, null, 2), 'utf-8');
    await fs.writeFile(LIST_1001_UNMATCHED, JSON.stringify(unmatchedList, null, 2), 'utf-8');
  }

  console.log(`  1001 Filmes: ${resolvedCount}/${totalInCsv} resolvidos (novos nesta execução: ${newlyResolved} | sem match: ${unmatchedCount}).`);
  return { byTmdbId, csvLoaded, totalInCsv, resolvedCount, unmatchedCount, newlyResolved };
}

// ==================== CARGA DE PREMIAÇÕES ====================
const EXCLUDED_OSCAR_CLASSES = new Set(['scitech', 'special']);
const CANNES_EXCLUDE_REGEX = /(un\s*certain\s*regard|out\s+of\s+competition|hors\s+comp|midnight|cannes\s+premiere|special\s+screening|short\s*film|\bshort\b|cam[eé]ra\s*d['’]?or|cin[eé]fondation|la\s+cinef|classics|critics['’]?\s*week|directors['’]?\s*fortnight|acid|l['’]?[oœ]eil)/i;

// Categorias principais do Oscar — inclui Melhor Elenco (Best Casting / Achievement in Casting, 98ª cerimônia em março/2026)
const MAIN_OSCAR_CATEGORY_REGEX = /\b(best\s*picture|outstanding\s*picture|outstanding\s*production|unique\s*and\s*artistic\s*picture|directing|best\s*director|actor|actress|writing|screenplay|best\s*casting|achievement\s*in\s*casting|\bcasting\b|international\s*feature|foreign\s*language|animated\s*feature|documentary\s*(?:feature|\(feature\))|cinematography|film\s*editing|production\s*design|art\s*direction|costume\s*design|makeup\s*and\s*hairstyling|makeup|original\s*score|music\s*\(original\s*score\)|original\s*song|music\s*\(original\s*song\)|sound\b|sound\s*editing|sound\s*mixing|visual\s*effects|special\s*effects)\b/i;
const SHORT_CATEGORY_REGEX = /\bshort\b/i;

function normalizeImdbId(raw) {
  const id = String(raw || '').trim().toLowerCase();
  return /^tt\d+$/.test(id) ? id : null;
}

function isMainOscarRow(row) {
  const cls = String(row.Class || '').trim().toLowerCase();
  if (cls && EXCLUDED_OSCAR_CLASSES.has(cls)) return false;

  if (!OSCAR_MAIN_ONLY) return true;

  const cat = String(row.Category || '').trim();
  const canon = String(row.CanonicalCategory || '').trim();
  const combined = `${canon} | ${cat}`;

  if (SHORT_CATEGORY_REGEX.test(combined)) return false;
  return MAIN_OSCAR_CATEGORY_REGEX.test(combined);
}

async function loadOscarMap() {
  const map = new Map();
  let maxCeremony = 0;
  let loaded = false;
  const includedCats = new Set();
  const excludedCats = new Set();

  try {
    const text = await fetchText(OSCAR_CSV_URL, 'DLu/oscar_data');
    const { delimiter, items } = parseCsvRows(text);
    const delimLabel = delimiter === '\t' ? 'TAB' : 'vírgula';
    let rowsUsed = 0;

    for (const row of items) {
      const catLabel = String(row.CanonicalCategory || row.Category || '').trim();
      const cls = String(row.Class || '').trim().toLowerCase();
      if (cls && EXCLUDED_OSCAR_CLASSES.has(cls)) continue;

      if (!isMainOscarRow(row)) {
        if (catLabel) excludedCats.add(catLabel);
        continue;
      }

      if (catLabel) includedCats.add(catLabel);

      const ceremonyNum = Number(row.Ceremony || 0);
      if (Number.isFinite(ceremonyNum) && ceremonyNum > maxCeremony) {
        maxCeremony = ceremonyNum;
      }

      const rawIds = String(row.FilmId || '').split('|');
      const uniqueIds = Array.from(new Set(rawIds.map(normalizeImdbId).filter(Boolean)));
      if (uniqueIds.length === 0) continue;

      const isWin = ['true', '1', 'yes'].includes(String(row.Winner || '').trim().toLowerCase());
      rowsUsed += 1;

      for (const imdbId of uniqueIds) {
        const cur = map.get(imdbId) || { wins: 0, noms: 0 };
        cur.noms += 1;
        if (isWin) cur.wins += 1;
        map.set(imdbId, cur);
      }
    }

    loaded = true;
    console.log(`  Oscar (DLu/oscar_data, delim=${delimLabel}, mainOnly=${OSCAR_MAIN_ONLY}): ${rowsUsed} linhas, ${map.size} filmes, até a ${maxCeremony}ª cerimônia.`);
    console.log(`  Oscar categorias INCLUÍDAS (${includedCats.size}): ${Array.from(includedCats).sort().join(' | ')}`);
    if (excludedCats.size > 0) {
      console.log(`  Oscar categorias EXCLUÍDAS (${excludedCats.size}): ${Array.from(excludedCats).sort().join(' | ')}`);
    }
    if (maxCeremony > 0 && maxCeremony < 98) {
      console.warn(`  Aviso: DLu/oscar_data está na ${maxCeremony}ª cerimônia (antes da 98ª de março/2026).`);
    }
  } catch (err) {
    console.warn(`  Aviso: falha ao baixar DLu/oscar_data (${err.message}).`);
  }

  return { map, loaded, maxCeremony };
}

async function loadFilmAwardsDbMaps() {
  const cannesMap = new Map();
  const globeMap = new Map();
  let maxGlobeYear = 0;
  let maxCannesYear = 0;
  let loaded = false;

  const cannesIncludedCats = new Set();
  const cannesExcludedCats = new Set();

  try {
    const text = await fetchText(FILM_AWARDS_CSV_URL, 'fluzao/film-awards-db');
    const { items } = parseCsvRows(text);

    for (const row of items) {
      const workType = String(row.work_type || 'film').trim().toLowerCase();
      if (workType && workType !== 'film') continue;

      const imdbId = normalizeImdbId(row.imdb);
      if (!imdbId) continue;

      const award = String(row.award || '').trim().toLowerCase();
      const result = String(row.result || '').trim().toLowerCase();
      const yearNum = Number(row.ceremony_year || 0);
      const yearKey = String(row.ceremony_year || '').trim();
      const cat = String(row.category || '').trim();
      const catLabel = String(row.category_label || '').trim();

      if (award === 'golden globes') {
        if (result !== 'won' && result !== 'nominated') continue;
        if (Number.isFinite(yearNum) && yearNum > maxGlobeYear) maxGlobeYear = yearNum;

        const cur = globeMap.get(imdbId) || { wins: 0, noms: 0 };
        cur.noms += 1;
        if (result === 'won') cur.wins += 1;
        globeMap.set(imdbId, cur);
      } else if (award === 'cannes') {
        if (result !== 'won' && result !== 'selected' && result !== 'nominated') continue;

        const combinedCat = `${cat} ${catLabel}`.trim();
        if (CANNES_EXCLUDE_REGEX.test(combinedCat)) {
          if (cat) cannesExcludedCats.add(cat);
          continue;
        }

        if (cat) cannesIncludedCats.add(cat);
        if (Number.isFinite(yearNum) && yearNum > maxCannesYear) maxCannesYear = yearNum;

        const cur = cannesMap.get(imdbId) || { wins: 0, years: new Set() };
        if (yearKey) cur.years.add(yearKey);
        if (result === 'won') cur.wins += 1;
        cannesMap.set(imdbId, cur);
      }
    }

    loaded = true;
    console.log(`  Golden Globe (cinema): ${globeMap.size} filmes (até ano-cerimônia ${maxGlobeYear}).`);
    console.log(`  Cannes (Competição Oficial): ${cannesMap.size} filmes (até ${maxCannesYear}).`);
    console.log(`  Cannes categorias INCLUÍDAS (${cannesIncludedCats.size}): ${Array.from(cannesIncludedCats).sort().join(' | ')}`);
    console.log(`  Cannes categorias EXCLUÍDAS (${cannesExcludedCats.size}): ${Array.from(cannesExcludedCats).sort().join(' | ')}`);
  } catch (err) {
    console.warn(`  Aviso: falha ao baixar fluzao/film-awards-db (${err.message}).`);
  }

  return { cannesMap, globeMap, loaded, maxGlobeYear, maxCannesYear };
}

async function fetchOmdbOscarFallback(imdbId) {
  if (!OMDB_API_KEY || !imdbId) return null;
  try {
    const url = `https://www.omdbapi.com/?i=${encodeURIComponent(imdbId)}&apikey=${encodeURIComponent(OMDB_API_KEY)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.Response !== 'True' || !data.Awards) return null;

    const wonMatch = data.Awards.match(/Won\s+(\d+)\s+Oscar/i);
    if (wonMatch) {
      const wins = Number(wonMatch[1]);
      if (wins > 0) return { wins, noms: wins };
    }
    const nomMatch = data.Awards.match(/Nominated\s+for\s+(\d+)\s+Oscar/i);
    if (nomMatch) {
      const noms = Number(nomMatch[1]);
      if (noms > 0) return { wins: 0, noms };
    }
  } catch (_) {}
  return null;
}

function buildMovieAwards(imdbId, oscarMap, cannesMap, globeMap) {
  if (!imdbId) return null;
  const key = normalizeImdbId(imdbId);
  if (!key) return null;

  const out = {};
  const o = oscarMap.get(key);
  if (o && (o.wins > 0 || o.noms > 0)) {
    out.oscar = { wins: o.wins, noms: o.noms };
  }

  const c = cannesMap.get(key);
  if (c && (c.wins > 0 || c.years.size > 0)) {
    out.cannes = { wins: c.wins, noms: Math.max(c.years.size, c.wins > 0 ? 1 : 0) };
  }

  const g = globeMap.get(key);
  if (g && (g.wins > 0 || g.noms > 0)) {
    out.golden_globe = { wins: g.wins, noms: g.noms };
  }

  return Object.keys(out).length > 0 ? out : null;
}

// ==================== LIMPEZA NÃO-DESTRUTIVA DE STREAMINGS ====================
const CHANNEL_REGEX = /\b(channel|canal|canais)\b/i;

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
  if (lower.startsWith('paramount+') || lower.startsWith('paramount plus')) {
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

  const stripped = cleaned
    .replace(/\b(standard\s+with\s+ads|basic\s+with\s+ads|with\s+ads|ad-supported|com\s+an[uú]ncios|padr[aã]o\s+com\s+an[uú]ncios|kids)\b/gi, '')
    .replace(/\s+[-–]\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return stripped || null;
}

function cleanBucket(list, metrics) {
  if (!Array.isArray(list)) return [];
  const seen = new Map();
  for (const item of list) {
    const raw = item?.provider_name || '';
    if (CHANNEL_REGEX.test(raw)) {
      metrics.channelsRemoved += 1;
      continue;
    }
    const canonical = canonicalizeProviderName(raw);
    if (!canonical) continue;
    if (canonical !== raw) metrics.renamed += 1;

    if (!seen.has(canonical)) {
      seen.set(canonical, {
        provider_id: item.provider_id ?? null,
        provider_name: canonical,
        logo_path: item.logo_path ?? null
      });
    } else {
      metrics.deduped += 1;
      if (!seen.get(canonical).logo_path && item.logo_path) {
        seen.get(canonical).logo_path = item.logo_path;
      }
    }
  }
  return Array.from(seen.values());
}

async function main() {
  console.log('1/4 Carregando bases de premiações e lista 1001 Filmes (se presente)...');
  const [oscarData, filmAwardsData, list1001] = await Promise.all([
    loadOscarMap(),
    loadFilmAwardsDbMaps(),
    load1001ListMap()
  ]);

  console.log(`2/4 Buscando lista dos ${TARGET_COUNT} melhores filmes (movie/top_rated)...`);
  const idSet = new Set();
  const orderedIds = [];
  let page = 1;
  let pagesFetched = 0;
  let duplicatesSkipped = 0;
  let lowVotesSkipped = 0;

  while (orderedIds.length < TARGET_COUNT && page <= MAX_PAGES) {
    const data = await fetchJson('/movie/top_rated', { language: 'pt-BR', page });
    pagesFetched += 1;
    const results = data.results || [];
    if (results.length === 0) break;

    for (const item of results) {
      if (idSet.has(item.id)) {
        duplicatesSkipped += 1;
        continue;
      }
      idSet.add(item.id);

      if (Number(item.vote_count ?? 0) < MIN_VOTE_COUNT) {
        lowVotesSkipped += 1;
        continue;
      }

      orderedIds.push(item.id);
      if (orderedIds.length >= TARGET_COUNT) break;
    }

    if (data.total_pages && page >= data.total_pages) break;
    page += 1;
    await sleep(120);
  }

  const targetIds = orderedIds.slice(0, TARGET_COUNT);
  console.log(`Encontrados ${targetIds.length} filmes únicos (>= ${MIN_VOTE_COUNT} votos) em ${pagesFetched} páginas. Buscando detalhes completos...`);

  const movies = [];
  const metrics = { channelsRemoved: 0, renamed: 0, deduped: 0 };
  let omdbFallbacksUsed = 0;
  let in1001Count = 0;

  for (let i = 0; i < targetIds.length; i += BATCH_SIZE) {
    const slice = targetIds.slice(i, i + BATCH_SIZE);
    const batch = await Promise.all(
      slice.map(async (id, idx) => {
        const rank = i + idx + 1;
        const d = await fetchJson(`/movie/${id}`, {
          language: 'pt-BR',
          append_to_response: 'credits,watch/providers,external_ids'
        });

        let overview = d.overview || '';
        if (!overview.trim()) {
          try {
            const en = await fetchJson(`/movie/${id}`, { language: 'en-US' });
            overview = en.overview || '';
          } catch (_) {}
        }

        const br = d['watch/providers']?.results?.BR || {};
        const originCountry = Array.isArray(d.origin_country) && d.origin_country.length > 0
          ? d.origin_country
          : (d.production_countries || []).map((c) => c.iso_3166_1).filter(Boolean);

        const watch_br = {
          link: br.link || 'https://www.justwatch.com/br',
          flatrate: cleanBucket(br.flatrate, metrics),
          free: cleanBucket([...(br.free || []), ...(br.ads || [])], metrics),
          rent: cleanBucket(br.rent, metrics),
          buy: cleanBucket(br.buy, metrics)
        };

        const directors = Array.from(new Set(
          (d.credits?.crew || [])
            .filter((person) => person.job === 'Director' && person.name)
            .map((person) => String(person.name).trim())
            .filter(Boolean)
        ));

        const cast = (d.credits?.cast || []).slice(0, 4).map((person) => ({
          id: person.id,
          name: person.name,
          character: person.character || '',
          profile_path: person.profile_path || null
        }));

        const imdbId = d.external_ids?.imdb_id || d.imdb_id || null;
        const year = d.release_date ? Number(d.release_date.slice(0, 4)) : null;

        let awards = buildMovieAwards(imdbId, oscarData.map, filmAwardsData.cannesMap, filmAwardsData.globeMap);

        if (OMDB_API_KEY && imdbId && (year || 0) >= 2025 && !awards?.oscar) {
          const omdbOscar = await fetchOmdbOscarFallback(imdbId);
          if (omdbOscar) {
            awards = { ...(awards || {}), oscar: omdbOscar };
            omdbFallbacksUsed += 1;
          }
        }

        const entry1001 = list1001.byTmdbId.get(Number(d.id)) || null;
        if (entry1001) in1001Count++;

        const movieObj = {
          id: d.id,
          rank,
          imdb_id: imdbId,
          title: d.title || d.original_title,
          original_title: d.original_title || d.title,
          release_date: d.release_date || null,
          year,
          runtime: d.runtime || null,
          vote_average: Number((d.vote_average || 0).toFixed(1)),
          vote_count: d.vote_count || 0,
          origin_country: Array.from(new Set(originCountry.map((c) => String(c).toUpperCase()))),
          genres: Array.from(new Set((d.genres || []).map((g) => g.name).filter(Boolean))),
          directors,
          overview,
          poster_path: d.poster_path || null,
          backdrop_path: d.backdrop_path || null,
          cast,
          watch_br
        };

        if (awards) movieObj.awards = awards;
        if (entry1001) {
          movieObj.in_1001 = true;
          movieObj.rank_1001 = entry1001.numero;
        }
        return movieObj;
      })
    );

    movies.push(...batch);
    const done = Math.min(i + BATCH_SIZE, targetIds.length);
    if (done % 50 === 0 || done === targetIds.length) {
      console.log(`  Progresso: ${done}/${targetIds.length}`);
    }
    await sleep(BATCH_DELAY_MS);
  }

  if (movies.length !== targetIds.length) {
    throw new Error(`Falha de integridade: esperados ${targetIds.length}, obtidos ${movies.length}.`);
  }

  const countryCount = {};
  const genreCount = {};
  let withFlatrate = 0;
  let withAnyStream = 0;
  let withoutAnyStream = 0;
  let withOscar = 0;
  let withCannes = 0;
  let withGoldenGlobe = 0;
  let withAnyAward = 0;

  for (const m of movies) {
    for (const c of m.origin_country) countryCount[c] = (countryCount[c] || 0) + 1;
    for (const g of m.genres) genreCount[g] = (genreCount[g] || 0) + 1;
    const hasFlat = m.watch_br.flatrate.length > 0;
    const hasAny = hasFlat || m.watch_br.free.length > 0 || m.watch_br.rent.length > 0 || m.watch_br.buy.length > 0;
    if (hasFlat) withFlatrate++;
    if (hasAny) withAnyStream++;
    else withoutAnyStream++;

    if (m.awards) {
      withAnyAward++;
      if (m.awards.oscar) withOscar++;
      if (m.awards.cannes) withCannes++;
      if (m.awards.golden_globe) withGoldenGlobe++;
    }
  }

  const topCountries = Object.entries(countryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const payload = {
    schemaVersion: 2,
    isDemo: false,
    source: 'tmdb_top_rated',
    updatedAt: new Date().toISOString(),
    totalMovies: movies.length,
    stats: {
      totalCountries: Object.keys(countryCount).length,
      totalGenres: Object.keys(genreCount).length,
      withFlatrateBr: withFlatrate,
      withAnyOptionBr: withAnyStream,
      withoutOptionBr: withoutAnyStream,
      minVoteCount: MIN_VOTE_COUNT,
      pagesFetched,
      duplicatesSkipped,
      lowVotesSkipped,
      providerCleanup: metrics,
      awards: {
        withAnyAward,
        withOscar,
        withCannes,
        withGoldenGlobe,
        oscarLoaded: oscarData.loaded,
        oscarMainOnly: OSCAR_MAIN_ONLY,
        oscarMaxCeremony: oscarData.maxCeremony || null,
        filmAwardsLoaded: filmAwardsData.loaded,
        cannesMaxYear: filmAwardsData.maxCannesYear || null,
        goldenGlobeMaxYear: filmAwardsData.maxGlobeYear || null,
        omdbFallbacksUsed
      },
      list1001: {
        csvLoaded: list1001.csvLoaded,
        totalInCsv: list1001.totalInCsv,
        resolvedInTmdb: list1001.resolvedCount,
        unmatched: list1001.unmatchedCount,
        inTop500: in1001Count
      }
    },
    movies
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(payload, null, 2), 'utf-8');

  console.log('\n4/4 Concluído com sucesso!');
  console.log(`Arquivo salvo: ${OUT_FILE}`);
  console.log(`Total de filmes mantidos: ${movies.length}`);
  console.log(`Principais países (sem perda): ${topCountries.map(([k, v]) => `${k}=${v}`).join(', ')}`);
  console.log(`Premiações no Top 500: ${withAnyAward} filmes (Oscar main=${OSCAR_MAIN_ONLY}: ${withOscar} | Cannes Comp. Oficial: ${withCannes} | Golden Globe cinema: ${withGoldenGlobe}${omdbFallbacksUsed ? ` | OMDb fallback: ${omdbFallbacksUsed}` : ''})`);
  if (list1001.csvLoaded) {
    console.log(`1001 Filmes (edição 2026) no Top 500: ${in1001Count} filmes.`);
  }
  console.log(`Com assinatura no BR: ${withFlatrate} | Com alguma opção (incl. aluguel/compra): ${withAnyStream} | Sem opção listada: ${withoutAnyStream}`);
  console.log(`Limpeza de provedores: ${metrics.channelsRemoved} Channel/Canal removidos, ${metrics.renamed} padronizados, ${metrics.deduped} duplicatas mescladas.`);
}

main().catch((err) => {
  console.error('Erro ao gerar top500.json:', err);
  process.exit(1);
});
