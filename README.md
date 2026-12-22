# Achievement Guides

[![Version](https://img.shields.io/github/v/release/JuanPabloDV/achievement-guides)](https://github.com/JuanPabloDV/achievement-guides/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/JuanPabloDV/achievement-guides/total)](https://github.com/JuanPabloDV/achievement-guides/releases)
[![License](https://img.shields.io/github/license/JuanPabloDV/achievement-guides)](LICENSE)

A [Millennium](https://steambrew.app) plugin that puts guides and videos one click away on the Steam achievements page, for achievement hunters.

![Guide button in the filter bar and the Video button next to an achievement](screenshots/achievements.png)

- **Guide:** a button next to "Pin achievements" that opens the best achievement guide for the game, in your Steam language when there is one.
- **▶ Video:** a button next to each achievement name, shown on hover, that searches YouTube for that achievement.
- **In-game overlay:** both buttons also work with Shift+Tab, and open on top of the game.

[Português](#português) · [English](#english)

---

## English

### Install

Requires Windows and [Millennium](https://steambrew.app) for Steam.

1. Download `achievement-guides.star` from the [latest release](../../releases/latest), or build it (below).
2. Close Steam completely.
3. Copy it into `<Steam install>/millennium/plugins`.
4. Start Steam and enable **Achievement Guides** in Millennium → Plugins.

### Settings

| Setting | Default | What it does |
| --- | --- | --- |
| Guides in the Steam language | On | Looks for guides in your Steam language first, and searches the web in it. Off: guides in any language and an English web search |
| Notify about new versions | On | Shows one notice per new version and a link in the settings |

### Good to know

- **Guide** tries, in this order: Steam community guides tagged *Achievements* in your Steam language, the same guides in any language, and a web search that opens the first result.
- In the library, Steam guides open inside Steam, and videos and web searches open in your default browser. In the overlay, everything opens in the overlay browser.
- **▶ Video** searches for the game and achievement names exactly as Steam shows them.
- Hidden achievements stay hidden: **▶ Video** only shows up after you click to reveal them.
- Steam guides work in all 30 Steam languages. The web search phrase is translated to Portuguese, Spanish, French, German, Italian, Polish, Russian, Ukrainian and Turkish, and is in English for the others.
- The buttons are in Portuguese when Steam is in Portuguese, and in English otherwise.

### Build

```
npm install
npm run build
```

The plugin is written to `dist/achievement-guides.star`. `npm run check` runs the version and TypeScript checks.

### Network and data

- Opening a game's achievements asks `steamcommunity.com` how many guides that game has. Only the game's ID and the language are sent, and the answer is kept while Steam is open.
- Clicking **▶ Video** opens a YouTube search with the game and achievement names. When a game has no Steam guide, clicking **Guide** opens a DuckDuckGo search with the game's name.
- With new version notices on, the latest release number is read from `api.github.com` at most once a day. Nothing is downloaded or installed on its own.
- Nothing about your account is sent, and no Steam files are patched.

### License

[MIT](LICENSE). Not affiliated with Valve.

---

## Português

- **Guia:** um botão ao lado de "Afixar conquistas" que abre o melhor guia de conquistas do jogo, no idioma da sua Steam quando houver.
- **▶ Vídeo:** um botão ao lado do nome de cada conquista, que aparece ao passar o mouse e pesquisa essa conquista no YouTube.
- **Overlay do jogo:** os dois botões também funcionam no Shift+Tab e abrem por cima do jogo.

### Instalação

Precisa do Windows e do [Millennium](https://steambrew.app) na Steam.

1. Baixe o `achievement-guides.star` na [versão mais recente](../../releases/latest) ou compile (abaixo).
2. Feche a Steam por completo.
3. Copie o arquivo para `<pasta da Steam>/millennium/plugins`.
4. Abra a Steam e ative o **Achievement Guides** em Millennium → Plugins.

### Configurações

| Opção | Padrão | O que faz |
| --- | --- | --- |
| Guias no idioma da Steam | Ligada | Procura primeiro guias no idioma da sua Steam e pesquisa na internet nele. Desligada: guias em qualquer idioma e pesquisa em inglês |
| Avisar sobre versões novas | Ligada | Mostra um aviso por versão nova e um link nas configurações |

### Bom saber

- O **Guia** tenta, nesta ordem: guias da comunidade Steam com a tag *Conquistas* no idioma da sua Steam, os mesmos guias em qualquer idioma e uma pesquisa na internet que abre o primeiro resultado.
- Na biblioteca, os guias da Steam abrem dentro da Steam, e os vídeos e as pesquisas abrem no seu navegador padrão. No overlay, tudo abre no navegador do overlay.
- O **▶ Vídeo** pesquisa os nomes do jogo e da conquista do jeito que a Steam mostra.
- Conquistas ocultas continuam ocultas: o **▶ Vídeo** só aparece depois que você clica para revelar.
- Os guias da Steam funcionam nos 30 idiomas da Steam. A frase da pesquisa na internet está traduzida para português, espanhol, francês, alemão, italiano, polonês, russo, ucraniano e turco, e fica em inglês nos outros.
- Os botões ficam em português com a Steam em português, e em inglês nos outros idiomas.

### Compilar

```
npm install
npm run build
```

O plugin sai em `dist/achievement-guides.star`. O `npm run check` confere a versão e roda as verificações do TypeScript.

### Rede e dados

- Abrir as conquistas de um jogo pergunta ao `steamcommunity.com` quantos guias ele tem. Só o ID do jogo e o idioma são enviados, e a resposta fica guardada enquanto a Steam estiver aberta.
- Clicar no **▶ Vídeo** abre uma pesquisa no YouTube com os nomes do jogo e da conquista. Quando o jogo não tem guia na Steam, clicar no **Guia** abre uma pesquisa no DuckDuckGo com o nome do jogo.
- Com o aviso de versões novas ligado, o número da última versão é lido no `api.github.com` no máximo uma vez por dia. Nada é baixado nem instalado sozinho.
- Nada sobre a sua conta é enviado, e nenhum arquivo da Steam é alterado.

### Licença

[MIT](LICENSE). Sem vínculo com a Valve.
