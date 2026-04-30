const board = document.getElementById('board');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const scoreX = document.getElementById('score-x');
const scoreO = document.getElementById('score-o');
const scoreDraws = document.getElementById('score-draws');

const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const HUMAN = 'X';
const COMPUTER = 'O';

let cells = Array(9).fill(null);
let gameOver = false;
let computerThinking = false;
let scores = { X: 0, O: 0, draws: 0 };

// --- Win check ---
function getWinner(board) {
  for (const [a, b, c] of WIN_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo: [a, b, c] };
    }
  }
  if (board.every(c => c !== null)) return { winner: null, combo: [] };
  return null;
}

// --- Minimax AI ---
function minimax(board, isMaximizing) {
  const result = getWinner(board);
  if (result) {
    if (result.winner === COMPUTER) return 10;
    if (result.winner === HUMAN) return -10;
    return 0;
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = COMPUTER;
        best = Math.max(best, minimax(board, false));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = HUMAN;
        best = Math.min(best, minimax(board, true));
        board[i] = null;
      }
    }
    return best;
  }
}

function getBestMove() {
  let bestScore = -Infinity;
  let bestMove = -1;
  for (let i = 0; i < 9; i++) {
    if (!cells[i]) {
      cells[i] = COMPUTER;
      const score = minimax(cells, false);
      cells[i] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  return bestMove;
}

// --- UI helpers ---
function getCellEl(index) {
  return document.querySelectorAll('.cell')[index];
}

function placeMove(index, player) {
  cells[index] = player;
  const el = getCellEl(index);
  el.textContent = player;
  el.classList.add(player.toLowerCase(), 'taken');
}

function endGame(result) {
  gameOver = true;
  document.querySelector('.x-card').classList.remove('active');
  document.querySelector('.o-card').classList.remove('active');

  if (result.winner) {
    result.combo.forEach(i => getCellEl(i).classList.add('winning'));
    scores[result.winner]++;
    updateScores();
    statusEl.className = 'status winner';
    statusEl.textContent = result.winner === HUMAN ? 'তুমি জিতেছ!' : 'Computer জিতেছে!';
  } else {
    scores.draws++;
    updateScores();
    statusEl.className = 'status draw';
    statusEl.textContent = 'ড্র হয়েছে!';
  }
}

function setTurnStatus(player) {
  const xCard = document.querySelector('.x-card');
  const oCard = document.querySelector('.o-card');
  xCard.classList.toggle('active', player === HUMAN);
  oCard.classList.toggle('active', player === COMPUTER);

  statusEl.className = 'status';
  if (player === HUMAN) {
    statusEl.classList.add('x-turn');
    statusEl.textContent = 'তোমার পালা';
  } else {
    statusEl.classList.add('o-turn');
    statusEl.textContent = 'Computer ভাবছে...';
  }
}

function updateScores() {
  scoreX.textContent = scores.X;
  scoreO.textContent = scores.O;
  scoreDraws.textContent = scores.draws;
}

// --- Computer move ---
function doComputerMove() {
  computerThinking = true;
  setTurnStatus(COMPUTER);

  setTimeout(() => {
    if (gameOver) { computerThinking = false; return; }

    const move = getBestMove();
    if (move === -1) { computerThinking = false; return; }

    placeMove(move, COMPUTER);
    computerThinking = false;

    const result = getWinner(cells);
    if (result) {
      endGame(result);
    } else {
      setTurnStatus(HUMAN);
    }
  }, 450);
}

// --- Human click ---
function handleClick(e) {
  if (gameOver || computerThinking) return;
  const cellEl = e.target;
  if (!cellEl.classList.contains('cell')) return;

  const index = parseInt(cellEl.dataset.index);
  if (cells[index] !== null) return;

  placeMove(index, HUMAN);

  const result = getWinner(cells);
  if (result) {
    endGame(result);
    return;
  }

  doComputerMove();
}

function resetGame() {
  cells = Array(9).fill(null);
  gameOver = false;
  computerThinking = false;

  document.querySelectorAll('.cell').forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });

  setTurnStatus(HUMAN);
}

board.addEventListener('click', handleClick);
restartBtn.addEventListener('click', resetGame);

setTurnStatus(HUMAN);
