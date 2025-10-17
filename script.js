let riddles = [];
let currentRiddle = null;
let timerInterval;
let timeLeft = 60;
let usedHint = false;
let mode = null; // 'daily' or 'classic'
let classicRiddleIndex = 0;

window.onload = () => {
  fetch('riddles.json')
    .then(res => res.json())
    .then(data => {
      riddles = data;
    });
};

function startDailyMode() {
  const todayKey = new Date().toDateString();
  const completed = localStorage.getItem("dailyRiddleCompleted");

  if (completed === todayKey) {
    alert("🎉 You've already completed today's riddle. Come back tomorrow!");
    return;
  }

  mode = 'daily';
  switchScreen("game-screen");
  document.getElementById("game-mode-title").textContent = "Daily Riddle 🧠";
  loadDailyRiddle();
}

function startClassicMode() {
  mode = 'classic';
  switchScreen("game-screen");
  document.getElementById("game-mode-title").textContent = "Classic Mode 🎲";
  classicRiddleIndex = 0;
  loadClassicRiddle();
}

function switchScreen(idToShow) {
  document.getElementById("menu-screen").style.display = "none";
  document.getElementById("game-screen").style.display = "none";
  document.getElementById("leaderboard").style.display = "none";

  const target = document.getElementById(idToShow);
  target.style.display = "block";
  target.classList.add("fade-in");
}

function loadDailyRiddle() {
  const todayIndex = new Date().getDate() % riddles.length;
  currentRiddle = riddles[todayIndex];
  displayRiddle();
}

function loadClassicRiddle() {
  if (classicRiddleIndex >= riddles.length) {
    alert("🎉 You've completed all classic riddles!");
    goToMenu();
    return;
  }

  currentRiddle = riddles[classicRiddleIndex];
  document.getElementById("level-indicator").textContent = `Level ${classicRiddleIndex + 1} of ${riddles.length}`;
  displayRiddle();
}


function displayRiddle() {
  document.getElementById("riddle-question").textContent = currentRiddle.question;
  document.getElementById("hint-box").textContent = "";
  document.getElementById("result").textContent = "";
  document.getElementById("user-answer").value = "";
  usedHint = false;
  startTimer();
}

function startTimer() {
  clearInterval(timerInterval);
  timeLeft = 60;
  document.getElementById("time-left").textContent = timeLeft;
  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById("time-left").textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      document.getElementById("result").textContent = "⏰ Time's up!";
    }
  }, 1000);
}

function submitAnswer() {
  const answer = document.getElementById("user-answer").value.trim().toLowerCase();
  if (answer === currentRiddle.answer.toLowerCase()) {
    clearInterval(timerInterval);
    const score = timeLeft - (usedHint ? 10 : 0);
    document.getElementById("result").textContent = `✅ Correct! Score: ${score}`;
    saveScore(score);
    if (mode === 'classic') classicRiddleIndex++;
  } else {
    document.getElementById("result").textContent = "❌ Try again!";
  }
  if (mode === 'daily') {
  const todayKey = new Date().toDateString();
  localStorage.setItem("dailyRiddleCompleted", todayKey);
  }
}

function getHint() {
  if (!usedHint) {
    document.getElementById("hint-box").textContent = "💡 Hint: " + currentRiddle.hint;
    usedHint = true;
    timeLeft -= 10;
  }
}

function saveScore(score) {
  const name = prompt("Enter your name:");
  if (!name) return;

  const key = mode === 'daily' ? "dailyLeaderboard" : "classicLeaderboard";
  let leaderboard = JSON.parse(localStorage.getItem(key) || "[]");

  leaderboard.push({ name, score });
  leaderboard.sort((a, b) => b.score - a.score);
  leaderboard = leaderboard.slice(0, 5);
  localStorage.setItem(key, JSON.stringify(leaderboard));

  showLeaderboard(key);
}

function showLeaderboard(key) {
  document.getElementById("leaderboard").style.display = "block";
  const list = document.getElementById("leaderboard-list");
  list.innerHTML = "";
  const data = JSON.parse(localStorage.getItem(key) || "[]");
  data.forEach(entry => {
    const li = document.createElement("li");
    li.textContent = `${entry.name}: ${entry.score}`;
    list.appendChild(li);
  });
}

function goToMenu() {
  clearInterval(timerInterval);
  document.getElementById("game-screen").style.display = "none";
  document.getElementById("leaderboard").style.display = "none";
  document.getElementById("menu-screen").style.display = "block";
}
