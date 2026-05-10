const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const cellCount = 24;
const cellSize = canvas.width / cellCount;
const tickRate = 160;

let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("snakeBest") || 0);
let timer = null;
let running = false;
let gameOver = false;

bestEl.textContent = best;

function resetGame() {
  snake = [
    { x: 11, y: 12 },
    { x: 10, y: 12 },
    { x: 9, y: 12 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  gameOver = false;
  scoreEl.textContent = score;
  placeFood();
  draw();
  showOverlay("Snake", "Press Space or tap Start");
}

function startGame() {
  if (running) {
    return;
  }

  if (gameOver) {
    resetGame();
  }

  running = true;
  overlay.classList.add("hidden");
  timer = setInterval(update, tickRate);
}

function pauseGame() {
  if (!running) {
    return;
  }

  running = false;
  clearInterval(timer);
  timer = null;
  showOverlay("Paused", "Press Space to continue");
}

function endGame() {
  running = false;
  gameOver = true;
  clearInterval(timer);
  timer = null;
  showOverlay("Game Over", "Press Space or Start to play again");
}

function update() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  if (hitWall(head) || hitSnake(head)) {
    endGame();
    draw();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    updateBest();
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * cellCount),
      y: Math.floor(Math.random() * cellCount)
    };
  } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function draw() {
  ctx.fillStyle = "#151a20";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawFood();
  drawSnake();
}

function drawGrid() {
  ctx.strokeStyle = "#202733";
  ctx.lineWidth = 1;

  for (let i = 1; i < cellCount; i += 1) {
    const point = i * cellSize;
    ctx.beginPath();
    ctx.moveTo(point, 0);
    ctx.lineTo(point, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, point);
    ctx.lineTo(canvas.width, point);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const inset = index === 0 ? 2 : 3;
    ctx.fillStyle = index === 0 ? "#73e099" : "#35b875";
    roundRect(
      segment.x * cellSize + inset,
      segment.y * cellSize + inset,
      cellSize - inset * 2,
      cellSize - inset * 2,
      5
    );
  });
}

function drawFood() {
  const centerX = food.x * cellSize + cellSize / 2;
  const centerY = food.y * cellSize + cellSize / 2;

  ctx.fillStyle = "#ffcf5a";
  ctx.beginPath();
  ctx.arc(centerX, centerY, cellSize * 0.34, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
  ctx.fill();
}

function setDirection(newDirection) {
  const reversing =
    newDirection.x + direction.x === 0 &&
    newDirection.y + direction.y === 0;

  if (!reversing) {
    nextDirection = newDirection;
  }
}

function hitWall(position) {
  return (
    position.x < 0 ||
    position.x >= cellCount ||
    position.y < 0 ||
    position.y >= cellCount
  );
}

function hitSnake(position) {
  return snake.some(segment => segment.x === position.x && segment.y === position.y);
}

function updateBest() {
  if (score <= best) {
    return;
  }

  best = score;
  bestEl.textContent = best;
  localStorage.setItem("snakeBest", String(best));
}

function showOverlay(title, message) {
  overlay.querySelector("h1").textContent = title;
  overlay.querySelector("p").textContent = message;
  overlay.classList.remove("hidden");
}

function handleKey(event) {
  const keys = {
    ArrowUp: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    W: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
    S: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    A: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    d: { x: 1, y: 0 },
    D: { x: 1, y: 0 }
  };

  if (event.code === "Space") {
    event.preventDefault();
    running ? pauseGame() : startGame();
    return;
  }

  if (keys[event.key]) {
    event.preventDefault();
    setDirection(keys[event.key]);
  }
}

document.addEventListener("keydown", handleKey);

document.querySelectorAll("[data-dir]").forEach(button => {
  button.addEventListener("click", () => {
    const directions = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 }
    };

    setDirection(directions[button.dataset.dir]);
    startGame();
  });
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
resetBtn.addEventListener("click", () => {
  pauseGame();
  resetGame();
});

resetGame();
