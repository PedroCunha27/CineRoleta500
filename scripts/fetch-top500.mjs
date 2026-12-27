// scripts/fetch-top500.mjs
// Busca os 500 melhores filmes da TMDB (movie/top_rated) em pt-BR,
// coleta posição no ranking (rank), direção (directors), elenco principal (4),
// imdb_id, países, gêneros e onde assistir no BR (JustWatch),
// enriquece com premiações (Oscar, Competição Oficial de Cannes e Golden Globe - cinema),
// aplica limpeza NÃO-DESTRUTIVA dos streamings e salva em data/top500.json.
//
// Fontes de premiações:
// - Oscar: https://github.com/DLu/oscar_data (oscars.csv, BSD-2-Clause)
// - Cannes e Golden Globe (cinema): https://github.com/fluzao/film-awards-db (data/awards-db.csv, MIT)
// - Fallback opcional (filmes recentes sem registro no CSV do Oscar): OMDb API (Secret OMDB_API_KEY)
//
// Requisitos: Node.js 20+ e variável de ambiente TMDB_API_KEY (v3 API Key ou v4 Read Access Token).
// Nunca coloque chaves diretamente neste arquivo!

import fs from 'node:fs/promises';
import path from 'node:path';

const API_BASE = 'https://api.themoviedb.org/3';
const TARGET_COUNT = 500;
const MIN_VOTE_COUNT = 400;
const MAX_PAGES = 50;
const BATCH_SIZE = 5;
const BATCH_DELAY_MS = 250;
const OUT_FILE = path.resolve(process.cwd(), 'data', 'top500.json');

const OSCAR_CSV_URL = 'https://raw.githubusercontent.com/DLu/oscar_data/main/oscars.csv';
const FILM_AWARDS_CSV_URL = 'https://raw.githubusercontent.com/fluzao/film-awards-db/main/data/awards-db.csv';

const API_KEY = (process.env.TMDB_API_KEY || '').trim();
const OMDB_API_KEY = (process.env.OMDB_API_KEY || '').trim();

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

// ==================== PARSER CSV (ZERO DEPENDÊNCIAS, AUTO-DELIMITADOR) ====================
function detectDelimiter(headerLine) {
  let tabs = 0;
  let commas = 0;
  let inQuotes = false;
  for (let i = 0; i < headerLine.length; i++) {
    const ch = headerLine[i];
    if (ch === '"') {
      if (inQuotes && headerLine[i + 1] === '"') i++;
      else inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === '\t') tabs++;
      else if (ch === ',') commas++;
    }
  }
  return tabs > commas ? '\t' : ',';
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

// ==================== CARGA DE PREMIAÇÕES ====================
const EXCLUDED_OSCAR_CLASSES = new Set(['scitech', 'special']);
const CANNES_EXCLUDE_REGEX = /(un\s*certain\s*regard|out\s+of\s+competition|hors\s+comp|midnight|cannes\s+premiere|special\s+screening|short\s*film|\bshort\b|cam[eé]ra\s*d['’]?or|cin[eé]fondation|la\s+cinef|classics|critics['’]?\s*week|directors['’]?\s*fortnight|acid|l['’]?[oœ]eil)/i;

function normalizeImdbId(raw) {
  const id = String(raw || '').trim().toLowerCase();
  return /^tt\d+$/.test(id) ? id : null;
}

async function loadOscarMap() {
  const map = new Map();
  let maxCeremony = 0;
  let loaded = false;

  try {
    const text = await fetchText(OSCAR_CSV_URL, 'DLu/oscar_data');
    const { delimiter, items } = parseCsvRows(text);
    const delimLabel = delimiter === '\t' ? 'TAB' : 'vírgula';
    let rowsUsed = 0;

    for (const row of items) {
      const cls = String(row.Class || '').trim().toLowerCase();
      if (cls && EXCLUDED_OSCAR_CLASSES.has(cls)) continue;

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
    console.log(`  Oscar (DLu/oscar_data, delim=${delimLabel}): ${rowsUsed} linhas competitivas, ${map.size} filmes, até a ${maxCeremony}ª cerimônia.`);
    if (maxCeremony > 0 && maxCeremony < 98) {
      console.warn(`  Aviso: DLu/oscar_data está na ${maxCeremony}ª cerimônia (antes da 98ª de março/2026).`);
    }
  } catch (err) {
    console.warn(`  Aviso: falha ao baixar DLu/oscar_data (${err.message}).`);
  }

  return { map, loaded, maxCeremony };
}

async function loadFilmAwardsDbMaps() {
  const cannesMap = new Map(); // imdb_id -> { wins: number, years: Set<string> }
  const globeMap = new Map();  // imdb_id -> { wins: number, noms: number }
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

// Fallback opcional para filmes recentes que ainda não entraram no CSV do Oscar.
// Obs.: a string "Awards" da OMDb informa OU vitórias OU indicações do Oscar, nunca ambas juntas quando há vitória.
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
  console.log('1/4 Carregando bases de premiações (Oscar, Cannes e Golden Globe)...');
  const [oscarData, filmAwardsData] = await Promise.all([
    loadOscarMap(),
    loadFilmAwardsDbMaps()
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

        // Fallback opcional via OMDb apenas se OMDB_API_KEY estiver configurada e o filme recente não tiver Oscar no CSV
        if (OMDB_API_KEY && imdbId && (year || 0) >= 2025 && !awards?.oscar) {
          const omdbOscar = await fetchOmdbOscarFallback(imdbId);
          if (omdbOscar) {
            awards = { ...(awards || {}), oscar: omdbOscar };
            omdbFallbacksUsed += 1;
          }
        }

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
        oscarMaxCeremony: oscarData.maxCeremony || null,
        filmAwardsLoaded: filmAwardsData.loaded,
        cannesMaxYear: filmAwardsData.maxCannesYear || null,
        goldenGlobeMaxYear: filmAwardsData.maxGlobeYear || null,
        omdbFallbacksUsed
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
  console.log(`Premiações no Top 500: ${withAnyAward} filmes (Oscar: ${withOscar} | Cannes Comp. Oficial: ${withCannes} | Golden Globe cinema: ${withGoldenGlobe}${omdbFallbacksUsed ? ` | OMDb fallback: ${omdbFallbacksUsed}` : ''})`);
  console.log(`Com assinatura no BR: ${withFlatrate} | Com alguma opção (incl. aluguel/compra): ${withAnyStream} | Sem opção listada: ${withoutAnyStream}`);
  console.log(`Limpeza de provedores: ${metrics.channelsRemoved} Channel/Canal removidos, ${metrics.renamed} padronizados, ${metrics.deduped} duplicatas mescladas.`);
}

main().catch((err) => {
  console.error('Erro ao gerar top500.json:', err);
  process.exit(1);
});
