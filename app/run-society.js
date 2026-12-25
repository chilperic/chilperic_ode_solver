/* Pictures and controls for the Society lab (computations: app/society.js). */
(function (root) {
  'use strict';
  const FokoStyle = (typeof self !== 'undefined' ? self : globalThis).FokoStyle || require('./fokoplot-style.js');
  const S = root.FokoSociety, [BLUE, RED, GREEN, VIOLET, OCHRE] = FokoStyle.series, INK = FokoStyle.ink, SOFT = FokoStyle.ink2, W = 1360, H = 900;
  const pct = (v, d) => (100 * v).toFixed(d || 0), range = (n, top) => Array.from({ length: n + 1 }, (_, i) => i * top / n);
  const earlier = root.FokoKinds;
  root.FokoKinds = (t) => {
    const { params, slider, choice, el, say, plotBox, pageCanvas, later, go, side, keep } = t, one = { a: '' };
    const val = (k, v) => (params[k] != null ? params[k] : v), set = (k) => (v) => { params[k] = v; later(20); };
    const canvas = (says) => { const c = pageCanvas(W, H), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; c.setAttribute('aria-label', says); return g; };
    const text = (g, s, x, y, size, c, align, face) => { g.font = `${face ? '700 ' : ''}${innerWidth < 600 && size < 45 ? Math.round(size * 1.25) : size}px ${face || 'Nunito'}`; g.fillStyle = c || INK; g.textAlign = align || 'center'; g.fillText(s, x, y); };

    const vote = () => {
      const NAME = ['park', 'school', 'road'], C = [GREEN, BLUE, OCHRE], AT = [[680, 150], [1010, 590], [350, 590]];
      return {
        asks: one,
        side(box) {
          const line = val('line', 0), o = S.ORDERS[line ? 'line' : 'round'];
          box.append(choice('The wishes', [['0', 'go round in a circle'], ['1', 'lie on one line']], String(line), (v) => { params.line = Number(v); side(); go(); }));
          o.forEach((r, i) => box.append(slider({ key: 'g' + i, label: `Want ${r.map((k) => NAME[k]).join(', then ')}`, lo: 0, hi: 60, step: 1, unit: 'voters', value: val('g' + i, [40, 35, 25][i]), on: set('g' + i) })));
        },
        draw() {
          const orders = S.ORDERS[val('line', 0) ? 'line' : 'round'], sizes = [40, 35, 25].map((v, i) => val('g' + i, v)), r = S.count(sizes, orders), all = sizes.reduce((a, b) => a + b, 0), g = canvas('Three choices and who beats whom'), who = (k) => (k == null ? 'nobody' : NAME[k]);
          [[0, 1], [1, 2], [2, 0]].forEach(([p, q]) => {
            const d = r.duel[p][q] - r.duel[q][p], [a, b] = d >= 0 ? [p, q] : [q, p], [x0, y0] = AT[a], [x1, y1] = AT[b], L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, s = [x0 + ux * 100, y0 + uy * 100], e = [x1 - ux * 104, y1 - uy * 104], col = d ? (r.cycle ? RED : INK) : FokoStyle.muted;
            g.strokeStyle = g.fillStyle = col; g.lineWidth = d ? 6 + 12 * Math.abs(d) / Math.max(1, all) : 4; g.beginPath(); g.moveTo(...s); g.lineTo(e[0] - ux * 26, e[1] - uy * 26); g.stroke();
            if (d) { g.beginPath(); g.moveTo(...e); g.lineTo(e[0] - ux * 40 - uy * 22, e[1] - uy * 40 + ux * 22); g.lineTo(e[0] - ux * 40 + uy * 22, e[1] - uy * 40 - ux * 22); g.fill(); }
            const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, out = p === 1 ? [0, 60] : [p === 0 ? 100 : -100, -8]; text(g, `${Math.max(r.duel[p][q], r.duel[q][p])} : ${Math.min(r.duel[p][q], r.duel[q][p])}`, mx + out[0], my + out[1], 36, d ? INK : SOFT);
          });
          AT.forEach(([x, y], k) => { g.fillStyle = '#fff'; g.strokeStyle = C[k]; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 88, 0, 7); g.fill(); g.stroke(); text(g, NAME[k], x, y + 14, 50, C[k], 'center', 'Caveat'); });
          const M = [['most first places', r.plurality], ['last one leaves', r.runoff], ['points 2, 1, 0', r.borda], ['wins every duel', r.pairwise]];
          M.forEach(([m, k], i) => { const x = 180 + i * 333; text(g, m, x, 782, 30, SOFT); text(g, who(k), x, 844, 54, k == null ? RED : C[k], 'center', 'Caveat'); });
          keep({ x: [1, 2, 3], series: [{ name: 'first places', y: r.first }, { name: 'points', y: r.points }], xlabel: 'park, school, road' });
          const won = new Set(M.slice(0, 3).map((m) => m[1]).filter((k) => k != null));
          say(!all ? 'Nobody votes. Then nobody wins.' : r.cycle ? `A circle! Whatever you build, a majority would rather have something else. Nobody is confused here. Each voter has a clear order, and the group has none.${won.size > 1 ? ' So the way of counting decides who wins.' : ''}`
            : r.pairwise != null ? `The ${NAME[r.pairwise]} beats each of the others in a duel.${won.size > 1 || (won.size && !won.has(r.pairwise)) ? ' Yet not every way of counting lets it win. Same voters, same wishes, another winner.' : ' Here the ways of counting agree.'}` : 'Two choices are level, so there is no clear winner of all duels.',
          [{ pass: [[0, 1], [0, 2], [1, 2]].every(([a, b]) => r.duel[a][b] + r.duel[b][a] === all), text: `Every duel counts all ${all} voters.` }, { pass: true, text: val('line', 0) ? 'When all wishes lie on one line, a majority can never go round in a circle (Black, 1948).' : `If 101 voters had random wishes, a circle would appear in about ${pct(S.circles(101, 4000, 3), 0)} of 100 votes.` }]);
        },
        eqs: 'a beats b when more voters put a above b than b above a<br>points: 2 for the first place, 1 for the second, 0 for the third', sources: 'Condorcet (1785), Essai sur l’application de l’analyse à la probabilité des décisions rendues à la pluralité des voix. Black (1948), Journal of Political Economy 56, 23. Arrow (1951), Social Choice and Individual Values, shows that no way of ranking three or more choices escapes all such trouble. The voters are made up.',
      };
    };

    const opinions = () => {
      let seed = 4;
      return {
        asks: one,
        side(box) {
          box.append(slider({ key: 'open', label: 'How far away an opinion may be and still count', lo: 0.02, hi: 0.5, step: 0.01, value: val('open', 0.15), on: set('open') }), choice('At first the opinions are', [['1', 'spread out'], ['2', 'in two camps']], String(val('kind', 1)), (v) => { params.kind = Number(v); go(); }));
          const b = el('button', 'btn line', 'Other people'); b.type = 'button'; b.style.marginTop = '8px'; b.onclick = () => { seed += 1; go(); }; box.append(b);
        },
        draw() {
          const open = val('open', 0.15), start = S.crowd(90, val('kind', 1) === 2 ? 'camps' : 'spread', seed), steps = S.talk(start, open, 400), end = S.camps(steps.at(-1)), show = Math.max(8, Math.min(steps.length + 1, 40)), g = canvas(`Ninety opinions over time, ending in ${end.length} groups`), X = (r) => 120 + 1170 * r / show, Y = (v) => 800 - 740 * v, at = (r) => steps[Math.min(r, steps.length - 1)];
          g.strokeStyle = FokoStyle.axis; g.lineWidth = 3; g.beginPath(); g.moveTo(104, 50); g.lineTo(104, 814); g.lineTo(1300, 814); g.stroke();
          const col = [BLUE, RED, GREEN, VIOLET, OCHRE], home = (i) => end.findIndex((e) => Math.abs(e.at - steps.at(-1)[i]) < 1e-3); g.lineWidth = 2.6; g.globalAlpha = 0.6;
          for (let i = 0; i < start.length; i += 1) { g.strokeStyle = col[Math.max(0, home(i)) % 5]; g.beginPath(); for (let r = 0; r <= show; r += 1) g[r ? 'lineTo' : 'moveTo'](X(r), Y(at(r)[i])); g.stroke(); } g.globalAlpha = 1;
          text(g, 'rounds of talking', 700, 872, 32, SOFT); g.save(); g.translate(62, 430); g.rotate(-Math.PI / 2); text(g, 'opinion', 0, 0, 32, SOFT); g.restore();
          keep({ x: steps.map((_, i) => i), series: [0, 22, 45, 67, 89].map((i) => ({ name: 'person ' + (i + 1), y: steps.map((s) => s[i]) })), xlabel: 'round' });
          let apart = true; for (let i = 1; i < end.length; i += 1) apart = apart && end[i].at - end[i - 1].at > open;
          say(end.length === 1 ? 'Everybody ends with the same opinion. Those in the middle carried the message from one side to the other.' : `Everybody listens, everybody is fair, and still they end in ${end.length} groups that no longer hear each other. ${end.length > 3 ? 'Let them listen a little further.' : 'Nobody wanted a divided society.'}`,
            [{ pass: apart, text: end.length > 1 ? 'The groups at the end lie further apart than anyone listens, so talking on changes nothing.' : 'One group is left, so talking on changes nothing.' }, { pass: steps.every((s) => s.every((v, i) => !i || v >= s[i - 1] - 1e-9)), text: 'Nobody ever overtakes a neighbour: whoever starts further left stays left or meets.' }]);
        },
        eqs: 'new opinion = average of all opinions that are at most this far from mine', sources: 'Hegselmann and Krause (2002), Opinion dynamics and bounded confidence, Journal of Artificial Societies and Social Simulation 5 (3), 2. Opinions are numbers from 0 to 1; nobody was asked.',
      };
    };

    const trust = () => ({
      asks: one,
      side(box) {
        box.append(slider({ key: 'w', label: 'Chance to meet again', lo: 0, hi: 0.98, step: 0.01, value: val('w', 0.8), on: set('w') }), slider({ key: 'b', label: 'What help is worth to the other', lo: 1.2, hi: 6, step: 0.1, value: val('b', 3), on: set('b') }), slider({ key: 'x', label: 'Kind people at the start', lo: 0.01, hi: 0.99, step: 0.01, value: val('x', 0.3), on: set('x') }));
      },
      draw() {
        const w = val('w', 0.8), b = val('b', 3), x0 = val('x', 0.3), need = S.needed(b, 1, w), T = 60, n = 600, x = range(n, T), run = (s) => S.spread(b, 1, w, s, T, n), mine = run(x0), d = { x, series: [...[0.1, 0.5, 0.9].map((s) => ({ y: run(s), color: FokoStyle.muted, thin: true, name: '' })), { name: 'kind people', y: mine, color: BLUE }], levels: need != null ? [{ y: need, stable: false, name: 'tipping point' }] : [], xlabel: 'time', ylabel: 'share of kind people' };
        plotBox(d); keep({ x, series: [{ name: 'kind people', y: mine }], xlabel: 'time' });
        say(need == null ? `They meet too rarely. Whatever the start, taking pays better than helping, and kindness dies out. It would need a chance to meet again above ${pct(1 / b)} %.`
          : Math.abs(x0 - need) < 0.004 ? 'You stand on the edge. A little more kindness and it wins, a little less and it is lost.' : x0 > need ? `Kindness spreads. Kind people help first, and then treat others as they were treated. At least ${pct(need, need < 0.1 ? 1 : 0)} % of them are needed to begin.` : `Too few kind people to begin with. Kindness could last here, but it needs more than ${pct(need, need < 0.1 ? 1 : 0)} % at the start.`,
        [{ pass: need == null ? mine.at(-1) <= x0 : (mine.at(-1) - x0) * (x0 - need) >= 0, text: need == null ? 'The share of kind people falls, as the rule “worth × chance to meet again > cost” says.' : `The tipping point, cost × (1 − w) ÷ (w × (worth − cost)) = ${pct(need, 1)} %, agrees with the curves.` }, { pass: true, text: 'Helping costs 1. That it pays does not show that it is right.' }]);
      },
      eqs: 'kind: help first, then do what the other did. taker: never help<br>dx/dt = x (1 − x) (score of the kind − score of the takers)<br>kindness can last when worth × w &gt; cost', sources: 'Trivers (1971), The evolution of reciprocal altruism, Quarterly Review of Biology 46, 35. Axelrod and Hamilton (1981), The evolution of cooperation, Science 211, 1390. Nowak (2006), Five rules for the evolution of cooperation, Science 314, 1560. Nobody makes mistakes here.',
    });

    const milk = () => ({
      asks: one,
      side(box) {
        box.append(slider({ key: 'drink', label: 'People who live with milk', lo: 0, hi: 1, step: 0.01, value: val('drink', 0.8), on: set('drink') }), slider({ key: 's', label: 'Extra children for those who can digest it', lo: 0, hi: 0.12, step: 0.005, value: val('s', 0.05), on: set('s') }), slider({ key: 'start', label: 'Gene copies of this kind at first', lo: 0.001, hi: 0.05, step: 0.001, value: val('start', 0.005), on: set('start') }));
      },
      draw() {
        const drink = val('drink', 0.8), s = val('s', 0.05), q0 = val('start', 0.005), G = 360, q = S.milk(s, drink, q0, G), x = q.map((_, i) => i * 28), y = q.map((v) => 100 * S.able(v)), none = x.map(() => 100 * S.able(q0)), half = y.findIndex((v) => v >= 50), d = { x, series: [{ name: 'with the habit', y, color: BLUE }, { name: 'without it', y: none, color: OCHRE, dash: true }], xlabel: 'years', ylabel: 'adults who can digest milk [%]' };
        plotBox(d); keep(d);
        say(s * drink === 0 ? 'Without milk to drink, the gene brings nothing, and nothing happens. The gene alone does not make the change.' : half > 0 ? `A habit changes the genes. After about ${Math.round(x[half] / 100) * 100} years half of all adults can digest milk. Is that nature or culture? Set either slider to zero and it stops.` : `It has begun, but 10 000 years are too short here: ${y.at(-1).toFixed(y.at(-1) < 10 ? 1 : 0)} % of adults can digest milk at the end.`,
          [{ pass: q.every((v, i) => v >= 0 && v <= 1 && (!i || v >= q[i - 1] - 1e-12)), text: 'The share of the gene stays between 0 and 100 % and never falls.' }, { pass: true, text: 'Only the product of the two sliders counts. Asking which one did more has no answer.' }]);
      },
      eqs: 'q′ = q (1 + a) ÷ (1 + a (1 − (1 − q)²)), &nbsp; a = milk × advantage<br>able to digest = 1 − (1 − q)², one generation = 28 years', sources: 'The idea follows Tishkoff and others (2007), Convergent adaptation of human lactase persistence in Africa and Europe, Nature Genetics 39, 31. The values are made up: a large population, no chance, no migration, a fixed habit.',
    });

    const ageing = () => ({
      asks: one,
      side(box) {
        box.append(slider({ key: 'risk', label: 'Accidents, hunger, illness: risk each year', lo: 0.005, hi: 0.15, step: 0.005, value: val('risk', 0.05), on: set('risk') }), slider({ key: 'from', label: 'First children at age', lo: 1, hi: 30, step: 1, value: val('from', 18), on: set('from') }), slider({ key: 'age', label: 'A gene that harms only after age', lo: 0, hi: 100, step: 1, value: val('age', 60), on: set('age') }));
      },
      draw() {
        const risk = val('risk', 0.05), from = val('from', 18), age = val('age', 60), x = range(240, 120), left = S.ahead(risk, from, age), d = { x, series: [{ name: 'still alive', y: x.map((a) => 100 * S.alive(risk, a)), color: OCHRE }, { name: 'children still to come', y: x.map((a) => 100 * S.ahead(risk, from, a)), color: BLUE }], xlabel: 'age', ylabel: '%', mark: age, markLabel: 'the gene' };
        plotBox(d); keep(d);
        say(`These bodies never weaken. Even so, at age ${age} only ${pct(left, left < 0.1 ? 1 : 0)} % of the children are still to come, because accidents came first. ${left > 0.99 ? 'A gene that kills here meets the full force of selection.' : left > 0.4 ? 'A harmful gene at this age is still noticed.' : 'Selection hardly notices a gene that harms so late. Such genes gather, and bodies wear out. Nobody planned it.'}`,
          [{ pass: Math.abs(S.ahead(risk, from, from + Math.log(2) / risk) - 0.5) < 1e-9, text: `Half of the children are born ${(Math.log(2) / risk).toFixed(0)} years after the first possible age.` }, { pass: true, text: 'This tells why bodies may wear out. It gives death no purpose.' }]);
      },
      eqs: 'still alive at age a = e<sup>−risk · a</sup><br>children still to come after the first = e<sup>−risk · (a − first age)</sup>', sources: 'Medawar (1952), An Unsolved Problem of Biology. Hamilton (1966), The moulding of senescence by natural selection, Journal of Theoretical Biology 12, 12. Same number of children every year, a population of steady size.',
    });

    const dialectic = () => {
      const PAIR = [['order', 'freedom'], ['nature', 'culture'], ['life', 'death'], ['belief', 'doubt'], ['the one', 'the many']], cap = (s) => s[0].toUpperCase() + s.slice(1), WAY = ['answer', 'exclude', 'need'];
      return {
        asks: one,
        side(box) {
          const [p, q] = PAIR[val('pair', 0)];
          box.append(choice('The opposites', PAIR.map((x, i) => [String(i), x.join(' and ')]), String(val('pair', 0)), (v) => { params.pair = Number(v); side(); go(); }),
            choice('How they meet', [['0', `${p} calls up its opposite`], ['1', 'each pushes the other back'], ['2', 'each feeds the other']], String(val('way', 0)), (v) => { params.way = Number(v); go(); }),
            slider({ key: 'hold', label: 'How much each side feeds itself', lo: 0, hi: 1.8, step: 0.05, value: val('hold', 1.3), on: set('hold') }), slider({ key: 'force', label: 'How strongly they act on each other', lo: 0.1, hi: 2.5, step: 0.05, value: val('force', 1.4), on: set('force') }), slider({ key: 'slow', label: 'How slowly the second side answers', lo: 1, hi: 8, step: 0.5, value: val('slow', 2), on: set('slow') }));
        },
        draw() {
          const [p, q] = PAIR[val('pair', 0)], way = WAY[val('way', 0)], hold = val('hold', 1.3), c = val('force', 1.4), slow = val('slow', 2), [a, b] = S.MEET[way].map((s) => s * c), T = 60, n = 1200, x = range(n, T), run = S.argue(hold, a, b, slow, [0.3, -0.1], T, n), R = S.rests(hold, a, b, slow), calm = R.filter((r) => r.stable), up = (k) => run.map((s) => 50 + 50 * s[k]);
          const d = { x, series: [{ name: p, y: up(0), color: BLUE }, { name: q, y: up(1), color: RED }], xlabel: 'time', ylabel: 'how much of it there is [%]' }; plotBox(d); keep(d);
          const mid = calm.length === 1 && Math.abs(calm[0].v) < 1e-6, end = run.at(-1), open = !calm.length && R.some((r) => r.border), edge = mid && calm[0].border;
          // follow the curves ten times longer: a turn that lasts keeps its size, a dying one does not
          const long = calm.length && !edge ? [] : S.argue(hold, a, b, slow, [0.3, -0.1], 600, 12000).map((s) => s[0]), swing = (from, to) => { const part = long.slice(from, to); return Math.max(...part) - Math.min(...part); }, before = long.length ? swing(6000, 9000) : 0, after = long.length ? swing(9000, 12001) : 0;
          say(open ? `This is exactly on a border between two kinds of ending. I cannot tell which one it is.` : edge ? `This is exactly the border. They do come to rest in the middle, but slower and slower. ${way === 'answer' ? 'A little more feeding, and they turn for ever.' : 'A little more, and the middle breaks.'}`
            : !calm.length ? `No rest, and no last word. When ${p} wins, it calls up ${q}. ${cap(q)} then pushes ${p} back, and so loses what called it up. Each side feeds itself too much for a peace in the middle.`
            : mid ? `They settle in the middle, and something of both remains. ${way === 'answer' ? 'Let each side feed itself more, and the peace breaks into an endless turn.' : 'The bond between them is too weak to tip the balance.'}`
              : way === 'answer' ? `Both sides are stuck. Each feeds itself so much that the other cannot move it. There are ${calm.length} ways to be stuck, and the beginning chose this one.`
                : way === 'exclude' ? `No middle holds. ${cap(end[0] > end[1] ? p : q)} wins here, only because it was a little ahead at the start. ${calm.length > 2 ? 'Other endings are possible as well.' : 'The other ending was just as possible.'}`
                  : `They rise together or fall together. Opposites that need each other cannot win alone.`,
          [open ? { pass: false, text: 'The usual test, which treats the rules as straight lines near a point of rest, says nothing exactly here.' }
            : edge ? { pass: after < before, text: 'The usual test says nothing exactly here. The bend of the curves decides: the middle holds. Ten times later the swing is still shrinking.' }
              : calm.length ? { pass: calm.some((r) => Math.hypot(r.v - end[0], r.w - end[1]) < 0.03) || Math.hypot(end[0] - run[n - 60][0], end[1] - run[n - 60][1]) > 1e-3, text: `The rules allow ${calm.length === 1 ? 'one lasting end' : calm.length + ' lasting ends'}, found without following the curves.` }
                : { pass: after > 0.05 && Math.abs(after - before) < 0.02 * before, text: `The rules allow ${R.length === 1 ? 'only one point of rest, and it does not hold' : 'no lasting rest'}. Ten times later the curves still swing as widely as before.` },
          { pass: true, text: 'The names never enter the numbers. Choose another pair, and the curves stay the same. What they mean is a claim you have to defend.' }, { pass: true, text: 'A synthesis is one possible ending. It is not guaranteed.' }]);
        },
        eqs: 'v, w: the two sides, from −1 (gone) to 1 (everywhere)<br>dv/dt = −v + tanh(feed · v ± force · w)<br>slow · dw/dt = −w + tanh(feed · w ± force · v)', sources: 'The equations are of the kind that Wilson and Cowan (1972) wrote for groups of nerve cells, Biophysical Journal 12, 1. That there is an endless turn when no rest is stable follows from the theorem of Poincaré and Bendixson. “Thesis, antithesis, synthesis” goes back to Fichte; Hegel, to whom it is often given, hardly used the formula. This is a picture of dialectic, not a proof about history.',
      };
    };

    return Object.assign(earlier ? earlier(t) : {}, { vote, opinions, trust, milk, ageing, dialectic });
  };
}(typeof self !== 'undefined' ? self : globalThis));
