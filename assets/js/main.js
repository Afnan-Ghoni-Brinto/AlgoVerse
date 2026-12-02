let originalValues = createArray(18);
let values = [...originalValues];
let startingValues = [...values];
let isRunning = false;
let isPaused = false;
let runToken = 0;
let comparisons = 0;
let moves = 0;
let startedAt = 0;
let elapsedTimer = null;

const bars = document.getElementById("bars");
const statusText = document.getElementById("status");
const runButton = document.getElementById("run");
const pauseButton = document.getElementById("pause");
const resetButton = document.getElementById("reset");
const shuffleButton = document.getElementById("shuffle");
const algorithmSelect = document.getElementById("algorithm");
const arraySize = document.getElementById("arraySize");
const speed = document.getElementById("speed");

function createArray(size) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 10);
}

function drawBars(active = [], sorted = []) {
  bars.innerHTML = "";
  const max = Math.max(...values);
  values.forEach((value, index) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    if (active.includes(index)) bar.classList.add("active");
    else if (sorted.includes(index)) bar.classList.add("sorted");
    bar.style.height = `${(value / max) * 100}%`;
    bar.title = `Value: ${value}`;
    bars.appendChild(bar);
  });
}

function updateCounters() {
  document.getElementById("comparisons").textContent = comparisons;
  document.getElementById("moves").textContent = moves;
}

function resetCounters() {
  comparisons = 0;
  moves = 0;
  updateCounters();
  document.getElementById("elapsed").textContent = "0.0s";
}

function wait(ms, token) {
  return new Promise(resolve => {
    const started = Date.now();
    const check = () => {
      if (token !== runToken) return resolve(false);
      if (isPaused) return setTimeout(check, 60);
      const remaining = ms - (Date.now() - started);
      if (remaining <= 0) resolve(true);
      else setTimeout(check, Math.min(remaining, 25));
    };
    check();
  });
}

async function showStep(active, sorted, token) {
  drawBars(active, sorted);
  const delay = 650 / Number(speed.value);
  return await wait(delay, token);
}

function updateAlgorithmInfo() {
  const details = {
    bubble: {
      name: "Bubble Sort",
      description: "Repeatedly compares adjacent values and swaps them when they are in the wrong order.",
      time: "O(n²)", space: "O(1)"
    },
    selection: {
      name: "Selection Sort",
      description: "Finds the smallest remaining value and places it at the beginning of the unsorted section.",
      time: "O(n²)", space: "O(1)"
    },
    insertion: {
      name: "Insertion Sort",
      description: "Builds a sorted section by inserting each new value into its correct position.",
      time: "O(n²)", space: "O(1)"
    }
  };
  const info = details[algorithmSelect.value];
  document.getElementById("algoName").textContent = info.name;
  document.getElementById("algoDescription").textContent = info.description;
  document.getElementById("timeComplexity").textContent = info.time;
  document.getElementById("spaceComplexity").textContent = info.space;
}

async function bubbleSort(token) {
  const sorted = [];
  for (let i = 0; i < values.length - 1; i++) {
    for (let j = 0; j < values.length - i - 1; j++) {
      if (!(await showStep([j, j + 1], sorted, token))) return false;
      comparisons++;
      if (values[j] > values[j + 1]) {
        [values[j], values[j + 1]] = [values[j + 1], values[j]];
        moves++;
      }
      updateCounters();
    }
    sorted.push(values.length - 1 - i);
  }
  return true;
}

async function selectionSort(token) {
  const sorted = [];
  for (let i = 0; i < values.length - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < values.length; j++) {
      if (!(await showStep([minIndex, j], sorted, token))) return false;
      comparisons++;
      if (values[j] < values[minIndex]) minIndex = j;
      updateCounters();
    }
    if (minIndex !== i) {
      [values[i], values[minIndex]] = [values[minIndex], values[i]];
      moves++;
    }
    sorted.push(i);
    drawBars([], sorted);
  }
  return true;
}

async function insertionSort(token) {
  const sorted = [0];
  for (let i = 1; i < values.length; i++) {
    const current = values[i];
    let j = i - 1;
    while (j >= 0) {
      if (!(await showStep([j, j + 1], sorted, token))) return false;
      comparisons++;
      if (values[j] <= current) break;
      values[j + 1] = values[j];
      moves++;
      j--;
      updateCounters();
    }
    values[j + 1] = current;
    moves++;
    sorted.length = 0;
    for (let k = 0; k <= i; k++) sorted.push(k);
    updateCounters();
  }
  return true;
}

async function runSort() {
  if (isRunning) return;
  isRunning = true;
  isPaused = false;
  const token = ++runToken;
  resetCounters();
  startingValues = [...values];
  startedAt = Date.now();
  runButton.disabled = true;
  pauseButton.disabled = false;
  shuffleButton.disabled = true;
  resetButton.disabled = false;
  statusText.textContent = "Sorting in progress...";

  elapsedTimer = setInterval(() => {
    if (!isPaused && isRunning) {
      document.getElementById("elapsed").textContent = `${((Date.now() - startedAt) / 1000).toFixed(1)}s`;
    }
  }, 100);

  let completed = false;
  if (algorithmSelect.value === "bubble") completed = await bubbleSort(token);
  if (algorithmSelect.value === "selection") completed = await selectionSort(token);
  if (algorithmSelect.value === "insertion") completed = await insertionSort(token);

  clearInterval(elapsedTimer);
  if (token !== runToken) return;
  isRunning = false;
  isPaused = false;
  runButton.disabled = false;
  pauseButton.disabled = true;
  pauseButton.textContent = "Ⅱ Pause";
  shuffleButton.disabled = false;
  if (completed) {
    drawBars([], values.map((_, index) => index));
    statusText.textContent = "Sorted successfully!";
  } else {
    drawBars();
    statusText.textContent = "Ready to visualize";
  }
}

function stopAndReset() {
  runToken++;
  isRunning = false;
  isPaused = false;
  clearInterval(elapsedTimer);
  runButton.disabled = false;
  pauseButton.disabled = true;
  pauseButton.textContent = "Ⅱ Pause";
  shuffleButton.disabled = false;
  values = [...startingValues];
  resetCounters();
  drawBars();
  statusText.textContent = "Array reset";
}

runButton.addEventListener("click", runSort);
pauseButton.addEventListener("click", () => {
  if (!isRunning) return;
  isPaused = !isPaused;
  pauseButton.textContent = isPaused ? "▶ Resume" : "Ⅱ Pause";
  statusText.textContent = isPaused ? "Paused" : "Sorting in progress...";
});
resetButton.addEventListener("click", stopAndReset);
shuffleButton.addEventListener("click", () => {
  if (isRunning) return;
  values = createArray(Number(arraySize.value));
  originalValues = [...values];
  startingValues = [...values];
  resetCounters();
  drawBars();
  statusText.textContent = "New array generated";
});
arraySize.addEventListener("input", () => {
  document.getElementById("sizeText").textContent = arraySize.value;
  if (isRunning) return;
  values = createArray(Number(arraySize.value));
  startingValues = [...values];
  resetCounters();
  drawBars();
});
speed.addEventListener("input", () => {
  document.getElementById("speedText").textContent = `${speed.value}×`;
});
algorithmSelect.addEventListener("change", updateAlgorithmInfo);

const nav = document.getElementById("nav");
const menu = document.getElementById("menu");
menu.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

updateAlgorithmInfo();
drawBars();
