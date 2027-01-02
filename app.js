(() => {
  'use strict';

  const STORAGE_KEY = 'cinerolete500_state_v1';
  const CATALOG_CACHE_KEY = 'cinerolete500_catalog_cache_v1';
  const STATE_BACKUP_KEY = 'cinerolete500_state_backup_v1';
  const CORRUPT_BACKUP_KEY = 'cinerolete500_state_corrupt_v1';
  const CATALOG_CACHE_MAX_BYTES = 2_000_000;
  const CATALOG_URL = './data/top500.json';
  const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/';
  const REEL_TOTAL_CARDS = 44;
  const REEL_WINNER_INDEX = 36;
  const SPIN_DURATION_MS = 4600;
  const STAMP_HOLD_MS = 560;
  const EXIT_DURATION_MS = 280;

  const COLLECTION_META = {
    all: {
      key: 'all',
      label: 'Todas',
      stamp: 'Todas as coleções: reúne Top 500 TMDB, 1001 Filmes (ed. 2026) e vencedores do Oscar nas principais categorias.'
    },
    tmdb: {
      key: 'tmdb',
      label: 'Top 500',
      stamp: 'Top 500 TMDB: os 500 filmes mais bem avaliados pelo público no TMDB.'
    },
    '1001': {
      key: '1001',
      label: '1001 Filmes',
      stamp: '1001 Filmes: curadoria do livro 1001 Filmes para Ver Antes de Morrer (edição 2026).'
    },
    oscar: {
      key: 'oscar',
      label: 'Oscar',
      stamp: 'Oscar: filmes vencedores do Oscar nas principais categorias, escolhidos pela Academia.'
    }
  };

  const OSCAR_CATEGORY_ORDER = [
    'Melhor Filme',
    'Melhor Direção',
    'Melhor Ator',
    'Melhor Atriz',
    'Melhor Ator Coadjuvante',
    'Melhor Atriz Coadjuvante',
    'Melhor Roteiro Original',
    'Melhor Roteiro Adaptado',
    'Melhor Animação',
    'Melhor Filme Internacional'
  ];

  const AWARD_META = {
    oscar: {
      label: 'Oscar',
      cls: 'is-oscar',
      icon: './icons/trophy-oscar.svg',
      alt: 'Troféu Oscar'
    },
    cannes: {
      label: 'Cannes',
      cls: 'is-cannes',
      icon: './icons/trophy-cannes.svg',
      alt: 'Palma de Ouro de Cannes'
    },
    golden_globe: {
      label: 'Globo de Ouro',
      cls: 'is-globe',
      icon: './icons/trophy-globe.svg',
      alt: 'Troféu Globo de Ouro'
    }
  };

  const FILTER_META = {
    provider: {
      key: 'providers',
      chipLabel: 'Streaming',
      allText: 'Todos os streamings',
      plural: (n) => `${n} streamings`,
      selectedText: (n) => (n === 1 ? '1 selecionado' : `${n} selecionados`),
      sortMode: 'count'
    },
    genre: {
      key: 'genres',
      chipLabel: 'Gênero',
      allText: 'Todos os gêneros',
      plural: (n) => `${n} gêneros`,
      selectedText: (n) => (n === 1 ? '1 selecionado' : `${n} selecionados`),
      sortMode: 'count'
    },
    country: {
      key: 'countries',
      chipLabel: 'País',
      allText: 'Todos os países',
      plural: (n) => `${n} países`,
      selectedText: (n) => (n === 1 ? '1 selecionado' : `${n} selecionados`),
      sortMode: 'alpha'
    },
    decade: {
      key: 'decades',
      chipLabel: 'Década',
      allText: 'Todas as décadas',
      plural: (n) => `${n} décadas`,
      selectedText: (n) => (n === 1 ? '1 selecionada' : `${n} selecionadas`),
      sortMode: 'decade'
    },
    oscar: {
      key: 'oscarCategories',
      chipLabel: 'Oscar',
      allText: 'Todas as categorias',
      plural: (n) => `${n} categorias`,
      selectedText: (n) => (n === 1 ? '1 selecionada' : `${n} selecionadas`),
      sortMode: 'oscar'
    }
  };

  const FALLBACK_COUNTRIES_PT = {
    AR: 'Argentina',
    AT: 'Áustria',
    AU: 'Austrália',
    BE: 'Bélgica',
    BR: 'Brasil',
    CA: 'Canadá',
    CH: 'Suíça',
    CL: 'Chile',
    CN: 'China',
    CO: 'Colômbia',
    CZ: 'Tchéquia',
    DE: 'Alemanha',
    DK: 'Dinamarca',
    EG: 'Egito',
    ES: 'Espanha',
    FI: 'Finlândia',
    FR: 'França',
    GB: 'Reino Unido',
    GR: 'Grécia',
    HK: 'Hong Kong',
    HU: 'Hungria',
    ID: 'Indonésia',
    IE: 'Irlanda',
    IL: 'Israel',
    IN: 'Índia',
    IR: 'Irã',
    IS: 'Islândia',
    IT: 'Itália',
    JP: 'Japão',
    KR: 'Coreia do Sul',
    LB: 'Líbano',
    MX: 'México',
    NL: 'Países Baixos',
    NO: 'Noruega',
    NZ: 'Nova Zelândia',
    PE: 'Peru',
    PL: 'Polônia',
    PT: 'Portugal',
    RO: 'Romênia',
    RU: 'Rússia',
    SE: 'Suécia',
    SU: 'União Soviética',
    TH: 'Tailândia',
    TR: 'Turquia',
    TW: 'Taiwan',
    UA: 'Ucrânia',
    US: 'Estados Unidos',
    UY: 'Uruguai',
    XC: 'Tchecoslováquia',
    YU: 'Iugoslávia',
    ZA: 'África do Sul'
  };

  const ACCENT_PALETTE = [
    '#1b4c72', '#264653', '#3d405b', '#4b3b6b',
    '#1f5c63', '#5c3d46', '#2a4d69', '#355c7d',
    '#4a5759', '#1e3a5f', '#523a5c', '#21544f'
  ];

  const DEMO_CATALOG = {
    generated_at: '2026-12-30T12:00:00.000Z',
    source: 'Modo demonstração (prévia local)',
    movies: [
      {
        id: 238, rank: 1, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Filme', 'Melhor Ator', 'Melhor Roteiro Adaptado'],
        imdb_id: 'tt0068646', title: 'O Poderoso Chefão', original_title: 'The Godfather',
        year: 1972, release_date: '1972-03-14', vote_average: 8.7, vote_count: 20500, runtime: 175,
        genres: ['Drama', 'Crime'], origin_countries: ['US'],
        overview: 'Em 1945, Don Vito Corleone tenta manter o império de sua família enquanto seu filho mais novo, Michael, é arrastado para o mundo do crime.',
        poster_path: null, backdrop_path: null, directors: ['Francis Ford Coppola'],
        cast: [
          { name: 'Marlon Brando', character: 'Don Vito Corleone' },
          { name: 'Al Pacino', character: 'Michael Corleone' },
          { name: 'James Caan', character: 'Sonny Corleone' },
          { name: 'Robert Duvall', character: 'Tom Hagen' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/238/watch?locale=BR', flatrate: [{ id: 119, name: 'Amazon Prime Video' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 3, noms: 11,
            details: [
              { category: 'Melhor Filme', year: '1972', winner: true },
              { category: 'Melhor Ator', year: '1972', winner: true, nominee: 'Marlon Brando' },
              { category: 'Melhor Roteiro Adaptado', year: '1972', winner: true, nominee: 'Mario Puzo, Francis Ford Coppola' },
              { category: 'Melhor Direção', year: '1972', winner: false, nominee: 'Francis Ford Coppola' }
            ]
          }
        }
      },
      {
        id: 240, rank: 2, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Filme', 'Melhor Direção', 'Melhor Ator Coadjuvante', 'Melhor Roteiro Adaptado'],
        imdb_id: 'tt0071562', title: 'O Poderoso Chefão: Parte II', original_title: 'The Godfather Part II',
        year: 1974, release_date: '1974-12-20', vote_average: 8.6, vote_count: 12400, runtime: 202,
        genres: ['Drama', 'Crime'], origin_countries: ['US'],
        overview: 'Enquanto Michael Corleone expande os negócios da família nos anos 1950, a juventude de Vito Corleone mostra como o império nasceu em Nova York.',
        poster_path: null, backdrop_path: null, directors: ['Francis Ford Coppola'],
        cast: [
          { name: 'Al Pacino', character: 'Michael Corleone' },
          { name: 'Robert De Niro', character: 'Vito Corleone' },
          { name: 'Robert Duvall', character: 'Tom Hagen' },
          { name: 'Diane Keaton', character: 'Kay Adams' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/240/watch?locale=BR', flatrate: [{ id: 119, name: 'Amazon Prime Video' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 6, noms: 11,
            details: [
              { category: 'Melhor Filme', year: '1974', winner: true },
              { category: 'Melhor Direção', year: '1974', winner: true, nominee: 'Francis Ford Coppola' },
              { category: 'Melhor Roteiro Adaptado', year: '1974', winner: true, nominee: 'Francis Ford Coppola, Mario Puzo' }
            ]
          }
        }
      },
      {
        id: 424, rank: 3, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Filme', 'Melhor Direção', 'Melhor Roteiro Adaptado'],
        imdb_id: 'tt0108052', title: 'A Lista de Schindler', original_title: "Schindler's List",
        year: 1993, release_date: '1993-12-15', vote_average: 8.6, vote_count: 15800, runtime: 195,
        genres: ['Drama', 'História', 'Guerra'], origin_countries: ['US'],
        overview: 'A história real do empresário Oskar Schindler, que salvou mais de mil refugiados judeus do Holocausto empregando-os em suas fábricas.',
        poster_path: null, backdrop_path: null, directors: ['Steven Spielberg'],
        cast: [
          { name: 'Liam Neeson', character: 'Oskar Schindler' },
          { name: 'Ben Kingsley', character: 'Itzhak Stern' },
          { name: 'Ralph Fiennes', character: 'Amon Goeth' },
          { name: 'Caroline Goodall', character: 'Emilie Schindler' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/424/watch?locale=BR', flatrate: [{ id: 307, name: 'Globoplay' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 7, noms: 12,
            details: [
              { category: 'Melhor Filme', year: '1993', winner: true },
              { category: 'Melhor Direção', year: '1993', winner: true, nominee: 'Steven Spielberg' }
            ]
          }
        }
      },
      {
        id: 496243, rank: 4, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Filme', 'Melhor Direção', 'Melhor Roteiro Original', 'Melhor Filme Internacional'],
        imdb_id: 'tt6751668', title: 'Parasita', original_title: '기생충',
        year: 2019, release_date: '2019-05-30', vote_average: 8.5, vote_count: 18300, runtime: 132,
        genres: ['Comédia', 'Thriller', 'Drama'], origin_countries: ['KR'],
        overview: 'Toda a família de Ki-taek está desempregada e passa a se infiltrar na rotina de uma família muito rica até um encontro inesperado virar tudo de cabeça para baixo.',
        poster_path: null, backdrop_path: null, directors: ['Bong Joon-ho'],
        cast: [
          { name: 'Song Kang-ho', character: 'Kim Ki-taek' },
          { name: 'Lee Sun-kyun', character: 'Park Dong-ik' },
          { name: 'Cho Yeo-jeong', character: 'Choi Yeon-gyo' },
          { name: 'Choi Woo-shik', character: 'Kim Ki-woo' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/496243/watch?locale=BR', flatrate: [{ id: 1899, name: 'Max' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 4, noms: 6,
            details: [
              { category: 'Melhor Filme', year: '2019', winner: true },
              { category: 'Melhor Direção', year: '2019', winner: true, nominee: 'Bong Joon-ho' },
              { category: 'Melhor Roteiro Original', year: '2019', winner: true, nominee: 'Bong Joon-ho, Han Jin-won' },
              { category: 'Melhor Filme Internacional', year: '2019', winner: true, nominee: 'Coreia do Sul' }
            ]
          },
          cannes: {
            wins: 1, noms: 1,
            details: [{ category: 'Palma de Ouro', year: '2019', winner: true, nominee: 'Bong Joon-ho' }]
          }
        }
      },
      {
        id: 129, rank: 5, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Animação'],
        imdb_id: 'tt0245429', title: 'A Viagem de Chihiro', original_title: '千と千尋の神隠し',
        year: 2001, release_date: '2001-07-20', vote_average: 8.5, vote_count: 16500, runtime: 125,
        genres: ['Animação', 'Família', 'Fantasia'], origin_countries: ['JP'],
        overview: 'Chihiro entra em um mundo governado por deuses e espíritos onde humanos são transformados em feras, precisando lutar para resgatar os pais.',
        poster_path: null, backdrop_path: null, directors: ['Hayao Miyazaki'],
        cast: [
          { name: 'Rumi Hiiragi', character: 'Chihiro (voz)' },
          { name: 'Miyu Irino', character: 'Haku (voz)' },
          { name: 'Mari Natsuki', character: 'Yubaba (voz)' },
          { name: 'Takashi Naito', character: 'Akio Ogino (voz)' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/129/watch?locale=BR', flatrate: [{ id: 8, name: 'Netflix' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 1, noms: 1,
            details: [{ category: 'Melhor Animação', year: '2002', winner: true, nominee: 'Hayao Miyazaki' }]
          }
        }
      },
      {
        id: 122, rank: 6, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Filme', 'Melhor Direção', 'Melhor Roteiro Adaptado'],
        imdb_id: 'tt0167260', title: 'O Senhor dos Anéis: O Retorno do Rei', original_title: 'The Lord of the Rings: The Return of the King',
        year: 2003, release_date: '2003-12-01', vote_average: 8.5, vote_count: 24200, runtime: 201,
        genres: ['Aventura', 'Fantasia', 'Ação'], origin_countries: ['NZ', 'US'],
        overview: 'O confronto final pela Terra-média começa enquanto Frodo e Sam se aproximam da Montanha da Perdição para destruir o Um Anel.',
        poster_path: null, backdrop_path: null, directors: ['Peter Jackson'],
        cast: [
          { name: 'Elijah Wood', character: 'Frodo Bolseiro' },
          { name: 'Viggo Mortensen', character: 'Aragorn' },
          { name: 'Ian McKellen', character: 'Gandalf' },
          { name: 'Sean Astin', character: 'Samwise Gamgee' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/122/watch?locale=BR', flatrate: [{ id: 1899, name: 'Max' }, { id: 119, name: 'Amazon Prime Video' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 11, noms: 11,
            details: [
              { category: 'Melhor Filme', year: '2003', winner: true },
              { category: 'Melhor Direção', year: '2003', winner: true, nominee: 'Peter Jackson' },
              { category: 'Melhor Roteiro Adaptado', year: '2003', winner: true, nominee: 'Fran Walsh, Philippa Boyens, Peter Jackson' }
            ]
          }
        }
      },
      {
        id: 680, rank: 7, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Roteiro Original'],
        imdb_id: 'tt0110912', title: 'Pulp Fiction: Tempo de Violência', original_title: 'Pulp Fiction',
        year: 1994, release_date: '1994-09-10', vote_average: 8.5, vote_count: 27900, runtime: 154,
        genres: ['Thriller', 'Crime'], origin_countries: ['US'],
        overview: 'As histórias entrelaçadas de dois assassinos de aluguel, um boxeador e um casal de assaltantes se cruzam em Los Angeles.',
        poster_path: null, backdrop_path: null, directors: ['Quentin Tarantino'],
        cast: [
          { name: 'John Travolta', character: 'Vincent Vega' },
          { name: 'Samuel L. Jackson', character: 'Jules Winnfield' },
          { name: 'Uma Thurman', character: 'Mia Wallace' },
          { name: 'Bruce Willis', character: 'Butch Coolidge' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/680/watch?locale=BR', flatrate: [{ id: 119, name: 'Amazon Prime Video' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 1, noms: 7,
            details: [{ category: 'Melhor Roteiro Original', year: '1994', winner: true, nominee: 'Quentin Tarantino, Roger Avary' }]
          },
          cannes: {
            wins: 1, noms: 1,
            details: [{ category: 'Palma de Ouro', year: '1994', winner: true, nominee: 'Quentin Tarantino' }]
          }
        }
      },
      {
        id: 155, rank: 8, sources: ['tmdb', '1001', 'oscar'],
        oscar_categories: ['Melhor Ator Coadjuvante'],
        imdb_id: 'tt0468569', title: 'Batman: O Cavaleiro das Trevas', original_title: 'The Dark Knight',
        year: 2008, release_date: '2008-07-16', vote_average: 8.5, vote_count: 32900, runtime: 152,
        genres: ['Drama', 'Ação', 'Crime', 'Thriller'], origin_countries: ['US', 'GB'],
        overview: 'Batman, Jim Gordon e Harvey Dent unem forças contra o crime em Gotham, até o surgimento do Coringa mergulhar a cidade no caos.',
        poster_path: null, backdrop_path: null, directors: ['Christopher Nolan'],
        cast: [
          { name: 'Christian Bale', character: 'Bruce Wayne / Batman' },
          { name: 'Heath Ledger', character: 'Coringa' },
          { name: 'Aaron Eckhart', character: 'Harvey Dent' },
          { name: 'Michael Caine', character: 'Alfred' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/155/watch?locale=BR', flatrate: [{ id: 1899, name: 'Max' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 2, noms: 8,
            details: [{ category: 'Melhor Ator Coadjuvante', year: '2008', winner: true, nominee: 'Heath Ledger' }]
          }
        }
      },
      {
        id: 598, rank: 9, sources: ['tmdb', '1001'],
        oscar_categories: [],
        imdb_id: 'tt0317248', title: 'Cidade de Deus', original_title: 'Cidade de Deus',
        year: 2002, release_date: '2002-08-30', vote_average: 8.4, vote_count: 7400, runtime: 130,
        genres: ['Drama', 'Crime'], origin_countries: ['BR', 'FR'],
        overview: 'Na favela da Cidade de Deus, no Rio de Janeiro, o jovem Buscapé acompanha o avanço do tráfico enquanto tenta seguir seu sonho de ser fotógrafo.',
        poster_path: null, backdrop_path: null, directors: ['Fernando Meirelles', 'Kátia Lund'],
        cast: [
          { name: 'Alexandre Rodrigues', character: 'Buscapé' },
          { name: 'Leandro Firmino', character: 'Zé Pequeno' },
          { name: 'Phellipe Haagensen', character: 'Bené' },
          { name: 'Douglas Silva', character: 'Dadinho' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/598/watch?locale=BR', flatrate: [{ id: 8, name: 'Netflix' }, { id: 307, name: 'Globoplay' }], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 0, noms: 4,
            details: [
              { category: 'Melhor Direção', year: '2003', winner: false, nominee: 'Fernando Meirelles' },
              { category: 'Melhor Roteiro Adaptado', year: '2003', winner: false, nominee: 'Bráulio Mantovani' }
            ]
          }
        }
      },
      {
        id: 389, rank: 10, sources: ['tmdb', '1001'],
        oscar_categories: [],
        imdb_id: 'tt0050083', title: '12 Homens e uma Sentença', original_title: '12 Angry Men',
        year: 1957, release_date: '1957-04-10', vote_average: 8.5, vote_count: 8600, runtime: 97,
        genres: ['Drama'], origin_countries: ['US'],
        overview: 'Durante a deliberação de um júri sobre um homicídio, um único jurado tenta convencer os outros onze a reconsiderar as provas.',
        poster_path: null, backdrop_path: null, directors: ['Sidney Lumet'],
        cast: [
          { name: 'Henry Fonda', character: 'Jurado 8' },
          { name: 'Lee J. Cobb', character: 'Jurado 3' },
          { name: 'Martin Balsam', character: 'Jurado 1' },
          { name: 'E. G. Marshall', character: 'Jurado 4' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/389/watch?locale=BR', flatrate: [], free: [], rent: [{ id: 2, name: 'Apple TV' }], buy: [{ id: 2, name: 'Apple TV' }] },
        awards: {}
      },
      {
        id: 19, rank: null, sources: ['1001'],
        oscar_categories: [],
        imdb_id: 'tt0017136', title: 'Metrópolis', original_title: 'Metropolis',
        year: 1927, release_date: '1927-02-06', vote_average: 8.1, vote_count: 2700, runtime: 153,
        genres: ['Drama', 'Ficção científica'], origin_countries: ['DE'],
        overview: 'Em uma cidade futurista dividida entre operários e elite, o filho do líder se apaixona por uma profeta da classe trabalhadora.',
        poster_path: null, backdrop_path: null, directors: ['Fritz Lang'],
        cast: [
          { name: 'Brigitte Helm', character: 'Maria / Robô' },
          { name: 'Alfred Abel', character: 'Joh Fredersen' },
          { name: 'Gustav Fröhlich', character: 'Freder' },
          { name: 'Rudolf Klein-Rogge', character: 'Rotwang' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/movie/19/watch?locale=BR', flatrate: [], free: [], rent: [], buy: [] },
        awards: {}
      },
      {
        id: 100402, rank: null, sources: ['1001', 'oscar'],
        oscar_categories: ['Melhor Filme', 'Melhor Direção', 'Melhor Roteiro Adaptado'],
        imdb_id: 'tt30988739', title: 'Uma Batalha Após a Outra', original_title: 'One Battle After Another',
        year: 2025, release_date: '2025-09-26', vote_average: 8.1, vote_count: 1500, runtime: 162,
        genres: ['Drama', 'Thriller'], origin_countries: ['US'],
        overview: 'Exemplo ilustrativo de vencedor recente da edição 2026 de 1001 Filmes e do Oscar 2026 — rode o workflow no GitHub Actions para carregar os dados oficiais completos da TMDB.',
        poster_path: null, backdrop_path: null, directors: ['Paul Thomas Anderson'],
        cast: [
          { name: 'Leonardo DiCaprio', character: 'Bob Ferguson' },
          { name: 'Sean Penn', character: 'Coronel Lockjaw' },
          { name: 'Benicio del Toro', character: 'Sensei Sergio' },
          { name: 'Teyana Taylor', character: 'Perfidia Beverly Hills' }
        ],
        watch_br: { link: 'https://www.themoviedb.org/', flatrate: [], free: [], rent: [], buy: [] },
        awards: {
          oscar: {
            wins: 6, noms: 13,
            details: [
              { category: 'Melhor Filme', year: '2025', winner: true },
              { category: 'Melhor Direção', year: '2025', winner: true, nominee: 'Paul Thomas Anderson' },
              { category: 'Melhor Roteiro Adaptado', year: '2025', winner: true, nominee: 'Paul Thomas Anderson' }
            ]
          }
        }
      }
    ]
  };

  /* -------------------- STATE -------------------- */
  let catalog = { generated_at: null, source: '', isDemo: false, movies: [] };
  let catalogById = new Map();
  let currentMovie = null;
  let openAwardKey = null;
  let isSpinning = false;
  let spinCancelFn = null;
  let filtersDirty = false;
  let lastPoolIdsKey = '';
  let toastTimer = null;
  let toastInterval = null;
  let deferredInstallPrompt = null;
  let pendingImportPayload = null;
  let ratingTargetId = null;

  const regionNamesPt = (() => {
    try {
      return new Intl.DisplayNames(['pt-BR'], { type: 'region' });
    } catch {
      return null;
    }
  })();

  function defaultState() {
    return {
      currentMovieId: null,
      version: 1,
      watched: [],
      ignored: [],
      filters: {
        collection: 'all',
        onlyStreaming: true,
        includeRentBuy: false,
        providers: [],
        genres: [],
        countries: [],
        decades: [],
        oscarCategories: []
      },
      ui: {
        activeTab: 'watched',
        filtersCollapsed: false,
        listSort: 'date_desc'
      }
    };
  }

  let state = loadState();

  /* -------------------- DOM REFS -------------------- */
  const el = {
    pendingSummary: document.getElementById('pendingSummary'),
    navWatchedCount: document.getElementById('navWatchedCount'),
    demoBanner: document.getElementById('demoBanner'),
    demoBannerCount: document.getElementById('demoBannerCount'),

    collectionBar: document.getElementById('collectionBar'),
    collectionDescription: document.getElementById('collectionDescription'),

    poolMatchPill: document.getElementById('poolMatchPill'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    toggleFiltersBtn: document.getElementById('toggleFiltersBtn'),
    filtersBody: document.getElementById('filtersBody'),
    filtersGrid: document.getElementById('filtersGrid'),
    oscarFilterField: document.getElementById('oscarFilterField'),

    filterOnlyStreaming: document.getElementById('filterOnlyStreaming'),
    filterIncludeRentBuy: document.getElementById('filterIncludeRentBuy'),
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
    catalogTmdbCount: document.getElementById('catalogTmdbCount'),
    catalog1001Count: document.getElementById('catalog1001Count'),
    catalogOscarCount: document.getElementById('catalogOscarCount'),
    catalogPending: document.getElementById('catalogPending'),
    catalogFlatrateCount: document.getElementById('catalogFlatrateCount'),
    catalogCoverage: document.getElementById('catalogCoverage'),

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

    tmdbFooter: document.getElementById('tmdbFooter'),

    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage'),
    toastAction: document.getElementById('toastAction'),
    toastClose: document.getElementById('toastClose'),
    toastProgress: document.getElementById('toastProgress')
  };

  /* -------------------- HELPERS -------------------- */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(value) {
    return String(value ?? '').trim();
  }

  function safeUrl(url) {
    const raw = sanitizeText(url);
    if (!raw) return '';
    try {
      const parsed = new URL(raw, window.location.href);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function tmdbImg(path, size) {
    if (!path || typeof path !== 'string') return '';
    const cleaned = path.startsWith('/') ? path : `/${path}`;
    return `${TMDB_IMG_BASE}${size}${cleaned}`;
  }

  function normalizeSearch(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function vibrate(pattern) {
    try {
      if (typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
    } catch {
      // ignore unsupported
    }
  }

  function accentForId(id) {
    const n = Math.abs(Number(id) || 0);
    return ACCENT_PALETTE[n % ACCENT_PALETTE.length];
  }

  function formatRuntime(minutes) {
    const m = Number(minutes);
    if (!Number.isFinite(m) || m <= 0) return '';
    const h = Math.floor(m / 60);
    const rest = m % 60;
    if (h === 0) return `${rest}min`;
    if (rest === 0) return `${h}h`;
    return `${h}h ${rest}min`;
  }

  function formatDatePt(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getCountryNamePt(code) {
    const raw = sanitizeText(code).toUpperCase();
    if (!raw) return 'Desconhecido';
    if (FALLBACK_COUNTRIES_PT[raw]) return FALLBACK_COUNTRIES_PT[raw];
    if (regionNamesPt && /^[A-Z]{2}$/.test(raw)) {
      try {
        const name = regionNamesPt.of(raw);
        if (name && name !== raw) return name;
      } catch {
        // fallback below
      }
    }
    return raw;
  }

  const FLAG_CODE_ALIASES = {
    XC: 'cz'
  };

  const HISTORIC_FLAG_SVGS = {
    SU: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 16'%3E%3Crect width='24' height='16' fill='%23cc0000'/%3E%3Cpolygon points='5,2.2 5.7,4.2 7.8,4.2 6.1,5.4 6.7,7.4 5,6.2 3.3,7.4 3.9,5.4 2.2,4.2 4.3,4.2' fill='%23ffd700'/%3E%3C/svg%3E",
    YU: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 18'%3E%3Crect width='24' height='6' y='0' fill='%23003893'/%3E%3Crect width='24' height='6' y='6' fill='%23ffffff'/%3E%3Crect width='24' height='6' y='12' fill='%23de0000'/%3E%3Cpolygon points='12,4.6 13.1,7.7 16.4,7.7 13.7,9.6 14.7,12.7 12,10.8 9.3,12.7 10.3,9.6 7.6,7.7 10.9,7.7' fill='%23de0000' stroke='%23fcd116' stroke-width='0.7'/%3E%3C/svg%3E",
    DD: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 18'%3E%3Crect width='24' height='6' y='0' fill='%23000000'/%3E%3Crect width='24' height='6' y='6' fill='%23dd0000'/%3E%3Crect width='24' height='6' y='12' fill='%23ffce00'/%3E%3C/svg%3E",
    XG: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 18'%3E%3Crect width='24' height='6' y='0' fill='%23000000'/%3E%3Crect width='24' height='6' y='6' fill='%23dd0000'/%3E%3Crect width='24' height='6' y='12' fill='%23ffce00'/%3E%3C/svg%3E",
    CS: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 18'%3E%3Crect width='24' height='6' y='0' fill='%23003893'/%3E%3Crect width='24' height='6' y='6' fill='%23ffffff'/%3E%3Crect width='24' height='6' y='12' fill='%23de0000'/%3E%3C/svg%3E"
  };

  function getCountryFlagUrl(code) {
    const raw = sanitizeText(code).toUpperCase();
    if (!raw) return '';
    if (HISTORIC_FLAG_SVGS[raw]) return HISTORIC_FLAG_SVGS[raw];
    const mapped = FLAG_CODE_ALIASES[raw] || raw.toLowerCase();
    if (!/^[a-z]{2}$/.test(mapped)) return '';
    return `https://flagcdn.com/${mapped}.svg`;
  }

  function renderCountryFlagHtml(code) {
    const url = getCountryFlagUrl(code);
    if (!url) return '';
    return `<img class="country-flag" src="${escapeHtml(url)}" alt="" width="19" height="13" loading="lazy" decoding="async">`;
  }

  function getInitials(name) {
    const parts = sanitizeText(name).split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function normalizeSources(rawSources) {
    if (!Array.isArray(rawSources) || rawSources.length === 0) return ['tmdb'];
    const allowed = new Set(['tmdb', '1001', 'oscar']);
    const out = [];
    for (const s of rawSources) {
      const k = String(s || '').toLowerCase().trim();
      if (allowed.has(k) && !out.includes(k)) out.push(k);
    }
    return out.length > 0 ? out : ['tmdb'];
  }

  const CHANNEL_REGEX = /\b(channel|canal|canais)\b/i;
  const VARIANT_SUFFIX_REGEX = /\b(standard\s+with\s+ads|basic\s+with\s+ads|with\s+ads|ad[-\s]?supported|padr[aã]o\s+com\s+an[uú]ncios|b[aá]sico\s+com\s+an[uú]ncios|com\s+an[uú]ncios|premium|standard|essential|basic|kids)\b/i;

  function canonicalizeProviderName(rawName) {
    const cleaned = sanitizeText(rawName).replace(/\s+/g, ' ');
    if (!cleaned || CHANNEL_REGEX.test(cleaned)) return '';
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

    return cleaned
      .replace(/\s*[-–(]?\s*\b(standard\s+with\s+ads|basic\s+with\s+ads|with\s+ads|ad[-\s]?supported|padr[aã]o\s+com\s+an[uú]ncios|b[aá]sico\s+com\s+an[uú]ncios|com\s+an[uú]ncios|premium|standard|essential|basic|kids)\b\s*\)?\s*$/gi, '')
      .replace(/\s+[-–]\s*$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanProviderList(list) {
    if (!Array.isArray(list)) return [];
    const byKey = new Map();
    for (const p of list) {
      if (!p) continue;
      const raw = sanitizeText(p.name || p.provider_name);
      if (!raw || CHANNEL_REGEX.test(raw)) continue;
      const canonical = canonicalizeProviderName(raw);
      if (!canonical) continue;
      const key = normalizeSearch(canonical);
      const score = raw.toLowerCase() === canonical.toLowerCase()
        ? 3
        : (!VARIANT_SUFFIX_REGEX.test(raw) ? 2 : 1);
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, {
          id: Number(p.id || p.provider_id) || 0,
          name: canonical,
          logo_path: p.logo_path || null,
          _score: score
        });
      } else if (score > existing._score) {
        byKey.set(key, {
          id: Number(p.id || p.provider_id) || existing.id,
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

  function normalizeAwards(rawAwards) {
    if (!rawAwards || typeof rawAwards !== 'object') return {};
    const out = {};
    for (const key of ['oscar', 'cannes', 'golden_globe']) {
      const entry = rawAwards[key];
      if (!entry || typeof entry !== 'object') continue;
      const wins = Math.max(0, Number(entry.wins) || 0);
      const noms = Math.max(0, Number(entry.noms) || 0);
      const details = Array.isArray(entry.details)
        ? entry.details
            .filter((d) => d && (d.category || d.c))
            .map((d) => ({
              category: sanitizeText(d.category || d.c),
              year: sanitizeText(d.year || d.y),
              ceremony: sanitizeText(d.ceremony || ''),
              winner: Boolean(d.winner ?? d.w),
              nominee: sanitizeText(d.nominee || d.n || ''),
              detail: sanitizeText(d.detail || d.d || '')
            }))
        : [];
      if (wins > 0 || noms > 0 || details.length > 0) {
        out[key] = {
          wins,
          noms: Math.max(noms, wins),
          details
        };
      }
    }
    return out;
  }

  function normalizeMovie(movie) {
    if (!movie || movie.id == null) return null;
    const sources = normalizeSources(movie.sources);
    const inTmdb = sources.includes('tmdb');
    const numericRank = Number(movie.rank);
    const rank = inTmdb && Number.isFinite(numericRank) && numericRank > 0
      ? Math.round(numericRank)
      : null;

    const yearNum = movie.year != null
      ? Number(movie.year)
      : (typeof movie.release_date === 'string' && /^\d{4}/.test(movie.release_date)
        ? Number(movie.release_date.slice(0, 4))
        : null);

    const watchRaw = movie.watch_br || {};
    const oscarCategories = Array.isArray(movie.oscar_categories)
      ? [...new Set(movie.oscar_categories.map(sanitizeText).filter(Boolean))]
      : [];

    const countries = Array.isArray(movie.origin_countries) && movie.origin_countries.length
      ? movie.origin_countries
      : (Array.isArray(movie.production_countries)
        ? movie.production_countries.map((c) => (typeof c === 'string' ? c : c.iso_3166_1))
        : []);

    return {
      id: movie.id,
      rank,
      sources,
      oscar_categories: oscarCategories,
      imdb_id: sanitizeText(movie.imdb_id) || null,
      title: sanitizeText(movie.title || movie.original_title) || 'Sem título',
      original_title: sanitizeText(movie.original_title || movie.title),
      year: Number.isFinite(yearNum) && yearNum > 1880 ? yearNum : null,
      release_date: sanitizeText(movie.release_date) || null,
      vote_average: Number(movie.vote_average) || 0,
      vote_count: Number(movie.vote_count) || 0,
      runtime: Number(movie.runtime) || null,
      genres: Array.isArray(movie.genres)
        ? [...new Set(movie.genres.map((g) => (typeof g === 'string' ? g : g?.name)).map(sanitizeText).filter(Boolean))]
        : [],
      origin_countries: [...new Set(countries.map((c) => sanitizeText(c).toUpperCase()).filter(Boolean))],
      overview: sanitizeText(movie.overview),
      poster_path: movie.poster_path || null,
      backdrop_path: movie.backdrop_path || null,
      directors: Array.isArray(movie.directors) ? movie.directors.map(sanitizeText).filter(Boolean) : [],
      cast: Array.isArray(movie.cast)
        ? movie.cast.slice(0, 4).map((c) => ({
            name: sanitizeText(c?.name),
            character: sanitizeText(c?.character),
            profile_path: c?.profile_path || null
          })).filter((c) => c.name)
        : [],
      watch_br: {
        link: safeUrl(watchRaw.link) || null,
        flatrate: cleanProviderList(watchRaw.flatrate),
        free: cleanProviderList(watchRaw.free),
        rent: cleanProviderList(watchRaw.rent),
        buy: cleanProviderList(watchRaw.buy)
      },
      awards: normalizeAwards(movie.awards)
    };
  }

  function applyCatalog(raw, isDemo = false) {
    const rawMovies = Array.isArray(raw?.movies) ? raw.movies : [];
    const seen = new Set();
    const normalized = [];
    for (const m of rawMovies) {
      const item = normalizeMovie(m);
      if (!item) continue;
      const key = String(item.id);
      if (seen.has(key)) continue;
      seen.add(key);
      normalized.push(item);
    }
    catalog = {
      generated_at: raw?.generated_at || null,
      source: raw?.source || (isDemo ? 'Modo demonstração' : 'Catálogo local'),
      isDemo,
      movies: normalized
    };
    catalogById = new Map(normalized.map((m) => [String(m.id), m]));
  }

  /* Dynamic Top 500 rank — NEVER uses stale frozen item.rank from localStorage */
  function getLiveTop500Rank(movieOrId) {
    const id = typeof movieOrId === 'object' && movieOrId !== null ? movieOrId.id : movieOrId;
    if (id == null) return null;
    const match = catalogById.get(String(id));
    if (!match || !match.sources.includes('tmdb')) return null;
    return Number.isFinite(match.rank) && match.rank > 0 ? match.rank : null;
  }

  function getLiveSources(item) {
    const match = catalogById.get(String(item.id));
    if (match) return match.sources;
    if (Array.isArray(item.sources) && item.sources.length) return normalizeSources(item.sources);
    return [];
  }

  /* -------------------- PERSISTENCE -------------------- */
  function parseStateObject(parsed) {
    const f = parsed.filters || {};
    const ui = parsed.ui || {};
    const validCol = Object.prototype.hasOwnProperty.call(COLLECTION_META, f.collection) ? f.collection : 'all';
    return {
      version: 1,
      watched: Array.isArray(parsed.watched) ? parsed.watched : [],
      ignored: Array.isArray(parsed.ignored) ? parsed.ignored : [],
      currentMovieId: parsed.currentMovieId != null ? String(parsed.currentMovieId) : null,
      filters: {
        collection: validCol,
        onlyStreaming: typeof f.onlyStreaming === 'boolean' ? f.onlyStreaming : true,
        includeRentBuy: typeof f.includeRentBuy === 'boolean' ? f.includeRentBuy : false,
        providers: Array.isArray(f.providers)
          ? [...new Set(f.providers.map(canonicalizeProviderName).filter(Boolean))]
          : [],
        genres: Array.isArray(f.genres) ? f.genres : [],
        countries: Array.isArray(f.countries) ? f.countries : [],
        decades: Array.isArray(f.decades) ? f.decades.map(String) : [],
        oscarCategories: validCol === 'oscar' && Array.isArray(f.oscarCategories) ? f.oscarCategories : []
      },
      ui: {
        activeTab: ui.activeTab === 'ignored' ? 'ignored' : 'watched',
        filtersCollapsed: Boolean(ui.filtersCollapsed),
        listSort: ['date_desc', 'score_desc', 'score_asc', 'rank_asc', 'title_asc'].includes(ui.listSort)
          ? ui.listSort
          : 'date_desc'
      }
    };
  }
  
  function loadState() {
    const base = defaultState();
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parseStateObject(parsed);
      }
    } catch {
      // Guarda o conteúdo corrompido antes de qualquer sobrescrita
      if (raw) {
        try { localStorage.setItem(CORRUPT_BACKUP_KEY, raw); } catch {}
      }
    }
    // Tenta recuperar do espelho somente se STORAGE_KEY estiver ausente ou corrompido
    try {
      const backupRaw = localStorage.getItem(STATE_BACKUP_KEY);
      if (backupRaw) {
        const parsedBackup = JSON.parse(backupRaw);
        if (parsedBackup && typeof parsedBackup === 'object') {
          return parseStateObject(parsedBackup);
        }
      }
    } catch {}
    return base;
  }
  
  function saveState({ skipBackup = false } = {}) {
    const serialized = JSON.stringify(state);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
      if (!skipBackup) localStorage.setItem(STATE_BACKUP_KEY, serialized);
    } catch {
      try {
        localStorage.removeItem(CATALOG_CACHE_KEY);
        localStorage.setItem(STORAGE_KEY, serialized);
        if (!skipBackup) localStorage.setItem(STATE_BACKUP_KEY, serialized);
      } catch {
        showToast('Não foi possível salvar no navegador (espaço insuficiente).');
      }
    }
  }

  function getWatchedIdsSet() {
    return new Set(state.watched.map((i) => String(i.id)));
  }

  function getIgnoredIdsSet() {
    return new Set(state.ignored.map((i) => String(i.id)));
  }

  function getExcludedIdsSet() {
    const out = new Set();
    for (const i of state.watched) out.add(String(i.id));
    for (const i of state.ignored) out.add(String(i.id));
    return out;
  }

  function buildSnapshot(movie, extra = {}) {
    // Notice: we intentionally do NOT store frozen rank — rank is always resolved live from catalogById!
    return {
      id: movie.id,
      imdb_id: movie.imdb_id || null,
      title: movie.title,
      original_title: movie.original_title || movie.title,
      year: movie.year || null,
      poster_path: movie.poster_path || null,
      sources: [...movie.sources],
      oscar_categories: [...(movie.oscar_categories || [])],
      date: new Date().toISOString(),
      ...extra
    };
  }

  /* -------------------- PROVIDER & FILTERING -------------------- */
  function getEligibleProviders(movie, includeRentBuy) {
    const w = movie.watch_br || {};
    const list = [...(w.flatrate || []), ...(w.free || [])];
    if (includeRentBuy) list.push(...(w.rent || []), ...(w.buy || []));
    const seen = new Set();
    const out = [];
    for (const p of list) {
      if (!p || !p.name) continue;
      const key = p.name;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(p);
    }
    return out;
  }

  function getPendingMovies(collectionKey = null) {
    const excluded = getExcludedIdsSet();
    return catalog.movies.filter((m) => {
      if (excluded.has(String(m.id))) return false;
      if (collectionKey && collectionKey !== 'all') {
        return m.sources.includes(collectionKey);
      }
      return true;
    });
  }

  function matchesFilters(movie, filters, ignoreDim = null) {
    if (filters.collection && filters.collection !== 'all') {
      if (!movie.sources.includes(filters.collection)) return false;
    }

    const providers = getEligibleProviders(movie, filters.includeRentBuy);
    const providerNames = providers.map((p) => p.name);

    if (ignoreDim !== 'provider' && filters.onlyStreaming) {
      if (providerNames.length === 0) return false;
    }
    if (ignoreDim !== 'provider' && filters.providers.length > 0) {
      if (!filters.providers.some((sel) => providerNames.includes(sel))) return false;
    }
    if (ignoreDim !== 'genre' && filters.genres.length > 0) {
      if (!filters.genres.some((sel) => movie.genres.includes(sel))) return false;
    }
    if (ignoreDim !== 'country' && filters.countries.length > 0) {
      if (!filters.countries.some((sel) => movie.origin_countries.includes(sel))) return false;
    }
    if (ignoreDim !== 'decade' && filters.decades.length > 0) {
      if (!movie.year) return false;
      const dec = String(Math.floor(movie.year / 10) * 10);
      if (!filters.decades.includes(dec)) return false;
    }
    if (ignoreDim !== 'oscar' && filters.collection === 'oscar' && filters.oscarCategories.length > 0) {
      if (!filters.oscarCategories.some((cat) => movie.oscar_categories.includes(cat))) return false;
    }
    return true;
  }

  function buildPool() {
    return getPendingMovies().filter((m) => matchesFilters(m, state.filters));
  }

  function getFacetOptions(dim) {
    const basePending = getPendingMovies(state.filters.collection);
    const matchSubset = getPendingMovies().filter((m) => matchesFilters(m, state.filters, dim));

    const totalMap = new Map();
    const matchMap = new Map();

    const extractValues = (movie) => {
      if (dim === 'provider') {
        return getEligibleProviders(movie, state.filters.includeRentBuy).map((p) => p.name);
      }
      if (dim === 'genre') return movie.genres;
      if (dim === 'country') return movie.origin_countries;
      if (dim === 'decade') {
        if (!movie.year) return [];
        return [String(Math.floor(movie.year / 10) * 10)];
      }
      if (dim === 'oscar') return movie.oscar_categories || [];
      return [];
    };

    for (const m of basePending) {
      for (const v of extractValues(m)) {
        totalMap.set(v, (totalMap.get(v) || 0) + 1);
      }
    }
    for (const m of matchSubset) {
      for (const v of extractValues(m)) {
        matchMap.set(v, (matchMap.get(v) || 0) + 1);
      }
    }

    const meta = FILTER_META[dim];
    const selectedSet = new Set(state.filters[meta.key]);
    const allKeys = new Set([...totalMap.keys(), ...selectedSet]);

    const items = Array.from(allKeys).map((value) => {
      const label = dim === 'country'
        ? getCountryNamePt(value)
        : (dim === 'decade' ? `Anos ${value}` : value);
      return {
        value,
        label,
        total: totalMap.get(value) || 0,
        match: matchMap.get(value) || 0,
        selected: selectedSet.has(value)
      };
    });

    items.sort((a, b) => {
      if (meta.sortMode === 'alpha') {
        return a.label.localeCompare(b.label, 'pt-BR');
      }
      if (meta.sortMode === 'decade') {
        return Number(b.value) - Number(a.value);
      }
      if (meta.sortMode === 'oscar') {
        const ia = OSCAR_CATEGORY_ORDER.indexOf(a.value);
        const ib = OSCAR_CATEGORY_ORDER.indexOf(b.value);
        const oa = ia === -1 ? 999 : ia;
        const ob = ib === -1 ? 999 : ib;
        if (oa !== ob) return oa - ob;
        return a.label.localeCompare(b.label, 'pt-BR');
      }
      // default: count desc (match -> total -> alpha)
      if (b.match !== a.match) return b.match - a.match;
      if (b.total !== a.total) return b.total - a.total;
      return a.label.localeCompare(b.label, 'pt-BR');
    });

    return items;
  }

  /* -------------------- COLLECTION & FILTER UI -------------------- */
  function renderCollectionBar() {
    const active = state.filters.collection || 'all';
    const meta = COLLECTION_META[active] || COLLECTION_META.all;

    for (const key of Object.keys(COLLECTION_META)) {
      const countEl = document.getElementById(`colCount-${key}`);
      if (countEl) countEl.textContent = String(getPendingMovies(key).length);
    }

    el.collectionBar.querySelectorAll('.collection-btn').forEach((btn) => {
      const isAct = btn.dataset.collection === active;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    el.collectionDescription.textContent = meta.stamp;
    el.collectionDescription.className = `collection-stamp is-${active}`;
    document.body.dataset.collection = active;

    const showOscar = active === 'oscar';
    el.oscarFilterField.hidden = !showOscar;
    el.filtersGrid.classList.toggle('has-oscar', showOscar);
  }

  function hasActiveNonCollectionFilters() {
    const f = state.filters;
    return (
      f.onlyStreaming ||
      f.includeRentBuy ||
      f.providers.length > 0 ||
      f.genres.length > 0 ||
      f.countries.length > 0 ||
      f.decades.length > 0 ||
      (f.collection === 'oscar' && f.oscarCategories.length > 0)
    );
  }

  function rebuildMultiSelect(dim) {
    const meta = FILTER_META[dim];
    const root = document.getElementById(`ms-${dim}`);
    const valEl = document.getElementById(`msValue-${dim}`);
    const countEl = document.getElementById(`msCount-${dim}`);
    const optionsEl = document.getElementById(`msOptions-${dim}`);
    const searchEl = document.getElementById(`msSearch-${dim}`);
    if (!root || !valEl || !countEl || !optionsEl) return;

    const selected = state.filters[meta.key];
    const items = getFacetOptions(dim);

    root.classList.toggle('has-selection', selected.length > 0);
    if (selected.length === 0) {
      valEl.textContent = meta.allText;
    } else if (selected.length === 1) {
      const single = items.find((i) => i.value === selected[0]);
      const label = single ? single.label : (dim === 'country' ? getCountryNamePt(selected[0]) : selected[0]);
      if (dim === 'country') {
        valEl.innerHTML = `<span class="multi-trigger-flag-wrap">${renderCountryFlagHtml(selected[0])}<span class="multi-trigger-flag-label">${escapeHtml(label)}</span></span>`;
      } else {
        valEl.textContent = label;
      }
    } else {
      valEl.textContent = meta.plural(selected.length);
    }
    countEl.textContent = meta.selectedText(selected.length);

    const query = searchEl ? normalizeSearch(searchEl.value) : '';
    const visible = query ? items.filter((i) => normalizeSearch(i.label).includes(query)) : items;

    if (visible.length === 0) {
      optionsEl.innerHTML = '<p class="multi-no-results">Nenhuma opção encontrada.</p>';
      return;
    }

    const showFullRatio = items.some((i) => i.match !== i.total);
    optionsEl.innerHTML = visible.map((item) => {
      const disabled = !item.selected && item.match === 0;
      const countText = showFullRatio ? `${item.match}/${item.total}` : String(item.total);
      const flagHtml = dim === 'country' ? renderCountryFlagHtml(item.value) : '';
      return `
        <label class="multi-option ${item.selected ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}">
          <input type="checkbox" value="${escapeHtml(item.value)}" data-dim="${dim}" ${item.selected ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
          ${flagHtml}
          <span class="multi-option-label">${escapeHtml(item.label)}</span>
          <span class="multi-option-count">${escapeHtml(countText)}</span>
        </label>`;
    }).join('');
  }

  function renderActiveFilterChips() {
    const chips = [];
    for (const dim of ['provider', 'genre', 'country', 'decade', 'oscar']) {
      if (dim === 'oscar' && state.filters.collection !== 'oscar') continue;
      const meta = FILTER_META[dim];
      for (const val of state.filters[meta.key]) {
        const label = dim === 'country'
          ? getCountryNamePt(val)
          : (dim === 'decade' ? `Anos ${val}` : val);
        const flagHtml = dim === 'country' ? renderCountryFlagHtml(val) : '';
        chips.push(`
          <span class="active-chip ${dim === 'oscar' ? 'is-oscar' : ''}">
            <span class="active-chip-group">${escapeHtml(meta.chipLabel)}:</span>
            ${flagHtml}
            <span>${escapeHtml(label)}</span>
            <button type="button" class="active-chip-remove" data-dim="${dim}" data-value="${escapeHtml(val)}" aria-label="Remover ${escapeHtml(label)}">✕</button>
          </span>`);
      }
    }
    if (chips.length === 0) {
      el.activeFilterChips.hidden = true;
      el.activeFilterChips.innerHTML = '';
    } else {
      el.activeFilterChips.hidden = false;
      el.activeFilterChips.innerHTML = chips.join('');
    }
  }

  function refreshFilterUI({ markDirty = false } = {}) {
    el.filterOnlyStreaming.checked = state.filters.onlyStreaming;
    el.filterIncludeRentBuy.checked = state.filters.includeRentBuy;
    el.filtersBody.classList.toggle('is-collapsed', state.ui.filtersCollapsed);
    el.toggleFiltersBtn.setAttribute('aria-expanded', String(!state.ui.filtersCollapsed));
    el.toggleFiltersBtn.textContent = state.ui.filtersCollapsed ? 'Expandir' : 'Recolher';

    renderCollectionBar();
    for (const dim of ['provider', 'genre', 'country', 'decade', 'oscar']) {
      rebuildMultiSelect(dim);
    }
    renderActiveFilterChips();

    const pool = buildPool();
    const totalCol = getPendingMovies(state.filters.collection).length;
    el.poolMatchPill.classList.toggle('is-empty', pool.length === 0);
    el.poolMatchPill.textContent = pool.length === 1
      ? '1 filme na roleta'
      : `${pool.length} de ${totalCol} na roleta`;

    if (markDirty) {
      filtersDirty = true;
      const newKey = pool.map((m) => String(m.id)).sort().join(',')
      if (newKey !== lastPoolIdsKey && !isSpinning) {
        lastPoolIdsKey = newKey;
        buildReelPreview(pool, currentMovie);
      }
    }

    updateSpinButtonState(pool);
    renderStaleBanner(pool);
  }

  function updateSpinButtonState(pool = buildPool()) {
    if (isSpinning) {
      el.spinBtn.disabled = true;
      el.spinBtn.classList.add('is-spinning');
      el.spinBtn.classList.remove('is-ready');
      el.spinBtnLabel.textContent = 'Sorteando…';
      return;
    }

    el.spinBtn.classList.remove('is-spinning');
    if (pool.length === 0) {
      el.spinBtn.disabled = true;
      el.spinBtn.classList.remove('is-ready');
      el.spinBtnLabel.textContent = 'Nenhum filme disponível';
      el.rouletteHint.hidden = true;
      return;
    }

    el.spinBtn.disabled = false;
    el.spinBtn.classList.toggle('is-ready', filtersDirty);
    if (filtersDirty) {
      el.spinBtnLabel.textContent = pool.length === 1 ? 'Mostrar único filme' : `Girar roleta (${pool.length})`;
      el.rouletteHint.textContent = 'Filtros atualizados — toque para sortear nesta seleção.';
      el.rouletteHint.hidden = false;
    } else {
      el.spinBtnLabel.textContent = pool.length === 1 ? 'Ver único filme' : (currentMovie ? 'Girar novamente' : 'Girar roleta');
      el.rouletteHint.hidden = true;
    }
  }

  function renderStaleBanner(pool = buildPool()) {
    const hero = el.movieStage.querySelector('.movie-hero');
    if (!hero || !currentMovie) return;
    const stillMatches = pool.some((m) => String(m.id) === String(currentMovie.id));
    hero.classList.toggle('is-waiting', !stillMatches && filtersDirty);
    let pill = hero.querySelector('.stale-filter-pill');
    if (!stillMatches && !isSpinning) {
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'stale-filter-pill';
        pill.textContent = 'Fora dos filtros atuais — gire para sortear outro';
        hero.querySelector('.hero-details')?.prepend(pill);
      }
    } else if (pill) {
      pill.remove();
    }
  }

  function closeAllMultiSelects(exceptDim = null) {
    document.querySelectorAll('.multi-select').forEach((ms) => {
      const dim = ms.dataset.filter;
      if (dim === exceptDim) return;
      ms.classList.remove('is-open');
      const trig = document.getElementById(`msTrigger-${dim}`);
      const panel = document.getElementById(`msPanel-${dim}`);
      if (trig) trig.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    });
  }

  function toggleMultiSelect(dim) {
    const ms = document.getElementById(`ms-${dim}`);
    const trig = document.getElementById(`msTrigger-${dim}`);
    const panel = document.getElementById(`msPanel-${dim}`);
    if (!ms || !trig || !panel) return;
    const opening = panel.hidden;
    closeAllMultiSelects(opening ? dim : null);
    panel.hidden = !opening;
    ms.classList.toggle('is-open', opening);
    trig.setAttribute('aria-expanded', String(opening));
    if (opening) {
      const search = document.getElementById(`msSearch-${dim}`);
      if (search) setTimeout(() => search.focus(), 30);
    }
  }

  /* -------------------- ROULETTE REEL -------------------- */
  function reelOffsetForIndex(idx) {
    const vpW = el.rouletteViewport.clientWidth;
    const card = el.rouletteTrack.children[idx];
    if (card) {
      // offsetLeft/offsetWidth ignoram transform: scale() aplicado nos cartões
      return vpW / 2 - (card.offsetLeft + card.offsetWidth / 2);
    }
    const rootStyle = getComputedStyle(document.documentElement);
    const cardW = parseFloat(rootStyle.getPropertyValue('--reel-card-w')) || 84;
    const gap = parseFloat(rootStyle.getPropertyValue('--reel-gap')) || 10;
    return vpW / 2 - (idx * (cardW + gap) + cardW / 2);
  }

  function renderReelCardHtml(movie, isWinner = false, eager = false) {
    const poster = tmdbImg(movie.poster_path, 'w185');
    const liveRank = getLiveTop500Rank(movie);
    if (poster) {
      return `
        <div class="reel-card ${isWinner ? 'is-winner' : ''}" data-id="${escapeHtml(movie.id)}">
          <img class="reel-poster" src="${escapeHtml(poster)}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
        </div>`;
    }
    return `
      <div class="reel-card ${isWinner ? 'is-winner' : ''}" data-id="${escapeHtml(movie.id)}">
        <div class="reel-fallback" style="--accent:${accentForId(movie.id)}">
          <span class="reel-fallback-rank">${liveRank ? `#${liveRank}` : (movie.sources.includes('oscar') ? 'Oscar' : '1001')}</span>
          <span class="reel-fallback-title">${escapeHtml(movie.title)}</span>
          <span class="reel-fallback-year">${movie.year || ''}</span>
        </div>
      </div>`;
  }

  function pickShuffledSample(pool, count) {
    const out = [];
    if (pool.length === 0) return out;
    let bag = [];
    while (out.length < count) {
      if (bag.length === 0) {
        bag = [...pool];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
      }
      out.push(bag.pop());
    }
    return out;
  }

  function buildReelPreview(pool, highlightMovie = null) {
    if (pool.length === 0) {
      el.rouletteViewport.classList.add('is-empty');
      el.rouletteViewport.classList.remove('is-winner', 'is-spinning');
      el.rouletteEmpty.hidden = false;
      el.rouletteTrack.innerHTML = '';
      el.rouletteTrack.style.transform = 'translate3d(0,0,0)';
      return;
    }

    el.rouletteViewport.classList.remove('is-empty', 'is-spinning');
    el.rouletteEmpty.hidden = true;

    const previewCount = 19;
    const centerIdx = Math.floor(previewCount / 2);
    const items = pickShuffledSample(pool, previewCount);
    const winnerInPool = highlightMovie && pool.some((m) => String(m.id) === String(highlightMovie.id));
    if (winnerInPool) items[centerIdx] = highlightMovie;

    el.rouletteTrack.innerHTML = items
      .map((m, idx) => renderReelCardHtml(m, winnerInPool && idx === centerIdx, Math.abs(idx - centerIdx) <= 4))
      .join('');
    el.rouletteViewport.classList.toggle('is-winner', Boolean(winnerInPool));

    if (el.rouletteViewport.clientWidth > 0) {
      const x = reelOffsetForIndex(centerIdx);
      el.rouletteTrack.style.transform = `translate3d(${x}px, 0, 0)`;
    }
  }

  function spinRoulette({ instant = false } = {}) {
    if (isSpinning) return;
    const pool = buildPool();
    if (pool.length === 0) {
      updateSpinButtonState(pool);
      return;
    }

    filtersDirty = false;
    openAwardKey = null;
    lastPoolIdsKey = pool.map((m) => String(m.id)).sort().join(',')

    // Pick winner avoiding repeating currentMovie when pool > 1
    let candidates = pool;
    if (currentMovie && pool.length > 1) {
      candidates = pool.filter((m) => String(m.id) !== String(currentMovie.id));
    }
    const winner = candidates[Math.floor(Math.random() * candidates.length)];

    if (pool.length === 1 || instant || prefersReducedMotion()) {
      currentMovie = winner;
      state.currentMovieId = winner.id;
      saveState();
      buildReelPreview(pool, winner);
      renderMovieCard(winner, { reveal: true, singleBanner: pool.length === 1 });
      updateSpinButtonState(pool);
      vibrate(25);
      return;
    }

    isSpinning = true;
    updateSpinButtonState(pool);
    el.rouletteViewport.classList.remove('is-empty', 'is-winner');
    el.rouletteViewport.classList.add('is-spinning');
    el.rouletteEmpty.hidden = true;
    el.rouletteSkipHint.hidden = false;

    const strip = pickShuffledSample(pool, REEL_TOTAL_CARDS);
    strip[REEL_WINNER_INDEX] = winner;
    el.rouletteTrack.innerHTML = strip
      .map((m, idx) => renderReelCardHtml(m, false, Math.abs(idx - REEL_WINNER_INDEX) <= 4))
      .join('');

    const startIdx = 2;
    const startX = reelOffsetForIndex(startIdx);
    const endX = reelOffsetForIndex(REEL_WINNER_INDEX);
    const totalDist = endX - startX;
    const startTime = performance.now();
    let lastPassedIdx = startIdx;
    let rafId = null;

    const finish = () => {
      if (rafId) cancelAnimationFrame(rafId);
      isSpinning = false;
      spinCancelFn = null;
      el.rouletteViewport.classList.remove('is-spinning');
      el.rouletteViewport.classList.add('is-winner');
      el.rouletteSkipHint.hidden = true;
      el.rouletteMarker.classList.remove('is-tick');
      const cards = el.rouletteTrack.querySelectorAll('.reel-card');
      cards[REEL_WINNER_INDEX]?.classList.add('is-winner');
      el.rouletteTrack.style.transform = `translate3d(${reelOffsetForIndex(REEL_WINNER_INDEX)}px, 0, 0)`;
      currentMovie = winner;
      state.currentMovieId = winner.id;
      saveState();
      renderMovieCard(winner, { reveal: true });
      updateSpinButtonState(buildPool());
      requestAnimationFrame(() => {
        if (!isSpinning && el.rouletteViewport.clientWidth > 0) {
          el.rouletteTrack.style.transform = `translate3d(${reelOffsetForIndex(REEL_WINNER_INDEX)}px, 0, 0)`;
        }
      });
      vibrate([18, 28, 35]);
    };

    spinCancelFn = finish;

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / SPIN_DURATION_MS);
      const ease = 1 - Math.pow(1 - t, 3.3);
      const x = startX + totalDist * ease;
      el.rouletteTrack.style.transform = `translate3d(${x}px, 0, 0)`;

      const approxIdx = Math.round(startIdx + (REEL_WINNER_INDEX - startIdx) * ease);
      if (approxIdx !== lastPassedIdx) {
        lastPassedIdx = approxIdx;
        el.rouletteMarker.classList.add('is-tick');
        setTimeout(() => el.rouletteMarker.classList.remove('is-tick'), 65);
        vibrate(t > 0.72 ? 12 : 7);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        finish();
      }
    };

    rafId = requestAnimationFrame(step);
  }

  /* -------------------- MOVIE CARD RENDERING -------------------- */
  function renderSourceChipsHtml(sources, rankNum, { includeOscarIcon = true } = {}) {
    const chips = [];
    if (sources.includes('tmdb')) {
      const label = rankNum ? `Top 500 · #${rankNum}` : 'Top 500';
      chips.push(`<span class="source-chip is-tmdb">${escapeHtml(label)}</span>`);
    }
    if (sources.includes('1001')) {
      chips.push('<span class="source-chip is-1001">1001 Filmes</span>');
    }
    if (sources.includes('oscar')) {
      const icon = includeOscarIcon
        ? '<img src="./icons/trophy-oscar.svg" alt="" width="10" height="13">'
        : '';
      chips.push(`<span class="source-chip is-oscar">${icon}Oscar</span>`);
    }
    return chips.join('');
  }

  function renderScoreRing(voteAvg) {
    const score = Math.max(0, Math.min(10, Number(voteAvg) || 0));
    const pct = Math.round(score * 10);
    const radius = 26;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - pct / 100);
    const color = pct >= 70 ? '#21d07a' : (pct >= 45 ? '#d2d531' : '#db2360');
    const track = pct >= 70 ? '#204529' : (pct >= 45 ? '#423d0f' : '#571435');
    return `
      <div class="score-ring" aria-label="Nota TMDB ${pct}%">
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="${radius}" fill="none" stroke="${track}" stroke-width="4.5"></circle>
          <circle cx="30" cy="30" r="${radius}" fill="none" stroke="${color}" stroke-width="4.5"
            stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <span class="score-ring-text">${pct}<sup>%</sup></span>
      </div>`;
  }

  function awardSummaryText(key, entry) {
    const meta = AWARD_META[key];
    const parts = [];
    if (entry.wins > 0) parts.push(entry.wins === 1 ? '1 prêmio' : `${entry.wins} prêmios`);
    if (entry.noms > 0 && entry.noms > entry.wins) {
      parts.push(entry.noms === 1 ? '1 indicação' : `${entry.noms} indicações`);
    } else if (entry.wins === 0 && entry.noms > 0) {
      parts.push(entry.noms === 1 ? '1 indicação' : `${entry.noms} indicações`);
    }
    if (parts.length === 0 && entry.details?.length) {
      parts.push(`${entry.details.length} ${entry.details.length === 1 ? 'registro' : 'registros'}`);
    }
    return `${meta.label}: ${parts.join(' · ')}`;
  }

  function renderAwardDetailsHtml(key, entry) {
    const meta = AWARD_META[key];
    const details = entry.details || [];
    if (details.length === 0) {
      return `
        <div class="award-details-panel ${meta.cls}" id="awardDetailsPanel" role="region" aria-label="Detalhes de ${escapeHtml(meta.label)}">
          <div class="award-details-head">
            <span class="award-details-title">
              <img class="award-trophy-img ${key === 'cannes' ? 'is-cannes' : ''}" src="${meta.icon}" alt="${escapeHtml(meta.alt)}" width="18" height="22">
              ${escapeHtml(meta.label)}
            </span>
          </div>
          <p class="award-empty-note">As categorias detalhadas serão carregadas na próxima atualização do catálogo pelo GitHub Actions.</p>
        </div>`;
    }

    const wins = details.filter((d) => d.winner);
    const noms = details.filter((d) => !d.winner);

    const renderList = (arr, isWin) => arr.map((d) => {
      const metaBits = [d.year, d.nominee].filter(Boolean).join(' · ');
      return `
        <li class="award-detail-item ${isWin ? 'is-win' : ''}">
          <span class="award-detail-dot" aria-hidden="true"></span>
          <span class="award-detail-cat">${escapeHtml(d.category)}</span>
          ${metaBits ? `<span class="award-detail-meta">(${escapeHtml(metaBits)})</span>` : ''}
        </li>`;
    }).join('');

    return `
      <div class="award-details-panel ${meta.cls}" id="awardDetailsPanel" role="region" aria-label="Detalhes de ${escapeHtml(meta.label)}">
        <div class="award-details-head">
          <span class="award-details-title">
            <img class="award-trophy-img ${key === 'cannes' ? 'is-cannes' : ''}" src="${meta.icon}" alt="${escapeHtml(meta.alt)}" width="18" height="22">
            ${escapeHtml(awardSummaryText(key, entry))}
          </span>
        </div>
        ${wins.length ? `
          <div class="award-detail-group">
            <span class="award-detail-group-title is-win">Vencidas (${wins.length})</span>
            <ul class="award-detail-list">${renderList(wins, true)}</ul>
          </div>` : ''}
        ${noms.length ? `
          <div class="award-detail-group">
            <span class="award-detail-group-title">${key === 'cannes' ? 'Seleção / Outras indicações' : 'Indicações'} (${noms.length})</span>
            <ul class="award-detail-list">${renderList(noms, false)}</ul>
          </div>` : ''}
      </div>`;
  }

  function renderAwardsSection(movie) {
    const awards = movie.awards || {};
    const keys = ['oscar', 'cannes', 'golden_globe'].filter((k) => awards[k]);
    if (keys.length === 0) return '';

    const badges = keys.map((key) => {
      const entry = awards[key];
      const meta = AWARD_META[key];
      const isOpen = openAwardKey === key;
      return `
        <button type="button" class="award-badge is-toggle ${meta.cls} ${isOpen ? 'is-open' : ''}"
          data-award-toggle="${key}" aria-expanded="${String(isOpen)}" aria-controls="awardDetailsPanel">
          <img class="award-trophy-img ${key === 'cannes' ? 'is-cannes' : ''}" src="${meta.icon}" alt="${escapeHtml(meta.alt)}" width="18" height="22">
          <span>${escapeHtml(awardSummaryText(key, entry))}</span>
          <span class="award-chevron" aria-hidden="true">▾</span>
        </button>`;
    }).join('');

    const panel = openAwardKey && awards[openAwardKey]
      ? renderAwardDetailsHtml(openAwardKey, awards[openAwardKey])
      : '';

    return `
      <div class="awards-block" id="awardsBlock">
        <div class="awards-row">${badges}</div>
        ${panel}
      </div>`;
  }

  function renderWatchPanel(movie) {
    const w = movie.watch_br || {};
    const stream = [...(w.flatrate || []), ...(w.free || [])].filter(
      (p, idx, arr) => arr.findIndex((x) => x.name === p.name) === idx
    );
    const rentBuy = [...(w.rent || []), ...(w.buy || [])].filter(
      (p, idx, arr) => arr.findIndex((x) => x.name === p.name) === idx
    );

    const pills = (list) => list.map((p) => {
      const logo = tmdbImg(p.logo_path, 'w92');
      return `
        <span class="provider-pill ${logo ? '' : 'no-logo'}">
          ${logo ? `<img class="provider-logo" src="${escapeHtml(logo)}" alt="" loading="lazy">` : ''}
          <span>${escapeHtml(p.name)}</span>
        </span>`;
    }).join('');

    const hasAny = stream.length > 0 || rentBuy.length > 0;
    const link = safeUrl(w.link);

    return `
      <div class="watch-panel">
        <div class="watch-header">
          <span class="block-label" style="margin:0;">Onde assistir no Brasil</span>
          ${link ? `<a class="watch-link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Ver no TMDB / JustWatch ↗</a>` : ''}
        </div>
        ${hasAny ? `
          <div class="watch-groups">
            ${stream.length ? `<div class="watch-group"><span class="watch-group-label">Assinatura</span><div class="watch-group-pills">${pills(stream)}</div></div>` : ''}
            ${rentBuy.length ? `<div class="watch-group"><span class="watch-group-label">Aluguel/Compra</span><div class="watch-group-pills">${pills(rentBuy)}</div></div>` : ''}
          </div>
        ` : `<p class="watch-empty">Sem disponibilidade listada no streaming brasileiro no momento.</p>`}
      </div>`;
  }

  function renderEmptyStage() {
    const poolTotal = getPendingMovies(state.filters.collection).length;
    if (poolTotal === 0) {
      const colLabel = COLLECTION_META[state.filters.collection]?.label || 'catálogo';
      el.movieStage.innerHTML = `
        <div class="empty-state">
          <h2>Coleção "${escapeHtml(colLabel)}" zerada!</h2>
          <p>Todos os filmes dessa seleção já foram marcados como assistidos ou ignorados. Troque de coleção ou revise sua lista para trazer algum título de volta.</p>
          <button type="button" class="btn-primary" id="emptySwitchAllBtn">Ver todas as coleções</button>
        </div>`;
      el.movieStage.querySelector('#emptySwitchAllBtn')?.addEventListener('click', () => setCollection('all'));
      return;
    }

    el.movieStage.innerHTML = `
      <div class="empty-state">
        <h2>Nenhum filme combina com esses filtros</h2>
        <p>Tente remover algum streaming, gênero, país, década ou categoria do Oscar para ampliar a roleta.</p>
        <button type="button" class="btn-primary" id="emptyClearFiltersBtn">Limpar filtros</button>
      </div>`;
    el.movieStage.querySelector('#emptyClearFiltersBtn')?.addEventListener('click', clearNonCollectionFilters);
  }

  function renderMovieCard(movie, { reveal = false, singleBanner = false } = {}) {
    if (!movie) {
      renderEmptyStage();
      return;
    }

    const poster = tmdbImg(movie.poster_path, 'w500');
    const backdrop = tmdbImg(movie.backdrop_path, 'w1280');
    const liveRank = getLiveTop500Rank(movie);
    const runtime = formatRuntime(movie.runtime);
    const imdbUrl = movie.imdb_id ? `https://www.imdb.com/title/${encodeURIComponent(movie.imdb_id)}/` : '';
    const originalDiff = movie.original_title && normalizeSearch(movie.original_title) !== normalizeSearch(movie.title);

    const countryChips = movie.origin_countries.map(
      (c) => `<span class="country-chip">${renderCountryFlagHtml(c)}<span>${escapeHtml(getCountryNamePt(c))}</span></span>`
    ).join('');

    const genres = movie.genres.map((g) => `<span class="meta-pill">${escapeHtml(g)}</span>`).join('');

    const castHtml = movie.cast.length ? `
      <div>
        <div class="block-label">Elenco principal</div>
        <div class="cast-row">
          ${movie.cast.map((c) => {
            const avatar = tmdbImg(c.profile_path, 'w185');
            return `
              <div class="cast-item">
                ${avatar
                  ? `<img class="cast-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(c.name)}" loading="lazy">`
                  : `<span class="cast-initials" aria-hidden="true">${escapeHtml(getInitials(c.name))}</span>`}
                <div class="cast-text">
                  <div class="cast-name" title="${escapeHtml(c.name)}">${escapeHtml(c.name)}</div>
                  ${c.character ? `<div class="cast-char" title="${escapeHtml(c.character)}">${escapeHtml(c.character)}</div>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>` : '';

    const bannerHtml = singleBanner
      ? '<div class="single-movie-banner">Único filme não assistido nesta combinação de filtros</div>'
      : '';

    el.movieStage.innerHTML = `
      ${bannerHtml}
      <article class="movie-hero ${reveal ? 'is-revealing' : ''}" data-movie-id="${escapeHtml(movie.id)}">
        ${backdrop ? `<div class="hero-backdrop" style="background-image:url('${escapeHtml(backdrop)}')"></div>` : ''}
        <div class="hero-inner">
          <div class="hero-poster-wrap">
            ${poster
              ? `<img class="hero-poster" src="${escapeHtml(poster)}" alt="Pôster de ${escapeHtml(movie.title)}" loading="eager">`
              : `<div class="poster-fallback" style="--accent:${accentForId(movie.id)}">
                  <span class="poster-fallback-mark">${liveRank ? `Top 500 · #${liveRank}` : (movie.sources.includes('oscar') ? 'Oscar' : '1001 Filmes')}</span>
                  <span class="poster-fallback-title">${escapeHtml(movie.title)}</span>
                  <span class="poster-fallback-year">${movie.year || ''}</span>
                </div>`}
          </div>

          <div class="hero-details">
            <div class="hero-eyebrow">
              <div class="source-chips">
                ${renderSourceChipsHtml(movie.sources, liveRank)}
              </div>
            </div>

            <h1 class="movie-title">
              ${escapeHtml(movie.title)}
              ${movie.year ? `<span class="movie-year">(${movie.year})</span>` : ''}
            </h1>

            ${(originalDiff || countryChips) ? `
              <div class="movie-original-line">
                ${originalDiff ? `<span class="movie-original">${escapeHtml(movie.original_title)}</span>` : ''}
                ${countryChips ? `<span class="country-chips">${countryChips}</span>` : ''}
              </div>` : ''}

            <div class="score-meta-row">
              <div class="user-score">
                ${renderScoreRing(movie.vote_average)}
                <div>
                  <span class="score-label">Avaliação TMDB</span>
                  <span class="score-sub">${movie.vote_count ? `${movie.vote_count.toLocaleString('pt-BR')} votos` : 'Média pública'}</span>
                </div>
              </div>
              <div class="meta-facts">
                ${genres}
                ${runtime ? `<span class="meta-runtime">· ${escapeHtml(runtime)}</span>` : ''}
              </div>
            </div>

            ${renderAwardsSection(movie)}

            <p class="synopsis">${escapeHtml(movie.overview || 'Sinopse em português ainda não disponível na TMDB.')}</p>

            ${movie.directors.length ? `
              <div class="director-line">
                <span class="director-label">Direção:</span>
                <span class="director-name">${escapeHtml(movie.directors.join(', '))}</span>
              </div>` : ''}

            ${castHtml}
            ${renderWatchPanel(movie)}

            <div class="movie-actions">
              <button type="button" class="btn-watched" id="markWatchedBtn">✓ Já assisti</button>
              <button type="button" class="btn-ignore" id="markIgnoredBtn">Ignorar</button>
              ${imdbUrl ? `<a class="btn-imdb" href="${escapeHtml(imdbUrl)}" target="_blank" rel="noopener noreferrer">IMDb ↗</a>` : ''}
            </div>
          </div>
        </div>
      </article>`;

    bindMovieCardActions(movie);
  }

  function bindMovieCardActions(movie) {
    el.movieStage.querySelector('#markWatchedBtn')?.addEventListener('click', () => stampAndAdvance(movie, 'watched'));
    el.movieStage.querySelector('#markIgnoredBtn')?.addEventListener('click', () => stampAndAdvance(movie, 'ignored'));

    el.movieStage.querySelectorAll('[data-award-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.awardToggle;
        openAwardKey = openAwardKey === key ? null : key;
        const container = el.movieStage.querySelector('#awardsBlock');
        if (container) {
          container.outerHTML = renderAwardsSection(movie);
          bindMovieCardAwardToggles(movie);
        }
      });
    });
  }

  function bindMovieCardAwardToggles(movie) {
    el.movieStage.querySelectorAll('[data-award-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.awardToggle;
        openAwardKey = openAwardKey === key ? null : key;
        const container = el.movieStage.querySelector('#awardsBlock');
        if (container) {
          container.outerHTML = renderAwardsSection(movie);
          bindMovieCardAwardToggles(movie);
        }
      });
    });
  }

  /* -------------------- ACTIONS: WATCHED / IGNORED -------------------- */
  function showStampOverlay(type) {
    document.querySelectorAll('.action-stamp-overlay').forEach((n) => n.remove());
    const overlay = document.createElement('div');
    overlay.className = 'action-stamp-overlay';
    overlay.innerHTML = `<div class="action-stamp ${type === 'watched' ? 'is-watched' : 'is-ignored'}">${type === 'watched' ? '✓ Assistido' : 'Ignorado'}</div>`;
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), STAMP_HOLD_MS + EXIT_DURATION_MS + 60);
  }

  function stampAndAdvance(movie, type) {
    if (!movie || isSpinning) return;
    const hero = el.movieStage.querySelector('.movie-hero');
    vibrate(type === 'watched' ? [20, 30, 20] : 22);

    if (type === 'watched') {
      markWatched(movie, { silent: true });
    } else {
      markIgnored(movie, { silent: true });
    }

    const notify = () => {
      if (type === 'watched') {
        showToast(`"${movie.title}" adicionado aos Assistidos.`, {
          actionLabel: 'Avaliar',
          onAction: () => openRatingModal(movie.id),
          duration: 5000,
          countdown: true
        });
      } else {
        showToast(`"${movie.title}" ignorado.`, {
          actionLabel: 'Desfazer',
          onAction: () => undoIgnored(movie.id),
          duration: 5000,
          countdown: true
        });
      }
    };

    const doAdvance = () => {
      renderAll();
      const nextPool = buildPool();
      if (nextPool.length > 0) {
        spinRoulette({ instant: nextPool.length === 1 });
      } else {
        currentMovie = null;
        state.currentMovieId = null;
        saveState();
        buildReelPreview([]);
        renderEmptyStage();
      }
      notify();
    };

    if (prefersReducedMotion() || !hero) {
      doAdvance();
      return;
    }

    hero.classList.add('is-stamped');
    showStampOverlay(type);
    setTimeout(() => {
      hero.classList.add('is-exiting');
      setTimeout(doAdvance, EXIT_DURATION_MS);
    }, STAMP_HOLD_MS);
  }

  function markWatched(movie, { silent = false } = {}) {
    const idStr = String(movie.id);
    state.ignored = state.ignored.filter((i) => String(i.id) !== idStr);
    state.watched = state.watched.filter((i) => String(i.id) !== idStr);
    state.watched.unshift(buildSnapshot(movie, { rating: null }));
    saveState();
    if (!silent) {
      showToast(`"${movie.title}" adicionado aos Assistidos.`, {
        actionLabel: 'Avaliar',
        onAction: () => openRatingModal(movie.id),
        duration: 5000,
        countdown: true
      });
    }
  }

  function markIgnored(movie, { silent = false } = {}) {
    const idStr = String(movie.id);
    state.watched = state.watched.filter((i) => String(i.id) !== idStr);
    state.ignored = state.ignored.filter((i) => String(i.id) !== idStr);
    state.ignored.unshift(buildSnapshot(movie));
    saveState();
    if (!silent) {
      showToast(`"${movie.title}" ignorado.`, {
        actionLabel: 'Desfazer',
        onAction: () => undoIgnored(movie.id),
        duration: 5000,
        countdown: true
      });
    }
  }

  function undoWatched(movieId) {
    const idStr = String(movieId);
    const prev = state.watched.find((i) => String(i.id) === idStr);
    if (!prev) return;
    state.watched = state.watched.filter((i) => String(i.id) !== idStr);
    saveState();
    renderAll();
    showToast(`"${prev.title}" voltou para a roleta.`);
  }

  function undoIgnored(movieId) {
    const idStr = String(movieId);
    const prev = state.ignored.find((i) => String(i.id) === idStr);
    if (!prev) return;
    state.ignored = state.ignored.filter((i) => String(i.id) !== idStr);
    saveState();
    renderAll();
    showToast(`"${prev.title}" voltou para a roleta.`);
  }

  /* -------------------- MINHA LISTA -------------------- */
  function getItemLiveRankForSort(item) {
    const r = getLiveTop500Rank(item.id);
    return r != null ? r : Number.POSITIVE_INFINITY;
  }

  function renderMyList() {
    const isWatched = state.ui.activeTab === 'watched';
    el.tabWatched.classList.toggle('is-active', isWatched);
    el.tabWatched.setAttribute('aria-selected', String(isWatched));
    el.tabIgnored.classList.toggle('is-active', !isWatched);
    el.tabIgnored.setAttribute('aria-selected', String(!isWatched));
    el.countWatchedTab.textContent = String(state.watched.length);
    el.countIgnoredTab.textContent = String(state.ignored.length);
    el.listSortWrap.style.display = isWatched ? '' : 'none';

    const query = normalizeSearch(el.listSearch.value);
    const sourceList = isWatched ? state.watched : state.ignored;

    let items = sourceList.filter((item) => {
      if (!query) return true;
      const hay = normalizeSearch(`${item.title} ${item.original_title || ''} ${item.year || ''}`);
      return hay.includes(query);
    });

    if (isWatched) {
      const sort = state.ui.listSort;
      items = [...items].sort((a, b) => {
        if (sort === 'score_desc') {
          const sa = a.rating ?? -1;
          const sb = b.rating ?? -1;
          if (sb !== sa) return sb - sa;
          return (b.date || '').localeCompare(a.date || '');
        }
        if (sort === 'score_asc') {
          const sa = a.rating ?? 99;
          const sb = b.rating ?? 99;
          if (sa !== sb) return sa - sb;
          return (b.date || '').localeCompare(a.date || '');
        }
        if (sort === 'rank_asc') {
          const ra = getItemLiveRankForSort(a);
          const rb = getItemLiveRankForSort(b);
          if (ra !== rb) return ra - rb;
          return (a.title || '').localeCompare(b.title || '', 'pt-BR');
        }
        if (sort === 'title_asc') {
          return (a.title || '').localeCompare(b.title || '', 'pt-BR');
        }
        return (b.date || '').localeCompare(a.date || '');
      });
    }

    if (items.length === 0) {
      el.myListContainer.innerHTML = `
        <div class="empty-state">
          <h2>${query ? 'Nenhum resultado' : (isWatched ? 'Nenhum filme assistido ainda' : 'Nenhum filme ignorado')}</h2>
          <p>${query ? 'Tente buscar por outro termo.' : (isWatched ? 'Quando você marcar um filme como assistido, ele aparecerá aqui com as coleções de origem e sua nota.' : 'Filmes ignorados na roleta ficam guardados aqui caso queira restaurá-los depois.')}</p>
        </div>`;
      return;
    }

    el.myListContainer.innerHTML = items.map((item) => {
      const match = catalogById.get(String(item.id));
      const poster = tmdbImg(match?.poster_path || item.poster_path, 'w154');
      // Dynamic Top 500 rank — NEVER reads item.rank frozen in localStorage
      const rankNum = getLiveTop500Rank(item.id);
      const sources = getLiveSources(item);
      const title = match?.title || item.title || 'Sem título';
      const year = match?.year || item.year || '';
      const dateStr = formatDatePt(item.date);

      return `
        <article class="list-item-card" data-id="${escapeHtml(item.id)}">
          ${poster
            ? `<img class="list-thumb" src="${escapeHtml(poster)}" alt="" loading="lazy">`
            : `<div class="list-thumb-fallback">${rankNum ? `#${rankNum}` : (sources.includes('oscar') ? '★' : '1001')}</div>`}
          <div class="list-item-main">
            <h3 class="list-item-title">${escapeHtml(title)}${year ? ` <span class="movie-year">(${year})</span>` : ''}</h3>
            <div class="list-item-meta">
              ${sources.length ? `<span class="source-chips">${renderSourceChipsHtml(sources, rankNum, { includeOscarIcon: true })}</span>` : ''}
              ${isWatched && item.rating ? `<span class="personal-score-pill">Nota ${escapeHtml(item.rating)}/10</span>` : ''}
              <span>${escapeHtml(dateStr)}</span>
            </div>
          </div>
          <div class="list-item-actions">
            ${isWatched
              ? `<button type="button" class="btn-secondary btn-sm" data-rate-id="${escapeHtml(item.id)}">${item.rating ? 'Alterar nota' : 'Avaliar'}</button>
                 <button type="button" class="btn-danger-ghost btn-sm" data-undo-watched="${escapeHtml(item.id)}">Remover</button>`
              : `<button type="button" class="btn-secondary btn-sm" data-undo-ignored="${escapeHtml(item.id)}">Restaurar</button>`}
          </div>
        </article>`;
    }).join('');

    el.myListContainer.querySelectorAll('[data-rate-id]').forEach((b) => {
      b.addEventListener('click', () => openRatingModal(b.dataset.rateId));
    });
    el.myListContainer.querySelectorAll('[data-undo-watched]').forEach((b) => {
      b.addEventListener('click', () => undoWatched(b.dataset.undoWatched));
    });
    el.myListContainer.querySelectorAll('[data-undo-ignored]').forEach((b) => {
      b.addEventListener('click', () => undoIgnored(b.dataset.undoIgnored));
    });
  }

  /* -------------------- DADOS / ESTATÍSTICAS -------------------- */
  function renderDataStats() {
    const tmdbCount = catalog.movies.filter((m) => m.sources.includes('tmdb')).length;
    const c1001Count = catalog.movies.filter((m) => m.sources.includes('1001')).length;
    const oscarCount = catalog.movies.filter((m) => m.sources.includes('oscar')).length;
    const flatrateCount = catalog.movies.filter((m) => (m.watch_br?.flatrate?.length || 0) > 0 || (m.watch_br?.free?.length || 0) > 0).length;
    const uniqueCountries = new Set();
    for (const m of catalog.movies) {
      for (const c of m.origin_countries) uniqueCountries.add(c);
    }

    el.catalogSource.textContent = catalog.isDemo ? 'Demonstração (local)' : catalog.source;
    el.catalogUpdated.textContent = formatDatePt(catalog.generated_at);
    el.catalogTotal.textContent = String(catalog.movies.length);
    el.catalogTmdbCount.textContent = String(tmdbCount);
    el.catalog1001Count.textContent = String(c1001Count);
    el.catalogOscarCount.textContent = String(oscarCount);
    el.catalogPending.textContent = String(getPendingMovies('all').length);
    el.catalogFlatrateCount.textContent = String(flatrateCount);
    el.catalogCoverage.textContent = String(uniqueCountries.size);

    const ratedCount = state.watched.filter((i) => Number.isFinite(Number(i.rating)) && Number(i.rating) > 0).length;
    el.backupWatched.textContent = String(state.watched.length);
    el.backupRated.textContent = String(ratedCount);
    el.backupIgnored.textContent = String(state.ignored.length);
  }

  function renderHeaderCounts() {
    const pendingAll = getPendingMovies('all').length;
    el.navWatchedCount.textContent = String(state.watched.length);
    el.pendingSummary.textContent = pendingAll === 1
      ? '1 filme não assistido'
      : `${pendingAll} não assistidos`;
    el.demoBanner.hidden = !catalog.isDemo;
    if (catalog.isDemo) el.demoBannerCount.textContent = String(catalog.movies.length);
  }

  function renderAll() {
    renderHeaderCounts();
    refreshFilterUI({ markDirty: false });
    renderMyList();
    renderDataStats();
  }

  /* -------------------- COLLECTION & FILTER MUTATORS -------------------- */
  function setCollection(key) {
    if (!Object.prototype.hasOwnProperty.call(COLLECTION_META, key)) return;
    if (state.filters.collection === key) return;
    state.filters.collection = key;
    if (key !== 'oscar') {
      state.filters.oscarCategories = [];
    }
    saveState();
    refreshFilterUI({ markDirty: true });
  }

  function clearNonCollectionFilters() {
    state.filters.onlyStreaming = false;
    state.filters.includeRentBuy = false;
    state.filters.providers = [];
    state.filters.genres = [];
    state.filters.countries = [];
    state.filters.decades = [];
    state.filters.oscarCategories = [];
    saveState();
    refreshFilterUI({ markDirty: true });
  }

  /* -------------------- MODALS: RATING & IMPORT -------------------- */
  function buildRatingQuickGrid() {
    el.ratingQuickGrid.innerHTML = Array.from({ length: 10 }, (_, i) => i + 1)
      .map((n) => `<button type="button" class="rating-chip" data-score="${n}">${n}</button>`)
      .join('');
    el.ratingQuickGrid.querySelectorAll('[data-score]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const score = Number(btn.dataset.score);
        el.ratingSlider.value = String(score);
        syncRatingDisplay(score);
      });
    });
  }

  function syncRatingDisplay(score) {
    el.ratingValueBadge.textContent = String(score);
    el.ratingQuickGrid.querySelectorAll('.rating-chip').forEach((chip) => {
      chip.classList.toggle('is-selected', Number(chip.dataset.score) === Number(score));
    });
  }

  function openRatingModal(movieId) {
    const idStr = String(movieId);
    const entry = state.watched.find((i) => String(i.id) === idStr);
    if (!entry) return;
    ratingTargetId = idStr;
    const match = catalogById.get(idStr);
    el.ratingMovieLabel.textContent = match?.title || entry.title || 'Filme';
    const initial = Number(entry.rating) >= 1 ? Math.round(Number(entry.rating)) : 8;
    el.ratingSlider.value = String(initial);
    syncRatingDisplay(initial);
    el.clearRatingBtn.hidden = !entry.rating;
    el.ratingModal.showModal();
  }

  function closeRatingModal() {
    if (el.ratingModal.open) el.ratingModal.close();
    ratingTargetId = null;
  }

  function exportBackup() {
    const payload = {
      app: 'Próxima Sessão',
      version: 1,
      exported_at: new Date().toISOString(),
      watched: state.watched,
      ignored: state.ignored
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    a.href = URL.createObjectURL(blob);
    a.download = `proxima-sessao-backup-${dateSlug}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    el.backupFeedback.classList.remove('is-error');
    el.backupFeedback.textContent = 'Backup exportado com sucesso!';
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const watched = Array.isArray(parsed?.watched) ? parsed.watched : null;
        const ignored = Array.isArray(parsed?.ignored) ? parsed.ignored : null;
        if (!watched || !ignored) {
          throw new Error('Formato inválido: o arquivo não contém as listas "watched" e "ignored".');
        }
        pendingImportPayload = { watched, ignored };
        el.importSummaryText.textContent = `O backup contém ${watched.length} assistidos e ${ignored.length} ignorados. Como deseja importar?`;
        el.importModal.showModal();
      } catch (err) {
        el.backupFeedback.classList.add('is-error');
        el.backupFeedback.textContent = `Erro ao ler backup: ${err.message}`;
      } finally {
        el.importBackupInput.value = '';
      }
    };
    reader.readAsText(file);
  }

  function applyImport(mode) {
    if (!pendingImportPayload) return;
    const { watched, ignored } = pendingImportPayload;
    const cleanEntry = (raw) => {
      if (!raw || raw.id == null) return null;
      const r = Number(raw.rating);
      return {
        id: raw.id,
        imdb_id: raw.imdb_id || null,
        title: sanitizeText(raw.title) || 'Sem título',
        original_title: sanitizeText(raw.original_title || raw.title),
        year: Number(raw.year) || null,
        poster_path: raw.poster_path || null,
        sources: Array.isArray(raw.sources) ? normalizeSources(raw.sources) : [],
        oscar_categories: Array.isArray(raw.oscar_categories) ? raw.oscar_categories : [],
        date: sanitizeText(raw.date) || new Date().toISOString(),
        ...(Number.isFinite(r) && r >= 1 && r <= 10 ? { rating: Math.round(r) } : (mode === 'replace' ? { rating: null } : {}))
      };
    };

    if (mode === 'replace') {
      state.watched = watched.map(cleanEntry).filter(Boolean);
      state.ignored = ignored.map(cleanEntry).filter(Boolean);
      el.backupFeedback.textContent = `Backup aplicado: ${state.watched.length} assistidos e ${state.ignored.length} ignorados.`;
    } else {
      const watchedMap = new Map(state.watched.map((i) => [String(i.id), i]));
      const ignoredMap = new Map(state.ignored.map((i) => [String(i.id), i]));
      for (const raw of watched) {
        const entry = cleanEntry(raw);
        if (!entry) continue;
        const k = String(entry.id);
        const existing = watchedMap.get(k);
        if (existing) {
          watchedMap.set(k, {
            ...existing,
            ...entry,
            rating: entry.rating != null ? entry.rating : (existing.rating ?? null)
          });
        } else {
          watchedMap.set(k, entry);
        }
        ignoredMap.delete(k);
      }
      for (const raw of ignored) {
        const entry = cleanEntry(raw);
        if (!entry) continue;
        const k = String(entry.id);
        if (!watchedMap.has(k) && !ignoredMap.has(k)) {
          ignoredMap.set(k, entry);
        }
      }
      state.watched = Array.from(watchedMap.values());
      state.ignored = Array.from(ignoredMap.values());
      el.backupFeedback.textContent = `Backup mesclado: ${state.watched.length} assistidos e ${state.ignored.length} ignorados.`;
    }

    el.backupFeedback.classList.remove('is-error');
    saveState();
    pendingImportPayload = null;
    if (el.importModal.open) el.importModal.close();
    renderAll();
    const pool = buildPool();
    buildReelPreview(pool, currentMovie);
    if (pool.length === 0) renderEmptyStage();
  }

  /* -------------------- TOAST -------------------- */
  function hideToast() {
    if (toastTimer) clearTimeout(toastTimer);
    if (toastInterval) clearInterval(toastInterval);
    toastTimer = null;
    toastInterval = null;
    el.toast.classList.remove('is-counting');
    el.toast.hidden = true;
  }

  function showToast(message, { actionLabel = null, onAction = null, duration = 3600, countdown = false } = {}) {
    hideToast();
    el.toastMessage.textContent = message;

    const totalSec = Math.max(1, Math.round(duration / 1000));
    let remaining = totalSec;

    if (actionLabel && typeof onAction === 'function') {
      el.toastAction.textContent = countdown ? `${actionLabel} (${remaining}s)` : actionLabel;
      el.toastAction.hidden = false;
      el.toastAction.onclick = () => {
        hideToast();
        onAction();
      };
    } else {
      el.toastAction.hidden = true;
      el.toastAction.onclick = null;
    }

    if (el.toastClose) {
      el.toastClose.onclick = hideToast;
    }

    el.toast.style.setProperty('--toast-duration', `${duration}ms`);
    el.toast.hidden = false;

    if (el.toastProgress) {
      el.toast.classList.remove('is-counting');
      void el.toastProgress.offsetWidth;
      el.toast.classList.add('is-counting');
    }

    if (countdown && actionLabel && typeof onAction === 'function') {
      toastInterval = setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          el.toastAction.textContent = `${actionLabel} (${remaining}s)`;
        }
      }, 1000);
    }

    toastTimer = setTimeout(hideToast, duration);
  }

  /* -------------------- NAVIGATION -------------------- */
  function navigateTo(viewName) {
    const valid = ['sortear', 'lista', 'dados'].includes(viewName) ? viewName : 'sortear';
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.hidden = sec.id !== `view-${valid}`;
    });
    document.querySelectorAll('.nav-btn, .nav-m-btn').forEach((btn) => {
      const act = btn.dataset.view === valid;
      btn.classList.toggle('is-active', act);
      if (act) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (el.tmdbFooter) el.tmdbFooter.hidden = valid !== 'dados';
    document.body.classList.toggle('is-dados-view', valid === 'dados');
    if (valid === 'lista') renderMyList();
    if (valid === 'dados') renderDataStats();
    if (valid === 'sortear') {
      requestAnimationFrame(() => {
        if (!isSpinning) buildReelPreview(buildPool(), currentMovie);
      });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* -------------------- LOAD CATALOG -------------------- */
  async function loadCatalog() {
    try {
      const res = await fetch(CATALOG_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remote = await res.json();
      if (!remote || !Array.isArray(remote.movies) || remote.movies.length === 0) {
        throw new Error('Catálogo vazio');
      }
      applyCatalog(remote, false);
      // Only mirror small catalogs into localStorage to avoid 5MB quota errors
      try {
        const serialized = JSON.stringify(remote);
        if (serialized.length < CATALOG_CACHE_MAX_BYTES) {
          localStorage.removeItem(CATALOG_CACHE_KEY);
        }
      } catch {
        localStorage.removeItem(CATALOG_CACHE_KEY);
      }
      return;
    } catch {
      // Fallback: localStorage cache (older small catalog), else DEMO
      try {
        const cached = localStorage.getItem(CATALOG_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed?.movies) && parsed.movies.length > 0) {
            applyCatalog(parsed, false);
            return;
          }
        }
      } catch {
        // ignore
      }
      applyCatalog(DEMO_CATALOG, true);
    }
  }

  /* -------------------- EVENTS -------------------- */
  function bindEvents() {
    // Navigation
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.view));
    });
    document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('sortear');
    });

    // Collection Selector
    el.collectionBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.collection-btn');
      if (!btn || !btn.dataset.collection) return;
      setCollection(btn.dataset.collection);
      vibrate(8);
    });

    // Filters toggle & clear
    el.toggleFiltersBtn.addEventListener('click', () => {
      state.ui.filtersCollapsed = !state.ui.filtersCollapsed;
      saveState();
      refreshFilterUI({ markDirty: false });
    });

    el.clearFiltersBtn.addEventListener('click', clearNonCollectionFilters);

    el.filterOnlyStreaming.addEventListener('change', () => {
      state.filters.onlyStreaming = el.filterOnlyStreaming.checked;
      saveState();
      refreshFilterUI({ markDirty: true });
    });

    el.filterIncludeRentBuy.addEventListener('change', () => {
      state.filters.includeRentBuy = el.filterIncludeRentBuy.checked;
      saveState();
      refreshFilterUI({ markDirty: true });
    });

    // Multi-select wiring
    for (const dim of ['provider', 'genre', 'country', 'decade', 'oscar']) {
      const trig = document.getElementById(`msTrigger-${dim}`);
      const clearBtn = document.getElementById(`msClear-${dim}`);
      const doneBtn = document.getElementById(`msDone-${dim}`);
      const searchEl = document.getElementById(`msSearch-${dim}`);
      const optionsEl = document.getElementById(`msOptions-${dim}`);

      trig?.addEventListener('click', () => toggleMultiSelect(dim));
      doneBtn?.addEventListener('click', () => closeAllMultiSelects());
      clearBtn?.addEventListener('click', () => {
        state.filters[FILTER_META[dim].key] = [];
        saveState();
        refreshFilterUI({ markDirty: true });
      });
      searchEl?.addEventListener('input', () => rebuildMultiSelect(dim));
      optionsEl?.addEventListener('change', (e) => {
        const input = e.target;
        if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return;
        const key = FILTER_META[dim].key;
        const val = input.value;
        const cur = new Set(state.filters[key]);
        if (input.checked) cur.add(val);
        else cur.delete(val);
        state.filters[key] = Array.from(cur);
        saveState();
        refreshFilterUI({ markDirty: true });
      });
    }

    // Active chips removal
    el.activeFilterChips.addEventListener('click', (e) => {
      const btn = e.target.closest('.active-chip-remove');
      if (!btn) return;
      const dim = btn.dataset.dim;
      const val = btn.dataset.value;
      const key = FILTER_META[dim]?.key;
      if (!key) return;
      state.filters[key] = state.filters[key].filter((v) => v !== val);
      saveState();
      refreshFilterUI({ markDirty: true });
    });

    // Hide broken country flag images gracefully (offline or unknown code)
    document.addEventListener('error', (e) => {
      const target = e.target;
      if (target instanceof HTMLImageElement && target.classList.contains('country-flag')) {
        target.hidden = true;
      }
    }, true);

    // Close multi-selects on outside click / Escape
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.multi-select')) closeAllMultiSelects();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllMultiSelects();
    });

    // Roulette controls
    el.spinBtn.addEventListener('click', () => spinRoulette());
    el.rouletteViewport.addEventListener('click', () => {
      if (isSpinning && typeof spinCancelFn === 'function') spinCancelFn();
    });

    // Minha Lista
    el.tabWatched.addEventListener('click', () => {
      state.ui.activeTab = 'watched';
      saveState();
      renderMyList();
    });
    el.tabIgnored.addEventListener('click', () => {
      state.ui.activeTab = 'ignored';
      saveState();
      renderMyList();
    });
    el.listSearch.addEventListener('input', () => renderMyList());
    el.listSort.value = state.ui.listSort;
    el.listSort.addEventListener('change', () => {
      state.ui.listSort = el.listSort.value;
      saveState();
      renderMyList();
    });

    // Dados & Backup
    el.exportBackupBtn.addEventListener('click', exportBackup);
    el.importBackupInput.addEventListener('change', (e) => handleImportFile(e.target.files?.[0]));
    el.resetDataBtn.addEventListener('click', () => {
      const ok = window.confirm('Tem certeza que deseja zerar todos os assistidos, notas e ignorados deste dispositivo?');
      if (!ok) return;
      state = defaultState();
      saveState();
      currentMovie = null;
      openAwardKey = null;
      renderAll();
      const pool = buildPool();
      buildReelPreview(pool, null);
      if (pool.length > 0) spinRoulette({ instant: true });
      else renderEmptyStage();
      el.backupFeedback.classList.remove('is-error');
      el.backupFeedback.textContent = 'Todos os dados foram zerados.';
    });

    // Share & Install PWA
    el.shareAppBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'Próxima Sessão',
        text: 'Sorteie filmes entre Top 500 TMDB, 1001 Filmes (2026) e vencedores do Oscar!',
        url: window.location.href
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
          el.shareFeedback.textContent = 'Compartilhado!';
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(window.location.href);
          el.shareFeedback.textContent = 'Link copiado para a área de transferência!';
        }
      } catch {
        el.shareFeedback.textContent = '';
      }
    });

    el.copyLinkBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        el.shareFeedback.classList.remove('is-error');
        el.shareFeedback.textContent = 'Link copiado!';
      } catch {
        el.shareFeedback.classList.add('is-error');
        el.shareFeedback.textContent = 'Não foi possível copiar automaticamente.';
      }
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      el.installAppBtn.hidden = false;
    });

    el.installAppBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') el.installAppBtn.hidden = true;
      deferredInstallPrompt = null;
    });

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone;
    if (isIos && !isStandalone) el.iosInstallHint.hidden = false;

    // Rating modal
    buildRatingQuickGrid();
    el.ratingSlider.addEventListener('input', () => syncRatingDisplay(Number(el.ratingSlider.value)));
    el.closeRatingModal.addEventListener('click', closeRatingModal);
    el.ratingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!ratingTargetId) return closeRatingModal();
      const item = state.watched.find((i) => String(i.id) === ratingTargetId);
      if (item) {
        item.rating = Math.max(1, Math.min(10, Math.round(Number(el.ratingSlider.value))));
        saveState();
        renderMyList();
        renderDataStats();
        showToast(`Nota ${item.rating}/10 salva!`);
      }
      closeRatingModal();
    });
    el.clearRatingBtn.addEventListener('click', () => {
      if (!ratingTargetId) return closeRatingModal();
      const item = state.watched.find((i) => String(i.id) === ratingTargetId);
      if (item) {
        item.rating = null;
        saveState();
        renderMyList();
        renderDataStats();
        showToast('Nota removida.');
      }
      closeRatingModal();
    });

    // Import modal
    el.closeImportModal.addEventListener('click', () => el.importModal.close());
    el.importCancelBtn.addEventListener('click', () => el.importModal.close());
    el.importMergeBtn.addEventListener('click', () => applyImport('merge'));
    el.importReplaceBtn.addEventListener('click', () => applyImport('replace'));

    // Re-center reel on viewport resize
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isSpinning) buildReelPreview(buildPool(), currentMovie);
      }, 140);
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // non-fatal
      });
    });
  }

  async function init() {
    if (el.tmdbFooter) el.tmdbFooter.hidden = true;
    document.body.classList.remove('is-dados-view');
    if (navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {});
    }
    bindEvents();
    registerServiceWorker();
    await loadCatalog();
    renderAll();

  const pool = buildPool();
  lastPoolIdsKey = pool.map((m) => String(m.id)).sort().join(',');
  
  const excluded = getExcludedIdsSet();
  const savedMovie = state.currentMovieId != null
    ? catalogById.get(String(state.currentMovieId))
    : null;
  
  if (savedMovie && !excluded.has(String(savedMovie.id))) {
    currentMovie = savedMovie;
    buildReelPreview(pool, savedMovie);
    renderMovieCard(savedMovie, { reveal: false, singleBanner: pool.length === 1 });
    renderStaleBanner(pool);
    updateSpinButtonState(pool);
  } else if (pool.length > 0) {
    spinRoulette({ instant: true });
  } else {
    buildReelPreview([]);
    renderEmptyStage();
  }
  }

  init();
})();
