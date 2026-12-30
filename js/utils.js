'use strict';

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151];

const MAX_STEPS = _.last(PRIMES) - 1;

function createProblem(previous, steps, count) {
  // With a prime above steps, repeating the smallest clock cannot wrap
  // around the common period, so the requested BFS layer always exists.
  const minimum = PRIMES.findIndex(prime => prime > steps);
  if (minimum < 0) throw new RangeError('Too many steps');
  let best;
  for (let attempt = 0; attempt < 5 || !best; attempt++) {
    const last = Math.max(minimum, count - 1 + _.random(1, 2));
    const ticks = _.sample(PRIMES.slice(0, last), count - 1).sort((a, b) => a - b);
    ticks.push(PRIMES[last]);
    if (_.isEqual(ticks, previous)) continue;
    const {layer, diversity} = bfs(ticks, steps);
    if (!layer.length) continue;
    const score = Math.max(...layer.map(sum => diversity.get(sum)));
    if (!best || score > best.score) {
      const total = _.sample(layer.filter(sum => diversity.get(sum) === score));
      best = {ticks, total, score};
    }
    if (score === Math.min(count, steps)) break;
  }
  const {ticks, total} = best;

  const rests = ticks.map(tick => total % tick);
  return {ticks, rests, total, steps};
}

function bfs(ticks, steps) {
  // Distinct primes give a common period equal to their product.
  // Beyond the largest possible sum no wraparound can occur.
  const maxSum = steps * Math.max(...ticks);
  let period = 1;
  for (const tick of ticks) {
    period *= tick;
    if (period > maxSum) break;
  }
  const seen = new Set([0]);
  const parent = new Map();
  // A bit per clock (at most 30). Prefer more distinct clocks on ties.
  const masks = new Map([[0, 0]]);
  const diversity = new Map([[0, 0]]);
  let layer = [0];
  for (let depth = 0; depth < steps && layer.length; depth++) {
    const next = new Map();
    for (const sum of layer) {
      const mask = masks.get(sum);
      const used = diversity.get(sum);
      for (let i = 0; i < ticks.length; i++) {
        const total = sum + ticks[i];
        const state = total % period;
        if (seen.has(state)) continue;
        const bit = 1 << i;
        const score = used + ((mask & bit) ? 0 : 1);
        if (next.has(state) && diversity.get(next.get(state)) >= score) continue;
        next.set(state, total);
        masks.set(total, mask | bit);
        diversity.set(total, score);
        parent.set(total, i);
      }
    }
    for (const state of next.keys()) seen.add(state);
    layer = Array.from(next.values());
  }
  return {layer, parent, diversity};
}

function solve(ticks, sum, n) {
  console.log(`solve(${ticks}, ${sum}, ${n})`);
  const {layer, parent} = bfs(ticks, n);
  let total = layer.find(value => ticks.every(tick => value % tick === sum % tick));
  if (total == null) return null;
  const counts = ticks.map(() => 0);
  while (total > 0) {
    const i = parent.get(total);
    counts[i]++;
    total -= ticks[i];
  }
  return counts;
}

function solveDP(ticks, sum, n) {
  // Start with all moves on the smallest clock, then transfer one move at a time.
  const table = new Array(sum + 1).fill(null);
  const first = n * ticks[0];
  if (first > sum) return null;
  table[first] = new Array(ticks.length).fill(0);
  table[first][0] = n;
  for (let i = first; i < sum; i++) {
    const row = table[i];
    if (!row) continue;
    for (let j = 0; j < ticks.length; j++) {
      if (!row[j]) continue;
      for (let k = j + 1; k < ticks.length; k++) {
        const index = i - ticks[j] + ticks[k];
        if (index > sum || table[index]) continue;
        table[index] = row.slice();
        table[index][j]--;
        table[index][k]++;
      }
    }
  }
  return table[sum];
}

assert([5, 1, 0, 0, 0, 4], solveDP([2, 3, 5, 7, 11, 13], 65, 10));
assert([0, 0, 0, 5], solve([2, 3, 5, 7], 35, 5));

function factorial(n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

assert(6, factorial(3));

function combinations(n, k) {
  let result = 1;
  for (let i = 1; i < k; i++) result = result * (n + i) / i;
  return result;
}

function short(n) {
  const m = Math.floor(Math.log10(n) / 3);
  if (m >= 5) return n.toExponential(2);
  return Math.round(n / 1000 ** m) + " KMGT"[m];
}

assert("999 ", short(999));

assert("1K", short(1000));

assert("1K", short(1001));

assert("1K", short(1499));

assert("2K", short(1500));

assert("20K", short(20000));

assert("200K", short(200000));

assert("123M", short(123456789));

assert("457G", short(456789012345));

assert("789T", short(789012345678901));
