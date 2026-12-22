// Adds a "Guide" button to the achievements page header and a "Video" button
// to every achievement row, in the Steam library (main window) and in the
// achievements window of the in-game overlay (Shift+Tab).

interface SteamPopup { m_strName?: string; m_popup?: Window }
declare const g_PopupManager: { GetPopups(): Iterable<SteamPopup> } | undefined;
declare const appStore: { GetAppOverviewByAppID(appid: number): { display_name?: string } | undefined } | undefined;

export type GuideLanguage = 'pt' | 'en';
type Language = GuideLanguage;

interface RowProps {
  appid: number;
  achievement: { api_name: string; name: string };
}

const STYLE_ID = 'achievement-guides-style';
const VIDEO_CLASS = 'ag-video';
const GUIDE_CLASS = 'ag-guide';

const css = `
.ag-btn{all:unset;box-sizing:border-box;cursor:pointer;font:600 12px/1 "Motiva Sans",Arial,sans-serif;color:#dfe3e6;
  background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.14);border-radius:4px;padding:6px 10px;white-space:nowrap}
.ag-btn:hover,.ag-btn:focus-visible{background:rgba(255,255,255,.22);color:#fff}
.ag-btn.ag-video{flex:none;align-self:center;margin-left:8px;padding:3px 8px;font-size:11px;opacity:0;transition:opacity .12s}
[data-tableindex]:hover .ag-btn.ag-video,.ag-btn.ag-video:focus-visible{opacity:1}
.ag-btn.${GUIDE_CLASS}{flex:none;order:99;margin-left:4px}
.ag-btn.${GUIDE_CLASS}.ag-fallback{align-self:flex-start;margin-top:6px}
`;

const labels = {
  pt: { video: '▶ Vídeo', videoTitle: 'Pesquisar esta conquista no YouTube', guide: 'Guia', guideTitle: 'Abrir o guia de conquistas deste jogo' },
  en: { video: '▶ Video', videoTitle: 'Search this achievement on YouTube', guide: 'Guide', guideTitle: 'Open the achievement guide for this game' },
};

export function languageFrom(steamLanguage: string): Language {
  return /^(brazilian|portuguese)/i.test(steamLanguage) ? 'pt' : 'en';
}

export function videoUrl(game: string, achievement: string) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${game} ${achievement}`.trim());
}

export const steamLanguageCodes = ['english', 'brazilian', 'portuguese', 'spanish', 'latam', 'french', 'german', 'italian',
  'japanese', 'koreana', 'polish', 'russian', 'schinese', 'tchinese', 'turkish', 'ukrainian', 'czech', 'danish', 'dutch',
  'finnish', 'greek', 'hungarian', 'norwegian', 'romanian', 'swedish', 'thai', 'vietnamese', 'bulgarian', 'arabic', 'indonesian'];

export function steamGuidesUrl(appid: number, steamLanguage?: string) {
  const base = `https://steamcommunity.com/app/${appid}/guides/?browsefilter=toprated&requiredtags%5B%5D=Achievements`;
  return steamLanguage ? `${base}&requiredtags%5B%5D=${encodeURIComponent(steamLanguage)}` : base;
}

const guidePhrases: Record<string, string> = {
  brazilian: 'guia de troféus', portuguese: 'guia de troféus', spanish: 'guía de trofeos', latam: 'guía de trofeos',
  french: 'guide des trophées', german: 'Trophäen Leitfaden', italian: 'guida trofei', polish: 'poradnik trofea',
  russian: 'гайд по трофеям', ukrainian: 'гайд по трофеях', turkish: 'kupa rehberi',
};

export function webGuideUrl(game: string, steamLanguage?: string) {
  const phrase = (steamLanguage && guidePhrases[steamLanguage]) || 'trophy guide roadmap';
  // DuckDuckGo's "\" prefix jumps straight to the first result.
  return 'https://duckduckgo.com/?q=' + encodeURIComponent('\\' + `${game} ${phrase}`);
}


function fiberOf(element: Element): any {
  const key = Object.keys(element).find(name => name.startsWith('__reactFiber'));
  return key ? (element as any)[key] : undefined;
}

// React keeps two copies of each fiber, and the one stored on an element can be
// the outdated copy. Walk down from the root to find the one on screen.
function currentFiberOf(element: Element): any {
  const own = fiberOf(element);
  const path = [];
  let top = own;
  for (; top?.return; top = top.return) path.push(top);
  let current = top?.stateNode?.current;
  for (let index = path.length - 1; index >= 0 && current; index--) {
    let child = current.child;
    while (child && child !== path[index] && child.alternate !== path[index]) child = child.sibling;
    current = child;
  }
  return current ?? own;
}

// Hidden achievements stay covered until clicked. The `hidden` field of the
// achievement is true before and after that, so read the component inside the
// row that decides what to show: only a covered one has the prop `hidden` on.
function isCovered(row: Element) {
  const pending = [currentFiberOf(row)?.child];
  for (let visited = 0; pending.length && visited < 200;) {
    const fiber = pending.pop();
    if (!fiber) continue;
    visited++;
    const props = fiber.memoizedProps;
    if (props?.achievement && typeof props === 'object' && 'forceVisible' in props) return props.hidden === true;
    pending.push(fiber.sibling, fiber.child);
  }
  return false;
}

function rowProps(row: Element): RowProps | undefined {
  let fiber = currentFiberOf(row);
  for (let depth = 0; depth < 5 && fiber; depth++, fiber = fiber.return) {
    const props = fiber.memoizedProps;
    if (props && typeof props.appid === 'number' && props.achievement && typeof props.achievement.api_name === 'string') return props;
  }
  return undefined;
}

function gameName(appid: number) {
  try { return appStore?.GetAppOverviewByAppID(appid)?.display_name ?? ''; } catch { return ''; }
}

function openExternal(url: string) {
  const client = (window as any).SteamClient;
  if (client?.System?.OpenInSystemBrowser) client.System.OpenInSystemBrowser(url);
  else window.open(url, '_blank');
}

// Steam's own way to open a page over the game. Returns false when the overlay
// is gone or Steam changed this internal API, so callers can fall back.
function openInOverlay(url: string, appid: number, pid: number) {
  try {
    const overlay = (window as any).SteamUIStore?.WindowStore?.GetOverlayInstance?.(appid, pid);
    if (typeof overlay?.NavigateToSteamWeb !== 'function') return false;
    overlay.NavigateToSteamWeb(url);
    return true;
  } catch { return false; }
}

function openInSteam(url: string) {
  const client = (window as any).SteamClient;
  if (client?.URL?.ExecuteSteamURL) client.URL.ExecuteSteamURL('steam://openurl/' + url);
  else openExternal(url);
}

const guideCounts = new Map<string, Promise<number>>();

function steamGuideCount(appid: number, steamLanguage = '') {
  const key = `${appid}:${steamLanguage}`;
  let request = guideCounts.get(key);
  if (!request) {
    request = backend.countSteamGuides(appid, steamLanguage).then(Number)
      .catch(() => { guideCounts.delete(key); return -1; });
    guideCounts.set(key, request);
  }
  return request;
}

// Order: Steam guides tagged "Achievements" in the Steam language (when that
// option is on), then Steam guides in any language, then a web search.
// With an overlay pid, everything opens in the overlay browser instead.
async function openGuide(appid: number, game: string, steamLanguage: string | undefined, overlayPid?: number) {
  const open = (url: string, fallback: (url: string) => void) => {
    if (overlayPid === undefined || !openInOverlay(url, appid, overlayPid)) fallback(url);
  };
  if (steamLanguage && await steamGuideCount(appid, steamLanguage) > 0) return open(steamGuidesUrl(appid, steamLanguage), openInSteam);
  if (await steamGuideCount(appid) > 0) return open(steamGuidesUrl(appid), openInSteam);
  open(webGuideUrl(game, steamLanguage), openExternal);
}

function button(doc: Document, className: string, label: string, title: string, onClick: () => void) {
  const element = doc.createElement('button');
  element.className = `ag-btn ${className}`;
  element.type = 'button';
  element.textContent = label;
  element.title = title;
  const stop = (event: Event) => event.stopPropagation();
  element.addEventListener('mousedown', stop, true);
  element.addEventListener('pointerdown', stop, true);
  element.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); onClick(); }, true);
  return element;
}

// The achievements page title shows the game name; find the one that sits
// above the achievement list (not the library page behind the modal).
function findTitle(row: Element, game: string): Element | undefined {
  for (let node: Element | null = row.parentElement; node; node = node.parentElement) {
    const match = [...node.querySelectorAll('h1, h2, h3, div, span')]
      .find(element => element.childElementCount === 0 && element.textContent?.trim() === game && !element.closest('[data-tableindex]'));
    if (match) return match;
    if (node === node.ownerDocument.body) break;
  }
  return undefined;
}

// The filter bar ("Show global stats", "Pin achievements", filters, search) is
// rendered by a component whose props include setTypeFilter. Its first child
// holds the two toggles; the Guide button goes right after them.
function findToggleGroup(doc: Document): Element | undefined {
  const ElementType = doc.defaultView?.Element ?? Element;
  for (const input of doc.querySelectorAll('input')) {
    let fiber = fiberOf(input);
    for (let depth = 0; depth < 25 && fiber; depth++, fiber = fiber.return) {
      if (typeof fiber.memoizedProps?.setTypeFilter !== 'function') continue;
      let child = fiber.child;
      while (child && !(child.stateNode instanceof ElementType)) child = child.child;
      const bar = child?.stateNode as Element | undefined;
      return bar?.firstElementChild ?? undefined;
    }
  }
  return undefined;
}

// The library lives in the main window; the overlay shows achievements in a
// window of its own, named "Achievements_<id>_uid<game pid>".
function achievementWindows() {
  const windows = new Map<Document, number | undefined>();
  for (const popup of g_PopupManager?.GetPopups() ?? []) {
    const name = popup.m_strName ?? '';
    const overlay = /^Achievements_.*_uid(\d+)$/.exec(name);
    if (name !== 'SP Desktop_uid0' && !overlay) continue;
    const doc = popup.m_popup?.document;
    if (doc?.body) windows.set(doc, overlay ? Number(overlay[1]) : undefined);
  }
  return windows;
}

export function startGuides(getLanguage: () => Language, getGuideLanguage: () => string | undefined) {
  const observers = new Map<Document, MutationObserver>();

  const scan = (doc: Document, overlayPid: number | undefined) => {
    const language = getLanguage();
    const text = labels[language];
    let headerRow: { row: Element; appid: number } | undefined;
    // Check every row each time: Steam reuses the elements when scrolling and
    // when a hidden achievement is revealed, which also drops the button.
    for (const row of doc.querySelectorAll('[data-tableindex]')) {
      const props = rowProps(row);
      if (!props) continue;
      headerRow ??= { row, appid: props.appid };
      const title = row.querySelector('h1, h2, h3');
      const parent = title?.parentElement ?? row;
      const [existing, ...extra] = row.querySelectorAll(`.${VIDEO_CLASS}`);
      extra.forEach(element => element.remove());
      if (isCovered(row)) {
        existing?.remove();
        continue;
      }
      if (existing?.parentElement === parent) continue;
      existing?.remove();
      // Read the props again on click: the virtualized list can reuse a row element.
      const video = button(doc, VIDEO_CLASS, text.video, text.videoTitle, () => {
        const current = rowProps(row) ?? props;
        const url = videoUrl(gameName(current.appid), current.achievement.name);
        if (overlayPid === undefined || !openInOverlay(url, current.appid, overlayPid)) openExternal(url);
      });
      // Sits right after the achievement name, so it never covers the unlock date.
      if (title) title.after(video);
      else row.appendChild(video);
    }
    if (!headerRow) return;
    const appid = headerRow.appid;
    const game = gameName(appid);
    if (!game) return;
    const guideLanguage = getGuideLanguage();
    if (guideLanguage) void steamGuideCount(appid, guideLanguage);
    void steamGuideCount(appid);
    const toggles = findToggleGroup(doc);
    const container = toggles ?? findTitle(headerRow.row, game)?.parentElement;
    if (!container) return;
    const existing = doc.querySelector(`.${GUIDE_CLASS}`) as HTMLElement | null;
    if (existing?.dataset.appid === String(headerRow.appid) && existing.parentElement === container) return;
    existing?.remove();
    const guide = button(doc, toggles ? GUIDE_CLASS : `${GUIDE_CLASS} ag-fallback`, text.guide, text.guideTitle,
      () => void openGuide(appid, game, getGuideLanguage(), overlayPid));
    guide.dataset.appid = String(headerRow.appid);
    container.appendChild(guide);
  };

  const observe = (doc: Document, overlayPid: number | undefined) => {
    if (!doc.getElementById(STYLE_ID)) {
      const style = doc.createElement('style');
      style.id = STYLE_ID;
      style.textContent = css;
      doc.head.appendChild(style);
    }
    const view = doc.defaultView ?? window;
    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      view.requestAnimationFrame(() => { scheduled = false; if (observers.has(doc)) scan(doc, overlayPid); });
    });
    observers.set(doc, observer);
    observer.observe(doc.body, { childList: true, subtree: true });
    scan(doc, overlayPid);
  };

  // Overlay windows come and go with the game, so keep checking.
  const attach = () => {
    const windows = achievementWindows();
    for (const [doc, observer] of observers) {
      if (windows.has(doc)) continue;
      observer.disconnect();
      observers.delete(doc);
    }
    for (const [doc, overlayPid] of windows) if (!observers.has(doc)) observe(doc, overlayPid);
  };

  attach();
  const timer = window.setInterval(attach, 1000);

  return () => {
    window.clearInterval(timer);
    for (const [doc, observer] of observers) {
      observer.disconnect();
      doc.getElementById(STYLE_ID)?.remove();
      doc.querySelectorAll('.ag-btn').forEach(element => element.remove());
    }
    observers.clear();
  };
}
