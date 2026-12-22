// Tells the user about new releases. It only links to the release page: nothing
// is downloaded or installed. The backend asks GitHub at most once a day.

import { pluginConfig, toaster } from 'millennium';
import { version } from '../package.json';

const RELEASES = 'https://github.com/JuanPabloDV/achievement-guides/releases';
const RECHECK = 6 * 60 * 60 * 1000;

export function isNewerVersion(candidate: string, current: string = version) {
  const parse = (value: string) => /^\d+\.\d+\.\d+$/.test(value) ? value.split('.').map(Number) : undefined;
  const next = parse(candidate), installed = parse(current);
  if (!next || !installed) return false;
  const index = next.findIndex((part, position) => part !== installed[position]);
  return index >= 0 && next[index] > installed[index];
}

export function openRelease(release: string) {
  const url = `${RELEASES}/tag/v${release}`;
  const client = (window as any).SteamClient;
  if (client?.System?.OpenInSystemBrowser) client.System.OpenInSystemBrowser(url);
  else window.open(url, '_blank');
}

export function startUpdates(enabled: () => boolean, message: (release: string) => { title: string; body: string }) {
  let stopped = false;
  let running = false;

  const check = async () => {
    if (running || stopped || !enabled()) return;
    running = true;
    try {
      const release = String(await backend.latestRelease() ?? '');
      if (stopped || !enabled() || !isNewerVersion(release)) return;
      // One notice per version, also across Steam restarts.
      if (await pluginConfig.get('notifiedVersion') === release) return;
      await pluginConfig.set('notifiedVersion', release);
      if (!stopped) toaster.toast({ ...message(release), duration: 10000, onClick: () => openRelease(release) });
    } catch { /* offline or GitHub unavailable: try again later */ } finally { running = false; }
  };

  void check();
  const timer = window.setInterval(() => void check(), RECHECK);
  return { check, stop() { stopped = true; window.clearInterval(timer); } };
}
