import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { CONNECT_ORIGINS, ENDPOINTS, LINK_HOSTS, PROVIDERS } from '../src/data/guide-providers.js';
import { TRUSTED_HOSTS } from '../src/data/encyclopedia/sources.js';
import { cleanQuery, createGuideResearch, describeResearch, plainText, researchLinks, suggestQuery, validateCitation } from '../src/lib/guide-research.js';
import { createResearchPanel, renderResearch } from '../src/ui/guide-research-panel.js';
import { buttonNamed, fakeFetch, reply, useFakeDocument } from './guide-fakes.js';

const NASA = 'images-api.nasa.gov';
const WIKI = 'en.wikipedia.org';
const CROSSREF = 'api.crossref.org';

const nasaReply = (...data) => reply({ collection: { items: data.map((entry) => ({ data: [entry] })) } });
const wikiReply = (...pages) => reply({ batchcomplete: true, query: { pages } });
const crossrefReply = (...items) => reply({ message: { items } });

const storm = {
  nasa_id: 'PIA01142', title: 'Neptune’s Great Dark Spot', center: 'JPL', date_created: '1998-10-30T17:03:28Z',
  description: 'Voyager 2 saw <b>fast winds</b> &amp; dark storms on Neptune.',
};
const article = { index: 1, title: 'Neptune', extract: 'Neptune is the eighth planet from the Sun.' };
const paper = {
  DOI: '10.1126/science.1204626', title: ['Winds of Neptune'], 'container-title': ['Science'], issued: { 'date-parts': [[2011, 6]] },
  author: [{ family: 'One' }, { family: 'Two' }, { family: 'Three' }, { family: 'Four' }],
};
const everyone = () => fakeFetch({ [NASA]: () => nasaReply(storm), [WIKI]: () => wikiReply(article), [CROSSREF]: () => crossrefReply(paper) });
const agreed = { consent: 'search' };

// If any test reached the real network, it would fail here first.
globalThis.fetch = () => { throw new Error('A test tried to use the real network.'); };

test('nothing is requested without consent, words, a fetch or permission to continue', async () => {
  const fetch = everyone();
  const research = createGuideResearch({ fetch });
  assert.equal(fetch.calls.length, 0);
  for (const consent of [undefined, true, 'yes', '']) assert.equal((await research.search('Neptune', { consent })).status, 'consent-needed');
  for (const words of ['', '  ', '?!', 'a', null, undefined]) assert.equal((await research.search(words, agreed)).status, 'invalid-query');
  assert.equal((await research.search('Neptune, email me at kid@example.com', agreed)).status, 'review-query');
  assert.equal((await research.search('Neptune', { ...agreed, signal: AbortSignal.abort() })).status, 'cancelled');
  researchLinks('Neptune winds', { level: 'science' });
  assert.equal(fetch.calls.length, 0);

  const switchedOff = createGuideResearch();
  assert.equal(switchedOff.available, false);
  assert.equal((await switchedOff.search('Neptune', agreed)).status, 'unavailable', 'it never falls back to the global fetch');
});

test('requests go only to fixed HTTPS hosts, without credentials, a referrer or redirects', async () => {
  const fetch = everyone();
  await createGuideResearch({ fetch }).search('Neptune winds', { ...agreed, level: 'science' });
  assert.deepEqual(fetch.calls.map(({ url }) => url.origin).sort(), [...CONNECT_ORIGINS].sort());
  for (const { url, options } of fetch.calls) {
    const endpoint = Object.values(ENDPOINTS).find(({ base }) => base === `${url.origin}${url.pathname}`);
    assert.ok(endpoint, url.href);
    assert.deepEqual(Object.fromEntries(url.searchParams), { ...endpoint.fixed, [endpoint.query]: 'Neptune winds' }, 'only the words and fixed settings are sent');
    const { signal, ...rest } = options;
    assert.ok(signal instanceof AbortSignal);
    assert.deepEqual(rest, { method: 'GET', mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store' });
  }
  const wiki = fetch.calls.find(({ url }) => url.hostname === WIKI).url;
  assert.equal(wiki.searchParams.get('origin'), '*', 'Wikimedia treats this as an anonymous request');
});

test('paper records are only looked up in Science mode', async () => {
  const fetch = everyone();
  const result = await createGuideResearch({ fetch }).search('Neptune winds', { ...agreed, level: 'little' });
  assert.deepEqual(fetch.calls.map(({ url }) => url.hostname), [NASA, WIKI]);
  assert.deepEqual(result.evidence.map(({ provider }) => provider), ['nasa', 'wikipedia']);
});

test('search words are bounded, stripped of operators and screened for private details', () => {
  const long = cleanQuery('supercalifragilistic '.repeat(400)).query;
  assert.ok(long.length <= 100 && long.split(' ').length <= 12);
  assert.equal(cleanQuery('x'.repeat(5000)).query.length, 100);
  assert.deepEqual(cleanQuery('insource:"dark\u0000 spot"\n-Neptune'), { query: 'insource dark spot Neptune', redacted: false });
  for (const text of ['kid@example.com Mars', 'Mars +44 20 7946 0958', 'Mars 555-123-4567', 'https://example.com/me Mars', '@someone Mars',
    'My name is Sam and Mars', 'I live in Leeds, Mars', 'my school is Hill Primary, Mars']) {
    const { query, redacted } = cleanQuery(text);
    assert.equal(redacted, true, text);
    assert.match(query, /Mars/, text);
    assert.doesNotMatch(query, /kid|example|7946|4567|someone|Sam|Leeds|Hill/, text);
  }
  for (const name of ['HD 209458 b', 'C/2023 A3', '2I/Borisov', 'JADES-GS-z14-0', 'Halley 1910 1986 2061', 'ʻOumuamua']) {
    assert.deepEqual(cleanQuery(name), { query: name, redacted: false });
  }
});

test('a question becomes a few search words', () => {
  assert.equal(suggestQuery('Why is Neptune so windy?').query, 'Neptune windy');
  assert.equal(suggestQuery('Can you tell me about Saturn’s rings please?').query, 'Saturn’s rings');
  assert.equal(suggestQuery('What is it?').query, '');
  assert.equal(suggestQuery('My name is Sam. Why is Mars red?').redacted, true);
});

test('evidence is quoted, credited, dated and honest about what it is', async () => {
  const { status, evidence, incomplete, note, providers } = await createGuideResearch({ fetch: everyone() }).search('Neptune winds', { ...agreed, level: 'science' });
  assert.equal(status, 'ok');
  assert.equal(incomplete, false);
  assert.match(note, /not the whole internet/);
  assert.deepEqual(providers.map(({ id, status: state, count }) => [id, state, count]), [['nasa', 'ok', 1], ['crossref', 'ok', 1], ['wikipedia', 'ok', 1]]);
  const [image, record, wiki] = evidence;
  assert.equal(image.snippet, 'Voyager 2 saw fast winds & dark storms on Neptune.');
  assert.deepEqual([image.tier, image.url, image.credit, image.date], ['agency', 'https://images.nasa.gov/details/PIA01142', 'NASA/JPL', '1998-10-30']);
  assert.match(image.caution, /not a research paper/);
  assert.deepEqual([record.tier, record.snippet, record.url, record.date], ['record', '', 'https://doi.org/10.1126/science.1204626', '2011']);
  assert.equal(record.credit, 'One, Two, Three and others · Science');
  assert.match(record.caution, /has not read the paper/);
  assert.deepEqual([wiki.tier, wiki.label, wiki.url, wiki.license.name], ['secondary', 'Secondary source', 'https://en.wikipedia.org/wiki/Neptune', 'CC BY-SA 4.0']);
  const spoken = describeResearch({ evidence, note });
  assert.match(spoken, /^NASA Image and Video Library\. NASA image caption: /);
  assert.ok(spoken.endsWith(note));
});

test('hostile text and addresses in a reply cannot become markup or links', async () => {
  const evil = 'javascript:alert(1)';
  const fetch = fakeFetch({
    [NASA]: nasaReply(
      { nasa_id: '../../evil?x=1#y', title: 'Neptune bad id' },
      { nasa_id: 'A/../../b?x#y', title: 'Neptune <img src=x onerror=alert(1)>\u202Etxt', description: '&lt;script&gt;alert(1)&lt;/script&gt;<script>alert(2)</script>Calm <a href="javascript:x">sea</a> <img src=x onerror=1' },
    ),
    [WIKI]: wikiReply(
      { title: '..', extract: 'Neptune dots' }, { title: 'Neptune/../../w/evil?x', extract: 'Neptune', fullurl: evil, canonicalurl: 'https://evil.example/' },
      { title: 'Neptune (disambiguation)', extract: 'Neptune may refer to:', pageprops: { disambiguation: '' } },
    ),
    [CROSSREF]: crossrefReply({ DOI: evil, title: ['Neptune'], URL: evil }, { DOI: '10.1234/a b', title: ['Neptune'] }, { DOI: '10.1234/<x>?q#z', title: ['Neptune'] }),
  });
  const { evidence } = await createGuideResearch({ fetch }).search('Neptune', { ...agreed, level: 'science' });
  assert.deepEqual(evidence.map(({ url }) => url), [
    'https://images.nasa.gov/details/A%2F..%2F..%2Fb%3Fx%23y',
    'https://doi.org/10.1234/%3Cx%3E%3Fq%23z',
    'https://en.wikipedia.org/wiki/Neptune%2F..%2F..%2Fw%2Fevil%3Fx',
  ]);
  for (const item of evidence) assert.doesNotMatch(item.title + item.snippet, /<[a-z/!]|alert\(2\)|\u202E/i);
  assert.equal(plainText('5 < 6 and 7 > 3'), '5 < 6 and 7 > 3');
  const long = plainText('wind '.repeat(500), 100);
  assert.ok(long.length <= 101 && long.endsWith('…'));
});

test('citations must be plain HTTPS on an approved host', () => {
  assert.equal(validateCitation('https://doi.org/10.1/x'), 'https://doi.org/10.1/x');
  for (const bad of ['http://doi.org/x', 'https://doi.org.evil.example/x', 'https://evil.example/doi.org', 'https://a:b@doi.org/', 'https://doi.org:8443/',
    'javascript:alert(1)', 'data:text/html,x', '//doi.org/x', '', null, {}]) assert.equal(validateCitation(bad), null, String(bad));
});

test('malformed replies become a failure or an empty result, never a crash', async () => {
  const failures = [
    reply('<html>oops</html>', { type: 'text/html' }), reply('{"collection":'), reply('null'), reply([]), reply({ collection: { items: 'none' } }),
    reply(`"${'x'.repeat(1_500_001)}"`), undefined, {},
  ];
  for (const answer of failures) {
    const result = await createGuideResearch({ fetch: async () => answer }).search('Neptune', { ...agreed, providers: ['nasa'] });
    assert.equal(result.status, 'failed');
    assert.deepEqual(result.evidence, []);
    assert.ok(result.links.length > 0, 'links remain when a search fails');
  }
  const junk = [null, 7, 'x', {}, { data: null }, { data: [null] }, { data: [{ nasa_id: 4, title: {} }] }, { data: [{ nasa_id: 'ok' }] }];
  const empty = await createGuideResearch({ fetch: async () => reply({ collection: { items: junk } }) }).search('Neptune', { ...agreed, providers: ['nasa'] });
  assert.equal(empty.status, 'empty');
  const wiki = createGuideResearch({ fetch: async () => reply({ batchcomplete: true }) });
  assert.equal((await wiki.search('zzzz', { ...agreed, providers: ['wikipedia'] })).status, 'empty');
  const odd = createGuideResearch({ fetch: async () => crossrefReply(null, { DOI: 5 }, { ...paper, author: 'me', issued: { 'date-parts': [[null]] } }) });
  const [record] = (await odd.search('Neptune', { ...agreed, providers: ['crossref'] })).evidence;
  assert.deepEqual([record.credit, record.date], ['Science', '']);
});

test('one failing source does not hide the others', async () => {
  const fetch = fakeFetch({ [NASA]: () => { throw new TypeError('Failed to fetch'); }, [WIKI]: wikiReply(article) });
  const result = await createGuideResearch({ fetch }).search('Neptune', agreed);
  assert.deepEqual([result.status, result.incomplete, result.evidence.length], ['ok', true, 1]);
  assert.equal(result.providers[0].reason, 'network');
  const down = await createGuideResearch({ fetch: async () => reply({}, { status: 500 }) }).search('Neptune', agreed);
  assert.deepEqual([down.status, down.providers[0].reason], ['failed', 'server']);
});

test('a slow source times out, and a cancelled search stops its requests', async () => {
  const signals = [];
  const stuck = (_, { signal }) => { signals.push(signal); return new Promise(() => {}); };
  const slow = await createGuideResearch({ fetch: stuck, timeoutMs: 5 }).search('Neptune', agreed);
  assert.deepEqual([slow.status, slow.providers.map(({ reason }) => reason)], ['failed', ['timeout', 'timeout']]);
  assert.ok(signals.every((signal) => signal.aborted));

  signals.length = 0;
  const controller = new AbortController();
  const pending = createGuideResearch({ fetch: stuck }).search('Neptune', { ...agreed, signal: controller.signal });
  controller.abort();
  assert.equal((await pending).status, 'cancelled');
  assert.ok(signals.length === 2 && signals.every((signal) => signal.aborted));
});

test('a busy source is left alone until its waiting time has passed', async () => {
  let time = 1_000_000;
  const headers = { 'retry-after': '120' };
  const fetch = fakeFetch({ [NASA]: () => (time < 1_060_000 ? reply({}, { status: 429, headers }) : nasaReply(storm)) });
  const research = createGuideResearch({ fetch, now: () => time });
  const ask = () => research.search('Neptune', { ...agreed, providers: ['nasa'] });
  assert.equal((await ask()).providers[0].reason, 'rate-limited');
  time += 119_000;
  assert.equal((await ask()).providers[0].reason, 'rate-limited');
  assert.equal(fetch.calls.length, 1);
  time += 2000;
  assert.equal((await ask()).status, 'ok');
  assert.equal(fetch.calls.length, 2);
});

test('repeated searches reuse the last answer, and many searches are slowed down', async () => {
  const fetch = everyone();
  const research = createGuideResearch({ fetch, now: () => 5, searchesPerMinute: 2 });
  await research.search('Neptune', agreed);
  await research.search('neptune', agreed);
  assert.equal(fetch.calls.length, 2, 'one request for each source');
  await research.search('Mars', agreed);
  assert.equal((await research.search('Venus', agreed)).status, 'slow-down');
  assert.equal((await research.search('Neptune', agreed)).status, 'ok', 'remembered answers still work');
  assert.equal(fetch.calls.length, 4);
});

test('links favour cited agency pages, and open web search is kept for older readers', () => {
  const little = researchLinks('Neptune winds');
  assert.equal(little[0].title, 'NASA: Neptune Facts');
  assert.ok(little.some(({ url }) => url.startsWith('https://www.esa.int/')));
  assert.ok(!little.some(({ title }) => /DuckDuckGo|ADS/.test(title)));
  const science = researchLinks('Neptune winds & <b>', { level: 'science' });
  assert.ok(science.some(({ title }) => /ADS/.test(title)) && science.some(({ title }) => /strict safe search/.test(title)));
  for (const { url } of science) assert.ok(validateCitation(url, [...LINK_HOSTS, ...TRUSTED_HOSTS]) === url, url);
  assert.deepEqual(researchLinks('?'), []);
});

test('the panel says what is sent, waits to be asked, and never blocks the page', async (t) => {
  useFakeDocument(t);
  const fetch = everyone();
  const seen = [];
  const panel = createResearchPanel({ research: createGuideResearch({ fetch }), onResult: (result) => seen.push(result) });
  const [input, auto] = panel.element.all('input');
  assert.match(panel.element.textContent, /Only these words go to NASA Image and Video Library and Wikipedia, never the chat/);
  assert.equal(panel.automatic, false, 'automatic searching starts off');

  await panel.offer('Why is Neptune so windy?');
  assert.equal(input.value, 'Neptune windy');
  assert.equal(fetch.calls.length, 0, 'an offer sends nothing');
  assert.match(panel.element.textContent, /Look for yourself/);

  let prevented = 0;
  await Promise.all(input.fire('keydown', { key: 'Enter', preventDefault: () => { prevented += 1; } }));
  await new Promise((resolve) => { setImmediate(resolve); });
  assert.deepEqual([prevented, fetch.calls.length, seen.length], [1, 2, 1]);
  assert.match(panel.element.textContent, /2 matches\. .*Neptune’s Great Dark Spot/s);

  auto.checked = true;
  await panel.offer('What are the storms on Neptune like?');
  assert.equal(fetch.calls.length, 4, 'after opting in, a missing answer is searched');
  await panel.offer('My name is Sam. Tell me about Mars');
  assert.equal(fetch.calls.length, 4, 'private-looking questions always wait for a person');
  assert.equal(input.value, 'Mars');
});

test('stopping the panel drops the late answer', async (t) => {
  useFakeDocument(t);
  const seen = [];
  const panel = createResearchPanel({ research: createGuideResearch({ fetch: () => new Promise(() => {}) }), onResult: (result) => seen.push(result) });
  await panel.offer('Neptune');
  buttonNamed(panel.element, 'Search').fire('click');
  assert.equal(panel.element.attributes['aria-busy'], 'true');
  assert.equal(buttonNamed(panel.element, 'Stop').hidden, false);
  buttonNamed(panel.element, 'Stop').fire('click');
  await new Promise((resolve) => { setImmediate(resolve); });
  assert.deepEqual([seen.length, panel.element.attributes['aria-busy']], [0, 'false']);
  assert.match(panel.element.textContent, /Search stopped/);
});

test('result cards use safe links, and show failures and cautions', async (t) => {
  useFakeDocument(t);
  const fetch = fakeFetch({ [NASA]: nasaReply({ ...storm, title: 'Untitled', description: 'Something else' }), [WIKI]: reply({}, { status: 500 }) });
  const result = await createGuideResearch({ fetch }).search('Neptune', agreed);
  const node = renderResearch({ ...result, evidence: [...result.evidence, { ...result.evidence[0], title: 'Tampered', url: 'javascript:alert(1)' }] });
  assert.match(node.textContent, /may be about something else/);
  assert.match(node.textContent, /Wikipedia could not be reached/);
  assert.ok(node.textContent.includes(PROVIDERS.nasa.caution));
  assert.match(node.textContent, /Tampered/);
  for (const link of node.all('a')) {
    assert.match(link.attributes.href, /^https:\/\//);
    assert.deepEqual([link.attributes.target, link.attributes.rel], ['_blank', 'noopener noreferrer']);
    assert.match(link.textContent, /opens in a new tab/);
  }
  for (const file of ['lib/guide-research.js', 'ui/guide-research-panel.js', 'ui/guide-voice.js']) {
    const text = await readFile(new URL(`../src/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|globalThis\.fetch|getUserMedia|SpeechRecognition|MediaRecorder/, file);
  }
});
