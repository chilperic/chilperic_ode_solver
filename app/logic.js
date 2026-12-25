/* The workshop's logic: plain sentences with if … then, and, or, not. It decides by looking at every possible world,
 * and it writes the steps of a proof where it can. No page elements here, so the tests can run it. */
(function (root) {
  'use strict';
  const MOST = 12; // different simple sentences; 2^12 worlds are looked at in a moment
  const neg = (a) => (a.t === 'not' ? a.a : { t: 'not', a }), same = (a, b) => key(a) === key(b);
  const key = (a) => (a.t === 'atom' ? a.k : a.t === 'not' ? `!(${key(a.a)})` : `(${key(a.a)})${a.t}(${key(a.b)})`);

  /* ── Reading ── */
  const LATER = /^(that|which|who|when|whether|what|because)$/i; // a “not” after these words belongs to a smaller sentence inside
  const clean = (s) => s.replace(/[.,;:!?“”"]/g, ' ').replace(/\s+/g, ' ').trim();
  /* Ordinary English, turned into “if … then”: “if a, b”, “b if a”, “a only if b”, “a if and only if b”, “a unless b”, and short forms such as “isn’t” */
  const ASKING = /\b(wonder|wonders|know|knows|ask|asks|see|check|as|even)$/i;
  const thirdPerson = (v) => (v === 'have' ? 'has' : /(s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's');
  function plain(text) {
    let s = String(text).trim().replace(/’/g, "'").replace(/\bwon't\b/gi, 'will not').replace(/\b(is|are|was|were|does|do|did)n't\b/gi, '$1 not'), m;
    if (!/[()]/.test(s)) {
      if ((m = /^(.+?),? if and only if (.+)$/i.exec(s))) return `(if (${plain(m[1])}) then (${plain(m[2])})) and (if (${plain(m[2])}) then (${plain(m[1])}))`;
      if ((m = /^unless ([^,]+), (.+)$/i.exec(s))) return `if not (${plain(m[1])}) then (${plain(m[2])})`;
      if (!/^if\b/i.test(s) && !/\bthen\b/i.test(s)) {
        if ((m = /^(.+?),? only if (.+)$/i.exec(s))) return `if (${plain(m[1])}) then (${plain(m[2])})`;
        if ((m = /^(.+?),? unless (.+)$/i.exec(s))) return `if not (${plain(m[2])}) then (${plain(m[1])})`;
        if ((m = /^(.+?),? if (.+)$/i.exec(s)) && !ASKING.test(m[1])) return `if (${plain(m[2])}) then (${plain(m[1])})`;
      }
      if (/^if\b/i.test(s) && !/\bthen\b/i.test(s) && (m = /^if ([^,]+), (.+)$/i.exec(s))) return `if ${plain(m[1])} then ${plain(m[2])}`;
    }
    return s;
  }
  /* words that say something about many things at once; a sentence with such a word is taken as one piece */
  const many = (text) => (/\b(all|every|everybody|everyone|each|some|somebody|someone|no|none|nobody|never|always|most|did not|didn't)\b/i.exec(String(text)) || [null])[0];
  function read(text) {
    const s = clean(plain(text)), bad = (m) => { throw new Error(m); }; if (!s) bad('This line is empty.'); if (/^unless\b/i.test(s)) bad('Put a comma after the first part: “unless …, …”.');
    const cut = (words, w) => { let depth = 0, inside = 0; for (let i = 0; i < words.length; i += 1) { const x = words[i].toLowerCase(); if (x === '(') inside += 1; if (x === ')') inside -= 1; if (inside < 0) bad('A bracket is missing.'); if (inside) continue; if (w === 'then') { if (x === 'if') depth += 1; if (x === 'then') { depth -= 1; if (!depth) return i; } } else if (x === w) return i; } if (inside) bad('A bracket is missing.'); return -1; };
    const go = (words) => {
      if (!words.length) bad('Something is missing in this sentence.');
      if (words[0] === '(' && cut(words, ')') === words.length - 1) return go(words.slice(1, -1));
      const first = words[0].toLowerCase(), split = (i, t) => ({ t, a: go(words.slice(0, i)), b: go(words.slice(i + 1)) });
      if (first === 'if') { const i = cut(words, 'then'); if (i < 0) bad('Write “if … then …”.'); return { t: 'if', a: go(words.slice(1, i)), b: go(words.slice(i + 1)) }; }
      for (const w of ['or', 'and']) { const i = cut(words, w); if (i >= 0) return split(i, w); }
      if (first === 'either') return go(words.slice(1));
      if (first === 'not') return neg(go(words.slice(1)));
      if (/^it is not (so|true) that /i.test(words.join(' '))) return neg(go(words.slice(5)));
      if (words.some((w) => w === '(' || w === ')')) bad('A bracket stands in the middle of a sentence.');
      const n = words.findIndex((w, i) => i && !words.slice(0, i).some((v) => LATER.test(v)) && w.toLowerCase() === 'not' && /^(is|am|are|was|were|can|will)$/i.test(words[i - 1])); // “it is not cold” is the opposite of “it is cold”
      if (n > 0) return neg(go(words.filter((_, i) => i !== n)));
      const c = words.findIndex((w) => /^(cannot|can't)$/i.test(w)); if (c > 0) return neg(go(words.map((w, i) => (i === c ? 'can' : w))));
      const d = words.findIndex((w, i) => i && !words.slice(0, i).some((v) => LATER.test(v)) && /^(do|does)$/i.test(w) && /^not$/i.test(words[i + 1] || '') && words[i + 2]); // “it does not rain” is the opposite of “it rains”
      if (d > 0) return neg(go(words.slice(0, d).concat(/^does$/i.test(words[d]) ? thirdPerson(words[d + 2].toLowerCase()) : words[d + 2], words.slice(d + 3))));
      const say = words.join(' '); return { t: 'atom', k: say.toLowerCase(), say: /^(I|I'm)\b/.test(say) ? say : say[0].toLowerCase() + say.slice(1) };
    };
    return go(s.replace(/[()]/g, ' $& ').trim().split(/\s+/));
  }
  /* “the soil is wet” becomes “the soil is not wet”; where that is not safe, “it is not so that …” */
  function sayNot(t) { const w = t.split(' '), i = w.findIndex((x, k) => k && /^(is|am|are|was|were|can|will)$/i.test(x)), stop = w.findIndex((x) => LATER.test(x)); return i > 0 && (stop < 0 || i < stop) ? w.slice(0, i + 1).concat('not', w.slice(i + 1)).join(' ') : 'it is not so that ' + t; }
  const say = (a) => { const part = (x, up) => (x.t === 'atom' || x.t === 'not' ? say(x) : up && x.t !== 'if' ? say(x) : `(${say(x)})`); return a.t === 'atom' ? a.say : a.t === 'not' ? (a.a.t === 'atom' ? sayNot(a.a.say) : `not (${say(a.a)})`) : a.t === 'if' ? `if ${part(a.a, true)} then ${part(a.b, true)}` : `${part(a.a)} ${a.t} ${part(a.b)}`; };
  const sentence = (a) => { const s = say(a); return s[0].toUpperCase() + s.slice(1) + '.'; };
  const atoms = (list) => { const m = new Map(), go = (a) => { if (a.t === 'atom') { if (!m.has(a.k)) m.set(a.k, a.say); } else { go(a.a); if (a.b) go(a.b); } }; list.forEach(go); return m; };

  /* ── Every possible world ── */
  const holds = (a, w) => (a.t === 'atom' ? w[a.k] : a.t === 'not' ? !holds(a.a, w) : a.t === 'and' ? holds(a.a, w) && holds(a.b, w) : a.t === 'or' ? holds(a.a, w) || holds(a.b, w) : !holds(a.a, w) || holds(a.b, w));
  function worlds(list) {
    const names = [...atoms(list).keys()]; if (names.length > MOST) throw new Error(`These are ${names.length} different sentences. The workshop can hold ${MOST}.`);
    return Array.from({ length: 2 ** names.length }, (_, n) => Object.fromEntries(names.map((k, i) => [k, !((n >> i) & 1)])));
  }
  const possible = (given, also) => worlds(given.concat(also || [])).filter((w) => given.every((a) => holds(a, w)));
  /* the smallest group that still does the job, found by leaving out one sentence after another */
  const least = (given, works) => { let keep = given.map((_, i) => i); given.forEach((_, i) => { const less = keep.filter((j) => j !== i); if (works(less.map((j) => given[j]))) keep = less; }); return keep; };

  function judge(given, ask) {
    const count = worlds(given.concat(ask ? [ask] : [])).length, fit = possible(given, ask ? [ask] : []);
    if (!fit.length) { const culprit = least(given, (g) => !possible(g).length); return { is: 'broken', culprit, count, steps: steps(given, culprit, null) }; }
    if (!ask) return { is: 'fine', count, fit: fit.length };
    const yes = fit.filter((w) => holds(ask, w)), no = fit.filter((w) => !holds(ask, w));
    if (yes.length && no.length) return { is: 'open', yes: yes[0], no: no[0], count, fit: fit.length };
    const goal = yes.length ? ask : neg(ask), used = least(given, (g) => possible(g, [goal]).every((w) => holds(goal, w)));
    return { is: yes.length ? 'yes' : 'no', used, count, fit: fit.length, steps: steps(given, used, goal) };
  }

  /* ── Writing the steps. goal = null looks for a contradiction ── */
  function steps(given, used, goal) {
    const start = used.map((i) => ({ a: given[i], from: [], why: 'given', at: i }));
    const tries = [() => chain(start, goal)];
    if (goal && goal.t === 'if') tries.push(() => chain(start.concat({ a: goal.a, from: [], why: 'suppose' }), goal.b, (n) => ({ a: goal, from: [n], why: 'so, whenever we suppose it' })));
    if (goal) tries.push(() => chain(start.concat({ a: neg(goal), from: [], why: 'suppose' }), null, (n) => ({ a: goal, from: [n], why: 'so what we supposed is false' })));
    if (!goal) for (const [k, words] of atoms(given)) tries.push(() => { // suppose it, see it fail, then its opposite, which fails too
      const it = { t: 'atom', k, say: words }, no = neg(it), one = chain(start.concat({ a: it, from: [], why: 'suppose' }), null, (n) => ({ a: no, from: [n], why: 'so what we supposed is false' })), two = one && chain(start.concat({ a: no, from: [], why: '' }), null); if (!two) return null;
      const all = one.slice(), to = two.map((x) => { const old = x.why === '' ? one.length : x.why === 'given' ? one.findIndex((y) => y.at === x.at) + 1 : 0; return old || all.push(x); }); two.forEach((x, i) => { if (to[i] > one.length) all[to[i] - 1] = Object.assign({}, x, { from: x.from.map((n) => to[n - 1]) }); }); return all;
    });
    for (const f of tries) { const r = f(); if (r) return r; }
    return null; // true all the same: every world was looked at
  }
  function chain(start, goal, end) {
    const F = start.slice(), at = (a) => F.findIndex((f) => f.a && same(f.a, a));
    // numbers of the facts that make a true, or null
    const has = (a) => { const i = at(a); if (i >= 0) return [i]; if (a.t === 'and') { const p = has(a.a), q = has(a.b); return p && q && p.concat(q); } if (a.t === 'or') return has(a.a) || has(a.b); if (a.t === 'not') return hasNot(a.a); return null; };
    const hasNot = (a) => { const i = at(neg(a)); if (i >= 0) return [i]; if (a.t === 'and') return hasNot(a.a) || hasNot(a.b); if (a.t === 'or') { const p = hasNot(a.a), q = hasNot(a.b); return p && q && p.concat(q); } if (a.t === 'if') { const p = has(a.a), q = hasNot(a.b); return p && q && p.concat(q); } if (a.t === 'not') return has(a.a); return null; };
    const clash = () => { for (let i = 0; i < F.length; i += 1) { const j = at(neg(F[i].a)); if (j >= 0) return [i, j]; } return null; };
    const finish = (from, what) => { F.push(what); if (end) F.push(end(F.length - 1)); return prune(F); };
    for (let round = 0; round < 40; round += 1) {
      if (goal) { const g = has(goal); if (g) { if (g.length === 1 && same(F[g[0]].a, goal)) { if (end) F.push(end(g[0])); return prune(F, end ? undefined : g[0]); } return finish(g, { a: goal, from: g, why: 'put together' }); } } else { const c = clash(); if (c) return finish(c, { a: null, from: c, why: 'contradiction' }); }
      const news = [], add = (a, from, why) => { if (at(a) < 0 && !news.some((n) => same(n.a, a))) news.push({ a, from, why }); };
      F.forEach((f, i) => {
        const a = f.a, n = a.t === 'not' ? a.a : null;
        if (a.t === 'if') { const p = has(a.a); if (p) add(a.b, [i, ...p], 'modus ponens'); const q = hasNot(a.b); if (q) add(neg(a.a), [i, ...q], 'modus tollens'); }
        if (a.t === 'and') { add(a.a, [i], 'one half of it'); add(a.b, [i], 'one half of it'); }
        if (a.t === 'or') { const p = hasNot(a.a), q = hasNot(a.b); if (p) add(a.b, [i, ...p], 'only this is left'); if (q) add(a.a, [i, ...q], 'only this is left'); }
        if (n && n.t === 'or') { add(neg(n.a), [i], 'neither of them'); add(neg(n.b), [i], 'neither of them'); }
        if (n && n.t === 'if') { add(n.a, [i], 'the rule fails'); add(neg(n.b), [i], 'the rule fails'); }
        if (n && n.t === 'and') { const p = has(n.a), q = has(n.b); if (p) add(neg(n.b), [i, ...p], 'not both'); if (q) add(neg(n.a), [i, ...q], 'not both'); }
      });
      if (!news.length) return null; F.push(...news);
    }
    return null;
  }
  /* keep only the steps that lead to the last one, and number them from 1 */
  function prune(F, last) { const end = last === undefined ? F.length - 1 : last, keep = new Set(), go = (i) => { if (!keep.has(i)) { keep.add(i); F[i].from.forEach(go); } }; go(end); const order = [...keep].sort((a, b) => a - b), no = new Map(order.map((k, i) => [k, i + 1])); return order.map((k) => ({ a: F[k].a, text: F[k].a ? sentence(F[k].a) : 'This cannot be.', why: F[k].why, from: [...new Set(F[k].from)].map((j) => no.get(j)).sort((a, b) => a - b), at: F[k].at })); }

  /* A world in words: what is so, and what is not */
  const tell = (w, list) => [...atoms(list)].map(([k, s]) => ({ say: s, so: w[k] }));

  const api = { MOST, read, many, say, sentence, atoms, holds, worlds, judge, steps, tell, neg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoLogic = api;
}(typeof self !== 'undefined' ? self : globalThis));
