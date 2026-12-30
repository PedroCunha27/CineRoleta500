(() => {
  'use strict';

  const STATE_KEY = 'cinerolete500_state_v1';
  const CATALOG_CACHE_KEY = 'cinerolete500_catalog_cache_v1';

  // Imagens em alta resolução para celulares flagship (tamanhos oficiais da TMDB)
  const TMDB_IMG = {
    poster: 'https://image.tmdb.org/t/p/original',
    posterRoulette: 'https://image.tmdb.org/t/p/w780',
    posterSm: 'https://image.tmdb.org/t/p/w500',
    backdrop: 'https://image.tmdb.org/t/p/original',
    profile: 'https://image.tmdb.org/t/p/h632',
    logo: 'https://image.tmdb.org/t/p/original'
  };

  const FALLBACK_COUNTRIES_PT = {
    US: 'Estados Unidos', BR: 'Brasil', GB: 'Reino Unido', JP: 'Japão',
    KR: 'Coreia do Sul', FR: 'França', IT: 'Itália', DE: 'Alemanha',
    ES: 'Espanha', CA: 'Canadá', AU: 'Austrália', NZ: 'Nova Zelândia',
    IN: 'Índia', CN: 'China', HK: 'Hong Kong', TW: 'Taiwan',
    MX: 'México', AR: 'Argentina', CL: 'Chile', CO: 'Colômbia',
    SE: 'Suécia', NO: 'Noruega', DK: 'Dinamarca', FI: 'Finlândia',
    PL: 'Polônia', RU: 'Rússia', SU: 'União Soviética', IE: 'Irlanda',
    BE: 'Bélgica', NL: 'Países Baixos', CH: 'Suíça', AT: 'Áustria',
    PT: 'Portugal', TR: 'Turquia', IR: 'Irã', IL: 'Israel',
    LB: 'Líbano', ZA: 'África do Sul', CZ: 'República Tcheca', HU: 'Hungria'
  };

  const DEMO_CATALOG = {"schemaVersion": 2, "isDemo": true, "source": "demo_seed", "updatedAt": "2026-12-24T17:00:00Z", "note": "Catálogo inicial de demonstração (12 filmes reais verificados). Os streamings abaixo servem como exemplo da limpeza não-destrutiva. Execute o GitHub Action com sua chave TMDB para gerar o arquivo completo com os 500 filmes e disponibilidade real atualizada.", "totalMovies": 12, "movies": [{"id": 278, "rank": 1, "imdb_id": "tt0111161", "title": "Um Sonho de Liberdade", "original_title": "The Shawshank Redemption", "release_date": "1994-09-23", "year": 1994, "runtime": 142, "vote_average": 8.7, "vote_count": 31870, "origin_country": ["US"], "genres": ["Drama", "Crime"], "directors": ["Frank Darabont"], "overview": "Em 1946, o banqueiro Andy Dufresne é condenado injustamente pela morte da esposa e do amante dela. Na prisão de Shawshank, constrói uma amizade duradoura com Red e mantém viva a esperança de reconquistar a liberdade.", "poster_path": null, "backdrop_path": null, "accent": "#2d5a7b", "cast": [{"id": 504, "name": "Tim Robbins", "character": "Andy Dufresne", "profile_path": null}, {"id": 192, "name": "Morgan Freeman", "character": "Ellis Boyd 'Red' Redding", "profile_path": null}, {"id": 4029, "name": "Bob Gunton", "character": "Warden Norton", "profile_path": null}, {"id": null, "name": "William Sadler", "character": "Heywood", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 1899, "provider_name": "Max", "logo_path": null}, {"provider_id": 1796, "provider_name": "Max Amazon Channel", "logo_path": null}], "free": [], "rent": [{"provider_id": 2, "provider_name": "Apple TV", "logo_path": null}, {"provider_id": 3, "provider_name": "Google Play Movies", "logo_path": null}], "buy": [{"provider_id": 2, "provider_name": "Apple TV", "logo_path": null}]}}, {"id": 238, "rank": 2, "imdb_id": "tt0068646", "title": "O Poderoso Chefão", "original_title": "The Godfather", "release_date": "1972-03-14", "year": 1972, "runtime": 175, "vote_average": 8.7, "vote_count": 20500, "origin_country": ["US"], "genres": ["Drama", "Crime"], "directors": ["Francis Ford Coppola"], "overview": "O patriarca de uma dinastia mafiosa em Nova York transfere o controle de seu império clandestino para o filho relutante em meio a rivalidades sangrentas.", "poster_path": null, "backdrop_path": null, "accent": "#5a3228", "cast": [{"id": 3084, "name": "Marlon Brando", "character": "Vito Corleone", "profile_path": null}, {"id": 1158, "name": "Al Pacino", "character": "Michael Corleone", "profile_path": null}, {"id": 3085, "name": "James Caan", "character": "Sonny Corleone", "profile_path": null}, {"id": null, "name": "Richard S. Castellano", "character": "Pete Clemenza", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 8, "provider_name": "Netflix Standard with Ads", "logo_path": null}, {"provider_id": 8, "provider_name": "Netflix", "logo_path": null}, {"provider_id": 119, "provider_name": "Amazon Prime Video with Ads", "logo_path": null}, {"provider_id": 582, "provider_name": "Paramount+ Amazon Channel", "logo_path": null}], "free": [], "rent": [{"provider_id": 10, "provider_name": "Amazon Video", "logo_path": null}], "buy": []}}, {"id": 240, "rank": 3, "imdb_id": "tt0071562", "title": "O Poderoso Chefão: Parte II", "original_title": "The Godfather Part II", "release_date": "1974-12-20", "year": 1974, "runtime": 202, "vote_average": 8.6, "vote_count": 12400, "origin_country": ["US"], "genres": ["Drama", "Crime"], "directors": ["Francis Ford Coppola"], "overview": "A ascensão de Michael Corleone no comando dos negócios da família é contada em paralelo à juventude de Vito Corleone na Sicília e sua chegada aos Estados Unidos.", "poster_path": null, "backdrop_path": null, "accent": "#4d3a2c", "cast": [{"id": 1158, "name": "Al Pacino", "character": "Michael Corleone", "profile_path": null}, {"id": 380, "name": "Robert De Niro", "character": "Vito Corleone", "profile_path": null}, {"id": 3087, "name": "Robert Duvall", "character": "Tom Hagen", "profile_path": null}, {"id": null, "name": "Diane Keaton", "character": "Kay Adams Corleone", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [], "free": [], "rent": [{"provider_id": 2, "provider_name": "Apple TV", "logo_path": null}], "buy": [{"provider_id": 2, "provider_name": "Apple TV", "logo_path": null}]}}, {"id": 424, "rank": 4, "imdb_id": "tt0108052", "title": "A Lista de Schindler", "original_title": "Schindler's List", "release_date": "1993-12-15", "year": 1993, "runtime": 195, "vote_average": 8.6, "vote_count": 15800, "origin_country": ["US"], "genres": ["Drama", "História", "Guerra"], "directors": ["Steven Spielberg"], "overview": "Na Polônia ocupada durante a Segunda Guerra Mundial, o industrial Oskar Schindler passa a proteger seus trabalhadores judeus da perseguição nazista.", "poster_path": null, "backdrop_path": null, "accent": "#3a3f47", "cast": [{"id": 3896, "name": "Liam Neeson", "character": "Oskar Schindler", "profile_path": null}, {"id": 2282, "name": "Ben Kingsley", "character": "Itzhak Stern", "profile_path": null}, {"id": 5469, "name": "Ralph Fiennes", "character": "Amon Göth", "profile_path": null}, {"id": null, "name": "Caroline Goodall", "character": "Emilie Schindler", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 119, "provider_name": "Amazon Prime Video", "logo_path": null}, {"provider_id": 1796, "provider_name": "Telecine Amazon Channel", "logo_path": null}], "free": [], "rent": [], "buy": []}}, {"id": 389, "rank": 5, "imdb_id": "tt0050083", "title": "12 Homens e uma Sentença", "original_title": "12 Angry Men", "release_date": "1957-04-10", "year": 1957, "runtime": 96, "vote_average": 8.5, "vote_count": 8600, "origin_country": ["US"], "genres": ["Drama"], "directors": ["Sidney Lumet"], "overview": "Durante a deliberação de um julgamento por homicídio, um único jurado tenta convencer os outros onze a revisarem as provas antes de condenar o réu.", "poster_path": null, "backdrop_path": null, "accent": "#46515e", "cast": [{"id": 4958, "name": "Henry Fonda", "character": "Jurado nº 8", "profile_path": null}, {"id": 4961, "name": "Lee J. Cobb", "character": "Jurado nº 3", "profile_path": null}, {"id": 4959, "name": "Martin Balsam", "character": "Jurado nº 1", "profile_path": null}, {"id": null, "name": "John Fiedler", "character": "Jurado nº 2", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [], "free": [], "rent": [], "buy": []}}, {"id": 129, "rank": 6, "imdb_id": "tt0245429", "title": "A Viagem de Chihiro", "original_title": "千と千尋の神隠し", "release_date": "2001-07-20", "year": 2001, "runtime": 125, "vote_average": 8.5, "vote_count": 16500, "origin_country": ["JP"], "genres": ["Animação", "Família", "Fantasia"], "directors": ["Hayao Miyazaki"], "overview": "A jovem Chihiro entra em um mundo habitado por espíritos e deuses. Depois que seus pais são transformados em porcos, ela precisa encontrar coragem e trabalho para libertá-los.", "poster_path": null, "backdrop_path": null, "accent": "#1e6e78", "cast": [{"id": 19587, "name": "Rumi Hiiragi", "character": "Chihiro Ogino (voz)", "profile_path": null}, {"id": 19588, "name": "Miyu Irino", "character": "Haku (voz)", "profile_path": null}, {"id": 19589, "name": "Mari Natsuki", "character": "Yubaba (voz)", "profile_path": null}, {"id": null, "name": "Takashi Naito", "character": "Akio Ogino (voz)", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 8, "provider_name": "Netflix", "logo_path": null}, {"provider_id": 175, "provider_name": "Netflix Kids", "logo_path": null}], "free": [], "rent": [], "buy": []}}, {"id": 155, "rank": 7, "imdb_id": "tt0468569", "title": "Batman: O Cavaleiro das Trevas", "original_title": "The Dark Knight", "release_date": "2008-07-16", "year": 2008, "runtime": 152, "vote_average": 8.5, "vote_count": 32800, "origin_country": ["US", "GB"], "genres": ["Drama", "Ação", "Crime", "Thriller"], "directors": ["Christopher Nolan"], "overview": "Com a ajuda de Jim Gordon e Harvey Dent, Batman enfrenta o caos espalhado por Gotham pelo imprevisível Coringa.", "poster_path": null, "backdrop_path": null, "accent": "#1b334b", "cast": [{"id": 3894, "name": "Christian Bale", "character": "Bruce Wayne / Batman", "profile_path": null}, {"id": 1810, "name": "Heath Ledger", "character": "Coringa", "profile_path": null}, {"id": 6383, "name": "Aaron Eckhart", "character": "Harvey Dent", "profile_path": null}, {"id": null, "name": "Michael Caine", "character": "Alfred Pennyworth", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 1899, "provider_name": "Max", "logo_path": null}, {"provider_id": 1796, "provider_name": "Max Amazon Channel", "logo_path": null}], "free": [], "rent": [{"provider_id": 3, "provider_name": "Google Play Movies", "logo_path": null}], "buy": [{"provider_id": 2, "provider_name": "Apple TV", "logo_path": null}]}}, {"id": 496243, "rank": 8, "imdb_id": "tt6751668", "title": "Parasita", "original_title": "기생충", "release_date": "2019-05-30", "year": 2019, "runtime": 132, "vote_average": 8.5, "vote_count": 18200, "origin_country": ["KR"], "genres": ["Comédia", "Thriller", "Drama"], "directors": ["Bong Joon-ho"], "overview": "Desempregada, a família Ki-taek se infiltra aos poucos na rotina da rica família Park até que um incidente inesperado coloca os dois mundos em rota de colisão.", "poster_path": null, "backdrop_path": null, "accent": "#2d5241", "cast": [{"id": 20738, "name": "Song Kang-ho", "character": "Kim Ki-taek", "profile_path": null}, {"id": 115290, "name": "Lee Sun-kyun", "character": "Park Dong-ik", "profile_path": null}, {"id": 556435, "name": "Cho Yeo-jeong", "character": "Choi Yeon-gyo", "profile_path": null}, {"id": null, "name": "Choi Woo-shik", "character": "Kim Ki-woo", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 307, "provider_name": "Globoplay", "logo_path": null}, {"provider_id": 1796, "provider_name": "MUBI Amazon Channel", "logo_path": null}, {"provider_id": 11, "provider_name": "MUBI", "logo_path": null}], "free": [], "rent": [{"provider_id": 2, "provider_name": "Apple TV", "logo_path": null}], "buy": []}}, {"id": 598, "rank": 9, "imdb_id": "tt0317248", "title": "Cidade de Deus", "original_title": "Cidade de Deus", "release_date": "2002-08-30", "year": 2002, "runtime": 130, "vote_average": 8.4, "vote_count": 7300, "origin_country": ["BR"], "genres": ["Drama", "Crime"], "directors": ["Fernando Meirelles", "Kátia Lund"], "overview": "Do final dos anos 1960 ao início dos anos 1980, Buscapé cresce na Cidade de Deus e observa a escalada do crime organizado no Rio de Janeiro enquanto sonha em se tornar fotógrafo.", "poster_path": null, "backdrop_path": null, "accent": "#7c5321", "cast": [{"id": 8588, "name": "Alexandre Rodrigues", "character": "Buscapé", "profile_path": null}, {"id": 8589, "name": "Leandro Firmino", "character": "Zé Pequeno", "profile_path": null}, {"id": 8590, "name": "Phellipe Haagensen", "character": "Bené", "profile_path": null}, {"id": null, "name": "Alice Braga", "character": "Angélica", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 8, "provider_name": "Netflix", "logo_path": null}, {"provider_id": 307, "provider_name": "Globoplay", "logo_path": null}, {"provider_id": 1796, "provider_name": "Telecine Amazon Channel", "logo_path": null}], "free": [], "rent": [], "buy": []}}, {"id": 497, "rank": 10, "imdb_id": "tt0120689", "title": "À Espera de um Milagre", "original_title": "The Green Mile", "release_date": "1999-12-10", "year": 1999, "runtime": 189, "vote_average": 8.5, "vote_count": 17400, "origin_country": ["US"], "genres": ["Fantasia", "Drama", "Crime"], "directors": ["Frank Darabont"], "overview": "Nos anos 1930, o chefe dos guardas de um corredor da morte descobre que um dos prisioneiros condenados possui um dom extraordinário e misterioso.", "poster_path": null, "backdrop_path": null, "accent": "#2d4c3b", "cast": [{"id": 31, "name": "Tom Hanks", "character": "Paul Edgecomb", "profile_path": null}, {"id": 61981, "name": "Michael Clarke Duncan", "character": "John Coffey", "profile_path": null}, {"id": 4038, "name": "David Morse", "character": "Brutus 'Brutal' Howell", "profile_path": null}, {"id": null, "name": "Bonnie Hunt", "character": "Janice Edgecomb", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 337, "provider_name": "Disney Plus", "logo_path": null}], "free": [], "rent": [{"provider_id": 10, "provider_name": "Amazon Video", "logo_path": null}], "buy": []}}, {"id": 122, "rank": 11, "imdb_id": "tt0167260", "title": "O Senhor dos Anéis: O Retorno do Rei", "original_title": "The Lord of the Rings: The Return of the King", "release_date": "2003-12-17", "year": 2003, "runtime": 201, "vote_average": 8.5, "vote_count": 24100, "origin_country": ["NZ", "US"], "genres": ["Aventura", "Fantasia", "Ação"], "directors": ["Peter Jackson"], "overview": "Enquanto Frodo e Sam se aproximam da Montanha da Perdição para destruir o Um Anel, Aragorn reúne as forças da Terra-média na batalha decisiva em Gondor.", "poster_path": null, "backdrop_path": null, "accent": "#5f4926", "cast": [{"id": 109, "name": "Elijah Wood", "character": "Frodo Bolseiro", "profile_path": null}, {"id": 1327, "name": "Ian McKellen", "character": "Gandalf", "profile_path": null}, {"id": 110, "name": "Viggo Mortensen", "character": "Aragorn", "profile_path": null}, {"id": null, "name": "Sean Astin", "character": "Samwise Gamgee", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 1899, "provider_name": "HBO Max", "logo_path": null}, {"provider_id": 119, "provider_name": "Amazon Prime Video", "logo_path": null}], "free": [], "rent": [{"provider_id": 3, "provider_name": "Google Play Movies", "logo_path": null}], "buy": []}}, {"id": 680, "rank": 12, "imdb_id": "tt0110912", "title": "Pulp Fiction: Tempo de Violência", "original_title": "Pulp Fiction", "release_date": "1994-09-10", "year": 1994, "runtime": 154, "vote_average": 8.5, "vote_count": 27800, "origin_country": ["US"], "genres": ["Thriller", "Crime"], "directors": ["Quentin Tarantino"], "overview": "As vidas de dois matadores, um boxeador, a esposa de um mafioso e dois assaltantes se entrelaçam em histórias marcadas por humor ácido e reviravoltas.", "poster_path": null, "backdrop_path": null, "accent": "#762a34", "cast": [{"id": 8891, "name": "John Travolta", "character": "Vincent Vega", "profile_path": null}, {"id": 2231, "name": "Samuel L. Jackson", "character": "Jules Winnfield", "profile_path": null}, {"id": 139, "name": "Uma Thurman", "character": "Mia Wallace", "profile_path": null}, {"id": null, "name": "Bruce Willis", "character": "Butch Coolidge", "profile_path": null}], "watch_br": {"link": "https://www.justwatch.com/br", "flatrate": [{"provider_id": 350, "provider_name": "Apple TV Plus", "logo_path": null}], "free": [{"provider_id": 1999, "provider_name": "Mercado Play", "logo_path": null}], "rent": [], "buy": []}}]};

  const prefersReducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function prefersReducedMotion() {
    return Boolean(prefersReducedMotionQuery && prefersReducedMotionQuery.matches);
  }

  // ==================== UTILITÁRIOS DE PAÍS E TEXTO ====================
  let regionDisplay = null;
  try {
    regionDisplay = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
  } catch (_) {}

  function countryCodeToFlag(code) {
    if (!code || typeof code !== 'string' || code.length !== 2) return '🌍';
    const upper = code.toUpperCase();
    if (!/^[A-Z]{2}$/.test(upper)) return '🌍';
    return String.fromCodePoint(
      127397 + upper.charCodeAt(0),
      127397 + upper.charCodeAt(1)
    );
  }

  function getCountryNamePt(code) {
    if (!code) return 'Desconhecido';
    const upper = String(code).toUpperCase();
    if (FALLBACK_COUNTRIES_PT[upper]) return FALLBACK_COUNTRIES_PT[upper];
    if (regionDisplay) {
      try {
        const label = regionDisplay.of(upper);
        if (label) return label;
      } catch (_) {}
    }
    return upper;
  }

  function getMovieDecade(movie) {
    const y = Number(movie.year);
    if (!Number.isFinite(y) || y < 1880 || y > 2100) return null;
    return String(Math.floor(y / 10) * 10);
  }

  function formatDecadeLabel(decade) {
    return `Anos ${decade}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRuntime(minutes) {
    if (!minutes || minutes <= 0) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}min`;
    if (m === 0) return `${h}h`;
    return `${h}h ${String(m).padStart(2, '0')}min`;
  }

  function formatDatePt(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  function getInitials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getImdbUrl(movie) {
    return movie.imdb_id
      ? `https://www.imdb.com/title/${encodeURIComponent(movie.imdb_id)}/`
      : `https://www.imdb.com/find/?q=${encodeURIComponent(movie.original_title || movie.title || '')}`;
  }

  function triggerHaptic(pattern) {
    if (prefersReducedMotion()) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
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

  function cleanProviderBucket(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Map();
    for (const item of list) {
      const rawName = typeof item === 'string' ? item : item?.provider_name;
      const canonical = canonicalizeProviderName(rawName);
      if (!canonical) continue;
      const directUrl = (typeof item === 'object' && item)
        ? (item.url || item.deep_link || null)
        : null;
      if (!seen.has(canonical)) {
        seen.set(canonical, {
          provider_id: typeof item === 'object' ? (item.provider_id ?? null) : null,
          provider_name: canonical,
          logo_path: typeof item === 'object' ? (item.logo_path ?? null) : null,
          url: directUrl
        });
      } else {
        const cur = seen.get(canonical);
        if (!cur.logo_path && typeof item === 'object' && item.logo_path) {
          cur.logo_path = item.logo_path;
        }
        if (!cur.url && directUrl) {
          cur.url = directUrl;
        }
      }
    }
    return Array.from(seen.values());
  }

  function normalizeAwards(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const out = {};
    for (const key of ['oscar', 'cannes', 'golden_globe']) {
      const entry = raw[key];
      if (!entry || typeof entry !== 'object') continue;
      const wins = Math.max(0, Math.floor(Number(entry.wins) || 0));
      const noms = Math.max(0, Math.floor(Number(entry.noms) || 0));
      if (wins > 0 || noms > 0) {
        out[key] = { wins, noms };
      }
    }
    return Object.keys(out).length > 0 ? out : null;
  }
  
  function normalizeMovie(movie, index = 0) {
    const watch = movie.watch_br || {};
    const freeMerged = [
      ...(Array.isArray(watch.free) ? watch.free : []),
      ...(Array.isArray(watch.ads) ? watch.ads : [])
    ];
    const cleanWatch = {
      link: watch.link || 'https://www.justwatch.com/br',
      flatrate: cleanProviderBucket(watch.flatrate),
      free: cleanProviderBucket(freeMerged),
      rent: cleanProviderBucket(watch.rent),
      buy: cleanProviderBucket(watch.buy)
    };

    const originCountries = Array.isArray(movie.origin_country) && movie.origin_country.length > 0
      ? movie.origin_country.map((c) => String(c).toUpperCase())
      : (movie.production_countries || []).map((c) => String(c.iso_3166_1 || c).toUpperCase()).filter(Boolean);

    const genres = Array.isArray(movie.genres)
      ? movie.genres.map((g) => (typeof g === 'string' ? g : g.name)).filter(Boolean)
      : [];

    const rawDirectors = Array.isArray(movie.directors)
      ? movie.directors
      : (movie.director ? [movie.director] : []);
    const directors = Array.from(new Set(
      rawDirectors
        .map((d) => (typeof d === 'string' ? d : d?.name))
        .map((name) => String(name || '').trim())
        .filter(Boolean)
    ));

    const numericRank = Number(movie.rank);
    const rank = Number.isFinite(numericRank) && numericRank > 0
      ? Math.round(numericRank)
      : (index + 1);

    const year = movie.year || (movie.release_date ? Number(String(movie.release_date).slice(0, 4)) : null);

    const book1001Raw = Number(movie.book_1001_num);
    const book1001Num = Number.isFinite(book1001Raw) && book1001Raw > 0
      ? Math.round(book1001Raw)
      : null;

    // IMPORTANTE: nunca descartar o filme mesmo se watch_br ficar completamente vazio!
    return {
      ...movie,
      rank,
      directors,
      year,
      origin_country: Array.from(new Set(originCountries)),
      genres: Array.from(new Set(genres)),
      awards: normalizeAwards(movie.awards),
      in_1001_2026: Boolean(movie.in_1001_2026),
      book_1001_num: book1001Num,
      cast: Array.isArray(movie.cast) ? movie.cast.slice(0, 4) : [],
      watch_br: cleanWatch
    };
  }

  function getMovieProviders(movie, includeRentBuy) {
    const w = movie.watch_br || {};
    const names = new Set();
    for (const p of (w.flatrate || [])) names.add(p.provider_name);
    for (const p of (w.free || [])) names.add(p.provider_name);
    if (includeRentBuy) {
      for (const p of (w.rent || [])) names.add(p.provider_name);
      for (const p of (w.buy || [])) names.add(p.provider_name);
    }
    return names;
  }

  // ==================== ESTADO LOCAL (localStorage) ====================
  function createEmptyState() {
    return {
      watched: {},
      ignored: {},
      lastMovieId: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      return {
        watched: parsed && typeof parsed.watched === 'object' && parsed.watched ? parsed.watched : {},
        ignored: parsed && typeof parsed.ignored === 'object' && parsed.ignored ? parsed.ignored : {},
        lastMovieId: parsed?.lastMovieId ?? null
      };
    } catch (_) {
      return createEmptyState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (_) {
      showToast('Não foi possível salvar no aparelho (espaço insuficiente).');
    }
  }

  function buildSnapshot(movie, extra = {}) {
    return {
      id: movie.id,
      rank: movie.rank || null,
      imdb_id: movie.imdb_id || null,
      title: movie.title,
      original_title: movie.original_title || movie.title,
      year: movie.year || null,
      directors: movie.directors || [],
      poster_path: movie.poster_path || null,
      accent: movie.accent || null,
      vote_average: movie.vote_average ?? 0,
      origin_country: movie.origin_country || [],
      genres: movie.genres || [],
      markedAt: new Date().toISOString(),
      awards: normalizeAwards(movie.awards),
      in_1001_2026: Boolean(movie.in_1001_2026),
      book_1001_num: movie.book_1001_num || null,
      ...extra
    };
  }

  // ==================== VARIÁVEIS DE EXECUÇÃO ====================
  let state = loadState();
  let catalog = {
    isDemo: true,
    source: 'demo_seed',
    updatedAt: DEMO_CATALOG.updatedAt,
    movies: DEMO_CATALOG.movies.map(normalizeMovie)
  };
  let currentMovie = null;
  let activeView = 'sortear';
  let activeListTab = 'watched';
  let deferredInstallPrompt = null;
  let pendingImportPayload = null;
  let editingRatingMovieId = null;
  let toastTimer = null;
  let toastCountdownTimer = null;
  let spinAfterRatingClose = false;
  const AUTO_SPIN_DELAY_MS = 4000;

  // Estado da roleta visual
  let isSpinning = false;
  let isActionTransitioning = false;
  let filtersDirty = false;
  let spinRafId = null;
  let spinFinishCallback = null;
  let spinTickTimer = null;
  let actionExitTimer = null;
  let activeActionStamp = null;
  let activeReelIndex = 0;
  let activeReelItems = [];
  let resizeTimer = null;
  let singleFilmOnly = false;

  // Toggle "Apenas em algum streaming no Brasil" SEMPRE desligado por padrão!
  const filters = {
    onlyStreaming: false,
    includeRentBuy: false,
    only1001: false,
    providers: new Set(),
    genres: new Set(),
    countries: new Set(),
    decades: new Set()
  };

  const MULTI_FILTER_CONFIG = {
    provider: {
      filterProp: 'providers',
      chipGroup: 'Streaming',
      emptyLabel: 'Todos',
      pluralSuffix: 'selecionados',
      formatLabel: (v) => v,
      formatTrigger: (v) => v
    },
    genre: {
      filterProp: 'genres',
      chipGroup: 'Gênero',
      emptyLabel: 'Todos',
      pluralSuffix: 'selecionados',
      formatLabel: (v) => v,
      formatTrigger: (v) => v
    },
    country: {
      filterProp: 'countries',
      chipGroup: 'País',
      emptyLabel: 'Todos',
      pluralSuffix: 'selecionados',
      formatLabel: (code) => `${countryCodeToFlag(code)} ${getCountryNamePt(code)}`,
      formatTrigger: (code) => `${countryCodeToFlag(code)} ${getCountryNamePt(code)}`
    },
    decade: {
      filterProp: 'decades',
      chipGroup: 'Década',
      emptyLabel: 'Todas',
      pluralSuffix: 'selecionadas',
      formatLabel: formatDecadeLabel,
      formatTrigger: formatDecadeLabel
    }
  };

  const multiSearchQueries = {
    provider: '',
    genre: '',
    country: '',
    decade: ''
  };

  const latestEntriesByKey = {
    provider: [],
    genre: [],
    country: [],
    decade: []
  };

  // ==================== ELEMENTOS DO DOM ====================
  const el = {
    pendingSummary: document.getElementById('pendingSummary'),
    navWatchedCount: document.getElementById('navWatchedCount'),
    demoBanner: document.getElementById('demoBanner'),
    demoBannerCount: document.getElementById('demoBannerCount'),
    poolMatchPill: document.getElementById('poolMatchPill'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    toggleFiltersBtn: document.getElementById('toggleFiltersBtn'),
    filtersBody: document.getElementById('filtersBody'),
    filterOnlyStreaming: document.getElementById('filterOnlyStreaming'),
    filterIncludeRentBuy: document.getElementById('filterIncludeRentBuy'),
    filterOnly1001: document.getElementById('filterOnly1001'),
    filterOnly1001Count: document.getElementById('filterOnly1001Count'),
    catalog1001Count: document.getElementById('catalog1001Count'),
    activeFilterChips: document.getElementById('activeFilterChips'),
    rouletteViewport: document.getElementById('rouletteViewport'),
    rouletteMarker: document.getElementById('rouletteMarker'),
    rouletteTrack: document.getElementById('rouletteTrack'),
    rouletteEmpty: document.getElementById('rouletteEmpty'),
    rouletteSkipHint: document.getElementById('rouletteSkipHint'),
    rouletteHint: document.getElementById('rouletteHint'),
    spinBtn: document.getElementById('spinBtn'),
    spinBtnLabel: document.getElementById('spinBtnLabel'),
    movieStage: document.getElementById('movieStage'),
    tabWatched: document.getElementById('tabWatched'),
    tabIgnored: document.getElementById('tabIgnored'),
    countWatchedTab: document.getElementById('countWatchedTab'),
    countIgnoredTab: document.getElementById('countIgnoredTab'),
    listSearch: document.getElementById('listSearch'),
    listSort: document.getElementById('listSort'),
    listSortWrap: document.getElementById('listSortWrap'),
    myListContainer: document.getElementById('myListContainer'),
    catalogSource: document.getElementById('catalogSource'),
    catalogUpdated: document.getElementById('catalogUpdated'),
    catalogTotal: document.getElementById('catalogTotal'),
    catalogPending: document.getElementById('catalogPending'),
    catalogCoverage: document.getElementById('catalogCoverage'),
    catalogFlatrateCount: document.getElementById('catalogFlatrateCount'),
    backupWatched: document.getElementById('backupWatched'),
    backupRated: document.getElementById('backupRated'),
    backupIgnored: document.getElementById('backupIgnored'),
    exportBackupBtn: document.getElementById('exportBackupBtn'),
    importBackupInput: document.getElementById('importBackupInput'),
    resetDataBtn: document.getElementById('resetDataBtn'),
    backupFeedback: document.getElementById('backupFeedback'),
    shareAppBtn: document.getElementById('shareAppBtn'),
    copyLinkBtn: document.getElementById('copyLinkBtn'),
    installAppBtn: document.getElementById('installAppBtn'),
    iosInstallHint: document.getElementById('iosInstallHint'),
    shareFeedback: document.getElementById('shareFeedback'),
    ratingModal: document.getElementById('ratingModal'),
    ratingForm: document.getElementById('ratingForm'),
    ratingMovieLabel: document.getElementById('ratingMovieLabel'),
    ratingValueBadge: document.getElementById('ratingValueBadge'),
    ratingSlider: document.getElementById('ratingSlider'),
    ratingQuickGrid: document.getElementById('ratingQuickGrid'),
    closeRatingModal: document.getElementById('closeRatingModal'),
    clearRatingBtn: document.getElementById('clearRatingBtn'),
    importModal: document.getElementById('importModal'),
    importSummaryText: document.getElementById('importSummaryText'),
    importMergeBtn: document.getElementById('importMergeBtn'),
    importReplaceBtn: document.getElementById('importReplaceBtn'),
    importCancelBtn: document.getElementById('importCancelBtn'),
    closeImportModal: document.getElementById('closeImportModal'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage'),
    toastAction: document.getElementById('toastAction')
  };

  function getMsEls(key) {
    return {
      root: document.getElementById(`ms-${key}`),
      trigger: document.getElementById(`msTrigger-${key}`),
      value: document.getElementById(`msValue-${key}`),
      panel: document.getElementById(`msPanel-${key}`),
      count: document.getElementById(`msCount-${key}`),
      clear: document.getElementById(`msClear-${key}`),
      search: document.getElementById(`msSearch-${key}`),
      options: document.getElementById(`msOptions-${key}`),
      done: document.getElementById(`msDone-${key}`)
    };
  }

  function closeAllMultiSelects(exceptKey = null) {
    for (const key of Object.keys(MULTI_FILTER_CONFIG)) {
      if (key === exceptKey) continue;
      const ms = getMsEls(key);
      if (!ms.root) continue;
      ms.root.classList.remove('is-open');
      ms.trigger?.setAttribute('aria-expanded', 'false');
      if (ms.panel) ms.panel.hidden = true;
    }
  }

  // ==================== CARREGAMENTO DO CATÁLOGO ====================
  function applyCatalogData(data, sourceLabel = null) {
    if (!data || !Array.isArray(data.movies) || data.movies.length === 0) {
      throw new Error('Formato de catálogo inválido ou vazio.');
    }
    catalog = {
      isDemo: Boolean(data.isDemo),
      source: sourceLabel || data.source || (data.isDemo ? 'demo_seed' : 'top500.json'),
      updatedAt: data.updatedAt || null,
      movies: data.movies.map((m, i) => normalizeMovie(m, i))
    };
  }

  function normalizeTitleFor1001(str) {
    return String(str || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeTitleNoArticle1001(str) {
    return normalizeTitleFor1001(str)
      .replace(/^(the|a|an|o|os|as|um|uma|le|la|les|der|die|das|il|lo|el|los|las)\s+/, '')
      .trim();
  }

  async function fetchStaticCatalog() {
    const res = await fetch(`./data/top500.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function fetch1001Lookup() {
    if (window.location.protocol === 'file:') return null;
    try {
      const res = await fetch(`./data/1001-2026.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  function apply1001Lookup(raw) {
    if (!raw) return;

    const tmdbIds = new Set();
    const imdbIds = new Set();
    const byExact = new Map();
    const byNoArt = new Map();

    const addMap = (map, key, entry) => {
      if (!key) return;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(entry);
    };

    const items = Array.isArray(raw) ? raw : (Array.isArray(raw.items) ? raw.items : []);
    if (!Array.isArray(raw)) {
      if (Array.isArray(raw.tmdb_ids)) raw.tmdb_ids.forEach((id) => tmdbIds.add(String(id)));
      if (Array.isArray(raw.imdb_ids)) raw.imdb_ids.forEach((id) => imdbIds.add(String(id).toLowerCase()));
    }

    for (const row of items) {
      if (!row || typeof row !== 'object') continue;
      if (row.tmdb_id != null) tmdbIds.add(String(row.tmdb_id));
      if (row.imdb_id) imdbIds.add(String(row.imdb_id).toLowerCase());
      const ano = Number(row.ano ?? row.year);
      const numero = Number(row.numero ?? row.rank);
      const titulo = row.titulo ?? row.title ?? '';
      if (!titulo) continue;
      const entry = {
        ano: Number.isFinite(ano) ? ano : null,
        numero: Number.isFinite(numero) && numero > 0 ? Math.round(numero) : null
      };
      addMap(byExact, normalizeTitleFor1001(titulo), entry);
      addMap(byNoArt, normalizeTitleNoArticle1001(titulo), entry);
    }

    const matchByTitleYear = (movie, map, normFn) => {
      const yr = Number(movie.year);
      if (!Number.isFinite(yr)) return null;
      const cands = [movie.original_title, movie.title];
      for (const c of cands) {
        const key = normFn(c);
        const list = map.get(key);
        if (!list) continue;
        const found = list.find((it) => it.ano !== null && Math.abs(it.ano - yr) <= 1);
        if (found) return found;
      }
      return null;
    };

    for (const m of catalog.movies) {
      if (m.in_1001_2026) continue;
      if (tmdbIds.has(String(m.id)) || (m.imdb_id && imdbIds.has(String(m.imdb_id).toLowerCase()))) {
        m.in_1001_2026 = true;
        continue;
      }
      const hit = matchByTitleYear(m, byExact, normalizeTitleFor1001)
        || matchByTitleYear(m, byNoArt, normalizeTitleNoArticle1001);
      if (hit) {
        m.in_1001_2026 = true;
        if (!m.book_1001_num && hit.numero) m.book_1001_num = hit.numero;
      }
    }
  }

  async function initCatalog() {
    let cached = null;
    try {
      const rawCache = localStorage.getItem(CATALOG_CACHE_KEY);
      if (rawCache) cached = JSON.parse(rawCache);
    } catch (_) {}

    let loaded = false;
    if (window.location.protocol !== 'file:') {
      try {
        const remote = await fetchStaticCatalog();
        applyCatalogData(remote, remote.isDemo ? 'demo_seed' : 'top500.json');
        loaded = true;
        if (!remote.isDemo) {
          try {
            localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(remote));
          } catch (_) {}
        }
      } catch (_) {
        // Silenciosamente usa fallback se top500.json ainda não existir
      }
    }

    if (!loaded) {
      if (cached && Array.isArray(cached.movies) && cached.movies.length > 0) {
        applyCatalogData(cached, 'cache_local');
      } else {
        applyCatalogData(DEMO_CATALOG, 'demo_seed');
      }
    }

    const lookup1001 = await fetch1001Lookup();
    if (lookup1001) apply1001Lookup(lookup1001);
  }

  // ==================== FILTROS E POOL ====================
  function getPendingPool() {
    return catalog.movies.filter((m) => {
      const id = String(m.id);
      return !state.watched[id] && !state.ignored[id];
    });
  }

  function matchesFilters(movie, activeFilters, skipKey = null) {
    if (skipKey !== 'onlyStreaming' && activeFilters.onlyStreaming) {
      const provs = getMovieProviders(movie, activeFilters.includeRentBuy);
      if (provs.size === 0) return false;
    }
    if (skipKey !== 'only1001' && activeFilters.only1001) {
      if (!movie.in_1001_2026) return false;
    }
    if (skipKey !== 'provider' && activeFilters.providers.size > 0) {
      const provs = getMovieProviders(movie, activeFilters.includeRentBuy);
      let matched = false;
      for (const p of activeFilters.providers) {
        if (provs.has(p)) {
          matched = true;
          break;
        }
      }
      if (!matched) return false;
    }
    if (skipKey !== 'genre' && activeFilters.genres.size > 0) {
      if (!movie.genres.some((g) => activeFilters.genres.has(g))) return false;
    }
    if (skipKey !== 'country' && activeFilters.countries.size > 0) {
      if (!movie.origin_country.some((c) => activeFilters.countries.has(c))) return false;
    }
    if (skipKey !== 'decade' && activeFilters.decades.size > 0) {
      const dec = getMovieDecade(movie);
      if (!dec || !activeFilters.decades.has(dec)) return false;
    }
    return true;
  }

  function getFilteredPool() {
    return getPendingPool().filter((m) => matchesFilters(m, filters));
  }

  function hasOtherFilterActive(targetKey) {
    if (targetKey !== 'onlyStreaming' && filters.onlyStreaming) return true;
    if (targetKey !== 'only1001' && filters.only1001) return true;
    if (targetKey !== 'provider' && filters.providers.size > 0) return true;
    if (targetKey !== 'genre' && filters.genres.size > 0) return true;
    if (targetKey !== 'country' && filters.countries.size > 0) return true;
    if (targetKey !== 'decade' && filters.decades.size > 0) return true;
    return false;
  }

  function hasAnyFilterActive() {
    return Boolean(
      filters.onlyStreaming ||
      filters.only1001 ||
      filters.providers.size > 0 ||
      filters.genres.size > 0 ||
      filters.countries.size > 0 ||
      filters.decades.size > 0
    );
  }

  function renderMultiSelect(key, entries, anyOtherActive) {
    latestEntriesByKey[key] = entries;
    const cfg = MULTI_FILTER_CONFIG[key];
    const selectedSet = filters[cfg.filterProp];
    const ms = getMsEls(key);
    if (!ms.root || !ms.options) return;

    const selectedValues = Array.from(selectedSet);
    const selCount = selectedValues.length;

    if (selCount === 0) {
      ms.value.textContent = cfg.emptyLabel;
    } else if (selCount <= 2) {
      ms.value.textContent = selectedValues.map(cfg.formatTrigger).join(', ');
    } else {
      ms.value.textContent = `${selCount} ${cfg.pluralSuffix}`;
    }
    ms.root.classList.toggle('has-selection', selCount > 0);
    ms.count.textContent = selCount === 1
      ? (key === 'decade' ? '1 selecionada' : '1 selecionado')
      : `${selCount} ${cfg.pluralSuffix}`;
    ms.clear.hidden = selCount === 0;

    const prevScroll = ms.options.scrollTop;
    const searchTerm = (multiSearchQueries[key] || '').trim().toLowerCase();

    const visibleEntries = searchTerm
      ? entries.filter((entry) => cfg.formatLabel(entry.value).toLowerCase().includes(searchTerm))
      : entries;

    if (visibleEntries.length === 0) {
      ms.options.innerHTML = '<p class="multi-no-results">Nenhuma opção encontrada.</p>';
      return;
    }

    ms.options.innerHTML = visibleEntries.map((entry) => {
      const checked = selectedSet.has(entry.value);
      const disabled = entry.match === 0 && !checked;
      const countText = anyOtherActive ? `${entry.match} de ${entry.total}` : `${entry.total}`;
      const labelText = cfg.formatLabel(entry.value);
      const classes = ['multi-option'];
      if (checked) classes.push('is-checked');
      if (disabled) classes.push('is-disabled');

      return `
        <label class="${classes.join(' ')}">
          <input type="checkbox" data-ms-key="${escapeHtml(key)}" value="${escapeHtml(entry.value)}"${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}>
          <span class="multi-option-label" title="${escapeHtml(labelText)}">${escapeHtml(labelText)}</span>
          <span class="multi-option-count">${escapeHtml(countText)}</span>
        </label>
      `;
    }).join('');

    ms.options.scrollTop = prevScroll;
  }

  function renderActiveFilterChips() {
    const chips = [];
    for (const [key, cfg] of Object.entries(MULTI_FILTER_CONFIG)) {
      const selectedSet = filters[cfg.filterProp];
      for (const value of selectedSet) {
        chips.push(`
          <span class="active-chip">
            <span class="active-chip-group">${escapeHtml(cfg.chipGroup)}:</span>
            <span>${escapeHtml(cfg.formatTrigger(value))}</span>
            <button type="button" class="active-chip-remove" data-remove-key="${escapeHtml(key)}" data-remove-value="${escapeHtml(value)}" aria-label="Remover filtro ${escapeHtml(cfg.formatTrigger(value))}">✕</button>
          </span>
        `);
      }
    }

    if (el.filterOnly1001 && el.filterOnly1001Count) {
      const hasOther = hasOtherFilterActive('only1001');
      el.filterOnly1001Count.hidden = book1001Total === 0;
      el.filterOnly1001Count.textContent = hasOther
        ? `(${book1001Match} de ${book1001Total})`
        : `(${book1001Total})`;
      const disable1001 = book1001Total === 0 && !filters.only1001;
      el.filterOnly1001.disabled = disable1001;
      el.filterOnly1001.closest('.checkbox-inline')?.classList.toggle('is-disabled', disable1001);
    }
    
    if (filters.only1001) {
      chips.push(`
        <span class="active-chip active-chip-book">
          <span class="active-chip-group">Lista:</span>
          <span>1001 Filmes (2026)</span>
          <button type="button" class="active-chip-remove" data-remove-bool="only1001" aria-label="Remover filtro 1001 Filmes (2026)">✕</button>
        </span>
      `);
    }
    
    if (chips.length === 0) {
      el.activeFilterChips.hidden = true;
      el.activeFilterChips.innerHTML = '';
      return;
    }

    el.activeFilterChips.hidden = false;
    el.activeFilterChips.innerHTML = chips.join('');
    el.activeFilterChips.querySelectorAll('[data-remove-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.removeKey;
        const value = btn.dataset.removeValue;
        const cfg = MULTI_FILTER_CONFIG[key];
        if (!cfg) return;
        filters[cfg.filterProp].delete(value);
        handleFilterChange();
      });
    });
   
    el.activeFilterChips.querySelectorAll('[data-remove-bool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.removeBool === 'only1001') {
          filters.only1001 = false;
          if (el.filterOnly1001) el.filterOnly1001.checked = false;
          handleFilterChange();
        }
      });
    });
  }

  function syncSpinButtonState(filteredCount) {
    const busy = isSpinning || isActionTransitioning;
    el.spinBtn.disabled = filteredCount === 0 || busy;
    el.spinBtn.classList.toggle('is-spinning', isSpinning);
    el.spinBtn.classList.toggle('is-ready', !busy && filteredCount > 0 && filtersDirty);

    if (isSpinning) {
      el.spinBtnLabel.textContent = 'Girando…';
      el.rouletteHint.hidden = true;
      return;
    }

    if (filteredCount === 0) {
      el.spinBtnLabel.textContent = 'Girar roleta';
      el.rouletteHint.hidden = true;
      return;
    }

    if (filteredCount === 1) {
      el.spinBtnLabel.textContent = 'Mostrar único filme';
      if (filtersDirty) {
        el.rouletteHint.hidden = false;
        el.rouletteHint.textContent = 'Só sobrou 1 filme nos seus filtros — toque para exibir.';
      } else {
        el.rouletteHint.hidden = true;
      }
      return;
    }

    if (filtersDirty) {
      el.spinBtnLabel.textContent = `Girar roleta (${filteredCount})`;
      el.rouletteHint.hidden = false;
      el.rouletteHint.textContent = `Filtros atualizados — ${filteredCount} filmes prontos na esteira.`;
    } else {
      el.spinBtnLabel.textContent = currentMovie ? 'Girar outra vez' : 'Girar roleta';
      el.rouletteHint.hidden = true;
    }
  }

  function updateFiltersUI() {
    const pending = getPendingPool();
    const filtered = pending.filter((m) => matchesFilters(m, filters));

    const providerTotals = new Map();
    const providerMatches = new Map();
    const genreTotals = new Map();
    const genreMatches = new Map();
    const countryTotals = new Map();
    const countryMatches = new Map();
    const decadeTotals = new Map();
    const decadeMatches = new Map();

    for (const m of pending) {
      const provs = getMovieProviders(m, filters.includeRentBuy);
      const matchForProv = matchesFilters(m, filters, 'provider');
        if (m.in_1001_2026) {
        book1001Total += 1;
        if (matchesFilters(m, filters, 'only1001')) book1001Match += 1;
      }
      for (const p of provs) {
        providerTotals.set(p, (providerTotals.get(p) || 0) + 1);
        if (matchForProv) providerMatches.set(p, (providerMatches.get(p) || 0) + 1);
      }

      const matchForGenre = matchesFilters(m, filters, 'genre');
      for (const g of m.genres) {
        genreTotals.set(g, (genreTotals.get(g) || 0) + 1);
        if (matchForGenre) genreMatches.set(g, (genreMatches.get(g) || 0) + 1);
      }

      const matchForCountry = matchesFilters(m, filters, 'country');
      for (const c of m.origin_country) {
        countryTotals.set(c, (countryTotals.get(c) || 0) + 1);
        if (matchForCountry) countryMatches.set(c, (countryMatches.get(c) || 0) + 1);
      }

      const dec = getMovieDecade(m);
      if (dec) {
        const matchForDecade = matchesFilters(m, filters, 'decade');
        decadeTotals.set(dec, (decadeTotals.get(dec) || 0) + 1);
        if (matchForDecade) decadeMatches.set(dec, (decadeMatches.get(dec) || 0) + 1);
      }
    }

    const sortByCountThenName = (a, b, labelFn) => {
      if (b.match !== a.match) return b.match - a.match;
      if (b.total !== a.total) return b.total - a.total;
      return labelFn(a.value).localeCompare(labelFn(b.value), 'pt-BR');
    };

    const provEntries = Array.from(providerTotals.keys())
      .map((value) => ({ value, total: providerTotals.get(value), match: providerMatches.get(value) || 0 }))
      .sort((a, b) => sortByCountThenName(a, b, (v) => v));

    const genreEntries = Array.from(genreTotals.keys())
      .map((value) => ({ value, total: genreTotals.get(value), match: genreMatches.get(value) || 0 }))
      .sort((a, b) => sortByCountThenName(a, b, (v) => v));

    const countryEntries = Array.from(countryTotals.keys())
      .map((value) => ({ value, total: countryTotals.get(value), match: countryMatches.get(value) || 0 }))
      .sort((a, b) => sortByCountThenName(a, b, getCountryNamePt));

    const decadeEntries = Array.from(decadeTotals.keys())
      .map((value) => ({ value, total: decadeTotals.get(value), match: decadeMatches.get(value) || 0 }))
      .sort((a, b) => Number(b.value) - Number(a.value));

    renderMultiSelect('provider', provEntries, hasOtherFilterActive('provider'));
    renderMultiSelect('genre', genreEntries, hasOtherFilterActive('genre'));
    renderMultiSelect('country', countryEntries, hasOtherFilterActive('country'));
    renderMultiSelect('decade', decadeEntries, hasOtherFilterActive('decade'));
    renderActiveFilterChips();

    const matchLabel = hasAnyFilterActive()
      ? `${filtered.length} de ${pending.length} na roleta`
      : `${pending.length} ${pending.length === 1 ? 'filme na roleta' : 'filmes na roleta'}`;

    el.poolMatchPill.textContent = matchLabel;
    el.poolMatchPill.classList.toggle('is-empty', filtered.length === 0);
    el.clearFiltersBtn.hidden = !hasAnyFilterActive();
    syncSpinButtonState(filtered.length);

    return { pending, filtered };
  }

  // ==================== MOTOR DA ESTEIRA HORIZONTAL (ROLETA) ====================
  function getReelMetrics() {
    const firstCard = el.rouletteTrack.querySelector('.reel-card');
    const style = window.getComputedStyle(el.rouletteTrack);
    const gap = parseFloat(style.columnGap || style.gap) || 12;
    const cardW = firstCard ? firstCard.offsetWidth : 96;
    const viewportW = el.rouletteViewport.clientWidth;
    return {
      cardW,
      gap,
      step: cardW + gap,
      viewportW
    };
  }

  function getTrackOffsetForIndex(indexFloat) {
    const { cardW, step, viewportW } = getReelMetrics();
    return (viewportW / 2) - (indexFloat * step + cardW / 2);
  }

  function applyTrackOffset(tx) {
    el.rouletteTrack.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
  }

  function buildReelCardHtml(movie) {
    const accent = movie.accent || '#163b5c';
    const media = movie.poster_path
      ? `<img src="${TMDB_IMG.posterRoulette}${escapeHtml(movie.poster_path)}" alt="${escapeHtml(movie.title)}" class="reel-poster" decoding="async" loading="eager">`
      : `<div class="reel-fallback" style="--accent:${escapeHtml(accent)}">
           <span class="reel-fallback-rank">#${escapeHtml(movie.rank)}</span>
           <strong class="reel-fallback-title">${escapeHtml(movie.title)}</strong>
           <span class="reel-fallback-year">${movie.year || ''}</span>
         </div>`;
    const bookRibbon = movie.in_1001_2026
      ? `<span class="reel-1001-badge" title="1001 Filmes (2026)" aria-label="1001 Filmes (2026)">1001</span>`
      : '';
    return `<div class="reel-card" data-movie-id="${escapeHtml(movie.id)}">${media}${bookRibbon}</div>`;
  }
  
  function bindReelFallbacks() {
    el.rouletteTrack.querySelectorAll('.reel-poster').forEach((img) => {
      img.addEventListener('error', () => {
        const card = img.closest('.reel-card');
        const id = card?.getAttribute('data-movie-id');
        const movie = activeReelItems.find((m) => String(m.id) === String(id));
        const div = document.createElement('div');
        div.className = 'reel-fallback';
        div.style.setProperty('--accent', movie?.accent || '#163b5c');
        div.innerHTML = `
          <span class="reel-fallback-rank">#${escapeHtml(movie?.rank || '')}</span>
          <strong class="reel-fallback-title">${escapeHtml(movie?.title || '')}</strong>
          <span class="reel-fallback-year">${escapeHtml(movie?.year || '')}</span>
        `;
        img.replaceWith(div);
      }, { once: true });
    });
  }

  function pickRandomMovie(pool, excludeId = null) {
    if (pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const filtered = excludeId !== null
      ? pool.filter((m) => String(m.id) !== String(excludeId))
      : pool;
    const source = filtered.length > 0 ? filtered : pool;
    return source[Math.floor(Math.random() * source.length)];
  }

  // Monta sequência da esteira sem espaços vazios (mesmo com 2–5 filmes) e sem repetir vizinhos seguidos
  function buildReelSequence(pool, totalSlots, fixedPositions = {}) {
    const items = new Array(totalSlots);
    for (const [idxStr, movie] of Object.entries(fixedPositions)) {
      const idx = Number(idxStr);
      if (idx >= 0 && idx < totalSlots && movie) items[idx] = movie;
    }

    let deck = [];
    const refillDeck = () => {
      deck = pool.slice();
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    };

    for (let i = 0; i < totalSlots; i++) {
      if (items[i]) continue;
      const prev = i > 0 ? items[i - 1] : null;
      const next = i + 1 < totalSlots ? items[i + 1] : null;

      if (deck.length === 0) refillDeck();

      let pickIdx = deck.findIndex((m) =>
        (!prev || String(m.id) !== String(prev.id)) &&
        (!next || String(m.id) !== String(next.id))
      );
      if (pickIdx === -1) {
        pickIdx = deck.findIndex((m) => !prev || String(m.id) !== String(prev.id));
      }
      if (pickIdx === -1) pickIdx = 0;

      const [picked] = deck.splice(pickIdx, 1);
      items[i] = picked || pool[i % pool.length];
    }

    return items;
  }

  function renderIdleReel(pool, centerMovie = null, highlightWinner = true) {
    if (!pool || pool.length === 0) {
      activeReelItems = [];
      activeReelIndex = 0;
      el.rouletteTrack.innerHTML = '';
      el.rouletteEmpty.hidden = false;
      el.rouletteViewport.classList.add('is-empty');
      el.rouletteViewport.classList.remove('is-spinning', 'is-winner');
      return;
    }

    el.rouletteEmpty.hidden = true;
    el.rouletteViewport.classList.remove('is-empty', 'is-spinning');

    const totalSlots = pool.length === 1 ? 7 : 15;
    const centerIdx = Math.floor(totalSlots / 2);

    if (pool.length === 1) {
      // Exibe apenas o pôster único centralizado (ou repetido discretamente? Melhor único centralizado bem nítido!)
      activeReelItems = [pool[0]];
      activeReelIndex = 0;
      el.rouletteTrack.innerHTML = buildReelCardHtml(pool[0]);
    } else {
      const fixed = {};
      if (centerMovie) fixed[centerIdx] = centerMovie;
      activeReelItems = buildReelSequence(pool, totalSlots, fixed);
      activeReelIndex = centerIdx;
      el.rouletteTrack.innerHTML = activeReelItems.map(buildReelCardHtml).join('');
    }

    bindReelFallbacks();
    applyTrackOffset(getTrackOffsetForIndex(activeReelIndex));

    const cards = el.rouletteTrack.querySelectorAll('.reel-card');
    if (highlightWinner && cards[activeReelIndex]) {
      cards[activeReelIndex].classList.add('is-winner');
      el.rouletteViewport.classList.add('is-winner');
    } else {
      el.rouletteViewport.classList.remove('is-winner');
    }
  }

  function flashCenterTick() {
    el.rouletteMarker.classList.add('is-tick');
    if (spinTickTimer) clearTimeout(spinTickTimer);
    spinTickTimer = setTimeout(() => {
      el.rouletteMarker.classList.remove('is-tick');
    }, 65);
  }

function cancelPendingSpin() {
    if (spinRafId !== null) {
      cancelAnimationFrame(spinRafId);
      spinRafId = null;
    }
    if (actionExitTimer !== null) {
      clearTimeout(actionExitTimer);
      actionExitTimer = null;
    }
    if (spinTickTimer !== null) {
      clearTimeout(spinTickTimer);
      spinTickTimer = null;
    }
    clearActionStamp();
    clearToastCountdown();
    isSpinning = false;
    isActionTransitioning = false;
    spinFinishCallback = null;
    el.rouletteViewport.classList.remove('is-spinning');
    el.rouletteMarker.classList.remove('is-tick');
    el.rouletteSkipHint.hidden = true;
  }

  function scrollToRouletteAndSpin() {
    el.rouletteViewport.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center'
    });
    startRouletteSpin('express');
  }

  function finishSpinImmediately() {
    if (typeof spinFinishCallback === 'function') {
      const fn = spinFinishCallback;
      spinFinishCallback = null;
      fn();
    }
  }

  function startRouletteSpin(mode = 'full') {
    if (isSpinning) return;
    const { filtered } = updateFiltersUI();

    if (filtered.length === 0) {
      currentMovie = null;
      singleFilmOnly = false;
      filtersDirty = false;
      renderIdleReel([]);
      renderMovieCard(null);
      updateFiltersUI();
      return;
    }

    // Caso extremo: apenas 1 filme sobrando nos filtros — exibe direto sem girar à toa
    if (filtered.length === 1) {
      const onlyMovie = filtered[0];
      currentMovie = onlyMovie;
      singleFilmOnly = true;
      filtersDirty = false;
      state.lastMovieId = onlyMovie.id;
      saveState();
      renderIdleReel(filtered, onlyMovie, true);
      renderMovieCard(onlyMovie, { reveal: true, singleBanner: true });
      triggerHaptic([18, 40, 24]);
      updateFiltersUI();
      return;
    }

    singleFilmOnly = false;
    filtersDirty = false;

    const winner = pickRandomMovie(filtered, currentMovie?.id ?? null);
    const prevMovie = currentMovie && filtered.some((m) => String(m.id) === String(currentMovie.id))
      ? currentMovie
      : pickRandomMovie(filtered, winner.id);

    // Respeita prefers-reduced-motion trocando giro por transição suave de opacidade
    if (prefersReducedMotion()) {
      currentMovie = winner;
      state.lastMovieId = winner.id;
      saveState();
      renderIdleReel(filtered, winner, true);
      renderMovieCard(winner, { reveal: true });
      updateFiltersUI();
      return;
    }

    const isExpress = mode === 'express';
    const startIndex = 4;
    const steps = isExpress ? 13 : 24;
    const winnerIndex = startIndex + steps;
    const trailingSlots = 6;
    const totalSlots = winnerIndex + trailingSlots + 1;
    const duration = isExpress ? 1200 : 2700;
    const overshootSteps = isExpress ? 0 : 0.22;

    activeReelItems = buildReelSequence(filtered, totalSlots, {
      [startIndex]: prevMovie,
      [winnerIndex]: winner
    });
    activeReelIndex = winnerIndex;

    el.rouletteEmpty.hidden = true;
    el.rouletteViewport.classList.remove('is-empty', 'is-winner', 'is-preview-refresh');
    el.rouletteViewport.classList.add('is-spinning');
    el.rouletteTrack.innerHTML = activeReelItems.map(buildReelCardHtml).join('');
    bindReelFallbacks();

    // Atenua card atual enquanto a esteira gira (revelação em camadas!)
    const existingHero = el.movieStage.querySelector('.movie-hero');
    if (existingHero && !existingHero.classList.contains('is-exiting')) {
      existingHero.classList.remove('is-revealing');
      existingHero.classList.add('is-waiting');
    }

    const startOffset = getTrackOffsetForIndex(startIndex);
    applyTrackOffset(startOffset);

    isSpinning = true;
    el.rouletteSkipHint.hidden = false;
    syncSpinButtonState(filtered.length);

    const startTime = performance.now();
    let lastTickIndex = startIndex;
    let lastVibeMs = 0;

    const completeSpin = () => {
      if (spinRafId !== null) {
        cancelAnimationFrame(spinRafId);
        spinRafId = null;
      }
      isSpinning = false;
      spinFinishCallback = null;

      const finalOffset = getTrackOffsetForIndex(winnerIndex);
      applyTrackOffset(finalOffset);

      el.rouletteViewport.classList.remove('is-spinning');
      el.rouletteViewport.classList.add('is-winner');
      el.rouletteMarker.classList.remove('is-tick');
      el.rouletteSkipHint.hidden = true;

      const cards = el.rouletteTrack.querySelectorAll('.reel-card');
      cards.forEach((c) => c.classList.remove('is-winner'));
      if (cards[winnerIndex]) cards[winnerIndex].classList.add('is-winner');

      triggerHaptic([20, 45, 30]);

      currentMovie = winner;
      state.lastMovieId = winner.id;
      saveState();

      renderMovieCard(winner, { reveal: true });
      updateFiltersUI();
    };

    spinFinishCallback = completeSpin;

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, Math.max(0, elapsed / duration));

      // Curva de atrito realista com freada dramática e micro-passagem no vizinho (full)
      const exponent = isExpress ? 3.2 : 3.4;
      let progress = 1 - Math.pow(1 - t, exponent);
      if (overshootSteps > 0 && t > 0.74) {
        const u = (t - 0.74) / 0.26;
        progress += Math.pow(Math.sin(Math.PI * u), 2) * (overshootSteps / steps);
      }

      const indexPos = startIndex + progress * steps;
      applyTrackOffset(getTrackOffsetForIndex(indexPos));

      const crossedIndex = Math.round(indexPos);
      if (crossedIndex !== lastTickIndex) {
        lastTickIndex = crossedIndex;
        flashCenterTick();
        if (now - lastVibeMs >= 42) {
          lastVibeMs = now;
          triggerHaptic(10);
        }
      }

      if (t < 1) {
        spinRafId = requestAnimationFrame(tick);
      } else {
        completeSpin();
      }
    };

    spinRafId = requestAnimationFrame(tick);
  }

  // Mudança de filtro: NÃO sorteia automaticamente; atualiza contador vivo, prévia e faz botão pulsar
  function handleFilterChange() {
    if (isSpinning) finishSpinImmediately();

    const { filtered } = updateFiltersUI();
    singleFilmOnly = false;

    if (filtered.length === 0) {
      filtersDirty = false;
      currentMovie = null;
      renderIdleReel([]);
      renderMovieCard(null);
      syncSpinButtonState(0);
      return;
    }

    filtersDirty = true;

    // Atualiza discretamente as capas da faixa em preparação
    el.rouletteViewport.classList.add('is-preview-refresh');
    setTimeout(() => {
      renderIdleReel(filtered, null, false);
      el.rouletteViewport.classList.remove('is-preview-refresh');
    }, 100);

    // Se havia um estado vazio na tela, mostra novamente o filme atual ou avisa que basta girar
    if (!currentMovie) {
      const preview = filtered[0];
      el.movieStage.innerHTML = `
        <div class="empty-state">
          <h2>${filtered.length === 1 ? 'Só sobrou 1 filme nos seus filtros!' : `${filtered.length} filmes prontos na roleta`}</h2>
          <p>${filtered.length === 1 ? 'Toque em <strong>Mostrar único filme</strong> para abrir direto.' : 'Combine os filtros à vontade e toque em <strong>Girar roleta</strong> quando quiser sortear.'}</p>
          <button type="button" class="btn-primary" id="emptyReadySpinBtn">${filtered.length === 1 ? 'Mostrar único filme' : 'Girar roleta'}</button>
        </div>
      `;
      document.getElementById('emptyReadySpinBtn')?.addEventListener('click', () => startRouletteSpin('full'));
      syncSpinButtonState(filtered.length);
      return;
    }

    // Atualiza apenas o selo de aviso no card se o filme exibido saiu do filtro atual
    const stillMatches = filtered.some((m) => String(m.id) === String(currentMovie.id));
    renderMovieCard(currentMovie, { reveal: false, staleFilter: !stillMatches });
    syncSpinButtonState(filtered.length);
  }

  // ==================== HEADER E RENDERIZAÇÃO DO FILME ====================
  function updateHeaderCounters() {
    const pending = getPendingPool();
    const watchedCount = Object.keys(state.watched).length;
    const ignoredCount = Object.keys(state.ignored).length;

    el.pendingSummary.textContent = `${pending.length} na roleta`;
    el.navWatchedCount.textContent = String(watchedCount);
    el.countWatchedTab.textContent = String(watchedCount);
    el.countIgnoredTab.textContent = String(ignoredCount);

    el.demoBanner.hidden = !catalog.isDemo;
    el.demoBannerCount.textContent = String(catalog.movies.length);
  }

  function scoreColor(percent) {
    if (percent >= 70) return '#21d07a';
    if (percent >= 40) return '#d2d531';
    return '#db2360';
  }

  function scoreTrackColor(percent) {
    if (percent >= 70) return '#204529';
    if (percent >= 40) return '#423d0f';
    return '#571435';
  }

  function renderUserScoreSvg(voteAverage) {
    const score = Number(voteAverage) || 0;
    const pct = Math.max(0, Math.min(100, Math.round(score * 10)));
    const r = 24;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - pct / 100);
    const stroke = scoreColor(pct);
    const track = scoreTrackColor(pct);

    return `
      <div class="user-score" title="Nota TMDB: ${score.toFixed(1)} / 10">
        <div class="score-ring" aria-label="User Score ${pct} por cento">
          <svg viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="${r}" fill="none" stroke="${track}" stroke-width="5"/>
            <circle cx="30" cy="30" r="${r}" fill="none" stroke="${stroke}" stroke-width="5"
              stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
          </svg>
          <span class="score-ring-text">${pct}<sup>%</sup></span>
        </div>
        <div class="score-label">
          User Score
          <span class="score-sub">TMDB ${score.toFixed(1)}/10</span>
        </div>
      </div>
    `;
  }

  function isSafeHttpUrl(url) {
    try {
      const parsed = new URL(String(url));
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function getProviderLink(provider, movie) {
    // 1. Se o JSON já trouxer deep link direto (ex.: API externa futura), usa ele
    const direct = provider?.url || provider?.deep_link;
    if (direct && isSafeHttpUrl(direct)) {
      return { url: direct, kind: 'direct' };
    }

    // 2. Caso contrário, busca direta pelo título no site/app oficial da plataforma (BR)
    const ptTitle = String(movie?.title || movie?.original_title || '').trim();
    const origTitle = String(movie?.original_title || movie?.title || '').trim();
    const qPt = encodeURIComponent(ptTitle);
    const qOrig = encodeURIComponent(origTitle);
    const pid = Number(provider?.provider_id);
    const name = String(provider?.provider_name || '').toLowerCase();

    if (ptTitle) {
      if (pid === 8 || name.includes('netflix')) {
        return { url: `https://www.netflix.com/search?q=${qPt}`, kind: 'search' };
      }
      if (pid === 119 || pid === 10 || name.includes('prime video') || name.includes('amazon video')) {
        return { url: `https://www.primevideo.com/search/?phrase=${qPt}`, kind: 'search' };
      }
      if (pid === 350 || pid === 2 || name.includes('apple tv')) {
        return { url: `https://tv.apple.com/br/search?term=${qPt}`, kind: 'search' };
      }
      if (pid === 307 || name.includes('globoplay')) {
        return { url: `https://globoplay.globo.com/busca/?q=${qPt}`, kind: 'search' };
      }
      if (pid === 11 || name.includes('mubi')) {
        return { url: `https://mubi.com/pt/search/films?query=${qOrig}`, kind: 'search' };
      }
      if (pid === 531 || name.includes('paramount')) {
        return { url: `https://www.paramountplus.com/br/search/?q=${qPt}`, kind: 'search' };
      }
      if (pid === 283 || name.includes('crunchyroll')) {
        return { url: `https://www.crunchyroll.com/search?q=${qPt}`, kind: 'search' };
      }
      if (pid === 1899 || name.includes('hbo max') || name === 'max') {
        return { url: `https://play.max.com/search?q=${qPt}`, kind: 'search' };
      }
      if (pid === 337 || name.includes('disney')) {
        return { url: `https://www.disneyplus.com/pt-br/search?q=${qPt}`, kind: 'search' };
      }
      if (pid === 538 || name === 'plex') {
        return { url: `https://watch.plex.tv/search?query=${qOrig}`, kind: 'search' };
      }
      if (pid === 47 || name.includes('looke')) {
        return { url: `https://www.looke.com.br/search/${qPt}`, kind: 'search' };
      }
      if (pid === 2302 || name.includes('mercado play')) {
        return { url: `https://play.mercadolivre.com.br/busca/${qPt}`, kind: 'search' };
      }
      if (pid === 484 || pid === 167 || name.includes('claro')) {
        return { url: `https://www.clarotvmais.com.br/busca?q=${qPt}`, kind: 'search' };
      }
    }

    // 3. Fallback: página do filme no TMDB/JustWatch com todos os botões de redirecionamento
    const fallback = movie?.watch_br?.link;
    if (fallback && isSafeHttpUrl(fallback)) {
      return { url: fallback, kind: 'justwatch' };
    }
    return { url: 'https://www.justwatch.com/br', kind: 'justwatch' };
  }

  function renderProviderGroup(label, providers, movie) {
    if (!providers || providers.length === 0) return '';
    const pills = providers.map((p) => {
      const logoHtml = p.logo_path
        ? `<img src="${TMDB_IMG.logo}${escapeHtml(p.logo_path)}" alt="" class="provider-logo" loading="lazy">`
        : '';
      const linkInfo = getProviderLink(p, movie);
      const titleAttr = linkInfo.kind === 'direct'
        ? `Abrir "${movie?.title || 'filme'}" em ${p.provider_name}`
        : linkInfo.kind === 'search'
          ? `Buscar "${movie?.title || 'filme'}" em ${p.provider_name}`
          : `Ver opções de ${p.provider_name} no JustWatch`;
      return `<a href="${escapeHtml(linkInfo.url)}" target="_blank" rel="noopener noreferrer" class="provider-pill is-link${p.logo_path ? '' : ' no-logo'}" title="${escapeHtml(titleAttr)}">${logoHtml}<span>${escapeHtml(p.provider_name)}</span><span class="provider-ext-arrow" aria-hidden="true">↗</span></a>`;
    }).join('');
    return `
      <div class="watch-group">
        <span class="watch-group-label">${label}</span>
        <div class="watch-group-pills">${pills}</div>
      </div>
    `;
  }

  function renderCastSection(cast) {
    if (!cast || cast.length === 0) return '';
    const items = cast.slice(0, 4).map((person) => {
      const avatar = person.profile_path
        ? `<img src="${TMDB_IMG.profile}${escapeHtml(person.profile_path)}" alt="${escapeHtml(person.name)}" class="cast-avatar" loading="lazy" data-fallback-initials="${escapeHtml(getInitials(person.name))}">`
        : `<div class="cast-initials" aria-hidden="true">${escapeHtml(getInitials(person.name))}</div>`;
      return `
        <div class="cast-item">
          ${avatar}
          <div class="cast-text">
            <span class="cast-name" title="${escapeHtml(person.name)}">${escapeHtml(person.name)}</span>
            ${person.character ? `<span class="cast-char" title="${escapeHtml(person.character)}">${escapeHtml(person.character)}</span>` : ''}
          </div>
        </div>
      `;
    }).join('');
    return `
      <div>
        <h3 class="block-label">Elenco principal</h3>
        <div class="cast-row">${items}</div>
      </div>
    `;
  }

  function renderAwardsSection(awards) {
    const a = normalizeAwards(awards);
    if (!a) return '';

    const badges = [];

    if (a.oscar) {
      const { wins, noms } = a.oscar;
      let text = '';
      if (wins > 0 && noms > 0) {
        text = `Oscar: ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'} · ${noms} ${noms === 1 ? 'indicação' : 'indicações'}`;
      } else if (wins > 0) {
        text = `Oscar: ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'}`;
      } else {
        text = `Oscar: ${noms} ${noms === 1 ? 'indicação' : 'indicações'}`;
      }
      const title = `Oscar (categorias principais, incl. Melhor Elenco) — ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'} e ${noms} ${noms === 1 ? 'indicação' : 'indicações'}`;
      badges.push(`
        <span class="award-badge is-oscar" title="${escapeHtml(title)}">
          <img src="./icons/awards/oscar.svg" alt="" class="award-icon" width="18" height="18" loading="lazy">
          <span>${escapeHtml(text)}</span>
        </span>
      `);
    }

    if (a.cannes) {
      const { wins, noms } = a.cannes;
      const text = wins > 0
        ? `Cannes: ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'}`
        : `Cannes: ${noms} ${noms === 1 ? 'seleção' : 'seleções'}`;
      const title = `Festival de Cannes — ${wins} ${wins === 1 ? 'prêmio oficial' : 'prêmios oficiais'}, ${noms} ${noms === 1 ? 'participação' : 'participações'}`;
      badges.push(`
        <span class="award-badge is-cannes" title="${escapeHtml(title)}">
          <img src="./icons/awards/cannes.svg" alt="" class="award-icon" width="18" height="18" loading="lazy">
          <span>${escapeHtml(text)}</span>
        </span>
      `);
    }

    if (a.golden_globe) {
      const { wins, noms } = a.golden_globe;
      let text = '';
      if (wins > 0 && noms > 0) {
        text = `Golden Globe: ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'} · ${noms} ${noms === 1 ? 'indicação' : 'indicações'}`;
      } else if (wins > 0) {
        text = `Golden Globe: ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'}`;
      } else {
        text = `Golden Globe: ${noms} ${noms === 1 ? 'indicação' : 'indicações'}`;
      }
      const title = `Golden Globe (cinema) — ${wins} ${wins === 1 ? 'prêmio' : 'prêmios'} e ${noms} ${noms === 1 ? 'indicação' : 'indicações'}`;
      badges.push(`
        <span class="award-badge is-globe" title="${escapeHtml(title)}">
          <img src="./icons/awards/golden-globe.svg" alt="" class="award-icon" width="18" height="18" loading="lazy">
          <span>${escapeHtml(text)}</span>
        </span>
      `);
    }

    return `<div class="awards-row" aria-label="Premiações">${badges.join('')}</div>`;
  }
  
  function renderMovieCard(movie, options = {}) {
    const { reveal = false, singleBanner = false, staleFilter = false } = options;

    if (!movie) {
      const pendingCount = getPendingPool().length;
      if (pendingCount === 0) {
        el.movieStage.innerHTML = `
          <div class="empty-state">
            <h2>Todos os filmes já foram avaliados!</h2>
            <p>Você marcou todos os filmes do catálogo atual como assistidos ou ignorados. Acesse <strong>Minha Lista</strong> para revisar ou restaurar algum título.</p>
            <button type="button" class="btn-primary" id="emptyGoListBtn">Ir para Minha Lista</button>
          </div>
        `;
        document.getElementById('emptyGoListBtn')?.addEventListener('click', () => navigateTo('lista'));
      } else {
        el.movieStage.innerHTML = `
          <div class="empty-state">
            <h2>Nenhum filme na roleta combina com esses filtros</h2>
            <p>Tente remover um dos filtros ativos ou incluir aluguel e compra para ampliar a roleta.</p>
            <button type="button" class="btn-primary" id="emptyClearFiltersBtn">Limpar filtros</button>
          </div>
        `;
        document.getElementById('emptyClearFiltersBtn')?.addEventListener('click', resetFilters);
      }
      return;
    }

    const accent = movie.accent || '#163b5c';
    const backdropStyle = movie.backdrop_path
      ? `background-image: url('${TMDB_IMG.backdrop}${escapeHtml(movie.backdrop_path)}');`
      : `background: radial-gradient(circle at 75% 25%, ${accent}, #091d31 68%);`;

    const posterHtml = movie.poster_path
      ? `<img src="${TMDB_IMG.poster}${escapeHtml(movie.poster_path)}" alt="Pôster de ${escapeHtml(movie.title)}" class="hero-poster" loading="eager">`
      : `<div class="poster-fallback" style="--accent:${escapeHtml(accent)}">
           <span class="poster-fallback-mark">CineRoleta 500</span>
           <strong class="poster-fallback-title">${escapeHtml(movie.title)}</strong>
           <span class="poster-fallback-year">${movie.year || ''}</span>
         </div>`;

    const countriesHtml = (movie.origin_country || []).map((code) => `
      <span class="country-chip">${countryCodeToFlag(code)} ${escapeHtml(getCountryNamePt(code))}</span>
    `).join('');

    const genresHtml = (movie.genres || []).map((g) => `<span class="meta-pill">${escapeHtml(g)}</span>`).join('');
    const runtimeStr = formatRuntime(movie.runtime);
    const showOriginal = movie.original_title && movie.original_title.toLowerCase() !== movie.title.toLowerCase();

    const directorList = Array.isArray(movie.directors) ? movie.directors : [];
    const directorHtml = directorList.length > 0
      ? `<div class="director-line">
           <span class="director-label">Direção</span>
           <span class="director-name">${escapeHtml(directorList.join(', '))}</span>
         </div>`
      : '';

    const rankBadgeHtml = movie.rank
      ? `<span class="rank-badge" title="Posição atual no ranking Top 500 da TMDB">#${escapeHtml(movie.rank)} no ranking TMDB</span>`
      : '';

    const w = movie.watch_br || {};
    const watchContent = [
      renderProviderGroup('Assinatura', w.flatrate, movie),
      renderProviderGroup('Grátis', w.free, movie),
      renderProviderGroup('Aluguel', w.rent, movie),
      renderProviderGroup('Compra', w.buy, movie)
    ].filter(Boolean).join('');

    const watchLink = w.link || 'https://www.justwatch.com/br';
    const watchDemoNote = catalog.isDemo ? ' (exemplo)' : '';
    const imdbUrl = getImdbUrl(movie);

    const singleBannerHtml = singleBanner
      ? `<div class="single-movie-banner" role="status">🎯 Só sobrou esse nos seus filtros!</div>`
      : '';

    const stalePillHtml = staleFilter
      ? `<span class="stale-filter-pill">Fora dos novos filtros — gire a roleta para atualizar</span>`
      : '';

    const rankBadgeHtml = movie.rank
      ? `<span class="rank-badge" title="Posição atual no ranking Top 500 da TMDB">#${escapeHtml(movie.rank)} no ranking TMDB</span>`
      : '';

    const book1001BadgeHtml = movie.in_1001_2026
      ? `<span class="book-1001-badge" title="Presente em 1001 Filmes para Ver Antes de Morrer (edição 2026)${movie.book_1001_num ? ` — nº ${escapeHtml(movie.book_1001_num)}` : ''}">
           <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
             <path fill="currentColor" d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a1 1 0 1 0 0-2H6a1 1 0 0 1 0-2h13a1 1 0 0 0 1-1V4a2 2 0 0 0-2-2H6Zm1 3h10v10H7V5Z"/>
           </svg>
           <span>1001 Filmes (2026)</span>
         </span>`
      : '';
    
    el.movieStage.innerHTML = `
      ${singleBannerHtml}
      <article class="movie-hero${reveal ? ' is-revealing' : ''}" data-movie-id="${escapeHtml(movie.id)}">
        <div class="hero-backdrop" style="${backdropStyle}" aria-hidden="true"></div>
        <div class="hero-inner">
          <div class="hero-poster-wrap">
            ${posterHtml}
          </div>

          <div class="hero-details">
            ${(rankBadgeHtml || book1001BadgeHtml || stalePillHtml) ? `<div class="hero-eyebrow">${rankBadgeHtml}${book1001BadgeHtml}${stalePillHtml}</div>` : ''}
            
            <h2 class="movie-title">
              ${escapeHtml(movie.title)}
              ${movie.year ? `<span class="movie-year">(${movie.year})</span>` : ''}
            </h2>

            <div class="movie-original-line">
              ${showOriginal ? `<span class="movie-original">Título original: <strong>${escapeHtml(movie.original_title)}</strong></span>` : ''}
              ${countriesHtml ? `<div class="country-chips">${countriesHtml}</div>` : ''}
            </div>

            <div class="score-meta-row">
              ${renderUserScoreSvg(movie.vote_average)}
              <div class="meta-facts">
                ${runtimeStr ? `<span class="meta-runtime">⏱ ${escapeHtml(runtimeStr)}</span>` : ''}
                ${genresHtml}
              </div>
            </div>
              ${renderAwardsSection(movie.awards)}
           
            <p class="synopsis">${escapeHtml(movie.overview || 'Sinopse ainda não disponível em português.')}</p>

            ${directorHtml}

            ${renderCastSection(movie.cast)}

            <div class="watch-panel">
              <div class="watch-header">
                <h3 class="block-label">Onde assistir no Brasil${watchDemoNote}</h3>
                <a href="${escapeHtml(watchLink)}" target="_blank" rel="noopener noreferrer" class="watch-link">
                  Ver no JustWatch ↗
                </a>
              </div>
              <div class="watch-groups">
                ${watchContent || '<p class="watch-empty">Sem disponibilidade confirmada nos streamings do Brasil.</p>'}
              </div>
            </div>

            <div class="movie-actions">
              <button type="button" class="btn-watched" id="markWatchedBtn">✓ Já assisti</button>
              <button type="button" class="btn-ignore" id="markIgnoredBtn">Ignorar</button>
              <a href="${escapeHtml(imdbUrl)}" target="_blank" rel="noopener noreferrer" class="btn-imdb">IMDb ↗</a>
            </div>
          </div>
        </div>
      </article>
    `;

    el.movieStage.querySelectorAll('img[data-fallback-initials]').forEach((img) => {
      img.addEventListener('error', () => {
        const div = document.createElement('div');
        div.className = 'cast-initials';
        div.setAttribute('aria-hidden', 'true');
        div.textContent = img.getAttribute('data-fallback-initials') || '?';
        img.replaceWith(div);
      }, { once: true });
    });

    document.getElementById('markWatchedBtn')?.addEventListener('click', () => handleActionWithStamp(movie, 'watched'));
    document.getElementById('markIgnoredBtn')?.addEventListener('click', () => handleActionWithStamp(movie, 'ignored'));
  }

// ==================== AÇÕES: ASSISTIDO / IGNORADO (ESPERA COM AVISO + GIRO EXPRESSO) ====================
  function handleActionWithStamp(movie, actionType) {
    if (isSpinning || isActionTransitioning) return;

    const id = String(movie.id);
    if (actionType === 'watched') {
      delete state.ignored[id];
      state.watched[id] = buildSnapshot(movie, { userRating: null });
    } else {
      delete state.watched[id];
      state.ignored[id] = buildSnapshot(movie);
    }

    saveState();
    updateHeaderCounters();
    renderMyList();
    renderDataScreen();

    const remaining = getFilteredPool().length;
    const baseMsg = actionType === 'watched'
      ? `"${movie.title}" salvo em Já assisti.`
      : `"${movie.title}" foi ignorado.`;

    const formatToastMsg = (secs) => {
      if (remaining === 0) return `${baseMsg}\nEra o último filme desse filtro.`;
      if (remaining === 1) return `${baseMsg}\nMostrando o último filme em ${secs}s…`;
      return `${baseMsg}\nSorteando outro automaticamente em ${secs}s…`;
    };

    const actionLabel = actionType === 'watched' ? 'Dar nota' : 'Desfazer';
    const actionFn = actionType === 'watched'
      ? () => {
          cancelPendingSpin();
          spinAfterRatingClose = true;
          openRatingModal(id);
        }
      : () => {
          cancelPendingSpin();
          delete state.ignored[id];
          saveState();
          updateHeaderCounters();
          renderMyList();
          renderDataScreen();
          const { filtered } = updateFiltersUI();
          currentMovie = movie;
          renderIdleReel(filtered, movie, true);
          renderMovieCard(movie, { reveal: true });
          syncSpinButtonState(filtered.length);
          showToast('Filme restaurado para a roleta.');
        };

    const hero = el.movieStage.querySelector('.movie-hero');
    const waitMs = AUTO_SPIN_DELAY_MS;
    let secondsLeft = Math.ceil(waitMs / 1000);

    showToast(formatToastMsg(secondsLeft), actionLabel, actionFn, waitMs + 500);

    if (hero) {
      isActionTransitioning = true;
      syncSpinButtonState(remaining);

      clearActionStamp();
      const overlay = document.createElement('div');
      overlay.className = 'action-stamp-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      const stamp = document.createElement('div');
      stamp.className = `action-stamp ${actionType === 'watched' ? 'is-watched' : 'is-ignored'}`;
      stamp.textContent = actionType === 'watched' ? '✓ Assistido' : 'Ignorado';
      overlay.appendChild(stamp);
      document.body.appendChild(overlay);
      activeActionStamp = overlay;
      hero.classList.remove('is-revealing');
      hero.classList.add('is-stamped');

      if (remaining > 0) {
        toastCountdownTimer = setInterval(() => {
          secondsLeft -= 1;
          if (secondsLeft > 0) {
            el.toastMessage.textContent = formatToastMsg(secondsLeft);
          } else {
            clearToastCountdown();
          }
        }, 1000);
      }

      actionExitTimer = setTimeout(() => {
        actionExitTimer = null;
        clearActionStamp();
        clearToastCountdown();
        hideToast();
        isActionTransitioning = false;
        currentMovie = null;
        if (activeView === 'sortear') {
          scrollToRouletteAndSpin();
        } else {
          ensureInitialSelection();
        }
      }, waitMs);
    } else {
      clearToastCountdown();
      hideToast();
      currentMovie = null;
      if (activeView === 'sortear') {
        scrollToRouletteAndSpin();
      } else {
        ensureInitialSelection();
      }
    }
  }

  function resetFilters() {
    filters.onlyStreaming = false;
    filters.includeRentBuy = false;
    filters.only1001 = false;
    if (el.filterOnly1001) el.filterOnly1001.checked = false;
    filters.providers.clear();
    filters.genres.clear();
    filters.countries.clear();
    filters.decades.clear();
    for (const key of Object.keys(MULTI_FILTER_CONFIG)) {
      multiSearchQueries[key] = '';
      const ms = getMsEls(key);
      if (ms.search) ms.search.value = '';
    }
    el.filterOnlyStreaming.checked = false;
    el.filterIncludeRentBuy.checked = false;
    closeAllMultiSelects();
    handleFilterChange();
  }

  function clearActionStamp() {
    if (activeActionStamp) {
      activeActionStamp.remove();
      activeActionStamp = null;
    }
  }

// ==================== TOAST ====================
  function clearToastCountdown() {
    if (toastCountdownTimer !== null) {
      clearInterval(toastCountdownTimer);
      toastCountdownTimer = null;
    }
  }

  function showToast(message, actionLabel = null, actionFn = null, durationMs = null) {
    if (toastTimer) clearTimeout(toastTimer);
    clearToastCountdown();
    el.toastMessage.textContent = message;
    if (actionLabel && typeof actionFn === 'function') {
      el.toastAction.textContent = actionLabel;
      el.toastAction.hidden = false;
      el.toastAction.onclick = () => {
        hideToast();
        actionFn();
      };
    } else {
      el.toastAction.hidden = true;
      el.toastAction.onclick = null;
    }
    el.toast.hidden = false;
    const ms = durationMs ?? (actionLabel ? 5500 : 3200);
    toastTimer = setTimeout(hideToast, ms);
  }

  function hideToast() {
    clearToastCountdown();
    el.toast.hidden = true;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  // ==================== TELA 2: MINHA LISTA ====================
  function renderMyList() {
    const isWatched = activeListTab === 'watched';
    el.tabWatched.classList.toggle('is-active', isWatched);
    el.tabWatched.setAttribute('aria-selected', String(isWatched));
    el.tabIgnored.classList.toggle('is-active', !isWatched);
    el.tabIgnored.setAttribute('aria-selected', String(!isWatched));
    el.listSortWrap.hidden = !isWatched;

    const rankNum = item.rank || catalogMatch?.rank || null;
      const rankPill = rankNum ? `<span class="list-rank-pill">#${escapeHtml(rankNum)}</span>` : '';
      const isIn1001 = Boolean(item.in_1001_2026 || catalogMatch?.in_1001_2026);
      const bookPill = isIn1001
        ? `<span class="list-1001-pill" title="Presente em 1001 Filmes para Ver Antes de Morrer (2026)">1001 (2026)</span>`
        : '';
    
    const dict = isWatched ? state.watched : state.ignored;
    const query = (el.listSearch.value || '').trim().toLowerCase();
    const sortBy = el.listSort.value;

    let items = Object.values(dict);
    if (query) {
      items = items.filter((item) =>
        (item.title || '').toLowerCase().includes(query) ||
        (item.original_title || '').toLowerCase().includes(query)
      );
    }

    const catalogById = new Map(
      catalog.movies.map((m) => [String(m.id), m])
    );
    const getItemRank = (item) => {
      const catalogMatch = catalogById.get(String(item.id));
      const raw = item.rank || catalogMatch?.rank || null;
      const numeric = Number(raw);
      return Number.isFinite(numeric) && numeric > 0 ? numeric : Number.POSITIVE_INFINITY;
    };
    const compareByRank = (a, b) => {
      const rankA = getItemRank(a);
      const rankB = getItemRank(b);
      if (rankA !== rankB) return rankA - rankB;
      return new Date(b.markedAt || 0) - new Date(a.markedAt || 0);
    };

    items.sort((a, b) => {
      if (!isWatched || sortBy === 'date_desc') {
        return new Date(b.markedAt || 0) - new Date(a.markedAt || 0);
      }
      if (sortBy === 'date_asc') {
        return new Date(a.markedAt || 0) - new Date(b.markedAt || 0);
      }
      if (sortBy === 'rating_desc') {
        const ra = a.userRating ?? -1;
        const rb = b.userRating ?? -1;
        if (rb !== ra) return rb - ra;
        return compareByRank(a, b);
      }
      if (sortBy === 'rating_asc') {
        const ra = a.userRating ?? 99;
        const rb = b.userRating ?? 99;
        if (ra !== rb) return ra - rb;
        return compareByRank(a, b);
      }
      if (sortBy === 'rank_asc') {
        return compareByRank(a, b);
      }
      return (a.title || '').localeCompare(b.title || '', 'pt-BR');
    });

    if (items.length === 0) {
      const emptyMsg = query
        ? 'Nenhum filme encontrado com essa busca.'
        : (isWatched
          ? 'Você ainda não marcou nenhum filme como assistido.'
          : 'Nenhum filme ignorado por enquanto.');
      el.myListContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p style="margin:0;">${emptyMsg}</p>
        </div>
      `;
      return;
    }

    el.myListContainer.innerHTML = items.map((item) => {
      const catalogMatch = catalogById.get(String(item.id));
      const rankNum = item.rank || catalogMatch?.rank || null;
      const rankPill = rankNum ? `<span class="list-rank-pill">#${escapeHtml(rankNum)}</span>` : '';

      const thumb = item.poster_path
        ? `<img src="${TMDB_IMG.posterSm}${escapeHtml(item.poster_path)}" alt="" loading="lazy">`
        : `<div class="list-thumb-fallback">${escapeHtml(item.title)}</div>`;

      const scoreBadge = isWatched
        ? (item.userRating !== null && item.userRating !== undefined
          ? `<span class="personal-score-pill">Minha nota: ${Number(item.userRating).toFixed(1).replace('.0', '')}/10</span>`
          : `<span class="country-chip" style="font-size:0.78rem;">Sem nota</span>`)
        : '';

      const imdbUrl = getImdbUrl({
        imdb_id: item.imdb_id || catalogMatch?.imdb_id || null,
        original_title: item.original_title || catalogMatch?.original_title || item.title,
        title: item.title
      });

      const actions = isWatched
        ? `
          <button type="button" class="btn-primary btn-sm" data-rate-id="${escapeHtml(item.id)}">${item.userRating != null ? 'Editar nota' : 'Dar nota'}</button>
          <button type="button" class="btn-secondary btn-sm" data-unwatch-id="${escapeHtml(item.id)}">Desfazer</button>
          <a href="${escapeHtml(imdbUrl)}" target="_blank" rel="noopener noreferrer" class="btn-imdb btn-sm">IMDb ↗</a>
        `
        : `
          <button type="button" class="btn-accent btn-sm" data-restore-id="${escapeHtml(item.id)}">Restaurar para a roleta</button>
        `;

      return `
        <article class="list-item-card">
          <div class="list-thumb">${thumb}</div>
          <div class="list-item-main">
            <h3 class="list-item-title">${escapeHtml(item.title)} ${item.year ? `<span style="color:var(--text-muted);font-weight:400;">(${item.year})</span>` : ''}</h3>
            <div class="list-item-meta">
              ${rankPill}
              ${bookPill}
              <span>${isWatched ? 'Assistido' : 'Ignorado'} em ${formatDatePt(item.markedAt)}</span>
              ${item.vote_average ? `<span>TMDB ${Number(item.vote_average).toFixed(1)}</span>` : ''}
              ${scoreBadge}
            </div>
            <div class="list-item-actions">${actions}</div>
          </div>
        </article>
      `;
    }).join('');

    el.myListContainer.querySelectorAll('[data-rate-id]').forEach((btn) => {
      btn.addEventListener('click', () => openRatingModal(btn.dataset.rateId));
    });

    el.myListContainer.querySelectorAll('[data-unwatch-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = String(btn.dataset.unwatchId);
        const title = state.watched[id]?.title || 'Filme';
        delete state.watched[id];
        saveState();
        updateHeaderCounters();
        renderMyList();
        renderDataScreen();
        const { filtered } = updateFiltersUI();
        renderIdleReel(filtered, currentMovie, Boolean(currentMovie));
        showToast(`"${title}" voltou para a roleta.`);
      });
    });

    el.myListContainer.querySelectorAll('[data-restore-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = String(btn.dataset.restoreId);
        const title = state.ignored[id]?.title || 'Filme';
        delete state.ignored[id];
        saveState();
        updateHeaderCounters();
        renderMyList();
        renderDataScreen();
        const { filtered } = updateFiltersUI();
        renderIdleReel(filtered, currentMovie, Boolean(currentMovie));
        showToast(`"${title}" foi restaurado para a roleta.`);
      });
    });
  }

  // ==================== MODAL DE NOTA PESSOAL ====================
  function buildRatingQuickButtons() {
    const btns = [];
    for (let i = 1; i <= 10; i++) {
      btns.push(`<button type="button" class="rating-chip" data-quick-rate="${i}">${i}</button>`);
    }
    el.ratingQuickGrid.innerHTML = btns.join('');
    el.ratingQuickGrid.querySelectorAll('[data-quick-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.quickRate);
        el.ratingSlider.value = String(val);
        syncRatingDisplay(val);
      });
    });
  }

  function syncRatingDisplay(val) {
    el.ratingValueBadge.textContent = val.toFixed(1).replace('.0', '');
    el.ratingQuickGrid.querySelectorAll('[data-quick-rate]').forEach((btn) => {
      btn.classList.toggle('is-selected', Number(btn.dataset.quickRate) === val);
    });
  }

  function openRatingModal(movieId) {
    const id = String(movieId);
    const entry = state.watched[id];
    if (!entry) return;
    editingRatingMovieId = id;
    el.ratingMovieLabel.textContent = entry.title;
    const initial = entry.userRating ?? 8;
    el.ratingSlider.value = String(initial);
    syncRatingDisplay(Number(initial));
    el.ratingModal.showModal();
  }

  // ==================== TELA 3: CATÁLOGO & DADOS ====================
  function renderDataScreen() {
    const countries = new Set();
    const genres = new Set();
    let flatrateCount = 0;
    let book1001Count = 0;

    for (const m of catalog.movies) {
      for (const c of m.origin_country) countries.add(c);
      for (const g of m.genres) genres.add(g);
      if ((m.watch_br?.flatrate || []).length > 0) flatrateCount++;
      if (m.in_1001_2026) book1001Count++;
    }

    const sourceNames = {
      demo_seed: 'Demonstração (exemplo)',
      'top500.json': 'Catálogo TMDB (top500.json)',
      cache_local: 'Cache salvo no aparelho'
    };

    const watchedVals = Object.values(state.watched);
    const ratedCount = watchedVals.filter((w) => w.userRating !== null && w.userRating !== undefined).length;

    el.catalogSource.textContent = sourceNames[catalog.source] || catalog.source;
    el.catalogUpdated.textContent = formatDatePt(catalog.updatedAt);
    el.catalogTotal.textContent = `${catalog.movies.length} filmes`;
    el.catalogPending.textContent = `${getPendingPool().length}`;
    el.catalogCoverage.textContent = `${countries.size} países · ${genres.size} gêneros`;
    el.catalogFlatrateCount.textContent = `${flatrateCount}`;
    if (el.catalog1001Count) el.catalog1001Count.textContent = `${book1001Count}`;

    el.backupWatched.textContent = `${watchedVals.length}`;
    el.backupRated.textContent = `${ratedCount}`;
    el.backupIgnored.textContent = `${Object.keys(state.ignored).length}`;
  }

  function exportBackup() {
    const payload = {
      app: 'CineRoleta 500',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      watched: state.watched,
      ignored: state.ignored
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cinerolete-backup-${dateSlug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    el.backupFeedback.classList.remove('is-error');
    el.backupFeedback.textContent = 'Backup exportado com sucesso!';
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const watched = data.watched && typeof data.watched === 'object' ? data.watched : null;
        const ignored = data.ignored && typeof data.ignored === 'object' ? data.ignored : null;
        if (!watched && !ignored) throw new Error('Arquivo inválido.');
        pendingImportPayload = {
          watched: watched || {},
          ignored: ignored || {}
        };
        const wCount = Object.keys(pendingImportPayload.watched).length;
        const iCount = Object.keys(pendingImportPayload.ignored).length;
        el.importSummaryText.textContent =
          `O arquivo contém ${wCount} filme(s) assistido(s) e ${iCount} ignorado(s). Como deseja importar?`;
        el.importModal.showModal();
      } catch (_) {
        el.backupFeedback.classList.add('is-error');
        el.backupFeedback.textContent = 'Arquivo JSON inválido. Selecione um backup exportado pelo CineRoleta 500.';
      } finally {
        el.importBackupInput.value = '';
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function ensureInitialSelection() {
    const { filtered } = updateFiltersUI();
    filtersDirty = false;
    if (filtered.length === 0) {
      currentMovie = null;
      singleFilmOnly = false;
      renderIdleReel([]);
      renderMovieCard(null);
      updateFiltersUI();
      return;
    }

    if (filtered.length === 1) {
      currentMovie = filtered[0];
      singleFilmOnly = true;
      renderIdleReel(filtered, currentMovie, true);
      renderMovieCard(currentMovie, { reveal: false, singleBanner: true });
      updateFiltersUI();
      return;
    }

    singleFilmOnly = false;
    if (state.lastMovieId && filtered.some((m) => String(m.id) === String(state.lastMovieId))) {
      currentMovie = filtered.find((m) => String(m.id) === String(state.lastMovieId));
    } else {
      currentMovie = pickRandomMovie(filtered);
      state.lastMovieId = currentMovie.id;
      saveState();
    }

    renderIdleReel(filtered, currentMovie, true);
    renderMovieCard(currentMovie, { reveal: false });
    updateFiltersUI();
  }

  function applyImport(mode) {
    if (!pendingImportPayload) return;
    if (mode === 'replace') {
      state.watched = { ...pendingImportPayload.watched };
      state.ignored = { ...pendingImportPayload.ignored };
    } else {
      for (const [id, entry] of Object.entries(pendingImportPayload.watched)) {
        const existing = state.watched[id];
        state.watched[id] = existing
          ? { ...existing, ...entry, userRating: entry.userRating ?? existing.userRating ?? null }
          : entry;
        delete state.ignored[id];
      }
      for (const [id, entry] of Object.entries(pendingImportPayload.ignored)) {
        if (!state.watched[id]) state.ignored[id] = entry;
      }
    }
    pendingImportPayload = null;
    saveState();
    el.importModal.close();
    updateHeaderCounters();
    ensureInitialSelection();
    renderMyList();
    renderDataScreen();
    el.backupFeedback.classList.remove('is-error');
    el.backupFeedback.textContent = mode === 'replace'
      ? 'Histórico substituído pelo backup!'
      : 'Backup mesclado com sucesso!';
  }

  // ==================== COMPARTILHAR & INSTALAR ====================
  async function copyShareLink() {
    const link = window.location.href.split('#')[0];
    try {
      await navigator.clipboard.writeText(link);
      el.shareFeedback.classList.remove('is-error');
      el.shareFeedback.textContent = 'Link copiado para a área de transferência!';
    } catch (_) {
      el.shareFeedback.classList.add('is-error');
      el.shareFeedback.textContent = `Copie manualmente: ${link}`;
    }
  }

  async function shareApp() {
    const link = window.location.href.split('#')[0];
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'CineRoleta 500',
          text: 'Bora sortear um filme entre os 500 melhores da TMDB!',
          url: link
        });
        el.shareFeedback.textContent = '';
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyShareLink();
  }

  function setupPwaInstall() {
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isIos && !isStandalone) {
      el.iosInstallHint.hidden = false;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      el.installAppBtn.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      el.installAppBtn.hidden = true;
      showToast('CineRoleta 500 instalado na tela inicial!');
    });

    el.installAppBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      el.installAppBtn.hidden = true;
    });

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // ==================== NAVEGAÇÃO ====================
  function navigateTo(view) {
    if (!['sortear', 'lista', 'dados'].includes(view)) view = 'sortear';
    if (isSpinning) finishSpinImmediately();
    activeView = view;
    closeAllMultiSelects();
    if (view !== 'sortear') clearActionStamp();

    document.querySelectorAll('.view').forEach((sec) => {
      const active = sec.id === `view-${view}`;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('brand')) return;
      btn.classList.toggle('is-active', btn.dataset.nav === view);
    });

    if (view === 'sortear' && activeReelItems.length > 0) {
      requestAnimationFrame(() => applyTrackOffset(getTrackOffsetForIndex(activeReelIndex)));
    }
    if (view === 'lista') renderMyList();
    if (view === 'dados') renderDataScreen();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ==================== BIND DE EVENTOS ====================
  function bindMultiSelectEvents() {
    for (const [key, cfg] of Object.entries(MULTI_FILTER_CONFIG)) {
      const ms = getMsEls(key);
      if (!ms.root) continue;

      ms.trigger?.addEventListener('click', () => {
        const willOpen = !ms.root.classList.contains('is-open');
        closeAllMultiSelects(willOpen ? key : null);
        ms.root.classList.toggle('is-open', willOpen);
        ms.trigger.setAttribute('aria-expanded', String(willOpen));
        if (ms.panel) ms.panel.hidden = !willOpen;
      });

      ms.done?.addEventListener('click', () => closeAllMultiSelects());

      ms.clear?.addEventListener('click', () => {
        filters[cfg.filterProp].clear();
        handleFilterChange();
      });

      ms.search?.addEventListener('input', () => {
        multiSearchQueries[key] = ms.search.value || '';
        renderMultiSelect(key, latestEntriesByKey[key], hasOtherFilterActive(key));
      });

      ms.options?.addEventListener('change', (e) => {
        const target = e.target;
        if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox') return;
        const val = target.value;
        if (target.checked) {
          filters[cfg.filterProp].add(val);
        } else {
          filters[cfg.filterProp].delete(val);
        }
        handleFilterChange();
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.multi-select')) {
        closeAllMultiSelects();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllMultiSelects();
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (btn.tagName === 'A') e.preventDefault();
        const target = btn.dataset.nav;
        history.replaceState(null, '', `#${target}`);
        navigateTo(target);
      });
    });

    // Filtros — não sorteiam automaticamente
    el.filterOnlyStreaming.checked = false;
    el.filterOnlyStreaming.addEventListener('change', () => {
      filters.onlyStreaming = el.filterOnlyStreaming.checked;
      handleFilterChange();
    });

    if (el.filterOnly1001) {
      el.filterOnly1001.checked = false;
      el.filterOnly1001.addEventListener('change', () => {
        filters.only1001 = el.filterOnly1001.checked;
        handleFilterChange();
      });
    }

    el.filterIncludeRentBuy.addEventListener('change', () => {
      filters.includeRentBuy = el.filterIncludeRentBuy.checked;
      const validProviders = new Set();
      for (const m of getPendingPool()) {
        for (const p of getMovieProviders(m, filters.includeRentBuy)) {
          validProviders.add(p);
        }
      }
      for (const p of Array.from(filters.providers)) {
        if (!validProviders.has(p)) filters.providers.delete(p);
      }
      handleFilterChange();
    });

    bindMultiSelectEvents();

    el.clearFiltersBtn.addEventListener('click', resetFilters);

    el.toggleFiltersBtn.addEventListener('click', () => {
      const collapsed = el.filtersBody.classList.toggle('is-collapsed');
      if (collapsed) closeAllMultiSelects();
      el.toggleFiltersBtn.setAttribute('aria-expanded', String(!collapsed));
      el.toggleFiltersBtn.textContent = collapsed ? 'Mostrar filtros' : 'Ocultar';
    });

    el.spinBtn.addEventListener('click', () => startRouletteSpin('full'));

    // Toque na roleta durante o giro pula direto para o resultado
    el.rouletteViewport.addEventListener('click', () => {
      if (isSpinning) finishSpinImmediately();
    });

    // Mantém a esteira centralizada ao redimensionar ou rotacionar a tela
    window.addEventListener('resize', () => {
      if (isSpinning || activeView !== 'sortear' || activeReelItems.length === 0) return;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        applyTrackOffset(getTrackOffsetForIndex(activeReelIndex));
      }, 90);
    });

    // Minha Lista
    el.tabWatched.addEventListener('click', () => {
      activeListTab = 'watched';
      renderMyList();
    });
    el.tabIgnored.addEventListener('click', () => {
      activeListTab = 'ignored';
      renderMyList();
    });
    el.listSearch.addEventListener('input', renderMyList);
    el.listSort.addEventListener('change', renderMyList);

    // Modal de Nota
    el.ratingSlider.addEventListener('input', () => syncRatingDisplay(Number(el.ratingSlider.value)));
    el.closeRatingModal.addEventListener('click', () => el.ratingModal.close());
    el.ratingModal.addEventListener('click', (e) => { if (e.target === el.ratingModal) el.ratingModal.close(); });
    el.ratingModal.addEventListener('close', () => {
      if (!spinAfterRatingClose) return;
      spinAfterRatingClose = false;
      clearActionStamp();
      const hero = el.movieStage.querySelector('.movie-hero');
      if (hero) hero.classList.remove('is-stamped');
      currentMovie = null;
      if (activeView === 'sortear') {
        scrollToRouletteAndSpin();
      } else {
        ensureInitialSelection();
      }
    });
    el.importModal.addEventListener('click', (e) => {
      if (e.target === el.importModal) { pendingImportPayload = null; el.importModal.close(); }
    });
    el.clearRatingBtn.addEventListener('click', () => {
      if (editingRatingMovieId && state.watched[editingRatingMovieId]) {
        state.watched[editingRatingMovieId].userRating = null;
        saveState();
        renderMyList();
        renderDataScreen();
      }
      el.ratingModal.close();
    });
    el.ratingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (editingRatingMovieId && state.watched[editingRatingMovieId]) {
        state.watched[editingRatingMovieId].userRating = Number(el.ratingSlider.value);
        saveState();
        renderMyList();
        renderDataScreen();
        showToast('Nota salva!');
      }
      el.ratingModal.close();
    });

    // Tela 3: Backup, Compartilhar
    el.exportBackupBtn.addEventListener('click', exportBackup);
    el.importBackupInput.addEventListener('change', (e) => handleImportFile(e.target.files?.[0]));
    el.importMergeBtn.addEventListener('click', () => applyImport('merge'));
    el.importReplaceBtn.addEventListener('click', () => applyImport('replace'));
    el.importCancelBtn.addEventListener('click', () => { pendingImportPayload = null; el.importModal.close(); });
    el.closeImportModal.addEventListener('click', () => { pendingImportPayload = null; el.importModal.close(); });

    el.resetDataBtn.addEventListener('click', () => {
      const ok = window.confirm('Tem certeza? Isso vai apagar seus filmes assistidos, ignorados e notas salvas neste aparelho. Exporte um backup antes se quiser guardar.');
      if (!ok) return;
      cancelPendingSpin();
      state = createEmptyState();
      saveState();
      updateHeaderCounters();
      ensureInitialSelection();
      renderMyList();
      renderDataScreen();
      el.backupFeedback.classList.remove('is-error');
      el.backupFeedback.textContent = 'Histórico local apagado.';
    });

    el.shareAppBtn.addEventListener('click', shareApp);
    el.copyLinkBtn.addEventListener('click', copyShareLink);

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '');
      if (['sortear', 'lista', 'dados'].includes(hash)) navigateTo(hash);
    });
  }

  // ==================== INICIALIZAÇÃO ====================
  async function init() {
    buildRatingQuickButtons();
    bindEvents();
    setupPwaInstall();

    await initCatalog();
    updateHeaderCounters();
    ensureInitialSelection();
    renderDataScreen();

    const hash = window.location.hash.replace('#', '');
    if (['sortear', 'lista', 'dados'].includes(hash)) {
      navigateTo(hash);
    }
  }

  init();
})();
