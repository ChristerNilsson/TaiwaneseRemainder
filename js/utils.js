'use strict';

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113];

function stepsForLevel(level) {
  return level % 5 + Math.floor(level / 5) + 1;
}

function createProblem(level) {
  const steps = stepsForLevel(level);
  const count = 2 + Math.floor(level / 5);
  const limit = constrain(Math.floor(map(steps, 1, 125, 4, PRIMES.length)), 4, PRIMES.length);
  const pool = PRIMES.slice(0, limit + 1);
  let ticks, layer;
  do {
    ticks = _.sample(pool, count).sort((a, b) => a - b);
    layer = bfs(ticks, steps).layer;
  } while (!layer.length);
  const total = _.sample(layer);

  const rests = ticks.map(tick => total % tick);
  return {level, ticks, rests, total};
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
  let layer = [0];
  for (let depth = 0; depth < steps && layer.length; depth++) {
    const next = [];
    for (const sum of layer) {
      for (let i = 0; i < ticks.length; i++) {
        const total = sum + ticks[i];
        const state = total % period;
        if (seen.has(state)) continue;
        seen.add(state);
        parent.set(total, i);
        next.push(total);
      }
    }
    layer = next;
  }
  return {layer, parent};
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
  return factorial(n + k - 1) / factorial(k - 1) / factorial(n);
}

function short(n) {
  const m = Math.floor(Math.log10(n) / 3);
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
