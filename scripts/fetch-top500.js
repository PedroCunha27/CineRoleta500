// scripts/fetch-top500.mjs
// Busca os 500 melhores filmes da TMDB (movie/top_rated) em pt-BR,
// coleta ranking (rank), diretor, elenco principal (4), imdb_id, países, gêneros e onde assistir no BR (JustWatch),
// aplica limpeza NÃO-DESTRUTIVA dos streamings e salva em data/top500.json.
//
// Requisitos: Node.js 20+ e variável de ambiente TMDB_API_KEY (v3 API Key ou v4 Read Access Token).
// Nunca coloque sua chave diretamente neste arquivo!

import fs from 'node:fs/promises';
import path from 'node:path';

const API_BASE = 'https://api.themoviedb.org/3';
const TARGET_COUNT = 500;
const MIN_VOTE_COUNT = 400; // mínimo de avaliações na TMDB para entrar no Top 500
const MAX_PAGES = 50; // margem de segurança para compensar duplicatas e filtro de votos mínimos
const BATCH_SIZE = 5;
const BATCH_DELAY_MS = 250;
const OUT_FILE = path.resolve(process.cwd(), 'data', 'top500.json');

const API_KEY = (process.env.TMDB_API_KEY || '').trim();
if (!API_KEY) {
  console.error('Erro: defina a variável de ambiente TMDB_API_KEY (ou o Secret TMDB_API_KEY no GitHub).');
  process.exit(1);
}

// Detecta automaticamente se é Read Access Token (v4, Bearer JWT) ou API Key (v3, query param)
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
  console.log(`1/3 Buscando lista dos ${TARGET_COUNT} melhores filmes (movie/top_rated)...`);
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
  console.log(`Encontrados ${targetIds.length} filmes únicos (com >= ${MIN_VOTE_COUNT} votos) em ${pagesFetched} páginas (${duplicatesSkipped} duplicatas e ${lowVotesSkipped} com menos de ${MIN_VOTE_COUNT} votos pulados). Buscando detalhes completos...`);

  const movies = [];
  const metrics = { channelsRemoved: 0, renamed: 0, deduped: 0 };

  for (let i = 0; i < targetIds.length; i += BATCH_SIZE) {
    const slice = targetIds.slice(i, i + BATCH_SIZE);
    const batch = await Promise.all(
      slice.map(async (id, offset) => {
        const rank = i + offset + 1;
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

        // Limpeza NÃO-DESTRUTIVA: nunca descartar o filme!
        const watch_br = {
          link: br.link || 'https://www.justwatch.com/br',
          flatrate: cleanBucket(br.flatrate, metrics),
          free: cleanBucket([...(br.free || []), ...(br.ads || [])], metrics),
          rent: cleanBucket(br.rent, metrics),
          buy: cleanBucket(br.buy, metrics)
        };

        const rawImdbId = String(d.external_ids?.imdb_id || d.imdb_id || '').trim();
        const imdbId = /^tt\d+$/i.test(rawImdbId) ? rawImdbId : null;

        const directorNames = Array.from(
          new Set(
            (d.credits?.crew || [])
              .filter((person) => person?.job === 'Director' && person?.name)
              .map((person) => String(person.name).trim())
              .filter(Boolean)
          )
        );
        const director = directorNames.length > 0 ? directorNames.join(', ') : null;

        const seenCast = new Set();
        const cast = [...(d.credits?.cast || [])]
          .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER))
          .filter((person) => {
            if (!person?.name) return false;
            const key = person.id ?? person.name;
            if (seenCast.has(key)) return false;
            seenCast.add(key);
            return true;
          })
          .slice(0, 4)
          .map((person) => ({
            id: person.id ?? null,
            name: person.name,
            character: person.character || '',
            profile_path: person.profile_path || null
          }));

        return {
          rank,
          id: d.id,
          imdb_id: imdbId,
          title: d.title || d.original_title,
          original_title: d.original_title || d.title,
          release_date: d.release_date || null,
          year: d.release_date ? Number(d.release_date.slice(0, 4)) : null,
          runtime: d.runtime || null,
          vote_average: Number((d.vote_average || 0).toFixed(1)),
          vote_count: d.vote_count || 0,
          origin_country: Array.from(new Set(originCountry.map((c) => String(c).toUpperCase()))),
          genres: Array.from(new Set((d.genres || []).map((g) => g.name).filter(Boolean))),
          overview,
          poster_path: d.poster_path || null,
          backdrop_path: d.backdrop_path || null,
          director,
          cast,
          watch_br
        };
      })
    );

    movies.push(...batch);
    const done = Math.min(i + BATCH_SIZE, targetIds.length);
    if (done % 50 === 0 || done === targetIds.length) {
      console.log(`  Progresso: ${done}/${targetIds.length}`);
    }
    await sleep(BATCH_DELAY_MS);
  }

  // Garante ordenação explícita pelo ranking TMDB
  movies.sort((a, b) => a.rank - b.rank);

  // Validação de integridade (não-destrutiva!)
  if (movies.length !== targetIds.length) {
    throw new Error(`Falha de integridade: esperados ${targetIds.length}, obtidos ${movies.length}.`);
  }
  const uniqueFinalIds = new Set(movies.map((m) => m.id));
  if (uniqueFinalIds.size !== movies.length) {
    throw new Error(`Falha de integridade: IDs duplicados detectados (${uniqueFinalIds.size}/${movies.length}).`);
  }

  const countryCount = {};
  const genreCount = {};
  let withFlatrate = 0;
  let withAnyStream = 0;
  let withoutAnyStream = 0;
  let withDirector = 0;
  let withImdbId = 0;
  let withCast4 = 0;

  for (const m of movies) {
    for (const c of m.origin_country) countryCount[c] = (countryCount[c] || 0) + 1;
    for (const g of m.genres) genreCount[g] = (genreCount[g] || 0) + 1;
    const hasFlat = m.watch_br.flatrate.length > 0;
    const hasAny = hasFlat || m.watch_br.free.length > 0 || m.watch_br.rent.length > 0 || m.watch_br.buy.length > 0;
    if (hasFlat) withFlatrate++;
    if (hasAny) withAnyStream++;
    else withoutAnyStream++;
    if (m.director) withDirector++;
    if (m.imdb_id) withImdbId++;
    if (m.cast.length === 4) withCast4++;
  }

  const topCountries = Object.entries(countryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const payload = {
    schemaVersion: 1,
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
      withDirector,
      withImdbId,
      withCast4,
      minVoteCount: MIN_VOTE_COUNT,
      pagesFetched,
      duplicatesSkipped,
      lowVotesSkipped,
      providerCleanup: metrics
    },
    movies
  };

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(payload, null, 2), 'utf-8');

  console.log('\n3/3 Concluído com sucesso!');
  console.log(`Arquivo salvo: ${OUT_FILE}`);
  console.log(`Total de filmes mantidos: ${movies.length}`);
  console.log(`Principais países (sem perda): ${topCountries.map(([k, v]) => `${k}=${v}`).join(', ')}`);
  console.log(`Com diretor: ${withDirector} | Com IMDb ID: ${withImdbId} | Com 4 atores no elenco: ${withCast4}`);
  console.log(`Com assinatura no BR: ${withFlatrate} | Com alguma opção (incl. aluguel/compra): ${withAnyStream} | Sem opção listada: ${withoutAnyStream}`);
  console.log(`Limpeza de provedores: ${metrics.channelsRemoved} Channel/Canal removidos, ${metrics.renamed} padronizados, ${metrics.deduped} duplicatas mescladas.`);
}

main().catch((err) => {
  console.error('Erro ao gerar top500.json:', err);
  process.exit(1);
});