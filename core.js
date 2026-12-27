// Shared by the website's collector and the Android app: sources, topic sorting, trimming and merging.
export const KEEP_DAYS = 21, MAX_STORIES = 300, MAX_WORDS = 60;

// Add or remove news sites here. Only sites on this list can appear in the app.
export const FEEDS = [
  ['The Hacker News', 'https://feeds.feedburner.com/TheHackersNews'],
  ['BleepingComputer', 'https://www.bleepingcomputer.com/feed/'],
  ['SecurityWeek', 'https://www.securityweek.com/feed/'],
  ['The Record', 'https://therecord.media/feed'],
  ['Security Affairs', 'https://securityaffairs.com/feed'],
];
export const KEV = ['https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
  'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json'];
export const NVD = 'https://services.nvd.nist.gov/rest/json/cves/2.0';
export const GROUPS = 'https://api.ransomware.live/v2/groups';

// ---------- text helpers ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: ',' };
const code = n => { try { return String.fromCodePoint(n); } catch { return ''; } };
export const decode = s => String(s ?? '').replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => h ? code(parseInt(h, 16)) : d ? code(+d) : ENT[n] ?? m);
export const clean = s => decode(decode(s).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
export const words = s => s.split(/\s+/).filter(Boolean).length;
export function trim60(s, max = MAX_WORDS) {
  s = s.replace(/The post .+ appeared first on .+$/, '').replace(/\s*\[(…|\.\.\.)\]\s*$/, '…').trim();
  const parts = s.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]+["”’)]*(?=\s|$)/g) || [];
  let out = '';
  for (const p of parts) { if (words(out + ' ' + p) > max) break; out = (out + ' ' + p.trim()).trim(); }
  if (words(out) >= 8) return out;
  const w = s.split(/\s+/);
  return w.length <= max ? s : w.slice(0, max - 1).join(' ').replace(/[,;:]$/, '') + '…';
}
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

// ---------- topics ----------
const RULES = [
  ['ransomware', /ransomware|\bransom\b|extortion (group|gang|crew)|leak site|\b(qilin|akira|lockbit|clop|cl0p|rhysida|safepay|medusa|play gang|dragonforce|the gentlemen)\b/i],
  ['hackers', /\bapt[- ]?\d+|\bapt\b|state[- ](sponsored|backed)|nation[- ]state|hacktivis|(north korea|china|russia|iran|vietnam|pakistan|india|belarus)n?[- ]?(linked|aligned|nexus|backed)|(chinese|russian|iranian|north korean|korean) (hackers|hacking|threat|spies|state)|\b(lazarus|kimsuky|turla|sandworm|muddywater|mustang panda|silver fox|scattered spider|shinyhunters|volt typhoon|salt typhoon|noname057)\b|cyber ?espionage|(hacking|hacker|threat) group|threat actor/i],
  ['breaches', /data breach|\bbreach(es|ed)?\b|data (leak|theft)|leaked (data|records)|expos(es|ed|ing) .{0,50}(data|records|customers|information)|stol(e|en) .{0,40}(data|records|information)|(million|thousand|\d,\d{3}) .{0,25}(records|customers|users|accounts|patients)/i],
  ['cves', /known exploited vulnerabilit|\bKEV\b/i],
  ['vulns', /\bCVE-\d{4}-\d+|vulnerabilit|\bflaws?\b|zero[- ]?days?|\bRCE\b|security (update|patch)|\bpatch(es|ed)?\b|\bexploits?\b|auth(entication)? bypass|\bbugs?\b/i],
  ['malware', /malware|botnet|backdoor|trojan|\bRAT\b|stealer|phishing|skimmer|spyware|\bworm\b|cyber ?attacks?|\bhack(s|ed|ers?)?\b|cyber ?crime|\bfraud\b|\bscams?\b|\bddos\b|malicious|supply[- ]chain|arrest/i],
];
export function classify(title, text) {
  const inTitle = RULES.filter(([, r]) => r.test(title)).map(r => r[0]);
  if (inTitle.length) return inTitle.slice(0, 2);
  const inText = RULES.filter(([, r]) => r.test(text)).map(r => r[0]);
  return inText.slice(0, 1);           // empty = not a security story, so it is dropped
}

// ---------- big figure on the card ----------
export function figure(title, text, cat) {
  const cve = title.match(/CVE-\d{4}-\d+/i);
  if (cve) return [cve[0].toUpperCase(), 'tracked flaw'];
  for (const s of [title, text]) {
    let m = s.match(/([$€£]\s?\d[\d.,]*\s?(?:million|billion|M\b|B\b|K\b)?)/i);
    if (m && s === title) return [m[1].trim(), 'involved'];
    m = s.match(/(\d[\d.,]*\+?(?:\s?(?:million|billion))?\+?)\s+(?:\w+\s+){0,2}?(people|records|customers|users|accounts|patients|sites|websites|devices|servers|organi[sz]ations|companies|victims|employees|members|transactions|residents|suspects)\b/i);
    if (m && !/\b(Microsoft|Office) $/i.test(s.slice(0, m.index))) return [m[1].replace(/[.,]$/, ''), m[2].toLowerCase()];
  }
  // Headlines Often Capitalise Every Word, so a name must also be capitalised mid-sentence in the story text,
  // or be written in a way ordinary words are not (itch.io, PaperCut, DNSSEC).
  const SKIP = /^(AI|SQL|HTML|CLI|US|UK|EU|CISA|FBI|CVEs?|CVSS|RCE|MFA|IT|PDFs?|LLM|APIs?|DNS|Security|Microsoft|Windows|Researchers?|Hackers?|Attackers?|Internet-Facing|Zero-Days?|Data|Critical|Health|News|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December)$/i;
  const list = title.split(/\s+/).map(w => w.replace(/['’]s$|['’]$/u, '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').replace(/['’]s$/u, '')).filter(w => /\p{L}/u.test(w) && w.length > 2 && w.length < 15 && !SKIP.test(w));
  const inText = w => new RegExp(`[\\p{Ll},)]\\s+["“(]?${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u').test(text);
  const odd = w => /\p{Ll}\p{Lu}|^\p{Lu}{3,}$|^\p{Ll}+\.\p{Ll}{2,3}$/u.test(w);
  const roundup = /^(⚡|in other news|weekly|threatsday)|recap:/i.test(title);
  const name = roundup ? 'Round-up' : list.find(w => odd(w)) || list.find(w => /^\p{Lu}/u.test(w) && inText(w));
  return [name || { ransomware: 'Ransom', hackers: 'Hackers', breaches: 'Breach', vulns: 'Flaw', cves: 'CVE', malware: 'Attack' }[cat],
    { ransomware: 'ransomware', hackers: 'hacker activity', breaches: 'data breach', vulns: 'vulnerability', cves: 'exploited', malware: 'attack' }[cat]];
}

// ---------- same story from two sites ----------
const STOP = new Set('the a an of to in on for and or with by from after as at is are its it over via new that says warns confirms data breach attack attacks hackers hacker security flaw flaws critical vulnerability vulnerabilities million people customers exposes exposed exposing impacts users using used now more than up about'.split(' '));
const tokens = t => new Set(t.toLowerCase().replace(/['’]s\b/g, '').split(/[^\p{L}\p{N}.-]+/u).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(ing|ed|es|s)$/, '')));
export function sameStory(a, b) {
  if (a.source === b.source || Math.abs(new Date(a.date) - new Date(b.date)) > 3 * 864e5) return false;
  const A = tokens(a.title), B = tokens(b.title), n = [...A].filter(w => B.has(w)).length;
  return n >= 3 && n / Math.min(A.size, B.size) >= 0.5;
}

// ---------- sources to cards ----------
// items: plain objects with title, description, link and pubDate
export function fromFeed(items, source) {
  return items.map(i => {
    const title = clean(i.title), full = clean(i.description), url = clean(i.link), t = Date.parse(clean(i.pubDate));
    if (!title || !/^https:\/\//.test(url) || Number.isNaN(t)) return null;
    const cats = classify(title, full);
    if (!cats.length) return null;
    const [fig, figLabel] = figure(title, full, cats[0]);
    return { id: slug(title), cats, fig, figLabel, title, text: trim60(full) || title, source, url, date: new Date(Math.min(t, Date.now())).toISOString(), also: [], claim: false, by: 'feed', raw: full.slice(0, 2500) };
  }).filter(Boolean);
}
export const fromKev = (kev, since) => (kev.vulnerabilities || []).filter(v => Date.parse(v.dateAdded) >= since).map(v => ({
  id: slug('kev ' + v.cveID), cats: ['cves', 'vulns'], fig: v.cveID, figLabel: `${v.vendorProject} ${v.product}`.replace(/^(\S+) \1\b/, '$1'),
  title: `Attackers are exploiting a ${v.product} flaw`,
  text: trim60(`${v.shortDescription} US federal agencies must act by ${v.dueDate}.${v.knownRansomwareCampaignUse === 'Known' ? ' It has been used in ransomware attacks.' : ''}`),
  source: 'CISA', url: 'https://nvd.nist.gov/vuln/detail/' + v.cveID, date: new Date(v.dateAdded + 'T18:00:00Z').toISOString(), also: [], claim: false, by: 'official',
}));
export const fromNvd = json => (json.vulnerabilities || []).map(({ cve }) => {
  const m = cve.metrics || {}, best = (m.cvssMetricV31 || m.cvssMetricV30 || m.cvssMetricV40 || [])[0]?.cvssData;
  const d = clean(cve.descriptions?.find(x => x.lang === 'en')?.value);
  if (!best || !d || /^(\*\*|Rejected)/i.test(d) || cve.vulnStatus === 'Rejected') return null;
  return { id: slug('nvd ' + cve.id), cats: ['cves'], fig: cve.id, figLabel: `severity ${best.baseScore} out of 10`, score: best.baseScore,
    title: `New critical flaw: ${cve.id}`, text: trim60(d), source: 'NVD', url: 'https://nvd.nist.gov/vuln/detail/' + cve.id,
    date: new Date(/Z$/.test(cve.published) ? cve.published : cve.published + 'Z').toISOString(), also: [], claim: false, by: 'official' };
}).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 10).map(({ score, ...x }) => x);
export function fromGroups(list, known, now) {
  return list.filter(g => g?.name && !known.has(g.name.toLowerCase())).map(g => ({
    id: slug('group ' + g.name), cats: ['ransomware'], fig: String(g.name).slice(0, 24), figLabel: 'newly listed group',
    title: `New ransomware name tracked: ${g.name}`,
    text: trim60(`${g.name} has been added to a public tracker of ransomware groups. ${clean(g.description)} It may be a new crew or an older one under a new name, so treat its claims with caution.`),
    source: 'Ransomware.live', url: /^https:\/\//.test(g.url || '') ? g.url : 'https://www.ransomware.live/group/' + encodeURIComponent(g.name),
    date: now, also: [], claim: true, by: 'tracker',
  }));
}

// ---------- merge ----------
export function merge(old, incoming, now = Date.now()) {
  const out = old.map(x => { if (x.by !== 'feed' && x.by !== 'ai') return x; const [fig, figLabel] = figure(x.title, x.text, x.cats[0]); return { ...x, fig, figLabel }; });
  for (const x of incoming) {
    if (out.some(y => y.id === x.id || (x.by === 'feed' && y.url === x.url))) continue;
    if (x.by === 'official' && out.some(y => y.cats.includes('cves') && (y.fig === x.fig || `${y.title} ${y.text}`.includes(x.fig)))) continue;
    const twin = x.by === 'feed' && out.find(y => (y.by === 'feed' || y.by === 'ai' || y.by === 'editor') && sameStory(x, y));
    if (twin) { if (!twin.also.includes(x.source)) twin.also.push(x.source); continue; }
    out.push(x);
  }
  return out.filter(x => now - new Date(x.date) < KEEP_DAYS * 864e5).sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAX_STORIES);
}

// ---------- used inside the Android app ----------
// get(url) must return the text at that address. Returns the new feed and how each source did.
export async function collectOnDevice({ news, state, get, force = false, now = new Date() }) {
  const incoming = [], report = [], jobs = [];
  const step = (name, fn) => jobs.push(fn().then(n => report.push([name, true, n]), e => report.push([name, false, String(e.message || e)])));
  for (const [name, url] of FEEDS) step(name, async () => {
    const doc = new DOMParser().parseFromString((await get(url)).trim(), 'text/xml');
    const nodes = [...doc.getElementsByTagName('item')];
    if (!nodes.length) throw new Error('no stories in the reply');
    const pick = (n, t) => [...n.children].find(c => c.nodeName === t)?.textContent ?? '';
    const x = fromFeed(nodes.map(n => ({ title: pick(n, 'title'), description: pick(n, 'description'), link: pick(n, 'link'), pubDate: pick(n, 'pubDate') })), name);
    incoming.push(...x); return x.length; });
  // These lists are large and change slowly, so each is fetched at most every 6 hours to save mobile data,
  // or every 30 minutes when the reader pulls down to refresh.
  state.last ||= {};
  const slow = (name, fn) => { if (now - (state.last[name] || 0) > (force ? 36e5 / 2 : 6 * 36e5)) step(name, async () => { const n = await fn(); state.last[name] = +now; return n; }); };
  slow('CISA', async () => {
    let kev, err; for (const u of KEV) { try { kev = JSON.parse(await get(u)); break; } catch (e) { err = e; } }
    if (!kev) throw err;
    const x = fromKev(kev, now - 7 * 864e5); incoming.push(...x); return x.length; });
  slow('NVD', async () => {
    const q = new URLSearchParams({ pubStartDate: new Date(now - 864e5).toISOString(), pubEndDate: now.toISOString(), cvssV3Severity: 'CRITICAL' });
    const x = fromNvd(JSON.parse(await get(`${NVD}?${q}`))); incoming.push(...x); return x.length; });
  slow('Ransomware.live', async () => {
    const list = JSON.parse(await get(GROUPS)); if (!Array.isArray(list) || !list.length) throw new Error('unexpected reply');
    const known = new Set(state.groups || []), x = state.groups ? fromGroups(list, known, now.toISOString()) : [];
    list.forEach(g => g?.name && known.add(g.name.toLowerCase())); state.groups = [...known]; incoming.push(...x); return x.length; });
  await Promise.all(jobs);
  const ok = report.some(r => r[1]);
  const stories = merge(news.stories || [], incoming, +now); stories.forEach(x => delete x.raw);
  return { ok, report, state, news: { updated: ok ? now.toISOString() : news.updated, stories } };
}
