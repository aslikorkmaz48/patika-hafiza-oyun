const board = document.getElementById("board");
const movesSpan = document.getElementById("moves");
const bestScoreSpan = document.getElementById("bestScore");
const restartBtn = document.getElementById("restart");
const timerSpan = document.getElementById("timer");
const boardSizeSelect = document.getElementById("boardSize");

let moves = 0;
let firstCard, secondCard;
let lockBoard = false;
let cards = [];
let timer = 0;
let timerInterval = null;
let totalPairs = 0;
let matchedPairs = 0;

const icons = ["🍎", "🍌", "🍇", "🍒", "🥝", "🍍", "🍓", "🥥", "🥭", "🍉", "🍑", "🍋", "🍈", "🍐", "🥕", "🌽", "🍔", "🍟"];

// Karıştırma fonksiyonu
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Oyun başlatma
function initGame() {
    clearInterval(timerInterval);
    timer = 0;
    timerSpan.textContent = timer;
    timerInterval = setInterval(() => {
        timer++;
        timerSpan.textContent = timer;
    }, 1000);

    moves = 0;
    movesSpan.textContent = moves;
    firstCard = secondCard = null;
    lockBoard = false;
    matchedPairs = 0;

    // board boyutunu al
    const size = boardSizeSelect.value.split("x");
    const rows = parseInt(size[0]);
    const cols = parseInt(size[1]);
    totalPairs = (rows * cols) / 2;

    board.style.gridTemplateColumns = `repeat(${cols}, 100px)`;

    let chosenIcons = shuffle([...icons]).slice(0, totalPairs);
    cards = shuffle([...chosenIcons, ...chosenIcons]);

    board.innerHTML = "";
    cards.forEach(icon => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.icon = icon;
        card.innerHTML = `
      <div class="card-inner">
        <div class="card-back">❓</div>
        <div class="card-front">${icon}</div>
      </div>
    `;
        card.addEventListener("click", flipCard);
        board.appendChild(card);
    });

    const best = localStorage.getItem(`bestScore_${rows}x${cols}`);
    bestScoreSpan.textContent = best ? best : "-";
}

// Kart çevirme
function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    this.classList.add("open");

    if (!firstCard) {
        firstCard = this;
        return;
    }

    secondCard = this;
    moves++;
    movesSpan.textContent = moves;

    checkMatch();
}

// Eşleşme kontrolü
function checkMatch() {
    if (firstCard.dataset.icon === secondCard.dataset.icon) {
        matchedPairs++;
        resetTurn();
        checkGameOver();
    } else {
        lockBoard = true;
        setTimeout(() => {
            firstCard.classList.remove("open");
            secondCard.classList.remove("open");
            resetTurn();
        }, 1000);
    }
}

// Tur sıfırlama
function resetTurn() {
    [firstCard, secondCard] = [null, null];
    lockBoard = false;
}

// Oyun bitiş kontrolü
function checkGameOver() {
    if (matchedPairs === totalPairs) {
        clearInterval(timerInterval);
        const size = boardSizeSelect.value;
        const best = localStorage.getItem(`bestScore_${size}`);
        if (!best || moves < best) {
            localStorage.setItem(`bestScore_${size}`, moves);
            bestScoreSpan.textContent = moves;
        }
        setTimeout(() => alert(`🎉 Tebrikler! ${moves} hamlede ${timer} saniyede bitirdin.`), 500);
    }
}

restartBtn.addEventListener("click", initGame);
boardSizeSelect.addEventListener("change", initGame);

initGame();