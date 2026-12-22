# Achievement Guides

A [Millennium](https://steambrew.app) plugin that adds two small buttons to the Steam achievements page:

- **Guide**, next to "Pin achievements": opens the best achievement guide for the game.
- **▶ Video**, next to each achievement name (shown on hover): searches YouTube for that achievement.

[Português](#português) · [English](#english)

---

## English

### What it does

**Guide** looks for a guide in this order:

1. Steam community guides tagged *Achievements* in your Steam language (when **Guides in the Steam language** is on).
2. Steam community guides tagged *Achievements* in any language.
3. A web search for the game's trophy guide, opening the first result.

Steam guides open inside Steam, sorted by top rated. The web search opens in your default browser.

**▶ Video** searches YouTube for *game name + achievement name*, exactly as Steam shows them, so it follows your Steam language.

Both buttons also work in the achievements window of the in-game overlay (Shift+Tab). There, guides, videos and web searches open in the overlay browser, on top of the game.

The button labels follow the Steam language: Portuguese when Steam is in Portuguese, English otherwise.

### Settings

| Setting | On | Off |
| --- | --- | --- |
| Guides in the Steam language | Steam guides in your Steam language first, and a web search in that language | Steam guides in any language and an English web search |

It is on by default. Steam guides support all 30 Steam languages. The web search phrase is translated for Portuguese, Spanish, French, German, Italian, Polish, Russian, Ukrainian and Turkish, and uses English for the others.

### Install

Requires Windows and [Millennium](https://steambrew.app) for Steam.

1. Download `achievement-guides.star` from the [latest release](../../releases/latest), or build it (below).
2. Close Steam completely.
3. Copy `achievement-guides.star` into `<Steam install>/millennium/plugins`.
4. Start Steam and enable **Achievement Guides** in Millennium → Plugins.

### Build

```
npm install
npm run build
```

The plugin is written to `dist/achievement-guides.star`. `npm run check` runs the TypeScript checks.

### How it works

- The frontend watches the main Steam window and the overlay's achievements window. Achievement rows are found through the React props Steam already passes them (`appid` and `achievement`), so it does not depend on Steam's hashed CSS class names.
- The Guide button goes into the filter bar, found through the component that owns the type filter (`setTypeFilter`). If Steam changes that bar, the button falls back to under the game title instead of disappearing.
- The Lua backend only counts the Steam guides for a game (one request to `steamcommunity.com`, cached per game while Steam is open). It sends nothing else anywhere.
- No Steam files are patched, so Steam updates are less likely to break it.

### License

[MIT](LICENSE)

---

## Português

### O que ele faz

O **Guia** procura um guia nesta ordem:

1. Guias da comunidade Steam com a tag *Conquistas* no idioma da sua Steam (com a opção **Guias no idioma da Steam** ligada).
2. Guias da comunidade Steam com a tag *Conquistas* em qualquer idioma.
3. Uma pesquisa na internet pelo guia de troféus do jogo, abrindo o primeiro resultado.

Os guias da Steam abrem dentro da própria Steam, ordenados pelos mais bem avaliados. A pesquisa na internet abre no seu navegador padrão.

O **▶ Vídeo** pesquisa no YouTube *nome do jogo + nome da conquista*, do jeito que a Steam mostra, então segue o idioma da sua Steam.

Os dois botões também funcionam na janela de conquistas do overlay (Shift+Tab). Ali, guias, vídeos e pesquisas abrem no navegador do overlay, por cima do jogo.

O texto dos botões segue o idioma da Steam: português com a Steam em português, inglês nos outros idiomas.

### Configurações

| Opção | Ligada | Desligada |
| --- | --- | --- |
| Guias no idioma da Steam | Guias da Steam no idioma da sua Steam primeiro, e pesquisa na internet nesse idioma | Guias da Steam em qualquer idioma e pesquisa em inglês |

Vem ligada por padrão. Os guias da Steam funcionam nos 30 idiomas da Steam. A frase da pesquisa na internet está traduzida para português, espanhol, francês, alemão, italiano, polonês, russo, ucraniano e turco; nos outros idiomas ela usa inglês.

### Instalação

Precisa do Windows e do [Millennium](https://steambrew.app) na Steam.

1. Baixe o `achievement-guides.star` na [última release](../../releases/latest), ou compile (abaixo).
2. Feche a Steam por completo.
3. Copie o `achievement-guides.star` para `<pasta da Steam>/millennium/plugins`.
4. Abra a Steam e ative o **Achievement Guides** em Millennium → Plugins.

### Compilar

```
npm install
npm run build
```

O plugin sai em `dist/achievement-guides.star`. O `npm run check` roda as verificações do TypeScript.

### Licença

[MIT](LICENSE)
