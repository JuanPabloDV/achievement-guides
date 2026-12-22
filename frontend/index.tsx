import { definePlugin, Field, pluginConfig, subscribePluginConfig, ToggleField, usePluginConfig } from 'millennium';
import { languageFrom, startGuides, steamLanguageCodes, type GuideLanguage } from './guides';

let steamLanguageCode = 'english';
let uiLanguage: GuideLanguage = 'en';
let useSteamLanguage = true;

const guideLanguage = () => useSteamLanguage && steamLanguageCodes.includes(steamLanguageCode) ? steamLanguageCode : undefined;

function Settings() {
  const pt = uiLanguage === 'pt';
  const [value, setValue] = usePluginConfig<boolean>('steamLanguageGuides');
  return <>
    <ToggleField
      label={pt ? 'Guias no idioma da Steam' : 'Guides in the Steam language'}
      description={pt
        ? 'Ligado: procura primeiro guias da Steam no idioma em que a sua Steam está, e a pesquisa na internet também usa esse idioma. Desligado: guias da Steam em qualquer idioma e pesquisa em inglês.'
        : 'On: look for Steam guides in your Steam language first, and search the web in that language too. Off: Steam guides in any language and an English web search.'}
      checked={value !== false}
      onChange={(next: boolean) => { useSteamLanguage = next; void setValue(next); }} />
    <Field description={pt
      ? 'O botão Guia fica ao lado de "Afixar conquistas" e o ▶ Vídeo aparece ao lado do nome de cada conquista ao passar o mouse.'
      : 'The Guide button sits next to "Pin achievements", and ▶ Video shows up next to each achievement name on hover.'} />
  </>;
}

export default definePlugin(async () => {
  try {
    const language = String(await (window as any).SteamClient?.Settings?.GetCurrentLanguage?.() ?? '').toLowerCase();
    if (language) steamLanguageCode = language;
    uiLanguage = languageFrom(language);
  } catch { /* keep English */ }
  try { useSteamLanguage = (await pluginConfig.get<boolean>('steamLanguageGuides')) !== false; } catch { /* default on */ }
  const unsubscribe = subscribePluginConfig((key, value) => {
    if (key === 'steamLanguageGuides') useSteamLanguage = value !== false;
  });
  const stop = startGuides(() => uiLanguage, guideLanguage);
  return {
    title: 'Achievement Guides',
    icon: <span style={{ display: 'inline-flex', width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>▶</span>,
    content: <Settings />,
    onDismount() { unsubscribe(); stop(); },
  };
});
