import fs from 'node:fs/promises';

const INPUT_FILE = './data/1001-2026.json';
const REVIEW_FILE = './data/1001-revisar.json';
const SECRET = (process.env.TMDB_API_KEY || '').trim();

if (!SECRET) {
  console.error('Defina a variável de ambiente TMDB_API_KEY.');
  process.exit(1);
}

// Detecta automaticamente Read Access Token (JWT v4) ou API key (v3)
const isBearer = SECRET.startsWith('eyJ') || SECRET.split('.').length === 3;

const normalize = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tmdbSearch(titulo, ano, useYear = true) {
  const params = new URLSearchParams({
    query: String(titulo),
    language: 'pt-BR',
    include_adult: 'false',
    page: '1',
  });
  if (useYear && ano) params.set('primary_release_year', String(ano));
  if (!isBearer) params.set('api_key', SECRET);

  const url = `https://api.themoviedb.org/3/search/movie?${params}`;
  const headers = { accept: 'application/json' };
  if (isBearer) headers.Authorization = `Bearer ${SECRET}`;

  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers });
    if (res.status === 429) {
      const waitSec = Number(res.headers.get('retry-after')) || 2 * attempt;
      await sleep(waitSec * 1000);
      continue;
    }
    if (!res.ok) {
      throw new Error(`TMDB HTTP ${res.status} para "${titulo}" (${ano})`);
    }
    const data = await res.json();
    return data.results ?? [];
  }
  throw new Error(`Limite 429 persistente para "${titulo}" (${ano})`);
}

function pickBest(movie, results) {
  if (!results.length) return { best: null, confident: false, top3: [] };

  const target = normalize(movie.titulo);
  const targetYear = Number(movie.ano);

  const scored = results.map((r) => {
    const tLocal = normalize(r.title);
    const tOrig = normalize(r.original_title);
    const releaseYear = r.release_date ? Number(r.release_date.slice(0, 4)) : null;
    const yearDiff = releaseYear && targetYear ? Math.abs(releaseYear - targetYear) : 99;

    let score = 0;
    const exactTitle = Boolean(target) && (tLocal === target || tOrig === target);
    if (exactTitle) score += 100;
    else if (target && (tLocal.includes(target) || tOrig.includes(target))) score += 40;

    if (yearDiff === 0) score += 80;
    else if (yearDiff === 1) score += 45;
    else if (yearDiff === 2) score += 15;

    score += Math.min((r.popularity ?? 0) / 10, 10);
    if ((r.vote_count ?? 0) >= 50) score += 5;

    return { r, score, exactTitle, yearDiff, releaseYear };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const confident = top.exactTitle && top.yearDiff <= 1;

  return {
    best: top.r,
    confident,
    top3: scored.slice(0, 3).map(({ r, releaseYear, score }) => ({
      tmdb_id: r.id,
      title: r.title,
      original_title: r.original_title,
      release_year: releaseYear,
      popularity: r.popularity,
      score: Math.round(score * 10) / 10,
    })),
  };
}

const list = JSON.parse(await fs.readFile(INPUT_FILE, 'utf8'));
const toReview = [];

for (let i = 0; i < list.length; i++) {
  const item = list[i];
  if (item.tmdb_id) continue;

  let results = await tmdbSearch(item.titulo, item.ano, true);
  let { best, confident, top3 } = pickBest(item, results);

  if (!confident) {
    await sleep(60);
    const fallbackResults = await tmdbSearch(item.titulo, item.ano, false);
    const fallback = pickBest(item, fallbackResults);
    if (fallback.confident || !best) {
      best = fallback.best;
      confident = fallback.confident;
      top3 = fallback.top3;
    }
  }

  if (best && confident) {
    item.tmdb_id = best.id;
  } else {
    item.tmdb_id = null;
    toReview.push({
      numero: item.numero,
      titulo: item.titulo,
      ano: item.ano,
      motivo: best ? 'baixa_confianca' : 'nao_encontrado',
      candidatos: top3,
    });
  }

  if ((i + 1) % 50 === 0) {
    await fs.writeFile(INPUT_FILE, JSON.stringify(list, null, 2), 'utf8');
    console.log(`Progresso: ${i + 1}/${list.length}`);
  }
  await sleep(60);
}

await fs.writeFile(INPUT_FILE, JSON.stringify(list, null, 2), 'utf8');
await fs.writeFile(REVIEW_FILE, JSON.stringify(toReview, null, 2), 'utf8');

console.log(`Concluído! ${list.length - toReview.length} com tmdb_id, ${toReview.length} em ${REVIEW_FILE}.`);