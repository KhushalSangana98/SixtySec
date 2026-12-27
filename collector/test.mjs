import test from 'node:test'; import assert from 'node:assert/strict';
import { parseFeed, trim60, words, classify, sameStory, fromKev, fromNvd, fromGroups, merge, numbersMatch, figure, clean } from './collect.mjs';
const d = new Date(Date.now() - 36e5), rss = items => `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title>${items.map(([t, s, l]) => `<item><title><![CDATA[${t}]]></title><description><![CDATA[${s}]]></description><link>${l}</link><pubDate>${d.toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;
const long = 'Attackers broke into Acme.com systems. ' + 'They copied customer records from the company over several weeks. '.repeat(12);
test('feed: parses, trims to 60 words, drops non-security and unsafe links', () => {
  const r = parseFeed(rss([['Acme data breach hits 1.2 million customers', `<p>${long}</p>`, 'https://a.com/1'], ['Glasses face sales ban', 'A court ruling on retail.', 'https://a.com/2'], ['Bad malware', 'x', 'javascript:alert(1)']]), 'A');
  assert.equal(r.length, 1); assert.equal(r[0].cats[0], 'breaches'); assert.ok(words(r[0].text) <= 60); assert.equal(r[0].fig, '1.2 million'); assert.match(r[0].text, /^Attackers broke into Acme\.com systems\./);
});
test('single item and empty feeds work', () => { assert.equal(parseFeed(rss([['New botnet found', 'Botnet.', 'https://a.com/1']]), 'A').length, 1); assert.equal(parseFeed(rss([]), 'A').length, 0); });
test('topics on real headlines', () => {
  for (const [t, c] of [['City of Omaha confirms ransomware attack as states declare cyber emergencies', 'ransomware'], ['Lazarus Deploys Rewritten BLINDINGCAN With Tools to Decrypt Chrome and Edge Passwords', 'hackers'], ['KFC Japan warns of data breach affecting up to 17.45 million customers', 'breaches'], ['Microsoft shares mitigations for unpatched Windows SMB flaw', 'vulns'], ['INTERPOL-Led Cyber Fraud Operation Seizes $142 Million, Identifies 5,760 Suspects', 'malware']]) assert.equal(classify(t, '')[0], c, t);
  assert.deepEqual(classify('Meta Ray-Ban Glasses Face Sales Ban in the Netherlands', 'A court banned the product over privacy.'), []);
});
test('merges the same story from two sites, not two different ones', () => {
  const s = (title, source) => ({ title, source, date: d.toISOString() });
  assert.ok(sameStory(s('KFC Japan warns of data breach affecting up to 17.45 million customers', 'B'), s('KFC Japan Data Breach May Expose Personal Information of 17.45 Million Users', 'S')));
  assert.ok(!sameStory(s('Casio says Yotpo breach exposed 1.35 million customer records', 'B'), s('Vendor Breach Puts Up to 27.57 Million Sompo Records at Risk', 'S')));
});
test('official data', () => {
  const k = fromKev({ vulnerabilities: [{ cveID: 'CVE-2026-1', vendorProject: 'ServiceNow', product: 'ServiceNow AI Platform', dateAdded: d.toISOString().slice(0, 10), dueDate: '2026-12-25', shortDescription: 'A flaw lets attackers run code.' }, { cveID: 'CVE-2020-1', dateAdded: '2020-01-01' }] }, Date.now() - 7 * 864e5);
  assert.equal(k.length, 1); assert.equal(k[0].figLabel, 'ServiceNow AI Platform');
  const n = fromNvd({ vulnerabilities: [{ cve: { id: 'CVE-2026-2', published: '2026-12-26T10:00:00.000', descriptions: [{ lang: 'en', value: 'Bad thing.' }], metrics: { cvssMetricV31: [{ cvssData: { baseScore: 9.8 } }] } } }, { cve: { id: 'CVE-2026-3', published: '2026-12-26T10:00:00.000', descriptions: [{ lang: 'en', value: 'No score' }] } }] });
  assert.equal(n.length, 1); assert.match(n[0].figLabel, /9\.8/);
  const g = fromGroups([{ name: 'Old' }, { name: 'Fresh', url: 'https://www.ransomware.live/group/Fresh' }], new Set(['old']), d.toISOString()); assert.equal(g.length, 1); assert.ok(g[0].claim);
});
test('merge is repeatable and expires old stories', () => {
  const a = parseFeed(rss([['Acme data breach', 'Data stolen.', 'https://a.com/1']]), 'A'); const once = merge([], a); assert.equal(merge(once, a).length, 1);
  assert.equal(merge([{ ...a[0], id: 'old', url: 'https://a.com/0', title: 'zzz', date: '2020-01-01T00:00:00Z' }], []).length, 0);
});
test('invented numbers are rejected', () => { assert.ok(numbersMatch('It hit 42,000 cards.', 'about 42000 cards')); assert.ok(!numbersMatch('It hit 50,000 cards.', '42,000 cards')); });
test('markup is stripped', () => assert.equal(clean('&lt;script&gt;alert(1)&lt;/script&gt;Hi &amp;amp; bye'), 'Hi & bye'));
