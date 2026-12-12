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
if(menu && nav){
  const closeMenu=()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open navigation menu");};
  menu.addEventListener("click",()=>{
    const isOpen=nav.classList.toggle("open");
    menu.setAttribute("aria-expanded",String(isOpen));
    menu.setAttribute("aria-label",isOpen?"Close navigation menu":"Open navigation menu");
  });
  nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&nav.classList.contains("open")){closeMenu();menu.focus();}
  });
}
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

updateAlgorithmInfo();
drawBars();


// Searching Lab
const searchValuesElement = document.getElementById("searchValues");
const searchAlgorithm = document.getElementById("searchAlgorithm");
const searchTarget = document.getElementById("searchTarget");
const searchStatus = document.getElementById("searchStatus");
const searchRunButton = document.getElementById("searchRun");
const searchPauseButton = document.getElementById("searchPause");
const searchResetButton = document.getElementById("searchReset");
const searchGenerateButton = document.getElementById("searchGenerate");
let searchValues = makeSearchValues();
let searchToken = 0;
let searchRunning = false;
let searchPaused = false;
let searchChecks = 0;
let searchStartingValues = [...searchValues];

function makeSearchValues() {
  const list = Array.from({ length: 14 }, () => Math.floor(Math.random() * 89) + 10);
  return [...new Set(list)].sort((a, b) => a - b).slice(0, 14);
}

function drawSearchValues(active = [], found = []) {
  searchValuesElement.innerHTML = "";
  searchValues.forEach((value, index) => {
    const item = document.createElement("div");
    item.className = "search-value";
    if (active.includes(index)) item.classList.add("search-active");
    if (found.includes(index)) item.classList.add("search-found");
    item.textContent = value;
    item.title = `Index ${index}`;
    searchValuesElement.appendChild(item);
  });
}

function updateSearchCounters(index = "—", result = "—") {
  document.getElementById("searchComparisons").textContent = searchChecks;
  document.getElementById("searchIndex").textContent = index;
  document.getElementById("searchResult").textContent = result;
}

function updateSearchInfo() {
  const binary = searchAlgorithm.value === "binary";
  document.getElementById("searchAlgoName").textContent = binary ? "Binary Search" : "Linear Search";
  document.getElementById("searchAlgoDescription").textContent = binary
    ? "Checks the middle element and repeatedly halves the remaining search range."
    : "Checks each element from the beginning until the target is found or the list ends.";
  document.getElementById("searchTime").textContent = binary ? "O(log n)" : "O(n)";
  document.getElementById("searchSpace").textContent = "O(1)";
}

function searchWait(token) {
  return new Promise(resolve => {
    let remaining = 650;
    let lastTime = Date.now();
    const tick = () => {
      if (token !== searchToken) return resolve(false);
      const now = Date.now();
      if (!searchPaused) remaining -= now - lastTime;
      lastTime = now;
      if (remaining <= 0) return resolve(true);
      setTimeout(tick, 25);
    };
    tick();
  });
}

async function runSearch() {
  if (searchRunning) return;
  const target = Number(searchTarget.value);
  if (!Number.isInteger(target) || target < 1 || target > 99) {
    searchStatus.textContent = "Enter a whole number from 1 to 99";
    searchTarget.focus();
    return;
  }
  searchRunning = true;
  searchPaused = false;
  const token = ++searchToken;
  searchChecks = 0;
  updateSearchCounters();
  searchRunButton.disabled = true;
  searchPauseButton.disabled = false;
  searchGenerateButton.disabled = true;
  searchStatus.textContent = "Searching...";
  let foundIndex = -1;
  const checkIndex = async index => {
    drawSearchValues([index]);
    if (!(await searchWait(token))) return false;
    searchChecks++;
    updateSearchCounters(index);
    return true;
  };

  if (searchAlgorithm.value === "linear") {
    for (let i = 0; i < searchValues.length; i++) {
      if (!(await checkIndex(i))) return finishSearch(false, token);
      if (searchValues[i] === target) { foundIndex = i; break; }
    }
  } else {
    let low = 0, high = searchValues.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (!(await checkIndex(middle))) return finishSearch(false, token);
      if (searchValues[middle] === target) { foundIndex = middle; break; }
      if (searchValues[middle] < target) low = middle + 1;
      else high = middle - 1;
    }
  }
  finishSearch(true, token, foundIndex);
}

function finishSearch(completed, token, foundIndex = -1) {
  if (token !== searchToken) return;
  searchRunning = false;
  searchPaused = false;
  searchRunButton.disabled = false;
  searchPauseButton.disabled = true;
  searchPauseButton.textContent = "Ⅱ Pause";
  searchGenerateButton.disabled = false;
  if (!completed) {
    drawSearchValues();
    searchStatus.textContent = "Search reset";
    return;
  }
  if (foundIndex >= 0) {
    drawSearchValues([], [foundIndex]);
    updateSearchCounters(foundIndex, "Found");
    searchStatus.textContent = `Target found at index ${foundIndex}`;
  } else {
    drawSearchValues();
    updateSearchCounters("—", "Not found");
    searchStatus.textContent = "Target not found in this list";
  }
}

function resetSearch() {
  searchToken++;
  searchRunning = false;
  searchPaused = false;
  searchRunButton.disabled = false;
  searchPauseButton.disabled = true;
  searchPauseButton.textContent = "Ⅱ Pause";
  searchGenerateButton.disabled = false;
  searchValues = [...searchStartingValues];
  searchChecks = 0;
  updateSearchCounters();
  drawSearchValues();
  searchStatus.textContent = "List reset";
}

searchRunButton.addEventListener("click", runSearch);
searchPauseButton.addEventListener("click", () => {
  if (!searchRunning) return;
  searchPaused = !searchPaused;
  searchPauseButton.textContent = searchPaused ? "▶ Resume" : "Ⅱ Pause";
  searchStatus.textContent = searchPaused ? "Paused" : "Searching...";
});
searchResetButton.addEventListener("click", resetSearch);
searchGenerateButton.addEventListener("click", () => {
  if (searchRunning) return;
  searchValues = makeSearchValues();
  searchStartingValues = [...searchValues];
  searchTarget.value = searchValues[Math.floor(Math.random() * searchValues.length)];
  searchChecks = 0;
  updateSearchCounters();
  drawSearchValues();
  searchStatus.textContent = "New sorted list generated";
});
searchAlgorithm.addEventListener("change", () => { updateSearchInfo(); resetSearch(); });
searchTarget.addEventListener("keydown", event => { if (event.key === "Enter") runSearch(); });
updateSearchInfo();
drawSearchValues();


// Graph Traversal Lab
const graphCanvas = document.getElementById("graphCanvas");
const graphAlgorithm = document.getElementById("graphAlgorithm");
const graphStart = document.getElementById("graphStart");
const graphRunButton = document.getElementById("graphRun");
const graphPauseButton = document.getElementById("graphPause");
const graphResetButton = document.getElementById("graphReset");
const graphStatus = document.getElementById("graphStatus");
const graphNodes = {
  A: [90, 160], B: [220, 65], C: [220, 255], D: [365, 65],
  E: [365, 255], F: [510, 65], G: [510, 255], H: [590, 160]
};
const graphEdges = [["A","B"],["A","C"],["B","C"],["B","D"],["C","E"],["D","E"],["D","F"],["E","G"],["F","G"],["F","H"],["G","H"]];
const graphAdjacency = Object.fromEntries(Object.keys(graphNodes).map(node => [node, []]));
graphEdges.forEach(([a,b]) => { graphAdjacency[a].push(b); graphAdjacency[b].push(a); });
Object.values(graphAdjacency).forEach(neighbors => neighbors.sort());
let graphVisited = [];
let graphToken = 0;
let graphRunning = false;
let graphPaused = false;

function drawGraph(active = "", visited = []) {
  graphCanvas.innerHTML = "";
  const ns = "http://www.w3.org/2000/svg";
  graphEdges.forEach(([a,b]) => {
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", graphNodes[a][0]); line.setAttribute("y1", graphNodes[a][1]);
    line.setAttribute("x2", graphNodes[b][0]); line.setAttribute("y2", graphNodes[b][1]);
    line.setAttribute("class", "graph-edge"); graphCanvas.appendChild(line);
  });
  Object.entries(graphNodes).forEach(([name, [x,y]]) => {
    const group = document.createElementNS(ns, "g");
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", x); circle.setAttribute("cy", y); circle.setAttribute("r", 23);
    circle.setAttribute("class", `graph-node${visited.includes(name) ? " visited" : ""}${active === name ? " active" : ""}`);
    const label = document.createElementNS(ns, "text");
    label.setAttribute("x", x); label.setAttribute("y", y + 5); label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "graph-node-label"); label.textContent = name;
    group.appendChild(circle); group.appendChild(label); graphCanvas.appendChild(group);
  });
}

function updateGraphMetrics() {
  document.getElementById("graphVisited").textContent = `${graphVisited.length} / 8`;
  document.getElementById("graphOrder").textContent = graphVisited.length ? graphVisited.join(" → ") : "—";
}

function updateGraphInfo() {
  const bfs = graphAlgorithm.value === "bfs";
  document.getElementById("graphAlgoName").textContent = bfs ? "Breadth-First Search (BFS)" : "Depth-First Search (DFS)";
  document.getElementById("graphAlgoDescription").textContent = bfs
    ? "Visits a starting node, then explores its unvisited neighbors level by level using a queue."
    : "Follows one path as deeply as possible before backtracking, using a stack-like process.";
}

function graphWait(token) {
  return new Promise(resolve => {
    let remaining = 700;
    let previous = Date.now();
    const tick = () => {
      if (token !== graphToken) return resolve(false);
      const now = Date.now();
      if (!graphPaused) remaining -= now - previous;
      previous = now;
      if (remaining <= 0) return resolve(true);
      setTimeout(tick, 25);
    };
    tick();
  });
}

function getTraversalOrder(start) {
  const order = [];
  const seen = new Set();
  if (graphAlgorithm.value === "bfs") {
    const queue = [start];
    seen.add(start);
    while (queue.length) {
      const current = queue.shift(); order.push(current);
      graphAdjacency[current].forEach(next => { if (!seen.has(next)) { seen.add(next); queue.push(next); } });
    }
  } else {
    const stack = [start];
    while (stack.length) {
      const current = stack.pop();
      if (seen.has(current)) continue;
      seen.add(current); order.push(current);
      [...graphAdjacency[current]].reverse().forEach(next => { if (!seen.has(next)) stack.push(next); });
    }
  }
  return order;
}

async function runGraphTraversal() {
  if (graphRunning) return;
  graphRunning = true; graphPaused = false;
  const token = ++graphToken;
  graphVisited = []; updateGraphMetrics();
  graphRunButton.disabled = true; graphPauseButton.disabled = false;
  graphAlgorithm.disabled = true; graphStart.disabled = true;
  graphStatus.textContent = "Traversal in progress...";
  const order = getTraversalOrder(graphStart.value);
  for (const node of order) {
    if (token !== graphToken) return;
    drawGraph(node, graphVisited);
    if (!(await graphWait(token))) return;
    graphVisited.push(node); updateGraphMetrics(); drawGraph("", graphVisited);
  }
  if (token !== graphToken) return;
  graphRunning = false; graphPaused = false;
  graphRunButton.disabled = false; graphPauseButton.disabled = true;
  graphPauseButton.textContent = "Ⅱ Pause";
  graphAlgorithm.disabled = false; graphStart.disabled = false;
  graphStatus.textContent = "Traversal completed!";
}

function resetGraphTraversal() {
  graphToken++; graphRunning = false; graphPaused = false; graphVisited = [];
  graphRunButton.disabled = false; graphPauseButton.disabled = true;
  graphPauseButton.textContent = "Ⅱ Pause";
  graphAlgorithm.disabled = false; graphStart.disabled = false;
  graphStatus.textContent = "Ready to traverse";
  updateGraphMetrics(); drawGraph();
}

graphRunButton.addEventListener("click", runGraphTraversal);
graphPauseButton.addEventListener("click", () => {
  if (!graphRunning) return;
  graphPaused = !graphPaused;
  graphPauseButton.textContent = graphPaused ? "▶ Resume" : "Ⅱ Pause";
  graphStatus.textContent = graphPaused ? "Paused" : "Traversal in progress...";
});
graphResetButton.addEventListener("click", resetGraphTraversal);
graphAlgorithm.addEventListener("change", () => { updateGraphInfo(); resetGraphTraversal(); });
graphStart.addEventListener("change", resetGraphTraversal);
updateGraphInfo(); updateGraphMetrics(); drawGraph();


// Stack & Queue Lab
const stackData = [];
const queueData = [];
const dataValueInput = document.getElementById("dataValue");
const dataStatus = document.getElementById("dataStatus");
const structureMessage = document.getElementById("structureMessage");

function renderStructures() {
  const stackItems = document.getElementById("stackItems");
  const queueItems = document.getElementById("queueItems");
  stackItems.innerHTML = "";
  queueItems.innerHTML = "";
  if (!stackData.length) stackItems.innerHTML = '<div class="empty-structure">Stack is empty</div>';
  else stackData.forEach(value => {
    const item = document.createElement("div"); item.className = "stack-item"; item.textContent = value; stackItems.appendChild(item);
  });
  if (!queueData.length) queueItems.innerHTML = '<div class="empty-structure">Queue is empty</div>';
  else queueData.forEach(value => {
    const item = document.createElement("div"); item.className = "queue-item"; item.textContent = value; queueItems.appendChild(item);
  });
  document.getElementById("stackSize").textContent = stackData.length;
  document.getElementById("stackTop").textContent = stackData.length ? stackData[stackData.length - 1] : "—";
  document.getElementById("queueSize").textContent = queueData.length;
  document.getElementById("queueFront").textContent = queueData.length ? queueData[0] : "—";
}

function reportStructure(message) {
  structureMessage.textContent = message;
  dataStatus.textContent = "Operation complete";
}

function getNewDataValue() {
  const value = dataValueInput.value.trim();
  if (!value) { reportStructure("Enter a value before adding it."); dataValueInput.focus(); return null; }
  return value;
}

document.getElementById("stackPush").addEventListener("click", () => {
  const value = getNewDataValue(); if (value === null) return;
  if (stackData.length >= 8) return reportStructure("Stack is full. Pop a value before pushing another one.");
  stackData.push(value); renderStructures(); reportStructure(`PUSH: ${value} was added to the top of the Stack.`);
});
document.getElementById("stackPop").addEventListener("click", () => {
  if (!stackData.length) return reportStructure("Stack underflow: there is no value to pop.");
  const value = stackData.pop(); renderStructures(); reportStructure(`POP: ${value} was removed from the top of the Stack.`);
});
document.getElementById("stackPeek").addEventListener("click", () => {
  reportStructure(stackData.length ? `PEEK: ${stackData[stackData.length - 1]} is currently at the top of the Stack. Nothing was removed.` : "Stack is empty, so there is no top value to peek at.");
});
document.getElementById("queueEnqueue").addEventListener("click", () => {
  const value = getNewDataValue(); if (value === null) return;
  if (queueData.length >= 8) return reportStructure("Queue is full. Dequeue a value before adding another one.");
  queueData.push(value); renderStructures(); reportStructure(`ENQUEUE: ${value} was added to the rear of the Queue.`);
});
document.getElementById("queueDequeue").addEventListener("click", () => {
  if (!queueData.length) return reportStructure("Queue underflow: there is no value to dequeue.");
  const value = queueData.shift(); renderStructures(); reportStructure(`DEQUEUE: ${value} was removed from the front of the Queue.`);
});
document.getElementById("queuePeek").addEventListener("click", () => {
  reportStructure(queueData.length ? `FRONT: ${queueData[0]} is at the front of the Queue. Nothing was removed.` : "Queue is empty, so there is no front value.");
});
document.getElementById("clearStructures").addEventListener("click", () => {
  stackData.length = 0; queueData.length = 0; renderStructures(); reportStructure("Both Stack and Queue have been cleared.");
});
renderStructures();


// Binary Search Tree Lab
let bstRoot = null;
let treeRunToken = 0;
let treePaused = false;
const treeCanvas = document.getElementById("treeCanvas");
const treeValue = document.getElementById("treeValue");
const treeStatus = document.getElementById("treeStatus");
const treeMessage = document.getElementById("treeMessage");
const treeOutput = document.getElementById("treeOutput");
const treeOrder = document.getElementById("treeOrder");

function bstInsert(node, value) {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) node.left = bstInsert(node.left, value);
  else if (value > node.value) node.right = bstInsert(node.right, value);
  return node;
}
function bstFindOrder(node, order, list = []) {
  if (!node) return list;
  if (order === "preorder") list.push(node.value);
  bstFindOrder(node.left, order, list);
  if (order === "inorder") list.push(node.value);
  bstFindOrder(node.right, order, list);
  if (order === "postorder") list.push(node.value);
  return list;
}
function bstPositions(node, depth = 0, positions = [], counter = { x: 0 }) {
  if (!node) return positions;
  bstPositions(node.left, depth + 1, positions, counter);
  positions.push({ value: node.value, x: 48 + counter.x * 76, y: 38 + depth * 76 });
  counter.x++;
  bstPositions(node.right, depth + 1, positions, counter);
  return positions;
}
function drawBST(highlight = null) {
  const positions = bstPositions(bstRoot);
  const byValue = new Map(positions.map(point => [point.value, point]));
  const edges = [];
  function collectEdges(node) {
    if (!node) return;
    [node.left, node.right].forEach(child => {
      if (child) { const a = byValue.get(node.value), b = byValue.get(child.value); edges.push(`<line class="tree-edge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`); collectEdges(child); }
    });
  }
  collectEdges(bstRoot);
  const nodes = positions.map(point => `<g><circle class="tree-node ${highlight === point.value ? "current" : ""}" cx="${point.x}" cy="${point.y}" r="20"/><text class="tree-node-label" x="${point.x}" y="${point.y}">${point.value}</text></g>`).join("");
  treeCanvas.innerHTML = edges.join("") + nodes;
  if (!positions.length) treeCanvas.innerHTML = '<text x="380" y="160" fill="#8794ad" text-anchor="middle" font-size="13">Your tree will appear here</text>';
}
function insertBSTValue(value) {
  let cursor = bstRoot;
  while (cursor) { if (value === cursor.value) return false; cursor = value < cursor.value ? cursor.left : cursor.right; }
  bstRoot = bstInsert(bstRoot, value); drawBST(); return true;
}
document.getElementById("treeInsert").addEventListener("click", () => {
  const value = Number(treeValue.value);
  if (treeValue.value.trim() === "" || !Number.isInteger(value) || value < -99 || value > 999) { treeMessage.textContent = "Enter a whole number from -99 to 999."; return; }
  if (!insertBSTValue(value)) { treeMessage.textContent = `${value} is already in the tree. Duplicate values are ignored.`; return; }
  treeRunToken++; treeOutput.textContent = "—"; treeStatus.textContent = "Value inserted"; treeMessage.textContent = `${value} was inserted in its correct Binary Search Tree position.`;
});
document.getElementById("treeRandom").addEventListener("click", () => {
  treeRunToken++; bstRoot = null;
  const values = [];
  while (values.length < 7) { const value = Math.floor(Math.random() * 89) + 10; if (!values.includes(value)) values.push(value); }
  values.forEach(value => { bstRoot = bstInsert(bstRoot, value); });
  drawBST(); treeOutput.textContent = "—"; treeStatus.textContent = "Random tree created"; treeMessage.textContent = `Inserted values: ${values.join(", ")}.`;
});
document.getElementById("treeClear").addEventListener("click", () => { treeRunToken++; bstRoot = null; drawBST(); treeOutput.textContent = "—"; treeStatus.textContent = "Tree cleared"; treeMessage.textContent = "Tree cleared. Insert a value to begin again."; });
document.getElementById("treeStop").addEventListener("click", () => { treeRunToken++; drawBST(); treeStatus.textContent = "Ready"; treeOutput.textContent = "—"; treeMessage.textContent = "Traversal highlight reset."; });
document.getElementById("treeRun").addEventListener("click", async () => {
  if (!bstRoot) { treeMessage.textContent = "Insert at least one value before running a traversal."; return; }
  const token = ++treeRunToken;
  const order = bstFindOrder(bstRoot, treeOrder.value);
  const visited = [];
  treeStatus.textContent = "Traversal running"; treeOutput.textContent = "—";
  for (const value of order) {
    if (token !== treeRunToken) return;
    drawBST(value); visited.push(value); treeOutput.textContent = visited.join(" → ");
    await new Promise(resolve => setTimeout(resolve, 650));
  }
  if (token === treeRunToken) { drawBST(); treeStatus.textContent = "Traversal complete"; treeMessage.textContent = `${treeOrder.options[treeOrder.selectedIndex].text} traversal visits ${order.length} node(s).`; }
});
treeOrder.addEventListener("change", () => { treeRunToken++; drawBST(); treeOutput.textContent = "—"; treeStatus.textContent = "Ready"; });
drawBST();


// Dijkstra Shortest Path Lab
const dijkstraNodes = {
  A:{x:90,y:155}, B:{x:235,y:65}, C:{x:235,y:245},
  D:{x:440,y:65}, E:{x:440,y:245}, F:{x:590,y:155}
};
const dijkstraEdges = [
  ['A','B',4],['A','C',2],['B','C',1],['B','D',5],
  ['C','D',8],['C','E',10],['D','E',2],['D','F',6],['E','F',3]
];
let dijkstraToken = 0;
let dijkstraPaused = false;
let dijkstraBusy = false;
let dijkstraLast = null;
const dijkstraCanvas = document.getElementById('dijkstraCanvas');
const dijkstraStatus = document.getElementById('dijkstraStatus');
const dijkstraStart = document.getElementById('dijkstraStart');
const dijkstraEnd = document.getElementById('dijkstraEnd');
const dijkstraRunButton = document.getElementById('dijkstraRun');
const dijkstraPauseButton = document.getElementById('dijkstraPause');
const dijkstraVisited = document.getElementById('dijkstraVisited');
const dijkstraDistance = document.getElementById('dijkstraDistance');
const dijkstraDistances = document.getElementById('dijkstraDistances');
const dijkstraPath = document.getElementById('dijkstraPath');
function drawDijkstra(current = null, visited = [], route = []) {
  const visitedSet = new Set(visited), routeSet = new Set(route);
  const lines = dijkstraEdges.map(([a,b,w]) => {
    const A=dijkstraNodes[a], B=dijkstraNodes[b];
    const path=routeSet.has(a+'-'+b)||routeSet.has(b+'-'+a);
    return `<g><line class="dijkstra-edge ${path?'path-edge':''}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/><text class="dijkstra-weight" x="${(A.x+B.x)/2}" y="${(A.y+B.y)/2-9}">${w}</text></g>`;
  }).join('');
  const nodes=Object.entries(dijkstraNodes).map(([name,pos])=>{
    const cls=routeSet.has(name)?'route':name===current?'current':visitedSet.has(name)?'visited':'';
    return `<g><circle class="dijkstra-node ${cls}" cx="${pos.x}" cy="${pos.y}" r="23"/><text class="dijkstra-node-label" x="${pos.x}" y="${pos.y}">${name}</text></g>`;
  }).join('');
  dijkstraCanvas.innerHTML=lines+nodes;
}
function resetDijkstraDisplay(message='Ready to explore') {
  dijkstraToken++; dijkstraPaused=false; dijkstraBusy=false; dijkstraLast=null;
  dijkstraStatus.textContent=message; dijkstraVisited.textContent='0 / 6';
  dijkstraDistance.textContent='—'; dijkstraDistances.textContent='A: — · B: — · C: — · D: — · E: — · F: —';
  dijkstraPath.textContent='—'; dijkstraPauseButton.disabled=true; dijkstraPauseButton.textContent='Ⅱ Pause';
  dijkstraRunButton.disabled=false; drawDijkstra();
}
function dijkstraWait(token) {
  return new Promise(resolve => {
    const check=()=>{
      if(token!==dijkstraToken) return resolve(false);
      if(!dijkstraPaused) return resolve(true);
      setTimeout(check,100);
    };
    setTimeout(check,650);
  });
}
function calculateDijkstra(start) {
  const distance=Object.fromEntries(Object.keys(dijkstraNodes).map(n=>[n,Infinity]));
  const previous=Object.fromEntries(Object.keys(dijkstraNodes).map(n=>[n,null]));
  const visited=new Set(); distance[start]=0;
  const steps=[];
  while(visited.size<Object.keys(dijkstraNodes).length){
    let current=null;
    for(const node of Object.keys(dijkstraNodes)) if(!visited.has(node)&&(current===null||distance[node]<distance[current])) current=node;
    if(current===null||distance[current]===Infinity) break;
    visited.add(current); steps.push({current,visited:[...visited],distance:{...distance},previous:{...previous}});
    for(const [a,b,w] of dijkstraEdges){
      const neighbor=a===current?b:b===current?a:null;
      if(neighbor&&!visited.has(neighbor)&&distance[current]+w<distance[neighbor]){
        distance[neighbor]=distance[current]+w; previous[neighbor]=current;
      }
    }
  }
  return {distance,previous,steps};
}
function reconstructDijkstraPath(previous,start,end){
  if(start!==end&&!previous[end]) return [];
  const path=[]; let cursor=end;
  while(cursor){path.unshift(cursor);if(cursor===start)break;cursor=previous[cursor];}
  return path[0]===start?path:[];
}
dijkstraRunButton.addEventListener('click',async()=>{
  if(dijkstraBusy)return;
  const start=dijkstraStart.value,end=dijkstraEnd.value;
  const token=++dijkstraToken;dijkstraBusy=true;dijkstraPaused=false;
  dijkstraRunButton.disabled=true;dijkstraPauseButton.disabled=false;dijkstraStatus.textContent='Calculating shortest paths';
  const result=calculateDijkstra(start);let shown=[];
  for(const step of result.steps){
    if(token!==dijkstraToken)return;
    const keepGoing=await dijkstraWait(token);if(!keepGoing)return;
    shown=step.visited;drawDijkstra(step.current,shown);
    dijkstraVisited.textContent=`${shown.length} / 6`;
    dijkstraDistances.textContent=Object.keys(dijkstraNodes).map(n=>`${n}: ${Number.isFinite(step.distance[n])?step.distance[n]:'∞'}`).join(' · ');
    dijkstraStatus.textContent=`Visiting node ${step.current}`;
  }
  if(token!==dijkstraToken)return;
  const path=reconstructDijkstraPath(result.previous,start,end);
  const routeEdges=path.slice(1).map((node,i)=>path[i]+'-'+node);
  drawDijkstra(null,shown,routeEdges.concat(path));
  dijkstraDistance.textContent=Number.isFinite(result.distance[end])?String(result.distance[end]):'No route';
  dijkstraPath.textContent=path.length?path.join(' → '):'No route found';
  dijkstraStatus.textContent='Shortest paths found';dijkstraBusy=false;dijkstraRunButton.disabled=false;dijkstraPauseButton.disabled=true;
  dijkstraLast=result;
});
dijkstraPauseButton.addEventListener('click',()=>{
  if(!dijkstraBusy)return;
  dijkstraPaused=!dijkstraPaused;dijkstraPauseButton.textContent=dijkstraPaused?'▶ Resume':'Ⅱ Pause';
  dijkstraStatus.textContent=dijkstraPaused?'Paused':'Calculating shortest paths';
});
document.getElementById('dijkstraReset').addEventListener('click',()=>resetDijkstraDisplay('Graph reset'));
document.getElementById('dijkstraClear').addEventListener('click',()=>resetDijkstraDisplay('Result cleared'));
dijkstraStart.addEventListener('change',()=>resetDijkstraDisplay());
dijkstraEnd.addEventListener('change',()=>resetDijkstraDisplay());
drawDijkstra();


// Dynamic Programming Lab
const dpProblem=document.getElementById('dpProblem');
const dpFibInputs=document.getElementById('dpFibInputs');
const dpKnapsackInputs=document.getElementById('dpKnapsackInputs');
const dpLcsInputs=document.getElementById('dpLcsInputs');
const dpTableWrap=document.getElementById('dpTableWrap');
const dpStatus=document.getElementById('dpStatus');
const dpResult=document.getElementById('dpResult');
const dpCells=document.getElementById('dpCells');
const dpExplanation=document.getElementById('dpExplanation');
function dpTable(headers,rows){
  let out='<table class="dp-table"><thead><tr>'+headers.map(x=>`<th>${x}</th>`).join('')+'</tr></thead><tbody>';
  rows.forEach(row=>{out+='<tr>'+row.map((v,i)=>`<td${i===0?' class="row-head"':''}>${v}</td>`).join('')+'</tr>';});
  return out+'</tbody></table>';
}
function showDP(){
  const type=dpProblem.value;
  dpFibInputs.hidden=type!=='fib';dpKnapsackInputs.hidden=type!=='knapsack';dpLcsInputs.hidden=type!=='lcs';
  dpStatus.textContent='Ready to solve';dpResult.textContent='—';dpCells.textContent='—';
  dpTableWrap.innerHTML='<p class="dp-placeholder">Choose your inputs and click “Build DP Table”.</p>';
}
dpProblem.addEventListener('change',showDP);
document.getElementById('dpSolve').addEventListener('click',()=>{
  try{
    let headers=[],rows=[],count=0,result='',explain='';
    if(dpProblem.value==='fib'){
      const n=Number(document.getElementById('dpN').value);
      if(!Number.isInteger(n)||n<1||n>18)throw Error('Choose n between 1 and 18.');
      const a=[0,1];for(let i=2;i<=n;i++)a[i]=a[i-1]+a[i-2];
      headers=['Index',...a.map((_,i)=>i)];rows=[['F(n)',...a]];count=n+1;result=`F(${n}) = ${a[n]}`;
      explain='Base cases: F(0) = 0 and F(1) = 1. Every next cell is the sum of the two previous cells.';
    }else if(dpProblem.value==='knapsack'){
      const w=document.getElementById('dpWeights').value.split(',').map(x=>Number(x.trim()));
      const v=document.getElementById('dpValues').value.split(',').map(x=>Number(x.trim()));
      const cap=Number(document.getElementById('dpCapacity').value);
      if(!w.length||w.length!==v.length||w.some(x=>!Number.isInteger(x)||x<=0)||v.some(x=>!Number.isInteger(x)||x<0)||!Number.isInteger(cap)||cap<1||cap>30||w.length>8)throw Error('Use matching lists of up to 8 items; weights must be positive integers, values non-negative, and capacity 1–30.');
      const n=w.length,dp=Array.from({length:n+1},()=>Array(cap+1).fill(0));
      for(let i=1;i<=n;i++)for(let c=0;c<=cap;c++)dp[i][c]=w[i-1]<=c?Math.max(dp[i-1][c],v[i-1]+dp[i-1][c-w[i-1]]):dp[i-1][c];
      headers=['Items / Capacity',...Array.from({length:cap+1},(_,i)=>i)];rows=dp.map((r,i)=>[i===0?'None':`Item ${i}`,...r]);count=(n+1)*(cap+1);result=`Maximum value = ${dp[n][cap]}`;
      let c=cap,chosen=[];for(let i=n;i>0;i--)if(dp[i][c]!==dp[i-1][c]){chosen.push(i);c-=w[i-1];}
      explain=`Selected items: ${chosen.length?chosen.reverse().map(i=>`Item ${i} (weight ${w[i-1]}, value ${v[i-1]})`).join(', '):'None'}. Each cell chooses between skipping an item and taking it when it fits.`;
    }else{
      const a=document.getElementById('dpStringA').value.toUpperCase(),b=document.getElementById('dpStringB').value.toUpperCase();
      if(!a||!b||a.length>10||b.length>10)throw Error('Enter two strings with 1–10 characters each.');
      const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
      for(let i=1;i<=a.length;i++)for(let k=1;k<=b.length;k++)dp[i][k]=a[i-1]===b[k-1]?dp[i-1][k-1]+1:Math.max(dp[i-1][k],dp[i][k-1]);
      headers=['',...['–',...b.split('')]];rows=dp.map((r,i)=>[i===0?'–':a[i-1],...r]);count=(a.length+1)*(b.length+1);result=`LCS length = ${dp[a.length][b.length]}`;
      let i=a.length,k=b.length,seq=[];while(i>0&&k>0){if(a[i-1]===b[k-1]){seq.unshift(a[i-1]);i--;k--;}else if(dp[i-1][k]>=dp[i][k-1])i--;else k--;}
      explain=`One longest common subsequence: ${seq.join('')||'(empty)'}. Matching characters use the diagonal cell plus one; otherwise the table takes the larger value from above or left.`;
    }
    dpTableWrap.innerHTML=dpTable(headers,rows);dpResult.textContent=result;dpCells.textContent=String(count);dpExplanation.textContent=explain;dpStatus.textContent='DP table built';
  }catch(error){dpStatus.textContent='Check your inputs';dpResult.textContent='Input error';dpTableWrap.innerHTML=`<p class="dp-placeholder">${error.message}</p>`;dpCells.textContent='—';dpExplanation.textContent='Correct the inputs and build the table again.';}
});


// Recursion Lab
const recFunction=document.getElementById('recFunction');
const recN=document.getElementById('recN');
const recTree=document.getElementById('recTree');
const recStack=document.getElementById('recStack');
const recStatus=document.getElementById('recStatus');
const recResult=document.getElementById('recResult');
const recCalls=document.getElementById('recCalls');
const recStep=document.getElementById('recStep');
const recExplanation=document.getElementById('recExplanation');
const recPrev=document.getElementById('recPrev');
const recNext=document.getElementById('recNext');
const recReset=document.getElementById('recReset');
let recRoot=null,recEvents=[],recCurrent=-1,recNodeMap=new Map();
function makeRecNode(id,label){return {id,label,result:null,children:[]};}
function buildRecTree(type,n){
  let id=0,calls=0;
  function factorial(k){const node=makeRecNode(++id,`fact(${k})`);calls++;if(k<=1){node.result=1;return node;}const child=factorial(k-1);node.children=[child];node.result=k*child.result;return node;}
  function fibonacci(k){const node=makeRecNode(++id,`fib(${k})`);calls++;if(k<=1){node.result=k;return node;}const left=fibonacci(k-1),right=fibonacci(k-2);node.children=[left,right];node.result=left.result+right.result;return node;}
  const root=type==='factorial'?factorial(n):fibonacci(n);
  return {root,calls};
}
function collectRecEvents(node,path=[],events=[]){
  const nextPath=[...path,node];
  nextPath.slice(0,-1).forEach(parent=>{});
  node.children.forEach(child=>collectRecEvents(child,nextPath,events));
  events.push({node,path:nextPath});
  return events;
}
function renderRecNode(node){
  const children=node.children.length?`<div class="rec-children">${node.children.map(child=>`<div class="rec-branch">${renderRecNode(child)}</div>`).join('')}</div>`:'';
  return `<div class="rec-node" id="recNode${node.id}"><b>${node.label}</b><small>returns ${node.result}</small></div>${children}`;
}
function updateRecStep(index){
  if(!recRoot||!recEvents.length)return;
  recCurrent=Math.max(-1,Math.min(index,recEvents.length-1));
  recTree.querySelectorAll('.rec-node').forEach(el=>el.classList.remove('active','done'));
  if(recCurrent<0){recStack.innerHTML='<div class="rec-stack-empty">Press Next Step to begin.</div>';recStep.textContent=`0 / ${recEvents.length}`;recPrev.disabled=true;recNext.disabled=false;recStatus.textContent='Ready to step through';return;}
  const event=recEvents[recCurrent];
  event.path.forEach(node=>{const el=document.getElementById(`recNode${node.id}`);if(el)el.classList.add('active');});
  recEvents.slice(0,recCurrent).forEach(done=>{const el=document.getElementById(`recNode${done.node.id}`);if(el&&!event.path.some(n=>n.id===done.node.id))el.classList.add('done');});
  recStack.innerHTML=event.path.map(node=>`<div class="rec-stack-item">${node.label}</div>`).join('');
  recStep.textContent=`${recCurrent+1} / ${recEvents.length}`;
  recPrev.disabled=recCurrent===0;recNext.disabled=recCurrent===recEvents.length-1;
  recStatus.textContent=recCurrent===recEvents.length-1?'All calls returned':`Returning from ${event.node.label}`;
  recExplanation.textContent=`${event.node.label} has finished and returns ${event.node.result}. ${event.node.children.length?'Its parent call can now continue.':'This is a base case, so it returns immediately.'}`;
}
function buildRecursion(){
  const type=recFunction.value,n=Number(recN.value),max=type==='factorial'?7:6;
  if(!Number.isInteger(n)||n<0||n>max){recStatus.textContent=`Enter n from 0 to ${max}`;recExplanation.textContent=`For this visualizer, ${type==='factorial'?'factorial':'Fibonacci'} accepts n from 0 to ${max}.`;return;}
  const built=buildRecTree(type,n);recRoot=built.root;recEvents=collectRecEvents(recRoot);recCurrent=-1;
  recTree.innerHTML=renderRecNode(recRoot);recResult.textContent=String(recRoot.result);recCalls.textContent=String(built.calls);recStep.textContent=`0 / ${recEvents.length}`;
  recPrev.disabled=true;recNext.disabled=false;recReset.disabled=false;recStatus.textContent='Call tree built';
  recStack.innerHTML='<div class="rec-stack-empty">Press Next Step to begin.</div>';
  recExplanation.textContent='The full call tree is ready. Step through it to see calls finish from the deepest base cases back toward the first call.';
}
document.getElementById('recBuild').addEventListener('click',buildRecursion);
recFunction.addEventListener('change',()=>{recN.max=recFunction.value==='factorial'?'7':'6';if(Number(recN.value)>Number(recN.max))recN.value=recN.max;});
recNext.addEventListener('click',()=>updateRecStep(recCurrent+1));
recPrev.addEventListener('click',()=>updateRecStep(recCurrent-1));
recReset.addEventListener('click',()=>updateRecStep(-1));


/* Hash Table Lab — linear probing */
const HASH_SIZE=7;
const hashSlots=Array(HASH_SIZE).fill(null);
const hashGrid=document.getElementById('hashGrid');
const hashValue=document.getElementById('hashValue');
const hashStatus=document.getElementById('hashStatus');
const hashCount=document.getElementById('hashCount');
const hashIndex=document.getElementById('hashIndex');
const hashProbes=document.getElementById('hashProbes');
const hashLog=document.getElementById('hashLog');
function renderHashTable(highlight=-1,found=-1){
  hashGrid.innerHTML=hashSlots.map((value,index)=>{
    const state=value==='DELETED'?'deleted':value===null?'empty':'filled';
    const active=index===highlight?' probing':'';
    const matched=index===found?' matched':'';
    const display=value===null?'Empty':value==='DELETED'?'Deleted':String(value);
    return `<div class="hash-slot ${state}${active}${matched}"><span>INDEX ${index}</span><b>${display}</b></div>`;
  }).join('');
  const count=hashSlots.filter(v=>v!==null&&v!=='DELETED').length;
  hashCount.textContent=`${count} / ${HASH_SIZE}`;
}
function readHashKey(){
  const key=Number(hashValue.value);
  if(hashValue.value.trim()===''||!Number.isInteger(key)||key<0||key>999){hashStatus.textContent='Enter an integer from 0 to 999';hashLog.textContent='Please enter a valid non-negative integer from 0 to 999.';return null;}
  return key;
}
function hashInsertKey(){
  const key=readHashKey();if(key===null)return;
  const start=key%HASH_SIZE;let firstDeleted=-1;
  for(let step=0;step<HASH_SIZE;step++){
    const index=(start+step)%HASH_SIZE;const value=hashSlots[index];
    if(value===key){renderHashTable(index,index);hashIndex.textContent=String(start);hashProbes.textContent=String(step+1);hashStatus.textContent='Value already exists';hashLog.textContent=`${key} is already stored at index ${index}.`;return;}
    if(value==='DELETED'&&firstDeleted===-1)firstDeleted=index;
    if(value===null){const target=firstDeleted===-1?index:firstDeleted;hashSlots[target]=key;renderHashTable(target);hashIndex.textContent=String(start);hashProbes.textContent=String(step+1);hashStatus.textContent='Insert successful';hashLog.textContent=`Hash: ${key} % ${HASH_SIZE} = ${start}. ${target===start?'The home slot was empty.':`Collision handled: linear probing placed ${key} at index ${target}.`}`;return;}
  }
  if(firstDeleted!==-1){hashSlots[firstDeleted]=key;renderHashTable(firstDeleted);hashIndex.textContent=String(start);hashProbes.textContent=String(HASH_SIZE);hashStatus.textContent='Insert successful';hashLog.textContent=`All slots were checked; reused deleted slot ${firstDeleted}.`;return;}
  renderHashTable();hashIndex.textContent=String(start);hashProbes.textContent=String(HASH_SIZE);hashStatus.textContent='Table is full';hashLog.textContent='No empty or deleted slot is available. Clear a slot before inserting another value.';
}
function findHashKey(key){
  const start=key%HASH_SIZE;
  for(let step=0;step<HASH_SIZE;step++){const index=(start+step)%HASH_SIZE;const value=hashSlots[index];if(value===null)return {index:-1,probes:step+1,start};if(value===key)return {index,probes:step+1,start};}
  return {index:-1,probes:HASH_SIZE,start};
}
function hashSearchKey(){
  const key=readHashKey();if(key===null)return;const result=findHashKey(key);renderHashTable(result.index,result.index);hashIndex.textContent=String(result.start);hashProbes.textContent=String(result.probes);
  if(result.index>=0){hashStatus.textContent='Value found';hashLog.textContent=`Found ${key} at index ${result.index} after ${result.probes} probe(s).`;}else{hashStatus.textContent='Value not found';hashLog.textContent=`${key} is not in the table. Search stopped after ${result.probes} probe(s).`;}
}
function hashDeleteKey(){
  const key=readHashKey();if(key===null)return;const result=findHashKey(key);hashIndex.textContent=String(result.start);hashProbes.textContent=String(result.probes);
  if(result.index<0){renderHashTable();hashStatus.textContent='Value not found';hashLog.textContent=`Cannot delete ${key}: it is not in the table.`;return;}
  hashSlots[result.index]='DELETED';renderHashTable(result.index);hashStatus.textContent='Delete successful';hashLog.textContent=`Deleted ${key} from index ${result.index}. A tombstone keeps later searches working across this slot.`;
}
document.getElementById('hashInsert').addEventListener('click',hashInsertKey);
document.getElementById('hashSearch').addEventListener('click',hashSearchKey);
document.getElementById('hashDelete').addEventListener('click',hashDeleteKey);
document.getElementById('hashClear').addEventListener('click',()=>{hashSlots.fill(null);renderHashTable();hashIndex.textContent='—';hashProbes.textContent='—';hashStatus.textContent='Table cleared';hashLog.textContent='All slots are empty. Ready for new values.';});
hashValue.addEventListener('keydown',event=>{if(event.key==='Enter')hashInsertKey();});
renderHashTable();

// Heap Lab: array-backed binary heap with a tree view.
(()=>{
  const $=id=>document.getElementById(id);
  const type=$('heapType'), value=$('heapValue'), tree=$('heapTree');
  const status=$('heapStatus'), root=$('heapRoot'), count=$('heapCount'), array=$('heapArray'), log=$('heapLog');
  if(!type||!tree)return;
  let heap=[];
  const isHigher=(a,b)=>type.value==='min'?a<b:a>b;
  function swap(i,j){[heap[i],heap[j]]=[heap[j],heap[i]];}
  function siftUp(i){while(i>0){const p=Math.floor((i-1)/2);if(!isHigher(heap[i],heap[p]))break;swap(i,p);i=p;}}
  function siftDown(i){while(true){let best=i,l=2*i+1,r=2*i+2;if(l<heap.length&&isHigher(heap[l],heap[best]))best=l;if(r<heap.length&&isHigher(heap[r],heap[best]))best=r;if(best===i)break;swap(i,best);i=best;}}
  function render(){
    root.textContent=heap.length?heap[0]:'—';count.textContent=String(heap.length);array.textContent=heap.length?'[ '+heap.join(', ')+' ]':'[ ]';
    if(!heap.length){tree.innerHTML='<p class="dp-placeholder">The heap is empty. Insert a value or generate a random heap.</p>';return;}
    const levels=Math.ceil(Math.log2(heap.length+1));let html='';
    for(let d=0;d<levels;d++){const start=2**d-1,end=Math.min(2**(d+1)-1,heap.length);if(start>=heap.length)break;html+='<div class="heap-level">';for(let i=start;i<end;i++)html+=`<div class="heap-node ${i===0?'root':''}" title="Index ${i}">${heap[i]}<small>${i}</small></div>`;html+='</div>';}
    tree.innerHTML=html;
  }
  function readValue(){const n=Number(value.value);if(value.value.trim()===''||!Number.isInteger(n)||n< -999||n>999){status.textContent='Enter an integer from -999 to 999';log.textContent='Please enter a valid whole number between -999 and 999.';return null;}return n;}
  function insert(){const n=readValue();if(n===null)return;if(heap.length>=31){status.textContent='Heap is full';log.textContent='This visualizer is limited to 31 elements so the tree remains readable.';return;}heap.push(n);siftUp(heap.length-1);render();status.textContent='Insert successful';log.textContent=`Inserted ${n}. Sift up moved it until the ${type.value==='min'?'parent was smaller or equal':'parent was larger or equal'}.`;value.value='';}
  function removeRoot(){if(!heap.length){status.textContent='Heap is empty';log.textContent='There is no root value to remove.';return;}const removed=heap[0];const last=heap.pop();if(heap.length){heap[0]=last;siftDown(0);}render();status.textContent='Root removed';log.textContent=`Removed root ${removed}. The last element moved to the root, then sift down restored the heap property.`;}
  function buildRandom(){heap=[];for(let i=0;i<9;i++)heap.push(Math.floor(Math.random()*90)+10);for(let i=Math.floor(heap.length/2)-1;i>=0;i--)siftDown(i);render();status.textContent='Random heap generated';log.textContent=`Built a valid ${type.value==='min'?'Min':'Max'} Heap from nine random values using bottom-up heapify.`;}
  $('heapInsert').addEventListener('click',insert);$('heapRemove').addEventListener('click',removeRoot);$('heapBuild').addEventListener('click',buildRandom);$('heapClear').addEventListener('click',()=>{heap=[];render();status.textContent='Heap cleared';log.textContent='All values removed. The heap is empty.';});
  type.addEventListener('change',()=>{for(let i=Math.floor(heap.length/2)-1;i>=0;i--)siftDown(i);render();status.textContent='Heap type changed';log.textContent=`Rebuilt the values as a ${type.value==='min'?'Min':'Max'} Heap.`;});
  value.addEventListener('keydown',e=>{if(e.key==='Enter')insert();});render();
})();


// Practice Arena: output challenges checked against multiple built-in test cases.
(()=>{
  const $=id=>document.getElementById(id);
  const challenge=$('practiceChallenge');if(!challenge)return;
  const difficulty=$('practiceDifficulty'),status=$('practiceStatus');
  const scoreEl=$('practiceScore'),completedEl=$('practiceCompleted'),testsEl=$('practiceTests'),passedEl=$('practicePassed');
  const bank={
    bubble:{title:'Sort an array',description:'Return all numbers in ascending order. Think about repeatedly moving the largest unsorted value to the end.',hint:'Compare neighboring values and place smaller values before larger values. The final output is in ascending order.',cases:[{input:[5,2,8,1],output:'1,2,5,8'},{input:[9,4,4,2],output:'2,4,4,9'},{input:[-3,7,0],output:'-3,0,7'}]},
    binary:{title:'Binary search index',description:'The input array is sorted. Return the zero-based index of the target, or -1 if it is absent.',hint:'Check the middle value. If it is too small, continue in the right half; if too large, continue in the left half.',cases:[{input:[2,4,7,10,13],target:10,output:'3'},{input:[1,3,5,7,9],target:1,output:'0'},{input:[2,4,6,8],target:5,output:'-1'}]},
    linear:{title:'Linear search index',description:'Scan the array from left to right. Return the first index containing the target, or -1 if it is absent.',hint:'Start at index 0 and compare each value with the target. Stop at the first match.',cases:[{input:[8,3,6,3,9],target:3,output:'1'},{input:[4,6,8],target:8,output:'2'},{input:[5,7,9],target:2,output:'-1'}]},
    reverse:{title:'Reverse an array',description:'Return the array values in reverse order.',hint:'The last element becomes the first, and the first becomes the last.',cases:[{input:[3,6,9,12],output:'12,9,6,3'},{input:[1,2],output:'2,1'},{input:[7],output:'7'}]}
  };
  let score=0,completed=new Set();
  try{score=Number(localStorage.getItem('algoVersePracticeScore')||0);completed=new Set(JSON.parse(localStorage.getItem('algoVersePracticeCompleted')||'[]'));}catch(e){}
  function updateProgress(){scoreEl.textContent=String(score);completedEl.textContent=String(completed.size);}
  function normalize(s){return s.trim().replace(/\s+/g,'').replace(/,+$/,'');}
  function renderChallenge(){const c=bank[challenge.value];$('practiceTitle').textContent=c.title;$('practiceDescription').textContent=c.description;$('practiceLevel').textContent=difficulty.value.toUpperCase()+' CHALLENGE';$('practiceHint').hidden=true;$('practiceHint').textContent='Hint: '+c.hint;
    $('practiceCaseInputs').innerHTML=c.cases.map((t,i)=>`<label class="practice-case"><span><b>Test ${i+1}</b><small>${JSON.stringify(t.input)}${t.target!==undefined?' · target: '+t.target:''}</small></span><input type="text" data-case="${i}" placeholder="Expected output" autocomplete="off"></label>`).join('');
    testsEl.innerHTML='<p class="dp-placeholder">Enter an output for each case, then run the tests.</p>';passedEl.textContent='0 / 3 passed';status.textContent='Ready for your answers';
  }
  function check(){const c=bank[challenge.value],inputs=[...$('practiceCaseInputs').querySelectorAll('input[data-case]')];if(inputs.some(i=>!i.value.trim())){status.textContent='Complete all three answers first';const first=inputs.find(i=>!i.value.trim());if(first)first.focus();return;}
    let passed=0;const rows=c.cases.map((t,i)=>{const ok=normalize(inputs[i].value)===normalize(t.output);if(ok)passed++;return `<div class="practice-test ${ok?'pass':'fail'}"><span>Test ${i+1}: ${JSON.stringify(t.input)}${t.target!==undefined?' · target '+t.target:''}</span><b>${ok?'✓ PASSED':'✕ NOT PASSED'}</b></div>`;});
    testsEl.innerHTML=rows.join('');passedEl.textContent=passed+' / '+c.cases.length+' passed';
    if(passed===c.cases.length){status.textContent='All test cases passed!';if(!completed.has(challenge.value)){completed.add(challenge.value);score+=10;try{localStorage.setItem('algoVersePracticeScore',String(score));localStorage.setItem('algoVersePracticeCompleted',JSON.stringify([...completed]));}catch(e){}document.dispatchEvent(new Event('algoverse-progress'));updateProgress();}}
    else status.textContent=passed+' test case(s) passed — review your answers';
  }
  $('practiceCheck').addEventListener('click',check);
  $('practiceHintButton').addEventListener('click',()=>{$('practiceHint').hidden=false;});
  $('practiceNext').addEventListener('click',()=>{const keys=Object.keys(bank),i=keys.indexOf(challenge.value);challenge.value=keys[(i+1)%keys.length];renderChallenge();});
  challenge.addEventListener('change',renderChallenge);difficulty.addEventListener('change',()=>{$('practiceLevel').textContent=difficulty.value.toUpperCase()+' CHALLENGE';status.textContent='Difficulty changed';});
  updateProgress();renderChallenge();
})();


// Big O Complexity Analyzer: illustrative growth models, not runtime benchmarks.
(()=>{
  const $=id=>document.getElementById(id);
  const slider=$('complexityN'),focus=$('complexityFocus'),chart=$('complexityChart');
  if(!slider||!focus||!chart)return;
  const models=[
    {id:'constant',notation:'O(1)',name:'Constant',example:'Array index access',calc:n=>1,format:v=>'1'},
    {id:'logarithmic',notation:'O(log n)',name:'Logarithmic',example:'Binary search',calc:n=>Math.log2(n)+1,format:v=>v.toFixed(1)},
    {id:'linear',notation:'O(n)',name:'Linear',example:'Linear search',calc:n=>n,format:v=>Math.round(v).toLocaleString()},
    {id:'linearithmic',notation:'O(n log n)',name:'Linearithmic',example:'Merge sort (typical)',calc:n=>n*Math.log2(n),format:v=>Math.round(v).toLocaleString()},
    {id:'quadratic',notation:'O(n²)',name:'Quadratic',example:'Nested-loop comparison',calc:n=>n*n,format:v=>Math.round(v).toLocaleString()},
    {id:'exponential',notation:'O(2ⁿ)',name:'Exponential',example:'Brute-force subsets',calc:n=>2**n,format:v=>v.toExponential(2)}
  ];
  const descriptions={constant:'Constant time stays approximately the same as the input grows. Example: accessing an array element by its index.',logarithmic:'Logarithmic growth increases slowly. Binary search halves the remaining search range at each step.',linear:'Linear growth increases in proportion to the input size. A simple linear search may inspect every element.',linearithmic:'Linearithmic growth combines processing each level with a logarithmic number of levels. Merge sort is a common example.',quadratic:'Quadratic growth often comes from two nested loops over the input. Doubling n can make the operation count about four times larger.',exponential:'Exponential growth can become enormous very quickly. Brute-force subset exploration is a common example.'};
  function render(){
    const n=Number(slider.value),selected=focus.value;
    const values=models.map(m=>({...m,value:m.calc(n)}));
    const maxLog=Math.max(...values.map(x=>Math.log10(x.value+1)));
    $('complexityNText').textContent=n;$('complexityNValue').textContent=n;
    $('complexitySelected').textContent=selected==='all'?'All complexities':models.find(m=>m.id===selected).notation;
    chart.innerHTML=values.map(m=>{const width=Math.max(1,Math.log10(m.value+1)/maxLog*100);const muted=selected!=='all'&&selected!==m.id;return `<div class="complexity-bar-row ${selected===m.id?'is-focused':''} ${muted?'is-muted':''}"><span class="complexity-bar-label">${m.notation}</span><div class="complexity-track" role="img" aria-label="${m.notation}: ${m.format(m.value)} illustrative operations"><div class="complexity-fill" style="width:${width}%"></div></div><span class="complexity-bar-value">${m.format(m.value)}</span></div>`;}).join('');
    $('complexityRows').innerHTML=values.map(m=>`<tr class="${selected===m.id?'is-focused':''}"><td>${m.notation}</td><td>${m.name}</td><td>${m.format(m.value)}</td><td>${m.example}</td></tr>`).join('');
    $('complexityExplanation').innerHTML=selected==='all'?'<b>How to read this:</b> Big O describes how an algorithm’s resource use grows as input size increases. Compare the shapes, not just the current values. These are simplified operation-count models, not exact runtime measurements.':`<b>${models.find(m=>m.id===selected).notation} — ${models.find(m=>m.id===selected).name}:</b> ${descriptions[selected]} At n = ${n}, this model gives approximately ${models.find(m=>m.id===selected).format(models.find(m=>m.id===selected).calc(n))} operation(s).`;
    $('complexityStatus').textContent=`Showing growth for n = ${n}`;
  }
  slider.addEventListener('input',render);focus.addEventListener('change',render);render();
})();

// Algorithm Quiz & Knowledge Center (v14)
(()=>{
  const $=id=>document.getElementById(id);
  const topic=$('quizTopic'),difficulty=$('quizDifficulty'),options=$('quizOptions');
  if(!topic||!difficulty||!options)return;
  const questions=[
    {t:'sorting',d:'Beginner',q:'Which algorithm repeatedly compares adjacent elements?',o:['Bubble Sort','Binary Search','BFS','Dijkstra'],a:0,e:'Bubble Sort compares adjacent elements and swaps them when they are in the wrong order.'},
    {t:'sorting',d:'Beginner',q:'What is the main goal of a sorting algorithm?',o:['Find a path','Arrange values in an order','Remove duplicates only','Count graph nodes'],a:1,e:'Sorting arranges values according to an order, such as ascending or descending.'},
    {t:'searching',d:'Beginner',q:'Which search method checks items one by one?',o:['Binary Search','DFS','Linear Search','Merge Sort'],a:2,e:'Linear Search checks each item until it finds the target or reaches the end.'},
    {t:'structures',d:'Beginner',q:'Which principle does a stack follow?',o:['FIFO','LIFO','Sorted order','Random order'],a:1,e:'A stack follows Last In, First Out: the most recently added item is removed first.'},
    {t:'graphs',d:'Beginner',q:'Which data structure is commonly used by BFS?',o:['Queue','Heap','Hash table','Binary search tree'],a:0,e:'BFS uses a queue to process discovered nodes in level order.'},
    {t:'complexity',d:'Beginner',q:'What does O(1) describe?',o:['Linear growth','Quadratic growth','Constant growth','Exponential growth'],a:2,e:'O(1) means the operation count stays constant as input size grows.'},
    {t:'searching',d:'Intermediate',q:'What condition does standard Binary Search require?',o:['The array must be sorted','The array must contain unique values','The array must have even length','The array must be reversed'],a:0,e:'Binary Search eliminates half of the remaining range each step, which relies on sorted order.'},
    {t:'sorting',d:'Intermediate',q:'What is the typical time complexity of Merge Sort?',o:['O(n²)','O(n log n)','O(1)','O(2ⁿ)'],a:1,e:'Merge Sort divides the input into halves and merges sorted results, giving O(n log n) time.'},
    {t:'graphs',d:'Intermediate',q:'How does DFS explore a graph?',o:['Only by shortest distance','Level by level','It follows a path deeply before backtracking','It sorts all vertices'],a:2,e:'Depth-First Search explores as far as possible along a path before backtracking.'},
    {t:'structures',d:'Intermediate',q:'In a min heap, where is the smallest value stored?',o:['At a leaf','At the root','At the last array index','Anywhere'],a:1,e:'A min heap maintains the property that each parent is no greater than its children, so the minimum is at the root.'},
    {t:'recursion',d:'Intermediate',q:'Why does a recursive function need a base case?',o:['To sort its input','To stop the recursive calls','To increase memory','To create a loop'],a:1,e:'A base case provides a stopping condition so recursive calls can finish.'},
    {t:'complexity',d:'Intermediate',q:'Which complexity is commonly associated with two nested loops over n items?',o:['O(1)','O(log n)','O(n²)','O(n log n)'],a:2,e:'Two loops that each run about n times can perform about n × n operations.'},
    {t:'sorting',d:'Advanced',q:'What is the worst-case time complexity of Quick Sort with consistently poor pivots?',o:['O(n log n)','O(n²)','O(log n)','O(1)'],a:1,e:'If each partition leaves one side with almost all elements, the recursion becomes highly unbalanced and can take O(n²).'},
    {t:'structures',d:'Advanced',q:'What is a tombstone used for in open-addressed hash tables?',o:['To mark a deleted slot without breaking probe sequences','To store the largest key','To resize the table','To sort the keys'],a:0,e:'A tombstone records a deleted slot while allowing searches to continue along the probing sequence.'},
    {t:'graphs',d:'Advanced',q:'What does Dijkstra’s algorithm compute when edge weights are non-negative?',o:['A minimum spanning tree','Shortest path distances from a source','A topological ordering','All simple cycles'],a:1,e:'Dijkstra computes shortest-path distances from a source when edge weights are non-negative.'},
    {t:'recursion',d:'Advanced',q:'What is the key idea of dynamic programming?',o:['Repeat every calculation','Store and reuse subproblem results','Always use recursion only','Avoid arrays'],a:1,e:'Dynamic Programming avoids repeated work by storing results of overlapping subproblems.'},
    {t:'searching',d:'Advanced',q:'What is the time complexity of Binary Search on a sorted array?',o:['O(n²)','O(n)','O(log n)','O(2ⁿ)'],a:2,e:'Each comparison roughly halves the remaining search range, producing logarithmic time.'},
    {t:'complexity',d:'Advanced',q:'Which statement about Big O is most accurate?',o:['It gives exact milliseconds','It describes asymptotic growth','It measures code length','It is only used for memory'],a:1,e:'Big O describes an upper-bound style growth rate as input size increases; it does not give exact runtime.'}
  ];
  const names={sorting:'SORTING',searching:'SEARCHING',graphs:'GRAPHS',structures:'DATA STRUCTURES',complexity:'BIG O',recursion:'RECURSION & DP'};
  let pool=[],index=0,answered=0,correct=0,locked=false,current=null;
  function filtered(){return questions.filter(q=>(topic.value==='all'||q.t===topic.value)&&(difficulty.value==='all'||q.d===difficulty.value));}
  function updateScore(){ $('quizScore').textContent=`${correct} / ${answered}`;$('quizProgressText').textContent=`${answered} answered · ${correct} correct`;$('quizProgressFill').style.width=(pool.length?answered/pool.length*100:0)+'%'; }
  function render(){
    if(!pool.length){$('quizPrompt').textContent='No questions match these filters.';$('quizCategory').textContent='CHANGE YOUR FILTERS';$('quizCounter').textContent='0 QUESTIONS';options.innerHTML='';$('quizFeedback').textContent='Choose another topic or difficulty to continue.';$('quizNext').disabled=true;return;}
    current=pool[index];locked=false;$('quizCategory').textContent=`${names[current.t]} · ${current.d.toUpperCase()}`;$('quizCounter').textContent=`QUESTION ${index+1} OF ${pool.length}`;$('quizPrompt').textContent=current.q;
    options.innerHTML=current.o.map((v,i)=>`<button class="quiz-option" type="button" data-choice="${i}"><span>${String.fromCharCode(65+i)}</span>${v}</button>`).join('');
    $('quizFeedback').textContent='Select an option to check your understanding.';$('quizFeedback').className='quiz-feedback';$('quizNext').disabled=true;$('quizNext').textContent=index===pool.length-1?'Finish session':'Next question →';
    options.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>choose(Number(btn.dataset.choice))));
    $('quizStatus').textContent='Choose an answer';updateScore();
  }
  function choose(choice){if(locked)return;locked=true;answered++;const ok=choice===current.a;if(ok)correct++;options.querySelectorAll('button').forEach((b,i)=>{b.disabled=true;if(i===current.a)b.classList.add('correct');if(i===choice&&!ok)b.classList.add('incorrect');});$('quizFeedback').textContent=(ok?'Correct! ':'Not quite. ')+current.e;$('quizFeedback').classList.add(ok?'is-correct':'is-wrong');$('quizStatus').textContent=ok?'Answer correct':'Review the explanation';$('quizNext').disabled=false;try{localStorage.setItem('algoVerseQuizAnswered',String(Number(localStorage.getItem('algoVerseQuizAnswered')||0)+1));if(ok)localStorage.setItem('algoVerseQuizCorrect',String(Number(localStorage.getItem('algoVerseQuizCorrect')||0)+1));}catch(e){}document.dispatchEvent(new Event('algoverse-progress'));updateScore();}
  function reset(){pool=filtered();index=0;answered=0;correct=0;render();}
  $('quizNext').addEventListener('click',()=>{if(!locked)return;if(index<pool.length-1){index++;render();}else{$('quizPrompt').textContent='Session complete!';$('quizCategory').textContent='YOUR RESULT';$('quizCounter').textContent=`${correct} / ${answered} CORRECT`;$('quizOptions').innerHTML='';$('quizFeedback').textContent=`You answered ${correct} out of ${answered} questions correctly. Change a filter or reset to practise again.`;$('quizNext').disabled=true;$('quizStatus').textContent='Session finished';}});
  $('quizReset').addEventListener('click',reset);topic.addEventListener('change',reset);difficulty.addEventListener('change',reset);reset();
})();


/* Code Explanation Studio */
(() => {
  const $ = id => document.getElementById(id);
  const algorithm = $('studioAlgorithm');
  if (!algorithm) return;

  const definitions = {
    bubble: {
      name: 'BUBBLE SORT', time: 'O(n²)', space: 'O(1)',
      code: ['for i = 0 to n - 1','  for j = 0 to n - i - 2','    if A[j] > A[j + 1]','      swap A[j], A[j + 1]','return A'],
      build() {
        const a = [5, 3, 4, 1], steps = [];
        steps.push({line:1,a:[...a],active:[],done:[],ex:'Start with the unsorted array. The outer loop controls how many passes are made.'});
        for(let i=0;i<a.length-1;i++){
          for(let j=0;j<a.length-i-1;j++){
            steps.push({line:2,a:[...a],active:[j,j+1],done:[],ex:`Compare adjacent values ${a[j]} and ${a[j+1]}.`});
            if(a[j]>a[j+1]){
              steps.push({line:3,a:[...a],active:[j,j+1],done:[],ex:`${a[j]} is greater than ${a[j+1]}, so these values must swap.`});
              [a[j],a[j+1]]=[a[j+1],a[j]];
              steps.push({line:4,a:[...a],active:[j,j+1],done:[],ex:`Swap complete. The array is now ${a.join(', ')}.`});
            } else {
              steps.push({line:3,a:[...a],active:[j,j+1],done:[],ex:`${a[j]} is not greater than ${a[j+1]}, so no swap is needed.`});
            }
          }
          steps.push({line:2,a:[...a],active:[],done:Array.from({length:i+1},(_,k)=>a.length-1-k),ex:`Pass ${i+1} is complete. The largest remaining value has reached its final position.`});
        }
        steps.push({line:5,a:[...a],active:[],done:[0,1,2,3],ex:`The array is sorted: ${a.join(', ')}. Bubble Sort is complete.`});
        return steps;
      }
    },
    binary: {
      name: 'BINARY SEARCH', time: 'O(log n)', space: 'O(1)',
      code: ['low = 0; high = n - 1','while low <= high','  mid = floor((low + high) / 2)','  if A[mid] == target: return mid','  if A[mid] < target: low = mid + 1','  else: high = mid - 1','return not found'],
      build() {
        const a=[2,4,6,8,10,12],target=8,steps=[];let low=0,high=a.length-1;
        steps.push({line:1,a:[...a],active:[],done:[],ex:`Search for ${target} in a sorted array. Set low to the first index and high to the last index.`});
        while(low<=high){const mid=Math.floor((low+high)/2);steps.push({line:3,a:[...a],active:[mid],done:[],ex:`Calculate the middle index: floor((${low} + ${high}) / 2) = ${mid}. The middle value is ${a[mid]}.`});
          if(a[mid]===target){steps.push({line:4,a:[...a],active:[mid],done:[mid],ex:`The middle value equals ${target}. The target is found at index ${mid}.`});break;}
          if(a[mid]<target){steps.push({line:5,a:[...a],active:[mid],done:[],ex:`${a[mid]} is smaller than ${target}. Ignore the left half and move low to ${mid+1}.`});low=mid+1;}
          else{steps.push({line:6,a:[...a],active:[mid],done:[],ex:`${a[mid]} is greater than ${target}. Ignore the right half and move high to ${mid-1}.`});high=mid-1;}
        }
        steps.push({line:7,a:[...a],active:[3],done:[3],ex:`Search finished. Binary Search found ${target} at index 3. It works because the array is sorted.`});return steps;
      }
    },
    bfs: {
      name: 'BREADTH-FIRST SEARCH', time: 'O(V + E)', space: 'O(V)',
      code: ['create an empty queue Q','mark start as visited; enqueue it','while Q is not empty','  node = dequeue Q','  for each unvisited neighbor','    mark visited; enqueue neighbor'],
      build() {
        const graph={A:['B','C'],B:['A','D','E'],C:['A','F'],D:['B'],E:['B','F'],F:['C','E']};
        const q=['A'],seen=new Set(['A']),order=[],steps=[];
        steps.push({line:1,a:[...order],queue:[...q],active:['A'],ex:'Create an empty queue. BFS uses a queue to visit nodes in first-in, first-out order.'});
        steps.push({line:2,a:[...order],queue:[...q],active:['A'],ex:'Mark starting node A as visited and add it to the queue.'});
        while(q.length){steps.push({line:3,a:[...order],queue:[...q],active:[],ex:'The queue is not empty, so continue the traversal.'});const node=q.shift();order.push(node);steps.push({line:4,a:[...order],queue:[...q],active:[node],ex:`Remove ${node} from the front of the queue and visit it.`});
          for(const neighbor of graph[node]){if(!seen.has(neighbor)){seen.add(neighbor);q.push(neighbor);steps.push({line:6,a:[...order],queue:[...q],active:[neighbor],ex:`${neighbor} is an unvisited neighbor of ${node}. Mark it visited and add it to the queue.`});}}
          steps.push({line:5,a:[...order],queue:[...q],active:[node],ex:`Check the neighbors of ${node}. Already visited nodes are skipped.`});
        }
        steps.push({line:3,a:[...order],queue:[],active:[],ex:`The queue is empty. BFS is complete. Visit order: ${order.join(' → ')}.`});return steps;
      }
    }
  };
  let steps=[],index=0;
  function render(){
    const item=steps[index],def=definitions[algorithm.value];
    $('studioCodeName').textContent=def.name;$('studioTime').textContent=def.time;$('studioSpace').textContent=def.space;
    $('studioCode').innerHTML=def.code.map((line,i)=>`<span class="studio-line ${i+1===item.line?'active':''}">${String(i+1).padStart(2,'0')}  ${line.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</span>`).join('');
    const visual=$('studioVisual');
    if(algorithm.value==='bfs'){
      const nodes=['A','B','C','D','E','F'];visual.innerHTML=nodes.map(n=>`<span class="studio-value ${item.active.includes(n)?'active':''} ${item.a.includes(n)?'done':''}">${n}</span>`).join('')+`<div class="studio-visual-note">Visited: ${item.a.join(' → ')||'None'}<br>Queue: ${item.queue.join(' → ')||'Empty'}</div>`;
    } else {
      visual.innerHTML=item.a.map((v,i)=>`<span class="studio-value ${item.active.includes(i)?'active':''} ${item.done.includes(i)?'done':''}">${v}</span>`).join('')+`<div class="studio-visual-note">${algorithm.value==='binary'?'Target: 8 · Indexes: 0–5':'Array values · Highlighted cells are being compared or updated'}</div>`;
    }
    $('studioExplanation').textContent=item.ex;$('studioStepCount').textContent=`STEP ${index+1}`;$('studioProgressText').textContent=`Step ${index+1} of ${steps.length}`;
    const pct=Math.round((index+1)/steps.length*100);$('studioProgressPercent').textContent=pct+'%';$('studioProgressFill').style.width=pct+'%';
    $('studioPrev').disabled=index===0;$('studioNext').disabled=index===steps.length-1;$('studioStatus').textContent=index===steps.length-1?'Walkthrough complete':'Step-by-step mode';$('studioNext').textContent=index===steps.length-1?'Completed':'Next Step →';
  }
  function load(){steps=definitions[algorithm.value].build();index=0;render();}
  $('studioPrev').addEventListener('click',()=>{if(index>0){index--;render();}});
  $('studioNext').addEventListener('click',()=>{if(index<steps.length-1){index++;render();}});
  $('studioReset').addEventListener('click',()=>{index=0;render();});
  algorithm.addEventListener('change',load);load();
})();


// Algorithm Playground v16: custom array and graph experiments.
(()=>{
  const $=id=>document.getElementById(id);
  const operation=$('playArrayOperation');
  if(!operation)return;
  operation.addEventListener('change',()=>{$('playTargetWrap').hidden=operation.value!=='linear';});
  $('playArrayRun').addEventListener('click',()=>{
    const raw=$('playArrayInput').value.trim();
    const values=raw.split(',').map(v=>v.trim());
    if(!raw||values.length>20||values.some(v=>v===''||!/^[-+]?\d+$/.test(v))){$('playArrayStatus').textContent='Enter 1–20 valid integers';return;}
    let arr=values.map(Number);if(arr.some(n=>!Number.isSafeInteger(n))){$('playArrayStatus').textContent='Use safe integers only';return;}
    const original=arr.slice();let comparisons=0,result='Completed',highlight=-1;
    if(operation.value==='bubble'){
      for(let i=0;i<arr.length-1;i++)for(let j=0;j<arr.length-1-i;j++){comparisons++;if(arr[j]>arr[j+1]){const t=arr[j];arr[j]=arr[j+1];arr[j+1]=t;}}
      result='Sorted ascending';
    }else if(operation.value==='selection'){
      for(let i=0;i<arr.length-1;i++){let min=i;for(let j=i+1;j<arr.length;j++){comparisons++;if(arr[j]<arr[min])min=j;}if(min!==i){const t=arr[i];arr[i]=arr[min];arr[min]=t;}}
      result='Sorted ascending';
    }else{
      const target=Number($('playTarget').value);if($('playTarget').value.trim()===''||!Number.isSafeInteger(target)){$('playArrayStatus').textContent='Enter a valid integer target';return;}
      highlight=arr.indexOf(target);comparisons=highlight<0?arr.length:highlight+1;result=highlight<0?'Target not found':`Found at index ${highlight}`;
    }
    $('playArrayVisual').innerHTML=arr.map((v,i)=>`<span class="play-array-cell ${operation.value==='linear'&&i===highlight?'found':''}">${v}</span>`).join('');
    $('playComparisons').textContent=comparisons;$('playArrayResult').textContent=result;$('playArraySize').textContent=original.length;$('playArrayStatus').textContent='Experiment complete';
    $('playArrayNote').textContent=operation.value==='linear'?`Original array: [${original.join(', ')}]. Search checks from left to right; indexes start at 0.`:`Input: [${original.join(', ')}]. Output: [${arr.join(', ')}]. This playground reports comparisons, not elapsed runtime.`;
  });
  $('playGraphRun').addEventListener('click',()=>{
    const raw=$('playEdgesInput').value.trim(),start=$('playStartNode').value.trim().toUpperCase();
    if(!/^[A-Z]$/.test(start)){$('playGraphStatus').textContent='Start node must be one letter';return;}
    const graph={};let invalid=false;
    if(raw){for(const part of raw.split(',')){const m=part.trim().toUpperCase().match(/^([A-Z])-([A-Z])$/);if(!m){invalid=true;break;}const [,a,b]=m;if(!graph[a])graph[a]=[];if(!graph[b])graph[b]=[];if(!graph[a].includes(b))graph[a].push(b);if(!graph[b].includes(a))graph[b].push(a);}}
    if(invalid){$('playGraphStatus').textContent='Use connections like A-B, B-C';return;}
    if(!graph[start]){$('playGraphStatus').textContent='Start node is not in the graph';return;}
    Object.keys(graph).forEach(n=>graph[n].sort());const seen=new Set([start]),order=[];
    if($('playGraphOperation').value==='bfs'){const q=[start];while(q.length){const n=q.shift();order.push(n);graph[n].forEach(next=>{if(!seen.has(next)){seen.add(next);q.push(next);}});}}
    else{const stack=[start];while(stack.length){const n=stack.pop();if(seen.has(n)&&order.includes(n))continue;seen.add(n);order.push(n);[...graph[n]].reverse().forEach(next=>{if(!order.includes(next))stack.push(next);});}}
    $('playGraphNodes').innerHTML=Object.keys(graph).sort().map(n=>`<span class="play-node ${seen.has(n)?'visited':''}">${n}</span>`).join('');
    $('playGraphOrder').textContent=order.join(' → ');$('playGraphDetails').textContent=`Visited ${order.length} of ${Object.keys(graph).length} nodes · ${$('playGraphOperation').value.toUpperCase()}`;$('playGraphStatus').textContent='Traversal complete';
  });
})();


// Algorithm Performance Lab v17: compare sorting runtimes on identical inputs.
(()=>{
  const $=id=>document.getElementById(id);
  const size=$('perfSize');
  if(!size)return;
  const sizeText=$('perfSizeText'),status=$('perfStatus'),run=$('perfRun'),results=$('perfResults');
  size.addEventListener('input',()=>{sizeText.textContent=size.value;});
  const algorithms=[
    {name:'Bubble Sort',sort:a=>{for(let i=0;i<a.length-1;i++)for(let j=0;j<a.length-1-i;j++)if(a[j]>a[j+1]){const t=a[j];a[j]=a[j+1];a[j+1]=t;}}},
    {name:'Selection Sort',sort:a=>{for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++)if(a[j]<a[m])m=j;if(m!==i){const t=a[i];a[i]=a[m];a[m]=t;}}}},
    {name:'Insertion Sort',sort:a=>{for(let i=1;i<a.length;i++){const v=a[i];let j=i-1;while(j>=0&&a[j]>v){a[j+1]=a[j];j--;}a[j+1]=v;}}},
    {name:'Merge Sort',sort:a=>{const merge=(l,r)=>{const out=[];let i=0,j=0;while(i<l.length&&j<r.length)out.push(l[i]<=r[j]?l[i++]:r[j++]);return out.concat(l.slice(i),r.slice(j));};const ms=x=>x.length<2?x:merge(ms(x.slice(0,Math.floor(x.length/2))),ms(x.slice(Math.floor(x.length/2))));const sorted=ms(a);for(let i=0;i<a.length;i++)a[i]=sorted[i];}},
    {name:'Quick Sort',sort:a=>{const qs=(lo,hi)=>{let i=lo,j=hi,p=a[Math.floor((lo+hi)/2)];while(i<=j){while(a[i]<p)i++;while(a[j]>p)j--;if(i<=j){const t=a[i];a[i]=a[j];a[j]=t;i++;j--;}}if(lo<j)qs(lo,j);if(i<hi)qs(i,hi);};if(a.length>1)qs(0,a.length-1);}}
  ];
  const makeInput=n=>{const mode=$('perfOrder').value;const a=Array.from({length:n},()=>Math.floor(Math.random()*100000));if(mode==='sorted')a.sort((x,y)=>x-y);if(mode==='reverse')a.sort((x,y)=>y-x);return a;};
  run.addEventListener('click',()=>{
    const n=Number(size.value);const base=makeInput(n);const measured=[];run.disabled=true;status.textContent='Benchmark running…';results.innerHTML='<div class="performance-empty">Running algorithms on the same input. Please wait…</div>';
    // Defer work one frame so the status message can render before timing begins.
    requestAnimationFrame(()=>{
      try{
        for(const algorithm of algorithms){const copy=base.slice();const start=performance.now();algorithm.sort(copy);const elapsed=performance.now()-start;if(copy.some((v,i)=>i>0&&copy[i-1]>v))throw new Error(algorithm.name+' returned an unsorted array');measured.push({name:algorithm.name,ms:elapsed});}
        const max=Math.max(...measured.map(x=>x.ms),0.01);const fastest=measured.reduce((a,b)=>a.ms<=b.ms?a:b);
        results.innerHTML=measured.map(item=>`<div class="performance-row"><span class="performance-name">${item.name}</span><div class="performance-track"><div class="performance-bar" style="width:${Math.max(0.6,item.ms/max*100)}%"></div></div><span class="performance-time">${item.ms.toFixed(3)} ms</span></div>`).join('')+`<div class="performance-summary"><b>Fastest in this run: ${fastest.name}</b><br>Input size: ${n.toLocaleString()} · Order: ${$('perfOrder').selectedOptions[0].text}. All five outputs were checked for ascending order.</div>`;
        status.textContent='Benchmark complete';
      }catch(error){results.textContent='Benchmark could not be completed: '+error.message;status.textContent='Benchmark error';}
      finally{run.disabled=false;}
    });
  });
})();

// Code Snippet Library v18: searchable reference implementations in four languages.
(()=>{
  const $=id=>document.getElementById(id);
  const code=$('snippetCode');
  if(!code)return;
  const examples={
    bubble:{title:'Bubble Sort',complexity:'Time: O(n²) · Space: O(1)',description:'Repeatedly compare neighboring values and swap them when they are in the wrong order. A pass moves the largest remaining value to the end.',tags:'sorting adjacent swap array',code:{
      cpp:`#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid bubbleSort(vector<int>& a) {\n    for (int i = 0; i < (int)a.size() - 1; i++) {\n        for (int j = 0; j < (int)a.size() - 1 - i; j++) {\n            if (a[j] > a[j + 1]) {\n                swap(a[j], a[j + 1]);\n            }\n        }\n    }\n}`,
      java:`public static void bubbleSort(int[] a) {\n    for (int i = 0; i < a.length - 1; i++) {\n        for (int j = 0; j < a.length - 1 - i; j++) {\n            if (a[j] > a[j + 1]) {\n                int temp = a[j];\n                a[j] = a[j + 1];\n                a[j + 1] = temp;\n            }\n        }\n    }\n}`,
      python:`def bubble_sort(values):\n    a = values.copy()\n    for i in range(len(a) - 1):\n        for j in range(len(a) - 1 - i):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a`,
      javascript:`function bubbleSort(values) {\n  const a = [...values];\n  for (let i = 0; i < a.length - 1; i++) {\n    for (let j = 0; j < a.length - 1 - i; j++) {\n      if (a[j] > a[j + 1]) {\n        [a[j], a[j + 1]] = [a[j + 1], a[j]];\n      }\n    }\n  }\n  return a;\n}`}},
    binary:{title:'Binary Search',complexity:'Time: O(log n) · Space: O(1)',description:'Search a sorted array by repeatedly checking its middle element and discarding the half that cannot contain the target. The input must already be sorted.',tags:'search sorted array divide conquer',code:{
      cpp:`int binarySearch(const vector<int>& a, int target) {\n    int low = 0, high = (int)a.size() - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (a[mid] == target) return mid;\n        if (a[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}`,
      java:`static int binarySearch(int[] a, int target) {\n    int low = 0, high = a.length - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (a[mid] == target) return mid;\n        if (a[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}`,
      python:`def binary_search(values, target):\n    low, high = 0, len(values) - 1\n    while low <= high:\n        mid = low + (high - low) // 2\n        if values[mid] == target:\n            return mid\n        if values[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1`,
      javascript:`function binarySearch(values, target) {\n  let low = 0, high = values.length - 1;\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (values[mid] === target) return mid;\n    if (values[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`}},
    bfs:{title:'Breadth-First Search',complexity:'Time: O(V + E) · Space: O(V)',description:'BFS explores a graph level by level. A queue stores the next nodes to visit, and a visited set prevents processing a node more than once.',tags:'graph traversal queue shortest path',code:{
      cpp:`void bfs(const vector<vector<int>>& graph, int start) {\n    vector<bool> visited(graph.size(), false);\n    queue<int> q;\n    visited[start] = true;\n    q.push(start);\n    while (!q.empty()) {\n        int node = q.front();\n        q.pop();\n        cout << node << " ";\n        for (int next : graph[node]) {\n            if (!visited[next]) {\n                visited[next] = true;\n                q.push(next);\n            }\n        }\n    }\n}`,
      java:`static void bfs(List<List<Integer>> graph, int start) {\n    boolean[] visited = new boolean[graph.size()];\n    Queue<Integer> queue = new LinkedList<>();\n    visited[start] = true;\n    queue.add(start);\n    while (!queue.isEmpty()) {\n        int node = queue.remove();\n        System.out.print(node + " ");\n        for (int next : graph.get(node)) {\n            if (!visited[next]) {\n                visited[next] = true;\n                queue.add(next);\n            }\n        }\n    }\n}`,
      python:`from collections import deque\n\ndef bfs(graph, start):\n    visited = {start}\n    queue = deque([start])\n    order = []\n    while queue:\n        node = queue.popleft()\n        order.append(node)\n        for neighbor in graph[node]:\n            if neighbor not in visited:\n                visited.add(neighbor)\n                queue.append(neighbor)\n    return order`,
      javascript:`function bfs(graph, start) {\n  const visited = new Set([start]);\n  const queue = [start];\n  const order = [];\n  let head = 0;\n  while (head < queue.length) {\n    const node = queue[head++];\n    order.push(node);\n    for (const next of graph[node]) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push(next);\n      }\n    }\n  }\n  return order;\n}`}},
    factorial:{title:'Factorial Recursion',complexity:'Time: O(n) · Space: O(n)',description:'The function calls itself with a smaller value until it reaches the base case. This example assumes a non-negative integer input.',tags:'recursion call stack factorial',code:{
      cpp:`long long factorial(int n) {\n    if (n < 0) return -1; // invalid input\n    if (n <= 1) return 1; // base case\n    return n * factorial(n - 1);\n}`,
      java:`static long factorial(int n) {\n    if (n < 0) {\n        throw new IllegalArgumentException("n must be non-negative");\n    }\n    if (n <= 1) return 1; // base case\n    return n * factorial(n - 1);\n}`,
      python:`def factorial(n):\n    if n < 0:\n        raise ValueError("n must be non-negative")\n    if n <= 1:  # base case\n        return 1\n    return n * factorial(n - 1)`,
      javascript:`function factorial(n) {\n  if (!Number.isInteger(n) || n < 0) {\n    throw new Error("n must be a non-negative integer");\n  }\n  if (n <= 1) return 1; // base case\n  return n * factorial(n - 1);\n}`}}
  };
  const topic=$('snippetTopic'),language=$('snippetLanguage'),search=$('snippetSearch'),title=$('snippetTitle'),complexity=$('snippetComplexity'),description=$('snippetDescription'),count=$('snippetCount'),copy=$('snippetCopy');
  const render=()=>{
    const query=search.value.trim().toLowerCase();
    const matches=Object.entries(examples).filter(([key,item])=>(topic.value==='all'||topic.value===key)&&(!query||(item.title+' '+item.description+' '+item.tags).toLowerCase().includes(query)));
    count.textContent=matches.length+' example'+(matches.length===1?'':'s')+' found';
    if(!matches.length){title.textContent='No matching example';complexity.textContent='Try another search';description.textContent='No snippet matches the current filters. Clear the search or choose another algorithm.';code.textContent='';copy.disabled=true;return;}
    const [key,item]=matches[0];title.textContent=item.title;complexity.textContent=item.complexity;description.textContent=item.description;code.textContent=item.code[language.value];copy.disabled=false;
    code.dataset.topic=key;code.dataset.language=language.value;
  };
  [topic,language].forEach(el=>el.addEventListener('change',render));search.addEventListener('input',render);
  copy.addEventListener('click',async()=>{
    const value=code.textContent;if(!value)return;
    try{await navigator.clipboard.writeText(value);copy.textContent='Copied!';}
    catch(error){const area=document.createElement('textarea');area.value=value;area.style.position='fixed';area.style.opacity='0';document.body.appendChild(area);area.select();const ok=document.execCommand('copy');area.remove();copy.textContent=ok?'Copied!':'Select code to copy';}
    setTimeout(()=>{copy.textContent='Copy code';},1400);
  });
  render();
})();


/* User Dashboard v19 */
(()=>{
  const $=id=>document.getElementById(id);
  const root=$('dashboard');if(!root)return;
  const read=(key,fallback)=>{try{const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value);}catch(e){return fallback;}};
  function render(){
    const points=Number(localStorage.getItem('algoVersePracticeScore')||0);
    const completed=read('algoVersePracticeCompleted',[]);
    const answered=Number(localStorage.getItem('algoVerseQuizAnswered')||0);
    const correct=Number(localStorage.getItem('algoVerseQuizCorrect')||0);
    const accuracy=answered?Math.round(correct/answered*100):0;
    $('dashPoints').textContent=points;$('dashChallenges').textContent=Array.isArray(completed)?completed.length:0;
    $('dashAnswered').textContent=answered;$('dashAccuracy').textContent=accuracy+'%';$('dashCorrect').textContent=correct+' correct answers';
    $('dashPracticeText').textContent=(Array.isArray(completed)?completed.length:0)+' completed';
    $('dashPracticeFill').style.width=Math.min(100,(Array.isArray(completed)?completed.length:0)/4*100)+'%';
    $('dashQuizText').textContent=accuracy+'%';$('dashQuizFill').style.width=accuracy+'%';
    $('dashMessage').textContent=answered||points?'You are making progress. Keep practising and reviewing explanations to strengthen your understanding.':'Complete a practice challenge or answer quiz questions to start building your progress.';
    $('dashStatus').textContent='Updated just now';
  }
  $('dashRefresh').addEventListener('click',render);
  window.addEventListener('storage',render);
  document.addEventListener('algoverse-progress',render);
  render();
})();


// Theme System v20: remember the visitor's preferred appearance.
(()=>{
  const button=document.getElementById('themeToggle');
  if(!button)return;
  const key='algoVerseTheme';
  const apply=theme=>{
    const light=theme==='light';
    document.body.classList.toggle('light-theme',light);
    button.textContent=light?'☾ Dark':'☀ Light';
    button.setAttribute('aria-pressed',String(light));
    button.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');
  };
  let saved='light';
  try{saved=localStorage.getItem(key)||'light';}catch(error){}
  apply(saved==='dark'?'dark':'light');
  button.addEventListener('click',()=>{
    const next=document.body.classList.contains('light-theme')?'dark':'light';
    apply(next);
    try{localStorage.setItem(key,next);}catch(error){}
  });
})();


// Customizable User Settings v21. Preferences are stored on this browser only.
(()=>{
  const $=id=>document.getElementById(id);
  const controls={algorithm:$('settingAlgorithm'),size:$('settingArraySize'),speed:$('settingSpeed'),reduced:$('settingReducedMotion')};
  if(!controls.algorithm||!controls.size||!controls.speed||!controls.reduced)return;
  const key='algoVersePreferences';
  const defaults={algorithm:'bubble',size:18,speed:3,reducedMotion:false};
  const validAlgorithm=value=>['bubble','selection','insertion','merge','quick'].includes(value)?value:defaults.algorithm;
  const clamp=(value,min,max,fallback)=>{const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback;};
  const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem(key)||'{}')};}catch(error){return {...defaults};}};
  const status=$('settingsStatus');
  function updateLabels(){ $('settingArrayOutput').textContent=controls.size.value; $('settingSpeedOutput').textContent=controls.speed.value+'×'; }
  function fillForm(p){controls.algorithm.value=validAlgorithm(p.algorithm);controls.size.value=clamp(p.size,8,35,18);controls.speed.value=clamp(p.speed,1,5,3);controls.reduced.checked=Boolean(p.reducedMotion);updateLabels();}
  function apply(p){
    const algorithm=$('algorithm'),size=$('arraySize'),speed=$('speed');
    if(algorithm)algorithm.value=validAlgorithm(p.algorithm);
    if(size){size.value=clamp(p.size,8,35,18);size.dispatchEvent(new Event('input',{bubbles:true}));}
    if(speed){speed.value=clamp(p.speed,1,5,3);speed.dispatchEvent(new Event('input',{bubbles:true}));}
    document.body.classList.toggle('reduce-motion',Boolean(p.reducedMotion)||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches));
    document.documentElement.style.scrollBehavior=p.reducedMotion?'auto':'';
  }
  function current(){return {algorithm:validAlgorithm(controls.algorithm.value),size:clamp(controls.size.value,8,35,18),speed:clamp(controls.speed.value,1,5,3),reducedMotion:controls.reduced.checked};}
  const saved=read();fillForm(saved);apply(saved);
  controls.size.addEventListener('input',updateLabels);controls.speed.addEventListener('input',updateLabels);
  $('saveSettings').addEventListener('click',()=>{const p=current();try{localStorage.setItem(key,JSON.stringify(p));status.textContent='Preferences saved on this browser.';}catch(error){status.textContent='Could not save preferences. Browser storage may be unavailable.';}apply(p);});
  $('resetSettings').addEventListener('click',()=>{fillForm(defaults);apply(defaults);try{localStorage.removeItem(key);status.textContent='Preferences reset to defaults.';}catch(error){status.textContent='Defaults applied, but browser storage could not be updated.';}});
})();


// Accessibility v22: provide a consistent reduced-motion preference and keyboard-safe menu behavior.
(()=>{
  const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  if(reduceMotion){
    const sync=()=>{
      let userPref=false;
      try{userPref=Boolean(JSON.parse(localStorage.getItem('algoVersePreferences')||'{}').reducedMotion);}catch(error){}
      document.body.classList.toggle('reduce-motion',userPref||reduceMotion.matches);
    };
    sync();
    if(typeof reduceMotion.addEventListener==='function')reduceMotion.addEventListener('change',sync);
    else if(typeof reduceMotion.addListener==='function')reduceMotion.addListener(sync);
  }
})();


// Automated Testing Lab v25: small reference implementations with deterministic checks.
(()=>{
  const $=id=>document.getElementById(id);
  const runButton=$('runTests'),results=$('testResults');
  if(!runButton||!results)return;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const bubble=a=>{a=[...a];for(let i=0;i<a.length;i++)for(let k=0;k<a.length-i-1;k++)if(a[k]>a[k+1])[a[k],a[k+1]]=[a[k+1],a[k]];return a;};
  const selection=a=>{a=[...a];for(let i=0;i<a.length;i++){let m=i;for(let k=i+1;k<a.length;k++)if(a[k]<a[m])m=k;[a[i],a[m]]=[a[m],a[i]];}return a;};
  const insertion=a=>{a=[...a];for(let i=1;i<a.length;i++){const v=a[i];let k=i-1;while(k>=0&&a[k]>v){a[k+1]=a[k];k--;}a[k+1]=v;}return a;};
  const merge=a=>{if(a.length<2)return [...a];const m=Math.floor(a.length/2);const l=merge(a.slice(0,m)),r=merge(a.slice(m)),out=[];while(l.length&&r.length)out.push(l[0]<=r[0]?l.shift():r.shift());return out.concat(l,r);};
  const quick=a=>{if(a.length<2)return [...a];const pivot=a[Math.floor(a.length/2)],lo=a.filter((v,i)=>v<pivot),eq=a.filter(v=>v===pivot),hi=a.filter(v=>v>pivot);return quick(lo).concat(eq,quick(hi));};
  const linear=(a,t)=>a.findIndex(v=>v===t);
  const binary=(a,t)=>{let l=0,r=a.length-1;while(l<=r){const m=Math.floor((l+r)/2);if(a[m]===t)return m;if(a[m]<t)l=m+1;else r=m-1;}return -1;};
  const bfs=(g,start)=>{const q=[start],seen=new Set([start]),out=[];while(q.length){const n=q.shift();out.push(n);(g[n]||[]).forEach(v=>{if(!seen.has(v)){seen.add(v);q.push(v);}});}return out;};
  const dfs=(g,start)=>{const seen=new Set(),out=[];function visit(n){if(seen.has(n))return;seen.add(n);out.push(n);(g[n]||[]).forEach(visit);}visit(start);return out;};
  const factorial=n=>n<=1?1:n*factorial(n-1);
  const fibonacci=n=>n<=1?n:fibonacci(n-1)+fibonacci(n-2);
  const bstInorder=root=>root?bstInorder(root.left).concat(root.value,bstInorder(root.right)):[];
  const cases=[
    ...[['Bubble Sort sorts mixed values',()=>same(bubble([5,1,4,2,8]),[1,2,4,5,8])],['Bubble Sort handles duplicates',()=>same(bubble([3,1,3,2]),[1,2,3,3])],['Selection Sort handles negative values',()=>same(selection([0,-4,7,2]),[-4,0,2,7])],['Insertion Sort handles an empty array',()=>same(insertion([]),[])],['Merge Sort handles repeated values',()=>same(merge([4,2,4,1,2]),[1,2,2,4,4])],['Quick Sort handles an already sorted array',()=>same(quick([1,2,3,4]),[1,2,3,4])]].map(([name,fn])=>({category:'sorting',name,detail:'Expected sorted output for the supplied input.',run:fn})),
    {category:'searching',name:'Linear Search finds a present target',detail:'Find 7 in [3, 7, 9].',run:()=>linear([3,7,9],7)===1},
    {category:'searching',name:'Linear Search reports a missing target',detail:'Return -1 when 5 is absent.',run:()=>linear([1,3,7],5)===-1},
    {category:'searching',name:'Binary Search finds a middle target',detail:'Find 8 in [2,4,6,8,10].',run:()=>binary([2,4,6,8,10],8)===3},
    {category:'searching',name:'Binary Search reports a missing target',detail:'Return -1 when 9 is absent.',run:()=>binary([2,4,6,8,10],9)===-1},
    {category:'graphs',name:'BFS visits nodes level by level',detail:'Check traversal order from A.',run:()=>same(bfs({A:['B','C'],B:['D'],C:['E'],D:[],E:[]},'A'),['A','B','C','D','E'])},
    {category:'graphs',name:'DFS follows the first available branch',detail:'Check depth-first traversal order from A.',run:()=>same(dfs({A:['B','C'],B:['D'],C:['E'],D:[],E:[]},'A'),['A','B','D','C','E'])},
    {category:'recursion',name:'Factorial base case',detail:'factorial(0) should equal 1.',run:()=>factorial(0)===1},
    {category:'recursion',name:'Factorial recursive result',detail:'factorial(5) should equal 120.',run:()=>factorial(5)===120},
    {category:'recursion',name:'Fibonacci base case',detail:'fibonacci(1) should equal 1.',run:()=>fibonacci(1)===1},
    {category:'recursion',name:'Fibonacci recursive result',detail:'fibonacci(8) should equal 21.',run:()=>fibonacci(8)===21},
    {category:'structures',name:'BST inorder traversal is sorted',detail:'Visit a sample BST in ascending order.',run:()=>same(bstInorder({value:4,left:{value:2,left:{value:1},right:{value:3}},right:{value:6,left:{value:5},right:{value:7}}}),[1,2,3,4,5,6,7])}
  ];
  function render(items){
    results.replaceChildren();
    if(!items.length){const empty=document.createElement('div');empty.className='test-empty';empty.textContent='No tests in this category.';results.append(empty);return;}
    items.forEach(item=>{const row=document.createElement('article');row.className='test-result '+(item.ok?'pass':'fail');const icon=document.createElement('span');icon.className='test-icon';icon.textContent=item.ok?'✓':'✕';const body=document.createElement('div');const title=document.createElement('b');title.textContent=item.name;const detail=document.createElement('small');detail.textContent=item.detail;body.append(title,detail);const state=document.createElement('span');state.className='test-state';state.textContent=item.ok?'PASS':'FAIL';row.append(icon,body,state);results.append(row);});
  }
  function clear(){['testTotal','testPassed','testFailed'].forEach(id=>$(id).textContent='0');$('testDuration').textContent='—';$('testProgressFill').style.width='0%';$('testStatus').textContent='Results cleared. Ready to run tests.';results.innerHTML='<div class="test-empty">Your test results will appear here.</div>';}
  runButton.addEventListener('click',()=>{
    const category=$('testCategory').value,selected=cases.filter(test=>category==='all'||test.category===category),start=performance.now();
    const checked=selected.map(test=>{try{return {...test,ok:Boolean(test.run())};}catch(error){return {...test,ok:false,detail:test.detail+' Error: '+error.message};}});
    const duration=performance.now()-start,passed=checked.filter(test=>test.ok).length,failed=checked.length-passed;
    $('testTotal').textContent=checked.length;$('testPassed').textContent=passed;$('testFailed').textContent=failed;$('testDuration').textContent=duration.toFixed(2)+' ms';$('testProgressFill').style.width=(checked.length?passed/checked.length*100:0)+'%';$('testStatus').textContent=failed===0?'All selected tests passed. Great work!':failed+' test(s) need attention.';
    render(checked);
  });
  $('clearTestResults').addEventListener('click',clear);
})();


// Algorithm Roadmap v26: save milestone completion locally in this browser.
(()=>{
  const boxes=[...document.querySelectorAll('[data-roadmap]')];
  const key='algoVerseRoadmapProgress';
  const text=document.getElementById('roadmapProgressText');
  const percent=document.getElementById('roadmapPercent');
  const fill=document.getElementById('roadmapProgressFill');
  const bar=document.getElementById('roadmapProgress');
  const reset=document.getElementById('resetRoadmap');
  if(!boxes.length||!text||!percent||!fill||!bar||!reset)return;
  function read(){try{const value=JSON.parse(localStorage.getItem(key)||'{}');return value&&typeof value==='object'?value:{};}catch(error){return {};}}
  function update(save=true){
    const done=boxes.filter(box=>box.checked).length;
    const total=boxes.length;
    const rate=total?Math.round(done/total*100):0;
    text.textContent=done+' of '+total+' milestones completed';
    percent.textContent=rate+'%';
    fill.style.width=rate+'%';
    bar.setAttribute('aria-valuenow',String(rate));
    boxes.forEach(box=>box.closest('.roadmap-item')?.classList.toggle('completed',box.checked));
    if(save){const state={};boxes.forEach(box=>state[box.dataset.roadmap]=box.checked);try{localStorage.setItem(key,JSON.stringify(state));}catch(error){text.textContent=done+' of '+total+' completed (could not save in this browser)';}}
  }
  const saved=read();boxes.forEach(box=>{box.checked=saved[box.dataset.roadmap]===true;box.addEventListener('change',()=>update(true));});
  reset.addEventListener('click',()=>{boxes.forEach(box=>box.checked=false);try{localStorage.removeItem(key);}catch(error){}update(false);text.textContent='Progress reset. Start with the Foundation phase.';});
  update(false);
})();

// Algorithm Comparison Lab v27: compare two sorting implementations on identical input.
(()=>{
  const $=id=>document.getElementById(id);
  const run=$('runCompare');
  if(!run)return;
  const labels={bubble:'Bubble Sort',selection:'Selection Sort',insertion:'Insertion Sort',merge:'Merge Sort',quick:'Quick Sort'};
  const complexity={bubble:'Time: O(n²) · Space: O(1)',selection:'Time: O(n²) · Space: O(1)',insertion:'Time: O(n²) · Space: O(1)',merge:'Time: O(n log n) · Space: O(n)',quick:'Time: O(n log n) average · Space: O(log n) average'};
  function execute(kind,input){
    const a=[...input];let comparisons=0,writes=0;
    const cmp=(x,y)=>{comparisons++;return x-y;};
    if(kind==='bubble'){
      for(let i=0;i<a.length-1;i++){let changed=false;for(let j=0;j<a.length-i-1;j++)if(cmp(a[j],a[j+1])>0){[a[j],a[j+1]]=[a[j+1],a[j]];writes+=2;changed=true;}if(!changed)break;}
    }else if(kind==='selection'){
      for(let i=0;i<a.length-1;i++){let min=i;for(let j=i+1;j<a.length;j++)if(cmp(a[j],a[min])<0)min=j;if(min!==i){[a[i],a[min]]=[a[min],a[i]];writes+=2;}}
    }else if(kind==='insertion'){
      for(let i=1;i<a.length;i++){const value=a[i];let j=i-1;while(j>=0&&cmp(a[j],value)>0){a[j+1]=a[j];writes++;j--;}a[j+1]=value;writes++;}
    }else if(kind==='merge'){
      function sort(list){if(list.length<2)return list;const mid=Math.floor(list.length/2),left=sort(list.slice(0,mid)),right=sort(list.slice(mid)),out=[];let i=0,j=0;while(i<left.length&&j<right.length)out.push(cmp(left[i],right[j])<=0?left[i++]:right[j++]);while(i<left.length)out.push(left[i++]);while(j<right.length)out.push(right[j++]);writes+=out.length;return out;}
      return finish(sort(a));
    }else if(kind==='quick'){
      function sort(list){if(list.length<2)return list;const pivot=list[Math.floor(list.length/2)],low=[],equal=[],high=[];for(const value of list){const order=cmp(value,pivot);if(order<0)low.push(value);else if(order>0)high.push(value);else equal.push(value);}return sort(low).concat(equal,sort(high));}
      const sorted=sort(a);writes=sorted.length;return finish(sorted);
    }
    return finish(a);
    function finish(sorted){return {sorted,comparisons,writes};}
  }
  function inputValues(){
    const custom=$('compareCustom').value.trim();
    if(custom){const parts=custom.split(',').map(value=>value.trim());if(parts.some(value=>value===''||!/^[-+]?\d+$/.test(value)))throw new Error('Enter whole numbers separated by commas.');if(parts.length<2||parts.length>500)throw new Error('Custom input must contain between 2 and 500 integers.');const values=parts.map(Number);if(values.some(value=>!Number.isSafeInteger(value)))throw new Error('Use integers within the JavaScript safe integer range.');return values;}
    const size=Number($('compareSize').value),pattern=$('comparePattern').value;
    const values=Array.from({length:size},()=>Math.floor(Math.random()*1000));
    if(pattern==='sorted')values.sort((a,b)=>a-b);else if(pattern==='reverse')values.sort((a,b)=>b-a);
    return values;
  }
  const fmt=value=>new Intl.NumberFormat().format(value);
  function display(prefix,kind,result,elapsed){
    $('compareName'+prefix).textContent=labels[kind];
    $('compare'+prefix+'Comparisons').textContent=fmt(result.comparisons);
    $('compare'+prefix+'Writes').textContent=fmt(result.writes);
    $('compare'+prefix+'Time').textContent=elapsed.toFixed(3)+' ms';
    $('compare'+prefix+'Complexity').textContent=complexity[kind];
  }
  run.addEventListener('click',()=>{
    try{
      const input=inputValues(),first=$('compareFirst').value,second=$('compareSecond').value;
      $('compareStatus').textContent='Running both algorithms on the same '+input.length+' values…';
      // Warm-up calls reduce first-run JIT effects; displayed metrics use a separate timed run.
      execute(first,input);execute(second,input);
      let start=performance.now(),a=execute(first,input),timeA=performance.now()-start;
      start=performance.now();let b=execute(second,input),timeB=performance.now()-start;
      const expected=[...input].sort((x,y)=>x-y),validA=JSON.stringify(a.sorted)===JSON.stringify(expected),validB=JSON.stringify(b.sorted)===JSON.stringify(expected);
      display('A',first,a,timeA);display('B',second,b,timeB);
      if(!validA||!validB)throw new Error('A sorting result failed validation. Please report this issue.');
      const fewer=a.comparisons===b.comparisons?'Both used the same number of comparisons.':(a.comparisons<b.comparisons?labels[first]:labels[second])+' used fewer comparisons.';
      const faster=timeA===timeB?'Their measured times were effectively tied.':(timeA<timeB?labels[first]:labels[second])+' was faster in this run.';
      $('compareVerdict').textContent=fewer+' '+faster+' Both outputs passed sorted-order validation.';
      $('compareStatus').textContent='Comparison complete · '+input.length+' input values · both outputs validated.';
      try{localStorage.setItem('algoVerseLastComparison',JSON.stringify({date:new Date().toISOString(),input,first:{key:first,name:labels[first],comparisons:a.comparisons,writes:a.writes,timeMs:Number(timeA.toFixed(4)),complexity:complexity[first]},second:{key:second,name:labels[second],comparisons:b.comparisons,writes:b.writes,timeMs:Number(timeB.toFixed(4)),complexity:complexity[second]},validated:true}));}catch(storageError){}
      document.dispatchEvent(new Event('algoverse-comparison-saved'));
    }catch(error){$('compareStatus').textContent=error.message;}
  });
  $('compareFirst').addEventListener('change',()=>{$('compareNameA').textContent=labels[$('compareFirst').value];$('compareAComplexity').textContent=complexity[$('compareFirst').value];});
  $('compareSecond').addEventListener('change',()=>{$('compareNameB').textContent=labels[$('compareSecond').value];$('compareBComplexity').textContent=complexity[$('compareSecond').value];});
})();


// Export Center: downloads browser-local learning data without sending it anywhere.
(()=>{
  const $=id=>document.getElementById(id);
  const safeRead=(key,fallback)=>{try{const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value);}catch(error){return fallback;}};
  const roadmap=()=>Array.from(document.querySelectorAll('[data-roadmap]')).map(box=>({milestone:box.dataset.roadmap,completed:Boolean(box.checked)}));
  const download=(filename,content,type)=>{
    const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const link=document.createElement('a');
    link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const state=$('exportStatus'),compareState=$('exportCompareState');
  function updateComparisonState(){const report=safeRead('algoVerseLastComparison',null);compareState.textContent=report&&report.validated?'Latest comparison available · '+report.input.length+' values · '+new Date(report.date).toLocaleString():'No comparison report saved yet.';}
  $('exportProgress').addEventListener('click',()=>{
    const answered=Number(localStorage.getItem('algoVerseQuizAnswered')||0),correct=Number(localStorage.getItem('algoVerseQuizCorrect')||0);
    const report={title:'AlgoVerse Learning Progress Report',exportedAt:new Date().toISOString(),storageNote:'This report contains data saved in this browser only.',practice:{points:Number(localStorage.getItem('algoVersePracticeScore')||0),completedChallenges:safeRead('algoVersePracticeCompleted',[])},quiz:{questionsAnswered:answered,correctAnswers:correct,accuracyPercent:answered?Number((correct/answered*100).toFixed(1)):0},roadmap:{milestones:roadmap()},preferences:safeRead('algoVersePreferences',{}),theme:localStorage.getItem('algoVerseTheme')||'dark'};
    download('algoverse-learning-progress.json',JSON.stringify(report,null,2),'application/json');state.textContent='Learning progress report downloaded.';
  });
  $('exportComparison').addEventListener('click',()=>{
    const report=safeRead('algoVerseLastComparison',null);
    if(!report||!report.validated){state.textContent='Run a successful comparison in Compare Algorithms before exporting its report.';return;}
    const rows=[['Date','Input size','Input values','Algorithm','Comparisons','Writes or moves','Execution time (ms)','Complexity','Output validated'],...['first','second'].map(key=>{const item=report[key];return [report.date,report.input.length,report.input.join(' '),item.name,item.comparisons,item.writes,item.timeMs,item.complexity,'Yes'];})];
    const csv=rows.map(row=>row.map(value=>'"'+String(value??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
    download('algoverse-algorithm-comparison.csv',csv,'text/csv;charset=utf-8');state.textContent='Latest comparison CSV downloaded.';
  });
  updateComparisonState();document.addEventListener('algoverse-comparison-saved',updateComparisonState);
})();


/* Profile & Achievements v29 */
(()=>{
  const $=id=>document.getElementById(id);const root=$('profile');if(!root)return;
  const read=(key,fallback)=>{try{const raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw);}catch(error){return fallback;}};
  const safeNumber=key=>{const value=Number(localStorage.getItem(key)||0);return Number.isFinite(value)&&value>0?value:0;};
  const nameKey='algoVerseDisplayName';const nameInput=$('profileName');
  const achievements=[
    {id:'first-challenge',title:'First Challenge',icon:'✦',description:'Complete your first practice challenge.',test:s=>s.challenges>=1,progress:s=>Math.min(s.challenges,1),goal:1},
    {id:'practice-set',title:'Practice Builder',icon:'⌘',description:'Complete all four practice challenges.',test:s=>s.challenges>=4,progress:s=>Math.min(s.challenges,4),goal:4},
    {id:'quiz-curious',title:'Quiz Explorer',icon:'◇',description:'Answer at least five quiz questions.',test:s=>s.answered>=5,progress:s=>Math.min(s.answered,5),goal:5},
    {id:'quiz-accuracy',title:'Careful Thinker',icon:'◎',description:'Reach 80% quiz accuracy after at least five answers.',test:s=>s.answered>=5&&s.accuracy>=80,progress:s=>s.answered<5?s.answered:Math.min(Math.round(s.accuracy/20),5),goal:5,progressText:s=>s.answered<5?(s.answered+'/5 answers'):(s.accuracy+'% accuracy')},
    {id:'roadmap-starter',title:'Roadmap Starter',icon:'↗',description:'Complete four learning roadmap milestones.',test:s=>s.milestones>=4,progress:s=>Math.min(s.milestones,4),goal:4},
    {id:'roadmap-master',title:'Roadmap Finisher',icon:'★',description:'Complete all 16 learning roadmap milestones.',test:s=>s.milestones>=16,progress:s=>Math.min(s.milestones,16),goal:16}
  ];
  function snapshot(){
    const completed=read('algoVersePracticeCompleted',[]);const answered=safeNumber('algoVerseQuizAnswered');const correct=safeNumber('algoVerseQuizCorrect');
    const roadmap=Array.from(document.querySelectorAll('[data-roadmap]')).filter(box=>box.checked).length;
    return {points:safeNumber('algoVersePracticeScore'),challenges:Array.isArray(completed)?completed.length:0,answered,accuracy:answered?Math.round(correct/answered*100):0,milestones:roadmap};
  }
  function render(){
    const s=snapshot();const name=(localStorage.getItem(nameKey)||'Afnan Ghoni Brinto').trim();
    $('profileGreeting').textContent=name?'Welcome, '+name:'Welcome, learner';
    $('profileSummary').textContent=s.challenges||s.answered||s.milestones?'Your learning activity is adding up. Keep exploring and practising.':'Start a challenge, answer a quiz, or complete a roadmap milestone to unlock achievements.';
    $('profilePoints').textContent=s.points.toLocaleString();$('profileChallenges').textContent=s.challenges;$('profileQuizAnswers').textContent=s.answered;$('profileMilestones').textContent=s.milestones+' / 16';
    const unlocked=achievements.filter(item=>item.test(s)).length;$('achievementCount').textContent=unlocked+' / '+achievements.length+' unlocked';
    $('achievementGrid').innerHTML=achievements.map(item=>{const earned=item.test(s);const progress=Math.max(0,Math.min(item.goal,item.progress(s)));const detail=item.progressText?item.progressText(s):(progress+' / '+item.goal);return `<article class="achievement-card ${earned?'earned':'locked'}"><div class="achievement-icon" aria-hidden="true">${item.icon}</div><div class="achievement-copy"><div class="achievement-title-row"><h4>${item.title}</h4><span>${earned?'UNLOCKED':'LOCKED'}</span></div><p>${item.description}</p><div class="achievement-progress" role="progressbar" aria-label="${item.title} progress" aria-valuemin="0" aria-valuemax="${item.goal}" aria-valuenow="${progress}"><i style="width:${Math.round(progress/item.goal*100)}%"></i></div><small>${detail}</small></div></article>`;}).join('');
  }
  nameInput.value=localStorage.getItem(nameKey)||'Afnan Ghoni Brinto';
  $('saveProfileName').addEventListener('click',()=>{const name=nameInput.value.trim().slice(0,32);try{if(name)localStorage.setItem(nameKey,name);else localStorage.removeItem(nameKey);$('profileNameStatus').textContent=name?'Display name saved on this browser.':'Display name cleared.';render();}catch(error){$('profileNameStatus').textContent='Could not save the name. Browser storage may be unavailable.';}});
  window.addEventListener('storage',render);document.addEventListener('algoverse-progress',render);document.addEventListener('algoverse-roadmap-updated',render);
  document.querySelectorAll('[data-roadmap]').forEach(box=>box.addEventListener('change',()=>setTimeout(render,0)));
  render();
})();


/* Certificate Center v30: printable browser-local milestone recognition. */
(()=>{
  const $=id=>document.getElementById(id);
  const select=$('certificateAchievement'),button=$('generateCertificate'),status=$('certificateStatus'),preview=$('certificatePreview');
  if(!select||!button||!status||!preview)return;
  const items=[
    {id:'first-challenge',title:'First Challenge',description:'Completed a first practice challenge.',test:s=>s.challenges>=1},
    {id:'practice-set',title:'Practice Builder',description:'Completed all four practice challenges.',test:s=>s.challenges>=4},
    {id:'quiz-curious',title:'Quiz Explorer',description:'Answered at least five quiz questions.',test:s=>s.answered>=5},
    {id:'quiz-accuracy',title:'Careful Thinker',description:'Reached at least 80% quiz accuracy after five or more answers.',test:s=>s.answered>=5&&s.accuracy>=80},
    {id:'roadmap-starter',title:'Roadmap Starter',description:'Completed four learning roadmap milestones.',test:s=>s.milestones>=4},
    {id:'roadmap-master',title:'Roadmap Finisher',description:'Completed all sixteen learning roadmap milestones.',test:s=>s.milestones>=16}
  ];
  const number=key=>{const value=Number(localStorage.getItem(key)||0);return Number.isFinite(value)&&value>0?value:0;};
  const read=(key,fallback)=>{try{const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value);}catch(error){return fallback;}};
  function snapshot(){const completed=read('algoVersePracticeCompleted',[]),answered=number('algoVerseQuizAnswered'),correct=number('algoVerseQuizCorrect');return {challenges:Array.isArray(completed)?completed.length:0,answered,accuracy:answered?correct/answered*100:0,milestones:[...document.querySelectorAll('[data-roadmap]')].filter(box=>box.checked).length};}
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function refresh(){const state=snapshot(),earned=items.filter(item=>item.test(state)),previous=select.value;select.innerHTML='';if(!earned.length){select.add(new Option('Complete a milestone to unlock a certificate',''));button.disabled=true;status.textContent='No certificates unlocked yet. Complete a challenge, quiz milestone, or roadmap goal first.';return;}
    select.add(new Option('Choose an unlocked achievement',''));earned.forEach(item=>select.add(new Option(item.title,item.id)));if(earned.some(item=>item.id===previous))select.value=previous;button.disabled=!select.value;status.textContent=earned.length+' of '+items.length+' milestone certificates available.';
  }
  select.addEventListener('change',()=>{button.disabled=!select.value;});
  button.addEventListener('click',()=>{
    const item=items.find(entry=>entry.id===select.value),state=snapshot();if(!item||!item.test(state)){status.textContent='That milestone is not currently unlocked. Refresh your progress and try again.';refresh();return;}
    const name=(localStorage.getItem('algoVerseDisplayName')||'').trim()||'AlgoVerse Learner';
    const date=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
    preview.innerHTML=`<div class="certificate-placeholder"><span aria-hidden="true">✦</span><h3>${escapeHtml(item.title)}</h3><p>Prepared for ${escapeHtml(name)} · ${escapeHtml(date)}</p><p>Use the button above to open the print dialog and choose “Save as PDF”.</p></div>`;
    const printWindow=window.open('','_blank','width=900,height=700');
    if(!printWindow){status.textContent='Your browser blocked the print window. Allow pop-ups for this local page and try again.';return;}
    const safeName=escapeHtml(name),safeTitle=escapeHtml(item.title),safeDescription=escapeHtml(item.description),safeDate=escapeHtml(date);
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AlgoVerse Certificate - ${safeTitle}</title><style>*{box-sizing:border-box}body{margin:0;padding:34px;background:#eef2f7;color:#15243a;font-family:Georgia,serif}.sheet{max-width:1000px;min-height:650px;margin:auto;padding:54px;border:12px double #168ca0;background:#fff;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}.brand{font:700 17px Arial,sans-serif;letter-spacing:3px;color:#168ca0}.mark{font-size:42px;color:#168ca0;margin:24px 0 6px}.kicker{font:700 12px Arial,sans-serif;letter-spacing:4px;text-transform:uppercase;color:#617287}.sheet h1{font-size:48px;font-weight:400;margin:15px 0;color:#15243a}.name{font-size:38px;color:#168ca0;border-bottom:1px solid #b7c7d2;padding:10px 30px 15px;min-width:55%}.achievement{font-size:25px;margin:24px 0 8px}.description{font:15px/1.6 Arial,sans-serif;color:#526174;max-width:620px}.date{margin-top:38px;font:13px Arial,sans-serif;color:#526174}.foot{margin-top:45px;font:10px/1.5 Arial,sans-serif;color:#718096;max-width:650px}@media print{body{padding:0;background:#fff}.sheet{min-height:96vh;border-color:#168ca0;break-inside:avoid}@page{size:landscape;margin:10mm}}</style></head><body><main class="sheet"><div class="brand">A. ALGOVERSE</div><div class="mark">✦</div><div class="kicker">Learning Milestone Recognition</div><h1>Certificate of Achievement</h1><div class="name">${safeName}</div><div class="achievement">${safeTitle}</div><p class="description">${safeDescription}</p><div class="date">Recognized on ${safeDate}</div><p class="foot">Personal learning recognition generated from progress stored in this browser. This document is not an accredited qualification, formal academic credential, or independently verified award.</p></main><script>window.addEventListener('load',()=>setTimeout(()=>window.print(),250));<\/script></body></html>`);
    printWindow.document.close();status.textContent='Certificate opened in a new window. In the print dialog, choose “Save as PDF” to keep a copy.';
  });
  window.addEventListener('storage',refresh);document.addEventListener('algoverse-progress',refresh);document.addEventListener('algoverse-roadmap-updated',refresh);document.querySelectorAll('[data-roadmap]').forEach(box=>box.addEventListener('change',()=>setTimeout(refresh,0)));refresh();
})();


/* Global Search v31: searchable navigation for the full learning workspace. */
(()=>{
  const $=id=>document.getElementById(id);
  const dialog=$('globalSearchDialog'),openButton=$('openGlobalSearch'),closeButton=$('closeGlobalSearch'),input=$('globalSearchInput'),results=$('globalSearchResults');
  if(!dialog||!openButton||!closeButton||!input||!results)return;
  const entries=[
    ['Home','Start page and introduction','resources','#home','⌂','home start welcome'],
    ['Explore Algorithms','Browse the main learning topics','resources','#explore','✦','explore fundamentals topics'],
    ['Sorting Lab','Visualize Bubble, Selection, Insertion, Merge, and Quick Sort','labs','#lab','↕','sorting sort bubble selection insertion merge quick'],
    ['Searching Lab','Explore Linear Search and Binary Search','labs','#searchLab','⌕','searching linear binary target'],
    ['Graph Traversal Lab','Visualize BFS and DFS on a graph','labs','#graphLab','⌘','graph bfs dfs traversal'],
    ['Stack & Queue','Explore LIFO stacks and FIFO queues','labs','#dataLab','▤','stack queue push pop enqueue dequeue'],
    ['Binary Tree Lab','Insert values and traverse a Binary Search Tree','labs','#treeLab','⑂','binary tree bst inorder preorder postorder'],
    ['Dijkstra Lab','Find shortest paths in a weighted graph','labs','#dijkstraLab','⇢','dijkstra shortest path weighted graph'],
    ['Dynamic Programming Lab','Explore Fibonacci, Knapsack, and LCS','labs','#dpLab','▦','dynamic programming fibonacci knapsack lcs'],
    ['Hash Table Lab','Insert, search, delete, and handle collisions','labs','#hashLab','▦','hash table collision linear probing'],
    ['Heap Lab','Explore Min Heap and Max Heap operations','labs','#heapLab','⌃','heap min max priority queue'],
    ['Practice Arena','Solve sorting, searching, and array challenges','labs','#practiceLab','◎','practice challenge coding problems'],
    ['Big O Analyzer','Compare time and space complexity classes','labs','#complexityLab','∑','big o complexity time space'],
    ['Quiz Center','Test your algorithm and data structure knowledge','resources','#quizLab','?','quiz mcq questions knowledge'],
    ['Code Explanation Studio','Follow pseudocode and algorithm steps','resources','#codeStudio','{ }','code explanation pseudocode walkthrough'],
    ['Algorithm Playground','Experiment with custom arrays and graphs','labs','#playground','⚗','playground custom input experiment'],
    ['Performance Lab','Benchmark sorting algorithms with different inputs','labs','#performanceLab','◷','performance benchmark execution time'],
    ['Code Snippet Library','Browse C++, Java, Python, and JavaScript examples','resources','#snippetLibrary','</>','snippet library cpp c++ java python javascript code'],
    ['Learning Dashboard','Review practice points and learning statistics','resources','#dashboard','▥','dashboard progress statistics points'],
    ['User Settings','Customize visualization and animation preferences','resources','#settings','⚙','settings preferences speed motion'],
    ['Automated Testing Lab','Run correctness tests for included algorithms','labs','#testLab','✓','testing validation test cases correctness'],
    ['Algorithm Roadmap','Follow the learning path from basics to advanced topics','resources','#roadmap','➜','roadmap learning path milestones'],
    ['Algorithm Comparison','Compare two sorting algorithms side by side','labs','#compareLab','⇄','compare algorithms operations comparisons'],
    ['Profile & Achievements','View your learning profile and unlocked achievements','resources','#profile','☆','profile achievements badges'],
    ['Certificate Center','Prepare printable learning milestone certificates','resources','#certificateCenter','✧','certificate print pdf award'],
    ['Export Center','Export learning progress and comparison reports','resources','#exportCenter','⇩','export download csv json report'],
    ['About AlgoVerse','Learn about the project and its technologies','resources','#about','ⓘ','about project technologies documentation'],
    ['Learning Notes & Bookmarks','Save explanations and bookmark useful topics','resources','#notesCenter','✎','notes bookmarks personal knowledge base'],
    ['Bubble Sort','Compare adjacent values and swap them when they are out of order','topics','#lab','↕','bubble sort adjacent comparison swap'],
    ['Binary Search','Find a target by repeatedly halving a sorted search range','topics','#searchLab','⌕','binary search sorted midpoint divide'],
    ['Linear Search','Check collection elements one by one until a target is found','topics','#searchLab','⌕','linear search sequential scan'],
    ['Breadth-First Search','Explore graph nodes level by level using a queue','topics','#graphLab','⌘','breadth first bfs queue levels'],
    ['Depth-First Search','Explore a graph path deeply before backtracking','topics','#graphLab','⌘','depth first dfs stack backtracking'],
    ['Dijkstra Shortest Path','Calculate shortest paths in a graph with non-negative edge weights','topics','#dijkstraLab','⇢','dijkstra shortest path weighted edges'],
    ['Big O Notation','Describe how algorithm resource use grows with input size','topics','#complexityLab','∑','big o notation asymptotic growth'],
    ['Recursion','Understand function calls, base cases, and return values','topics','#codeStudio','↻','recursion factorial fibonacci call stack'],
    ['Dynamic Programming','Solve overlapping subproblems by reusing stored results','topics','#dpLab','▦','dynamic programming memoization tabulation'],
    ['Binary Search Tree','Organize values so left and right subtrees follow ordering rules','topics','#treeLab','⑂','binary search tree bst nodes'],
    ['Hash Collisions','Understand how hash tables handle keys mapped to occupied slots','topics','#hashLab','▦','hash collision probing tombstone']
  ].map(([title,description,category,href,icon,keywords])=>({title,description,category,href,icon,keywords}));
  let filter='all',activeIndex=-1,lastFocus=null,current=[];
  function visible(){const q=input.value.trim().toLowerCase();return entries.filter(item=>(filter==='all'||item.category===filter)&&(!q||(item.title+' '+item.description+' '+item.keywords).toLowerCase().includes(q))).slice(0,30);}
  function render(){current=visible();activeIndex=current.length?Math.min(Math.max(activeIndex,0),current.length-1):-1;if(!current.length){results.innerHTML='<p class="global-search-empty">No matches found. Try another keyword or category.</p>';return;}results.innerHTML=current.map((item,index)=>`<button class="global-search-result" type="button" role="option" aria-selected="${index===activeIndex}" data-search-index="${index}"><span class="global-search-result-icon" aria-hidden="true">${item.icon}</span><span class="global-search-result-copy"><b>${item.title}</b><small>${item.description}</small></span><span class="global-search-result-type">${item.category}</span></button>`).join('');}
  function setActive(next){if(!current.length)return;activeIndex=(next+current.length)%current.length;results.querySelectorAll('[data-search-index]').forEach((node,index)=>{node.setAttribute('aria-selected',String(index===activeIndex));if(index===activeIndex)node.scrollIntoView({block:'nearest'});});}
  function navigate(item){if(!item)return;close();location.hash=item.href;}
  function open(){lastFocus=document.activeElement;dialog.classList.add('open');dialog.setAttribute('aria-hidden','false');document.body.classList.add('search-open');input.value='';filter='all';dialog.querySelectorAll('[data-search-filter]').forEach(button=>{const selected=button.dataset.searchFilter==='all';button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});activeIndex=-1;render();input.focus();}
  function close(){dialog.classList.remove('open');dialog.setAttribute('aria-hidden','true');document.body.classList.remove('search-open');if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();}
  openButton.addEventListener('click',open);closeButton.addEventListener('click',close);input.addEventListener('input',()=>{activeIndex=0;render();});
  dialog.querySelectorAll('[data-search-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.searchFilter;dialog.querySelectorAll('[data-search-filter]').forEach(other=>{const selected=other===button;other.classList.toggle('active',selected);other.setAttribute('aria-pressed',String(selected));});activeIndex=0;render();input.focus();}));
  results.addEventListener('click',event=>{const button=event.target.closest('[data-search-index]');if(button)navigate(current[Number(button.dataset.searchIndex)]);});
  input.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();setActive(activeIndex+1);}else if(event.key==='ArrowUp'){event.preventDefault();setActive(activeIndex<=0?current.length-1:activeIndex-1);}else if(event.key==='Enter'){event.preventDefault();if(activeIndex>=0)navigate(current[activeIndex]);else if(current.length===1)navigate(current[0]);}else if(event.key==='Escape'){event.preventDefault();close();}});
  dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
  document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();if(!dialog.classList.contains('open'))open();else input.focus();}else if(event.key==='Escape'&&dialog.classList.contains('open'))close();else if(event.key==='Tab'&&dialog.classList.contains('open')){const focusable=[...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled)')];if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
})();


/* Notifications & Activity Center v32 */
(()=>{
  const $=id=>document.getElementById(id);
  const feed=$('activityFeed'),notices=$('activityNotifications');
  if(!feed||!notices)return;
  const KEY='algoVerseActivityLogV32';
  const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}};
  const save=items=>{try{localStorage.setItem(KEY,JSON.stringify(items.slice(0,30)));}catch(e){}};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stamp=t=>{try{return new Date(t).toLocaleString();}catch(e){return 'Recently';}};
  function add(title,detail,icon='✦'){const items=read();if(items[0]&&items[0].title===title&&Date.now()-items[0].time<4000)return;items.unshift({title,detail,icon,time:Date.now()});save(items);render();}
  function render(){const items=read();$('activityCount').textContent=items.length+' event'+(items.length===1?'':'s');feed.innerHTML=items.length?items.map(x=>`<article class="activity-item"><span class="activity-icon" aria-hidden="true">${esc(x.icon||'✦')}</span><div><strong>${esc(x.title)}</strong><p>${esc(x.detail)}</p><time>${esc(stamp(x.time))}</time></div></article>`).join(''):'<div class="activity-empty">No recent activity yet. Try a quiz, complete a challenge, or update your roadmap.</div>';
    const notifications=[];
    let completed=0,answered=0,milestones=0;
    try{completed=JSON.parse(localStorage.getItem('algoVersePracticeCompleted')||'[]').length;}catch(e){}
    try{answered=Number(localStorage.getItem('algoVerseQuizAnswered')||0);}catch(e){}
    try{const r=JSON.parse(localStorage.getItem('algoVerseRoadmapProgress')||'{}');milestones=Object.values(r).filter(Boolean).length;}catch(e){}
    if(completed>0)notifications.push({title:'Practice progress',detail:`${completed} practice challenge${completed===1?'':'s'} completed. Keep building your problem-solving skills.`,icon:'✓'});
    if(answered>=5)notifications.push({title:'Quiz milestone',detail:`You have answered ${answered} quiz questions. Check your profile for achievement progress.`,icon:'◇'});
    if(milestones>=4)notifications.push({title:'Roadmap progress',detail:`${milestones} learning milestones completed. Your roadmap is moving forward.`,icon:'↗'});
    if(!notifications.length)notifications.push({title:'Welcome to AlgoVerse',detail:'Your learning milestones will appear here as you use the labs, quizzes, and roadmap.',icon:'✦'});
    notices.innerHTML=notifications.map(x=>`<article class="activity-item"><span class="activity-icon" aria-hidden="true">${esc(x.icon)}</span><div><strong>${esc(x.title)}</strong><p>${esc(x.detail)}</p></div></article>`).join('');
  }
  document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const id=t.id||'',txt=(t.textContent||'').trim();
    if(id==='runPractice'||id==='practiceRun'||/run tests/i.test(txt))add('Practice challenge attempted','You ran a practice challenge. Check the Practice Arena for your test results.','⌘');
    else if(id==='submitQuiz'||id==='quizSubmit'||/check answer|submit answer/i.test(txt))add('Quiz answer submitted','You submitted an answer in the Quiz & Knowledge Center.','◇');
    else if(id==='generateCertificate')add('Certificate generated','You generated a printable learning recognition certificate.','★');
    else if(id==='resetRoadmap')add('Roadmap reset','The learning roadmap progress was reset.','↺');
  });
  document.addEventListener('change',e=>{const t=e.target;if(t.matches('[data-roadmap]')&&t.checked)add('Roadmap milestone completed',t.closest('.roadmap-item')?.innerText.trim().slice(0,110)||'A learning milestone was marked complete.','↗');});
  const quizOptions=$('quizOptions');if(quizOptions)quizOptions.addEventListener('click',e=>{if(e.target.closest('button,[role="button"],label'))add('Quiz option selected','You interacted with a quiz question.','◇');});
  $('clearNotifications').addEventListener('click',()=>{save([]);render();});
  render();
})();


/* Learning Notes & Bookmarks v33 */
(()=>{
  const $=id=>document.getElementById(id);
  const title=$('noteTitle'),topic=$('noteTopic'),body=$('noteBody'),list=$('savedNotes'),bookmarks=$('bookmarkList');
  if(!title||!topic||!body||!list||!bookmarks)return;
  const NOTE_KEY='algoVerseLearningNotesV33',BOOK_KEY='algoVerseTopicBookmarksV33';
  const read=(key)=>{try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let editing=null;
  function renderNotes(){const q=($('noteSearch').value||'').trim().toLowerCase();const notes=read(NOTE_KEY).filter(n=>(n.title+' '+n.topic+' '+n.body).toLowerCase().includes(q));list.innerHTML=notes.length?notes.map(n=>`<article class="saved-note"><div class="saved-note-head"><div><h4>${esc(n.title)}</h4><small>${esc(n.topic)} · ${new Date(n.updated).toLocaleDateString()}</small></div><div class="saved-note-actions"><button type="button" data-edit-note="${esc(n.id)}">Edit</button><button type="button" data-delete-note="${esc(n.id)}">Delete</button></div></div><p>${esc(n.body)}</p></article>`).join(''):'<p class="notes-empty">No matching notes. Save a note or try another search.</p>';}
  function renderBookmarks(){const items=read(BOOK_KEY);$('bookmarkCount').textContent=items.length+' saved';bookmarks.innerHTML=items.length?items.map(b=>`<div class="bookmark-item"><a href="${esc(b.href)}">↗ ${esc(b.title)}</a><button class="bookmark-remove" type="button" data-remove-bookmark="${esc(b.title)}" aria-label="Remove ${esc(b.title)} bookmark">Remove</button></div>`).join(''):'<p class="notes-empty">No bookmarks yet. Choose a topic above.</p>';document.querySelectorAll('[data-bookmark]').forEach(btn=>{const saved=items.some(b=>b.title===btn.dataset.bookmark);btn.disabled=saved;btn.textContent=(saved?'✓ ':'＋ ')+btn.dataset.bookmark;btn.setAttribute('aria-pressed',String(saved));});}
  $('saveNote').addEventListener('click',()=>{const t=title.value.trim(),b=body.value.trim();if(!t||!b){$('noteStatus').textContent='Please enter both a title and your explanation.';return;}const notes=read(NOTE_KEY);const item={id:editing||String(Date.now()),title:t,topic:topic.value,body:b,updated:Date.now()};const index=notes.findIndex(n=>n.id===item.id);if(index>=0)notes[index]=item;else notes.unshift(item);if(!write(NOTE_KEY,notes)){ $('noteStatus').textContent='Could not save. Check your browser storage settings.';return;}title.value='';body.value='';topic.value='Sorting';editing=null;$('saveNote').textContent='Save note';$('noteStatus').textContent='Your note was saved on this browser.';renderNotes();});
  $('noteSearch').addEventListener('input',renderNotes);
  list.addEventListener('click',e=>{const edit=e.target.closest('[data-edit-note]'),del=e.target.closest('[data-delete-note]');if(edit){const n=read(NOTE_KEY).find(x=>x.id===edit.dataset.editNote);if(!n)return;editing=n.id;title.value=n.title;topic.value=n.topic;body.value=n.body;$('saveNote').textContent='Update note';$('noteStatus').textContent='Editing a saved note.';title.focus();}if(del){write(NOTE_KEY,read(NOTE_KEY).filter(n=>n.id!==del.dataset.deleteNote));if(editing===del.dataset.deleteNote){editing=null;title.value='';body.value='';$('saveNote').textContent='Save note';}$('noteStatus').textContent='Note deleted.';renderNotes();}});
  document.querySelectorAll('[data-bookmark]').forEach(btn=>btn.addEventListener('click',()=>{const items=read(BOOK_KEY);if(items.some(b=>b.title===btn.dataset.bookmark))return;items.push({title:btn.dataset.bookmark,href:btn.dataset.href});write(BOOK_KEY,items);renderBookmarks();}));
  bookmarks.addEventListener('click',e=>{const btn=e.target.closest('[data-remove-bookmark]');if(!btn)return;write(BOOK_KEY,read(BOOK_KEY).filter(b=>b.title!==btn.dataset.removeBookmark));renderBookmarks();});
  renderNotes();renderBookmarks();
})();


/* Learning Flashcards v34 */
(()=>{
 const $=id=>document.getElementById(id);
 const card=$('flashcardCard');if(!card)return;
 const cards=[
  {topic:'Sorting',q:'What is the main idea of Bubble Sort?',a:'Repeatedly compare adjacent elements and swap them when they are in the wrong order. After each pass, a largest remaining value moves toward the end.'},
  {topic:'Sorting',q:'What is the average time complexity of Merge Sort?',a:'O(n log n). It divides the array into smaller parts, sorts them, and merges the sorted parts. It generally needs O(n) extra space for arrays.'},
  {topic:'Sorting',q:'How does Selection Sort work?',a:'It repeatedly finds the smallest element in the unsorted portion and places it at the beginning of that portion.'},
  {topic:'Sorting',q:'When can Insertion Sort be a useful choice?',a:'It works well for small arrays or data that is already nearly sorted. Its worst-case time complexity is O(n²).'},
  {topic:'Sorting',q:'What is Quick Sort’s average time complexity?',a:'O(n log n). It partitions values around a pivot and recursively sorts the partitions. Its worst case is O(n²).'},
  {topic:'Searching',q:'What condition is required for Binary Search?',a:'The data must be sorted. Binary Search checks the middle element and repeatedly halves the remaining search range.'},
  {topic:'Searching',q:'What is Binary Search’s time complexity?',a:'O(log n), because each comparison reduces the remaining search interval by about half.'},
  {topic:'Searching',q:'How does Linear Search find a target?',a:'It checks elements one by one until it finds the target or reaches the end. Its time complexity is O(n).'},
  {topic:'Graphs',q:'What does BFS use to explore a graph?',a:'Breadth-First Search uses a queue and explores vertices level by level from the starting vertex.'},
  {topic:'Graphs',q:'What data structure is commonly used by iterative DFS?',a:'A stack. Depth-First Search follows one path as far as possible before backtracking.'},
  {topic:'Graphs',q:'When is Dijkstra’s algorithm appropriate?',a:'For finding shortest paths from a source in a graph with non-negative edge weights.'},
  {topic:'Data Structures',q:'What is the property of a Binary Search Tree?',a:'For each node, values in its left subtree are smaller and values in its right subtree are larger, according to the tree’s ordering rule.'},
  {topic:'Data Structures',q:'What is a stack?',a:'A linear data structure that follows Last In, First Out (LIFO). The most recently added item is removed first.'},
  {topic:'Data Structures',q:'What is a queue?',a:'A linear data structure that follows First In, First Out (FIFO). The earliest added item is removed first.'},
  {topic:'Big O',q:'What does Big O notation describe?',a:'It describes how an algorithm’s resource use, commonly time or space, grows as the input size increases.'}
 ];
 const KEY='algoVerseFlashcardProgressV34';let category='All',deck=cards.map((_,i)=>i),position=0,flipped=false,progress={};
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');if(saved&&typeof saved==='object')progress=saved;}catch(e){}
 const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(progress));}catch(e){$('flashcardStatus').textContent='Progress could not be saved. Check browser storage settings.';}};
 const current=()=>cards[deck[position]];
 function update(){const c=current();if(!c)return;$('flashcardTopic').textContent=c.topic.toUpperCase();$('flashcardPosition').textContent=`Card ${position+1} of ${deck.length}`;$('flashcardPrompt').textContent=flipped?c.a:c.q;$('flashcardHint').textContent=flipped?'Answer':'Select this card or press Space to reveal the answer.';$('flashcardSide').textContent=flipped?'ANSWER':'QUESTION';$('flashcardFlip').textContent=flipped?'Show question':'Reveal answer';card.setAttribute('aria-label',flipped?'Show question':'Reveal answer');$('flashcardAgain').disabled=!flipped;$('flashcardKnown').disabled=!flipped;const values=Object.values(progress);$('flashcardStats').textContent=`${values.filter(x=>x==='known').length} remembered · ${values.filter(x=>x==='again').length} to review`;if(!flipped){$('flashcardStatus').textContent=progress[deck[position]]==='known'?'You marked this card as remembered. You can review it again anytime.':'Try to answer before revealing the explanation.';}}
 function setCategory(){category=$('flashcardCategory').value;deck=cards.map((c,i)=>({c,i})).filter(x=>category==='All'||x.c.topic===category).map(x=>x.i);position=0;flipped=false;update();}
 function flip(){flipped=!flipped;update();}
 $('flashcardCategory').addEventListener('change',setCategory);card.addEventListener('click',flip);$('flashcardFlip').addEventListener('click',flip);$('flashcardPrevious').addEventListener('click',()=>{position=(position-1+deck.length)%deck.length;flipped=false;update();});$('flashcardNext').addEventListener('click',()=>{position=(position+1)%deck.length;flipped=false;update();});
 $('flashcardAgain').addEventListener('click',()=>{progress[deck[position]]='again';persist();$('flashcardStatus').textContent='Added to your review list.';update();});$('flashcardKnown').addEventListener('click',()=>{progress[deck[position]]='known';persist();$('flashcardStatus').textContent='Marked as remembered. Nice work!';update();});
 $('flashcardShuffle').addEventListener('click',()=>{for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}position=0;flipped=false;update();$('flashcardStatus').textContent='Cards shuffled.';});$('flashcardReset').addEventListener('click',()=>{if(!confirm('Reset all flashcard review progress?'))return;progress={};persist();update();$('flashcardStatus').textContent='Review progress reset.';});
 document.addEventListener('keydown',e=>{if(!document.getElementById('flashcardLab'))return;const active=document.activeElement;if(!document.getElementById('flashcardLab').contains(active))return;if(e.code==='Space'&&active===card){e.preventDefault();flip();}});
 update();
})();


/* Algorithm Challenge Arena v35 */
(()=>{
 const $=id=>document.getElementById(id);const root=$('challengeArena');if(!root)return;
 const challenges=[
  {topic:'Searching',level:'EASY',q:'Find a value in an unsorted list. Which approach is suitable?',desc:'You need to check whether the target 14 exists. The values have no particular order.',sample:'List: [8, 3, 14, 6, 2] · Target: 14',opts:['Binary Search','Linear Search','Merge Sort','BFS'],correct:1,why:'Linear Search checks items one by one and works even when the list is unsorted. Binary Search requires sorted data.'},
  {topic:'Searching',level:'MEDIUM',q:'A sorted array has 1,024 elements. Which search has logarithmic time?',desc:'You can use the sorted order to reduce the search range after each comparison.',sample:'Sorted array · n = 1,024',opts:['Linear Search','Binary Search','Bubble Sort','Depth-First Search'],correct:1,why:'Binary Search halves the remaining range each time, giving O(log n) time.'},
  {topic:'Sorting',level:'EASY',q:'Which sorting algorithm repeatedly compares adjacent values?',desc:'After a pass, a larger value moves toward the end of the unsorted portion.',sample:'Array: [5, 1, 4, 2]',opts:['Selection Sort','Bubble Sort','Insertion Sort','Quick Sort'],correct:1,why:'Bubble Sort compares neighboring elements and swaps them when they are out of order.'},
  {topic:'Sorting',level:'MEDIUM',q:'Which algorithm is usually a good fit for a small, nearly sorted array?',desc:'You want an algorithm that can take advantage of values already being close to their final positions.',sample:'Array: [1, 2, 4, 3, 5, 6]',opts:['Insertion Sort','Heap Sort','Merge Sort','BFS'],correct:0,why:'Insertion Sort is often efficient for small or nearly sorted arrays because it shifts only the values that need to move.'},
  {topic:'Graphs',level:'EASY',q:'Which data structure does Breadth-First Search use?',desc:'The algorithm visits nearby vertices first, exploring the graph level by level.',sample:'Start vertex: A · Visit neighbors before deeper vertices',opts:['Stack','Queue','Heap','Hash table'],correct:1,why:'BFS uses a queue (FIFO) to process vertices in the order they are discovered.'},
  {topic:'Graphs',level:'MEDIUM',q:'Which algorithm finds shortest paths when all edge weights are non-negative?',desc:'You are given a weighted graph and need shortest distances from one source vertex.',sample:'Weighted graph · Every edge weight is 0 or positive',opts:['Dijkstra’s algorithm','Bubble Sort','Binary Search','DFS only'],correct:0,why:'Dijkstra’s algorithm is appropriate for single-source shortest paths when edge weights are non-negative.'},
  {topic:'Data Structures',level:'EASY',q:'A browser action history uses the most recent action first when undoing. Which structure fits?',desc:'The last action added should be the first action removed.',sample:'Add A, then B, then C · Undo removes C first',opts:['Queue','Stack','Array sorted ascending','Graph'],correct:1,why:'A stack follows Last In, First Out (LIFO), which matches undo behavior.'},
  {topic:'Data Structures',level:'EASY',q:'A printer handles jobs in the order they arrive. Which structure fits?',desc:'The earliest job added should be processed first.',sample:'Add Job A, then B, then C · Process A first',opts:['Stack','Queue','Binary Search Tree','Max Heap'],correct:1,why:'A queue follows First In, First Out (FIFO), so the oldest waiting job is processed first.'},
  {topic:'Big O',level:'MEDIUM',q:'An algorithm checks every item in a list once. What is its time complexity?',desc:'Assume the number of operations grows in direct proportion to the number of items.',sample:'n items · approximately one check per item',opts:['O(1)','O(log n)','O(n)','O(n²)'],correct:2,why:'One check per item means the number of checks grows linearly with n: O(n).'},
  {topic:'Big O',level:'MEDIUM',q:'An algorithm uses two nested loops, each running n times. What is the usual time complexity?',desc:'Assume each inner-loop iteration performs constant work.',sample:'Outer loop: n iterations · Inner loop: n iterations per outer pass',opts:['O(n)','O(log n)','O(n²)','O(1)'],correct:2,why:'The inner operation runs n × n times, so the total work grows as O(n²).'}
 ];
 const KEY='algoVerseChallengeArenaV35';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){}let category='All',deck=challenges.map((_,i)=>i),pos=0,answered=false;
 const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved));}catch(e){$('challengeProgressNote').textContent='Progress could not be saved. Check browser storage settings.';}};
 function render(){const c=challenges[deck[pos]];if(!c)return;const key=String(deck[pos]),record=saved[key];answered=!!record;$('challengePosition').textContent=`Challenge ${pos+1} of ${deck.length}`;$('challengeTopic').textContent=c.topic.toUpperCase();$('challengeDifficulty').textContent=c.level;$('challengeQuestion').textContent=c.q;$('challengeDescription').textContent=c.desc;$('challengeSample').textContent=c.sample;$('challengeScore').textContent=`${Object.values(saved).filter(x=>x.correct).length} solved · ${Object.keys(saved).length} attempted`;
 const opts=$('challengeOptions');opts.replaceChildren();c.opts.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.className='challenge-option';b.textContent=`${String.fromCharCode(65+i)}. ${label}`;b.disabled=answered;if(answered&&i===c.correct)b.classList.add('correct');if(answered&&record.choice===i&&i!==c.correct)b.classList.add('incorrect');b.addEventListener('click',()=>submit(i));opts.appendChild(b);});
 const fb=$('challengeFeedback');fb.className='challenge-feedback';if(record){fb.textContent=(record.correct?'Correct! ':'Not quite. ')+c.why;fb.classList.add(record.correct?'success':'error');}else fb.textContent='Select an answer to check your reasoning.';
 $('challengePrevious').disabled=pos===0;$('challengeNext').textContent=pos===deck.length-1?'Back to first challenge ↻':'Next challenge →';}
 function submit(choice){if(answered)return;const index=deck[pos],c=challenges[index],correct=choice===c.correct;saved[String(index)]={choice,correct};persist();render();}
 function setCategory(){category=$('challengeCategory').value;deck=challenges.map((c,i)=>({c,i})).filter(x=>category==='All'||x.c.topic===category).map(x=>x.i);pos=0;render();}
 $('challengeCategory').addEventListener('change',setCategory);$('challengePrevious').addEventListener('click',()=>{pos=Math.max(0,pos-1);render();});$('challengeNext').addEventListener('click',()=>{pos=pos===deck.length-1?0:pos+1;render();});$('challengeReset').addEventListener('click',()=>{if(!confirm('Reset all Challenge Arena progress?'))return;saved={};persist();render();$('challengeProgressNote').textContent='Challenge progress reset. Your other AlgoVerse progress is unchanged.';});render();
})();
