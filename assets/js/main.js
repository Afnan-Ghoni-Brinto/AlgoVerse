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
    bubble: { name: "Bubble Sort", description: "Repeatedly compares adjacent values and swaps them when they are in the wrong order.", time: "O(n²)", space: "O(1)" },
    selection: { name: "Selection Sort", description: "Finds the smallest remaining value and places it at the beginning of the unsorted section.", time: "O(n²)", space: "O(1)" },
    insertion: { name: "Insertion Sort", description: "Builds a sorted section by inserting each new value into its correct position.", time: "O(n²)", space: "O(1)" },
    merge: { name: "Merge Sort", description: "Divides the array into smaller halves, sorts each half, then merges the sorted halves.", time: "O(n log n)", space: "O(n)" },
    quick: { name: "Quick Sort", description: "Chooses a pivot, partitions values around it, then recursively sorts each partition.", time: "O(n log n) average", space: "O(log n) average" }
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


async function mergeSort(token, left = 0, right = values.length - 1) {
  if (left >= right) return token === runToken;
  const middle = Math.floor((left + right) / 2);
  if (!(await mergeSort(token, left, middle))) return false;
  if (!(await mergeSort(token, middle + 1, right))) return false;

  const leftPart = values.slice(left, middle + 1);
  const rightPart = values.slice(middle + 1, right + 1);
  let i = 0, j = 0, k = left;

  while (i < leftPart.length && j < rightPart.length) {
    if (!(await showStep([left + i, middle + 1 + j], [], token))) return false;
    comparisons++;
    if (leftPart[i] <= rightPart[j]) values[k] = leftPart[i++];
    else values[k] = rightPart[j++];
    moves++;
    updateCounters();
    drawBars([k]);
    k++;
  }
  while (i < leftPart.length) {
    if (!(await showStep([k], [], token))) return false;
    values[k++] = leftPart[i++];
    moves++;
    updateCounters();
    drawBars([k - 1]);
  }
  while (j < rightPart.length) {
    if (!(await showStep([k], [], token))) return false;
    values[k++] = rightPart[j++];
    moves++;
    updateCounters();
    drawBars([k - 1]);
  }
  return token === runToken;
}

async function quickSort(token, low = 0, high = values.length - 1) {
  if (low >= high) return token === runToken;
  const pivot = values[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (!(await showStep([j, high], [], token))) return false;
    comparisons++;
    if (values[j] < pivot) {
      i++;
      if (i !== j) {
        [values[i], values[j]] = [values[j], values[i]];
        moves++;
      }
      drawBars([i, j]);
    }
    updateCounters();
  }

  const pivotIndex = i + 1;
  if (pivotIndex !== high) {
    [values[pivotIndex], values[high]] = [values[high], values[pivotIndex]];
    moves++;
  }
  updateCounters();
  drawBars([pivotIndex]);

  if (!(await quickSort(token, low, pivotIndex - 1))) return false;
  return await quickSort(token, pivotIndex + 1, high);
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
  if (algorithmSelect.value === "merge") completed = await mergeSort(token);
  if (algorithmSelect.value === "quick") completed = await quickSort(token);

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
