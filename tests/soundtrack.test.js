// The six written pieces: long enough, really different from each other, repeatable, and
// kept inside safe limits. How they sound is measured in soundtrack-sound.test.js.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INSTRUMENTS, SCORES } from '../src/data/soundtrack.js';
import { MODES, SOUNDTRACK_SECONDS, TRACKS, compose, createPlaylist, randomFrom } from '../src/lib/ambient-score.js';

const passages = (track, take = 0) => Array.from({ length: track.passages }, (_, i) => track.passage(i, take));

/** Every note of a track, with `at` and `end` in seconds from the start of the track. */
function notes(track, take = 0) {
  let clock = 0;
  return passages(track, take).flatMap(({ voices, seconds }) => {
    const from = clock;
    clock += seconds;
    return voices.map((voice) => ({ ...voice, at: from + voice.start, end: from + voice.start + voice.attack + voice.hold + voice.release }));
  });
}

// The parts that carry a tune, written as fixed pitches.
const TUNES = { moons: ['signal', 'wander'], groove: ['riff', 'bridge'], box: ['bells', 'hum', 'over'], comet: ['climb', 'lift'], giants: ['rise', 'lone'] };
/** The main theme as [seconds, pitch], once through, without the second voice that widens it. */
function theme(track, take = 0) {
  const isTune = (voice) => (track.id === 'quiet' ? voice.layer === 'lead' && voice.gain > 0.04 : voice.part === TUNES[track.id][0]);
  return notes(track, take).filter((voice) => isTune(voice) && voice.cents <= 0).map((voice) => [voice.at, voice.note]);
}

// ---- Length ------------------------------------------------------------------------------

test('six tracks of four to five minutes give well over 20 minutes of music', (t) => {
  assert.equal(TRACKS.length, 6);
  for (const track of TRACKS) {
    assert.ok(track.seconds >= 240 && track.seconds <= 300, `${track.name}: ${track.seconds}`);
    const added = passages(track).reduce((sum, { seconds }) => sum + seconds, 0);
    assert.ok(Math.abs(added - track.seconds) < 1e-6, 'the length shown is the length played');
    t.diagnostic(`${track.name} (${track.mood}): ${Math.floor(track.seconds / 60)} min ${Math.round(track.seconds % 60)} s`);
  }
  assert.ok(SOUNDTRACK_SECONDS >= 20 * 60);
  assert.equal(SOUNDTRACK_SECONDS, TRACKS.reduce((sum, { seconds }) => sum + seconds, 0));
  t.diagnostic(`Total: ${(SOUNDTRACK_SECONDS / 60).toFixed(1)} minutes`);
});

test('no two passages anywhere in the 20-plus minutes are the same', () => {
  const heard = new Set();
  let fresh = 0;
  for (const track of TRACKS) {
    for (const { voices, seconds } of passages(track)) {
      const print = JSON.stringify(voices);
      if (!heard.has(print)) fresh += seconds;
      heard.add(print);
    }
  }
  assert.ok(Math.abs(fresh - SOUNDTRACK_SECONDS) < 1e-6);
});

// ---- Different pieces, not one piece with different seeds ------------------------------------

test('the moods cover relaxing, funky, epic and exploring, and every track says what it is', () => {
  const moods = TRACKS.map(({ mood }) => mood);
  for (const mood of ['Relaxing', 'Funky', 'Epic', 'Exploring']) assert.ok(moods.includes(mood), mood);
  for (const key of ['id', 'name', 'mood', 'about']) assert.equal(new Set(TRACKS.map((track) => track[key])).size, TRACKS.length, key);
});

test('each piece has its own speed, bar length, harmonic rhythm, instruments and busyness', (t) => {
  const facts = SCORES.map((score, i) => {
    const track = TRACKS[i];
    const bar = score.breath ?? score.beat * score.meter;
    // Seconds per chord in every section, from quickest to slowest.
    const harmony = score.breath ? [bar] : [...new Set(score.form.map(({ hold }) => +(hold * bar).toFixed(2)))].sort((a, b) => a - b);
    return {
      name: track.name,
      beat: score.beat ?? 'free',
      bar: bar.toFixed(2),
      harmony: harmony.join('/'),
      instruments: [...track.instruments].sort().join(' '),
      density: notes(track).length / track.seconds,
      chords: new Set(Object.values(score.chords).map(({ bass, pad }) => [bass, ...pad].join())),
      form: score.breath ? 'breaths' : score.form.map(({ bars }) => bars).join(),
    };
  });
  for (const key of ['beat', 'bar', 'harmony', 'instruments', 'form']) assert.equal(new Set(facts.map((fact) => fact[key])).size, facts.length, key);
  assert.deepEqual([...new Set(SCORES.map(({ meter }) => meter ?? 'free'))].sort(), [3, 4, 7, 'free'], 'waltz, common time, sevens and no beat at all');
  for (const a of facts) {
    for (const b of facts) if (a !== b) for (const chord of a.chords) assert.ok(!b.chords.has(chord), `${a.name} and ${b.name} share the chord ${chord}`);
    t.diagnostic(`${a.name}: beat ${a.beat}, bar ${a.bar} s, chord every ${a.harmony} s, ${a.density.toFixed(1)} voices a second`);
  }
  const quietest = Math.min(...facts.map(({ density }) => density));
  assert.ok(Math.max(...facts.map(({ density }) => density)) > 8 * quietest);
});

test('each theme has its own shape', () => {
  // Steps between notes, whatever the key, so a transposed copy would be caught.
  const shapes = TRACKS.map((track) => theme(track).map(([, note], i, all) => (i ? note - all[i - 1][1] : 0)).slice(1, 24));
  const phrases = (shape) => new Set(shape.slice(3).map((_, i) => shape.slice(i, i + 4).join()));
  shapes.forEach((a, i) => {
    assert.ok(a.length >= 18, `${TRACKS[i].name} has a tune`);
    assert.ok(new Set(a).size >= 5, 'with a shape of its own, not a scale');
    shapes.slice(i + 1).forEach((b, j) => {
      const shared = [...phrases(a)].filter((phrase) => phrases(b).has(phrase));
      assert.ok(shared.length <= 1, `${TRACKS[i].name} and ${TRACKS[i + 1 + j].name} share ${shared}`);
    });
  });
});

test('the tune and chords are composed: a new seed or take changes only the details', () => {
  SCORES.forEach((score, i) => {
    const track = TRACKS[i];
    const pitches = (list) => list.map(([, note]) => note);
    const reseeded = compose({ ...score, seed: score.seed + 1 });
    for (const other of [theme(reseeded), theme(track, 1), theme(track, 7)]) assert.deepEqual(pitches(other), pitches(theme(track)), track.name);
    if (score.breath) return;
    const usual = theme(track);
    theme(track, 3).forEach(([at], n) => assert.ok(Math.abs(at - usual[n][0]) < 0.02, 'the tune keeps its rhythm'));
  });
});

test('take 3 is always the same take 3, and never the same as take 2', () => {
  for (const track of TRACKS) {
    assert.deepEqual(passages(track, 3), passages(track, 3));
    assert.notDeepEqual(passages(track, 3), passages(track, 2));
    // Quiet Orbit moves notes about instead of leaving them out.
    const choices = new Set([0, 1, 2, 3].map((take) => notes(track, take).map(({ note }) => note).join()));
    assert.equal(choices.size, 4, `${track.name} chooses some different notes each time`);
  }
});

// ---- Safe limits --------------------------------------------------------------------------

test('every note stays inside its track, and the track starts promptly and ends in quiet', () => {
  for (const track of TRACKS) {
    for (const take of [0, 1, 2]) {
      const all = notes(track, take);
      assert.ok(Math.min(...all.map(({ at }) => at)) < 0.1, `${track.name} answers the press`);
      const end = Math.max(...all.map((voice) => voice.end));
      assert.ok(end <= track.seconds, `${track.name} ends at ${end} of ${track.seconds}`);
      assert.ok(track.seconds - end < 7, 'without a long silence');
    }
    // Some long chords last two bars, so look for holes in the sound, not for empty bars.
    let ringing = 0;
    for (const { at, end } of notes(track).sort((a, b) => a.at - b.at)) {
      assert.ok(at - ringing < 0.5, `${track.name} has a hole at ${ringing.toFixed(1)} s`);
      ringing = Math.max(ringing, end);
    }
  }
});

test('every note is soft, in a comfortable range and shaped so it cannot click', () => {
  for (const track of TRACKS) {
    for (const voice of notes(track)) {
      const what = `${track.name} ${voice.part ?? voice.layer} ${voice.note}`;
      const noisy = voice.layer === 'tick' || voice.layer === 'brush';
      for (const key of ['at', 'end', 'frequency', 'gain', 'pan', 'cents']) assert.ok(Number.isFinite(voice[key]), `${what} ${key}`);
      assert.ok(voice.start >= 0 && voice.hold >= 0 && voice.release > 0.03, what);
      assert.ok(voice.attack >= (voice.pluck || voice.layer === 'round' ? 0.0035 : 0.08), `${what} fades in`);
      assert.ok(noisy || (voice.frequency > 45 && voice.frequency < 2500), `${what} ${voice.frequency} Hz`);
      assert.ok(voice.gain > 0 && voice.gain <= (noisy ? 0.45 : 0.22), `${what} ${voice.gain}`);
      assert.ok(Math.abs(voice.pan) <= 1 && Math.abs(voice.cents) <= 6, what);
      assert.ok(track.instruments.includes(voice.layer) && INSTRUMENTS[voice.layer], what);
    }
  }
});

test('there are never more than 40 oscillators sounding at once', (t) => {
  for (const track of TRACKS) {
    const marks = notes(track).flatMap(({ at, end }) => [[at, 1], [end + 0.05, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let now = 0;
    let most = 0;
    for (const [, change] of marks) { now += change; most = Math.max(most, now); }
    assert.ok(most <= 40, `${track.name}: ${most}`);
    t.diagnostic(`${track.name}: at most ${most}`);
  }
});

test('held notes never sit a semitone apart', () => {
  for (const track of TRACKS) {
    const held = notes(track).filter((voice) => !voice.pluck).map((voice) => ({ ...voice, loud: voice.at + voice.attack + voice.hold })).sort((a, b) => a.at - b.at);
    held.forEach((a, i) => {
      for (let j = i + 1; j < held.length && held[j].at < a.loud; j += 1) {
        const together = Math.min(a.loud, held[j].loud) - held[j].at;
        assert.ok(Math.abs(a.note - held[j].note) !== 1 || together < 0.25, `${track.name}: ${a.note} and ${held[j].note} at ${held[j].at.toFixed(1)} s`);
      }
    });
  }
});

test('Quiet Orbit has no steady beat', () => {
  const starts = theme(TRACKS[0]).map(([at]) => at);
  const gaps = starts.slice(1).map((at, i) => at - starts[i]);
  assert.ok(Math.min(...gaps) >= 3.4);
  assert.ok(new Set(gaps.map((gap) => gap.toFixed(1))).size > 8);
});

test('scores only name parts and chords that exist, and use every part they write', () => {
  for (const score of SCORES.filter(({ parts }) => parts)) {
    for (const { play, chords, bars, hold } of score.form) {
      for (const name of Object.keys(play)) assert.ok(score.parts[name], `${score.name}: ${name}`);
      for (const chord of chords) assert.ok(score.chords[chord], `${score.name}: ${chord}`);
      assert.equal(bars % hold, 0, 'chords are never cut short');
    }
    for (const name of Object.keys(score.parts)) assert.ok(score.form.some(({ play }) => name in play), `${score.name}: ${name} is never played`);
  }
});

// ---- What plays next --------------------------------------------------------------------------

const ids = (list) => list.map(({ id }) => id);
function run(playlist, count, last = null) {
  const played = [];
  for (let i = 0; i < count; i += 1) played.push(playlist.next(played.at(-1) ?? last));
  return played;
}

test('in order goes from top to bottom and starts again', () => {
  const playlist = createPlaylist();
  assert.equal(playlist.mode, 'order');
  assert.deepEqual(ids(run(playlist, 13)), ids([...TRACKS, ...TRACKS, TRACKS[0]]));
});

test('shuffle plays every track once per mix, never twice in a row, and differs between mixes', () => {
  const playlist = createPlaylist(TRACKS, randomFrom(9));
  playlist.setMode('shuffle');
  const played = run(playlist, 600);
  const mixes = Array.from({ length: 100 }, (_, i) => ids(played.slice(i * 6, i * 6 + 6)).join());
  for (const mix of mixes) assert.equal(new Set(mix.split(',')).size, 6);
  played.slice(1).forEach((track, i) => assert.notEqual(track, played[i]));
  assert.ok(new Set(mixes).size > 50);

  // Switching to shuffle part-way: the other five come first.
  playlist.setMode('shuffle');
  assert.deepEqual(new Set(ids(run(playlist, 5, TRACKS[2]))), new Set(ids(TRACKS.filter((track) => track !== TRACKS[2]))));
});

test('repeat one repeats, and a picked track is always next', () => {
  const playlist = createPlaylist(TRACKS, randomFrom(4));
  playlist.setMode('one');
  assert.ok(playlist.choose('groove'));
  assert.deepEqual(ids(run(playlist, 4)), ['groove', 'groove', 'groove', 'groove']);
  for (const mode of MODES) {
    playlist.setMode(mode);
    playlist.choose('box');
    assert.equal(playlist.next(TRACKS[0]).id, 'box', mode);
  }
  playlist.setMode('order');
  assert.equal(playlist.next(TRACKS[3]).id, TRACKS[4].id, 'the order carries on from the picked track');
  assert.equal(playlist.choose('nothing like this'), false);
  playlist.setMode('backwards');
  assert.equal(playlist.mode, 'order');
});
