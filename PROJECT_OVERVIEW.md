# AlgoVerse — Project Overview

## Purpose

AlgoVerse is a browser-based educational project that helps learners explore algorithms and data structures through visualizations, guided walkthroughs, practice activities, and reference material.

## Current application areas

- **Sorting and searching:** animated sorting algorithms, linear search, and binary search.
- **Graphs:** BFS, DFS, and a weighted-graph Dijkstra demonstration.
- **Data structures:** stack, queue, hash table, binary search tree, and heap demonstrations.
- **Dynamic programming and recursion:** Fibonacci, 0/1 Knapsack, LCS, factorial, and recursion-call visualization.
- **Practice and revision:** output-based challenges, multiple-choice quiz questions, and concept notes.
- **Learning tools:** Big O growth comparison, code walkthroughs, custom-input playground, performance comparison, and multi-language code snippets.
- **Personalization:** dashboard, theme switch, and user preferences.

The exact controls and supported inputs are described inside each lab. The application is a learning aid, not a general-purpose compiler or online judge.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage for selected preferences and learning progress

There is no server-side account system or cloud synchronization in the current static version. Data saved by the application stays in the browser profile on that device.

## Run locally

Open `index.html` in a modern browser. Alternatively, open the project folder in Visual Studio Code and use the Live Server extension. No build command or package installation is needed.

## Project structure

```text
AlgoVerse/
├── index.html
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── main.js
├── README.md
├── PROJECT_OVERVIEW.md
├── CONTRIBUTING.md
└── .gitignore
```

## Suggested future work

Potential improvements include automated browser tests, broader screen-reader testing, more algorithm examples, stronger input validation, and optional server-side accounts/synchronization. These are future ideas, not claims about current functionality.

## Limitations

- Benchmark times vary by browser, device, and system load.
- Local Storage does not synchronize data between devices or browsers.
- Visualizations use bounded example inputs to keep the interface understandable and responsive.
- Accessibility improvements are ongoing; this project does not claim full WCAG conformance.

## Global Search
The header search opens a keyboard-accessible search dialog covering the learning labs, individual algorithm concepts, resources, and personal progress sections. It supports category filters, live results, arrow-key selection, Enter to navigate, Escape to close, and the Ctrl/Cmd+K shortcut.


## Notifications & Activity Center (v32)

The Activity section summarizes practice, quiz, and roadmap progress and records selected learning actions in browser local storage. Use **Clear activity** to clear the activity feed; this does not reset learning progress.


## Learning Flashcards (v34)
Review 15 seeded algorithm and data-structure flashcards, filter by topic, reveal answers, shuffle the deck, and mark cards as remembered or needing review. Review progress is stored locally in the current browser.


### Challenge Arena
- Ten short algorithm reasoning challenges across five topics.
- Sample inputs/situations, answer feedback, and explanations.
- Topic filtering and locally saved attempt/score progress.
- Does not compile or execute submitted source code.


## Navigation structure (v36)

The header is intentionally compact. Destinations are grouped into Learn, Practice, Tools, and Progress, with Home, Explore, and About kept directly visible. Global Search remains available for direct navigation. This keeps the growing single-page project easier to browse without introducing another feature area.


## v37 — Portfolio readiness

This update keeps the application itself unchanged and improves its supporting documentation. `TESTING_CHECKLIST.md` provides a manual browser QA plan; `PORTFOLIO_GUIDE.md` provides an accurate project summary, demo sequence, and viva/interview preparation prompts.
