# CineRoleta 500

PWA em português do Brasil para sortear filmes pendentes entre os **500 melhores filmes do ranking da TMDB** (`movie/top_rated`), usando a paleta visual da TMDB (`#0d253f`, `#01b4e4`, `#90cea1`) e tipografia `Source Sans 3`.

## Estrutura dos arquivos

- `index.html`, `styles.css`, `app.js` — Aplicativo principal (sem nenhuma chave de API embutida e sem telas técnicas para amigos).
- `manifest.webmanifest`, `sw.js`, `icons/` — Configuração PWA instalável em Android, iOS e desktop.
- `data/top500.json` — Catálogo estático lido pelo app (vem inicialmente com 12 filmes de demonstração para funcionar de imediato).
- `scripts/fetch-top500.mjs` — Script Node.js (zero dependências) que busca os 500 filmes na TMDB e limpa os streamings de forma não-destrutiva.
- `.github/workflows/update-top500.yml` — Automação semanal no GitHub Actions (substituto do Power Automate) usando `TMDB_API_KEY` em **GitHub Secrets**.
- `admin.html` — Gerador local opcional (não linkado no `index.html`). Recomendação: se hospedar público, não precisa subir o `admin.html`, ou mantenha-o apenas no seu computador.
- `.nojekyll` — Garante que o GitHub Pages sirva os arquivos diretamente sem processamento Jekyll.

## Como publicar no GitHub Pages (resumo)

1. Crie um repositório público no GitHub (ex.: `cinerolete-500`) e suba estes arquivos mantendo as pastas (`data/`, `icons/`, `scripts/`, `.github/workflows/`).
2. Vá em **Settings → Pages → Build and deployment → Source** e escolha **Deploy from a branch** → branch `main` → pasta `/ (root)` → **Save**.
3. Para atualizar automaticamente o `data/top500.json` toda semana:
   - Vá em **Settings → Secrets and variables → Actions → New repository secret**.
   - Nome: `TMDB_API_KEY` | Valor: sua chave da TMDB (v3 API Key ou v4 Read Access Token).
   - Vá na aba **Actions**, clique em **Atualizar catálogo top500.json (TMDB)** → **Run workflow**.
4. Compartilhe o link `https://SEU_USUARIO.github.io/cinerolete-500/` com seus amigos!

## Atribuição obrigatória

> This product uses the TMDB API but is not endorsed or certified by TMDB.

Dados de disponibilidade em streaming no Brasil fornecidos por [JustWatch](https://www.justwatch.com/br) via TMDB.
Para usar o logotipo oficial SVG da TMDB no rodapé, baixe-o sem modificações em [themoviedb.org/about/logos-attribution](https://www.themoviedb.org/about/logos-attribution).
