'use strict';

const ui = {};
const RED = '#b63349';
const GREEN = '#08795e';
const WHITE = '#fff';
const DELAY = 1; // Seconds per step before the solution is available.
let dialRadius = 0;
let clocks = [];
let game = {steps: 1};
const N = 60;
let solutionReadyAt = 0;

function modulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function reset() {
  game.totalSteps = 0;
  game.totalPoints = 0;
  for (const clock of clocks) clock.reset();
}

function setup() {
  for (const id of ['restart', 'confirm', 'increase', 'solve', 'answer', 'clocks', 'steps', 'choices', 'board']) {
    ui[id] = document.getElementById(id);
  }
  createCanvas(1, 1).parent(ui.board);
  angleMode(DEGREES);
  textAlign(CENTER, CENTER);
  textFont('Arial');
  textStyle(BOLD);
  ui.restart.onclick = reset;
  ui.confirm.onclick = function() {
    const solved = game.steps === game.totalSteps && clocks.every(clock => clock.value === 0);
    newGame(solved ? 1 : -1);
  };
  ui.increase.onclick = () => newGame(0, game.steps + 1);
  ui.solve.onclick = function() {
    const {ticks, rests, steps} = game;
    // Several sums can match the same clock positions.
    let answer;
    for (let sum = steps * ticks[0]; sum <= steps * _.last(ticks); sum++) {
      if (!ticks.every((tick, i) => sum % tick === rests[i])) continue;
      answer = solve(ticks, sum, steps) || solveDP(ticks, sum, steps);
      if (answer) break;
    }
    ui.answer.textContent = answer ? answer.join(' ') : 'No solution';
  };
  const params = new URLSearchParams(location.hash.startsWith('#steps=') ? location.hash.slice(1) : location.search);
  const steps = Number(params.get('steps'));
  if (Number.isInteger(steps) && steps >= 1 && steps <= MAX_STEPS && params.has('ticks') && params.has('rests')) {
    game = {
      steps,
      ticks: params.get('ticks').split(',').map(Number),
      rests: params.get('rests').split(',').map(Number)
    };
    startPuzzle(history.state);
    return;
  }
  newGame(0);
}

function windowResized() {
  if (!clocks.length) return;
  const w = ui.board.clientWidth;
  let h = ui.board.clientHeight;
  let best = 0;
  let columns = 1;
  for (let cols = 1; cols <= clocks.length; cols++) {
    const rows = Math.ceil(clocks.length / cols);
    const size = Math.min(w / cols - 18, h / rows - 72, 370);
    if (size > best) {
      best = size;
      columns = cols;
    }
  }
  if (best < 116) {
    columns = Math.max(1, Math.floor(w / 134));
  }
  const rows = Math.ceil(clocks.length / columns);
  h = Math.max(h, rows * 188);
  resizeCanvas(w, h, true);
  dialRadius = Math.min(w / columns - 18, h / rows - 72, 370) / 2;
  const dx = Math.min(w / columns, dialRadius * 2 + 72);
  const dy = Math.min(h / rows, dialRadius * 2 + 100);
  clocks.forEach((c, i) => {
    const row = Math.floor(i / columns);
    const items = Math.min(columns, clocks.length - row * columns);
    c.x = w / 2 + (i % columns - (items - 1) / 2) * dx;
    c.y = h / 2 + (row - (rows - 1) / 2) * dy - 28;
    c.undoY = c.y + dialRadius + 32;
  });
}

class Clock {
  constructor(rest, tick) {
    this.rest = rest;
    this.tick = tick;
    this.reset();
  }

  reset() {
    this.count = 0;
    this.value = modulo(-this.rest, this.tick);
    this.oldValue = this.value;
    this.delta = 0;
    this.n = N;
  }

  draw() {
    push();
    translate(this.x, this.y);
    const r = dialRadius;
    const twelve = game.totalPoints % this.tick === this.rest;
    fill(twelve ? GREEN : RED);
    stroke(twelve ? '#62edbe' : '#ff8793');
    strokeWeight(3);
    circle(0, 0, r);
    noStroke();
    fill(WHITE);
    textSize(r * (this.tick >= 100 ? .43 : .58));
    text(this.tick, 0, (this.tick > 30 ? -.09 * r : 0));
    if (this.tick > 30) {
      textSize(.24 * r);
      text(this.rest, 0, .32 * r);
    }
    fill(this.count ? '#375170' : '#202f45');
    rect(-50, r + 10, 100, 44, 22);
    fill(this.count ? WHITE : '#94a6bf');
    textSize(23);
    text('−', -23, r + 31);
    text(this.count, 18, r + 31);
    if (this.n < N) {
      this.n++;
    }
    rotate(-90 + (this.n * this.delta / N) * 360 / this.tick);
    stroke(WHITE);
    strokeWeight(Math.min(5, r * .05, 3 * r / this.tick));
    for (let j = 0; j < this.tick; j++) {
      line(r * .87, 0, r * .96, 0);
      rotate(360 / this.tick);
    }
    rotate(this.oldValue * 360 / this.tick);
    strokeWeight(Math.max(6, r * .085));
    line(r * .55, 0, r * .93, 0);
    pop();
  }

  add(delta) {
    this.delta = delta;
    this.oldValue = this.value;
    this.value = modulo(this.value + delta, this.tick);
    this.n = 0;
  }

  move(step) {
    if (this.count + step < 0) {
      return;
    }
    const tick = step * this.tick;
    game.totalPoints += tick;
    game.totalSteps += step;
    this.count += step;
    for (const clock of clocks) clock.add(tick);
  }
}

function newGame(delta, steps = game.steps) {
  const count = steps === game.steps ? (game.ticks?.length ?? 2) + delta : 2;
  game = createProblem(game.ticks, steps, Math.max(2, Math.min(30, count)));
  startPuzzle();
}

function startPuzzle(saved = null) {
  const {steps, ticks, rests} = game;
  // Local files can change their fragment without reloading the page.
  const prefix = location.protocol === 'file:' ? '#' : '?';
  const puzzle = prefix + 'steps=' + steps + '&ticks=' + ticks + '&rests=' + rests;
  ui.increase.disabled = game.steps >= MAX_STEPS;
  game.combinations = combinations(game.steps, game.ticks.length);
  clocks = game.ticks.map((tick, i) => new Clock(game.rests[i], tick));
  game.totalSteps = 0;
  game.totalPoints = 0;
  const delay = DELAY * game.steps * 1000;
  solutionReadyAt = saved?.puzzle === puzzle && saved.delay === delay && Number.isFinite(saved.solutionReadyAt)
    ? saved.solutionReadyAt : Date.now() + delay;
  history.replaceState({puzzle, delay, solutionReadyAt}, '', puzzle);
  updateSolutionButton();
  ui.answer.textContent = '';
  ui.clocks.textContent = `${ticks.length} clocks`;
  ui.choices.textContent = `Combinations: ${short(game.combinations)}`;
  windowResized();
}

function draw() {
  background('#101927');
  for (const clock of clocks) clock.draw();
  const remaining = game.steps - game.totalSteps;
  if (remaining !== ui.remaining || ui.restart.disabled !== (game.totalSteps === 0)) {
    ui.remaining = remaining;
    ui.steps.textContent = `${remaining} ${remaining === 1 ? 'step' : 'steps'} left`;
    ui.restart.disabled = game.totalSteps === 0;
  }
  updateSolutionButton();
}

function updateSolutionButton() {
  const seconds = Math.max(0, Math.ceil((solutionReadyAt - Date.now()) / 1000));
  if (ui.seconds === seconds) return;
  ui.seconds = seconds;
  ui.solve.disabled = seconds > 0;
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  ui.solve.textContent = seconds ? 'Solution ' + time : 'Solution';
}

function mousePressed(event) {
  if (event.target !== ui.board.querySelector('canvas')) return;
  for (const c of clocks) {
    if (dialRadius >= dist(mouseX, mouseY, c.x, c.y)) {
      c.move(1);
      return false;
    }
    if (abs(mouseX - c.x) <= 50 && abs(mouseY - c.undoY) <= 22) {
      c.move(-1);
      return false;
    }
  }
}
