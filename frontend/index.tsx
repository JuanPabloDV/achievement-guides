import { definePlugin, DialogButton, Field, pluginConfig, subscribePluginConfig, ToggleField, usePluginConfig } from 'millennium';
import { languageFrom, startGuides, steamLanguageCodes, type GuideLanguage } from './guides';
import { isNewerVersion, openRelease, startUpdates } from './updates';

let steamLanguageCode = 'english';
let uiLanguage: GuideLanguage = 'en';
let useSteamLanguage = true;
let updateNotices = true;
let checkUpdates = () => {};

const guideLanguage = () => useSteamLanguage && steamLanguageCodes.includes(steamLanguageCode) ? steamLanguageCode : undefined;

function Settings() {
  const pt = uiLanguage === 'pt';
  const [value, setValue] = usePluginConfig<boolean>('steamLanguageGuides');
  const [notices, setNotices] = usePluginConfig<boolean>('updateNotices');
  const [latest] = usePluginConfig<string>('latestVersion');
  const release = notices !== false && typeof latest === 'string' && isNewerVersion(latest) ? latest : undefined;
  return <>
    {release && <Field label={pt ? `Versão ${release} disponível` : `Version ${release} is available`}>
      <DialogButton style={{ width: 'auto', padding: '0 16px' }} onClick={() => openRelease(release)}>{pt ? 'Ver no GitHub' : 'View on GitHub'}</DialogButton>
    </Field>}
    <ToggleField
      label={pt ? 'Guias no idioma da Steam' : 'Guides in the Steam language'}
      description={pt
        ? 'Ligado: procura primeiro guias da Steam no idioma em que a sua Steam está, e a pesquisa na internet também usa esse idioma. Desligado: guias da Steam em qualquer idioma e pesquisa em inglês.'
        : 'On: look for Steam guides in your Steam language first, and search the web in that language too. Off: Steam guides in any language and an English web search.'}
      checked={value !== false}
      onChange={(next: boolean) => { useSteamLanguage = next; void setValue(next); }} />
    <ToggleField
      label={pt ? 'Avisar sobre versões novas' : 'Notify about new versions'}
      description={pt
        ? 'Consulta o GitHub no máximo uma vez por dia e avisa uma vez por versão. Nada é baixado nem instalado sozinho.'
        : 'Asks GitHub at most once a day and notifies once per version. Nothing is downloaded or installed by itself.'}
      checked={notices !== false}
      onChange={(next: boolean) => { updateNotices = next; void setNotices(next).then(checkUpdates); }} />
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
  try { updateNotices = (await pluginConfig.get<boolean>('updateNotices')) !== false; } catch { /* default on */ }
  const unsubscribe = subscribePluginConfig((key, value) => {
    if (key === 'steamLanguageGuides') useSteamLanguage = value !== false;
    if (key === 'updateNotices') updateNotices = value !== false;
  });
  const stop = startGuides(() => uiLanguage, guideLanguage);
  const updates = startUpdates(() => updateNotices, release => uiLanguage === 'pt'
    ? { title: 'Achievement Guides', body: `Versão ${release} disponível. Clique para ver no GitHub.` }
    : { title: 'Achievement Guides', body: `Version ${release} is available. Click to view it on GitHub.` });
  checkUpdates = () => void updates.check();
  return {
    title: 'Achievement Guides',
    icon: <span style={{ display: 'inline-flex', width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>▶</span>,
    content: <Settings />,
    onDismount() { checkUpdates = () => {}; updates.stop(); unsubscribe(); stop(); },
  };
});
