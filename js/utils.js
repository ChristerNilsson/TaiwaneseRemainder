'use strict';

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113];

function stepsForLevel(level) {
  return level % 5 + Math.floor(level / 5) + 1;
}

function createProblem(level) {
  const steps = stepsForLevel(level);
  const count = 2 + Math.floor(level / 5);
  const limit = constrain(Math.floor(map(steps, 1, 125, 4, PRIMES.length)), 4, PRIMES.length);
  const ticks = _.sample(PRIMES.slice(0, limit + 1), count).sort((a, b) => a - b);
  let total;
  do {
    total = _.random(steps * ticks[0], steps * _.last(ticks));
  } while (!solve(ticks, total, steps));

  const rests = ticks.map(tick => total % tick);
  const path = window.location.href.split('?')[0];
  const url = `${path}?level=${level}&ticks=${ticks}&rests=${rests}`;
  return {level, ticks, rests, url, total};
}

function solve(ticks, sum, n) {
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

assert([5, 1, 0, 0, 0, 4], solve([2, 3, 5, 7, 11, 13], 65, 10));

function copyToClipboard(s) {
  const el = document.createElement('textarea');
  el.value = s;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
}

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
