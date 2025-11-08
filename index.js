const grid = document.getElementById("grid");

const GRID_WIDTH = 600;
const GRID_ROWS = 20;
const CELL_LENGTH = GRID_WIDTH / GRID_ROWS;

let apple = null;
let dead = false;

function initializeTable() {
  for (let i = 0; i < GRID_ROWS * GRID_ROWS; i++) {
    const cell = document.createElement("div");
    cell.style.width = `${CELL_LENGTH}px`;
    cell.style.height = `${CELL_LENGTH}px`;
    grid.appendChild(cell);
  }
}

function initializeSnake(size) {
  const snake = [];
  for (let i = 0; i < size; i++) snake.push([0, i]);
  return snake;
}

function createInputReceiver() {
  let queue = [];
  let last = "d";

  const opposite = { w: "s", s: "w", a: "d", d: "a" };

  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (["w", "a", "s", "d"].includes(key)) {
      const recent = queue[queue.length - 1] || last;
      if (key !== recent && key !== opposite[recent]) queue.push(key);
    }
  });

  return () => (last = queue.shift() || last);
}

function spawnApple(snake) {
  let pos;
  do {
    pos = [
      Math.floor(Math.random() * GRID_ROWS),
      Math.floor(Math.random() * GRID_ROWS),
    ];
  } while (snake.some((p) => p[0] === pos[0] && p[1] === pos[1]));
  apple = pos;
}

function render(snake) {
  for (let i = 0; i < GRID_ROWS * GRID_ROWS; i++) {
    grid.children[i].className = "cell terrain";
  }

  if (apple) {
    grid.children[apple[0] * GRID_ROWS + apple[1]].className = "apple";
  }

  snake.forEach((seg, i) => {
    grid.children[seg[0] * GRID_ROWS + seg[1]].className =
      i === snake.length - 1 ? "snake-head" : "snake-body";
  });
}

function moveSnake(snake, dir) {
  const head = [...snake[snake.length - 1]];

  if (dir === "w") head[0]--;
  else if (dir === "s") head[0]++;
  else if (dir === "a") head[1]--;
  else if (dir === "d") head[1]++;

  const ateApple = apple && head[0] === apple[0] && head[1] === apple[1];

  if (!ateApple) snake.shift();
  else spawnApple(snake);

  snake.push(head);
}

function isDead(snake) {
  if (dead) return true;

  const [r, c] = snake[snake.length - 1];

  if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_ROWS) return (dead = true);

  for (let i = 0; i < snake.length - 1; i++) {
    if (snake[i][0] === r && snake[i][1] === c) {
      return (dead = true);
    }
  }

  return false;
}

function loop(getKey, snake) {
  if (dead) return;

  moveSnake(snake, getKey());

  if (isDead(snake)) {
    document.title = "Game Over!";
    return;
  }

  render(snake);
}

function game() {
  const snake = initializeSnake(5);
  const getKey = createInputReceiver();

  spawnApple(snake);
  render(snake);

  setInterval(() => loop(getKey, snake), 150);
}

initializeTable();
game();
