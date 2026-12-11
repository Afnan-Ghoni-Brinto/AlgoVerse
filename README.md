# AlgoVerse

**Understand algorithms. Visualize logic. Master problem solving.**

AlgoVerse is a browser-based algorithm and data-structure learning platform. It combines interactive visualizations, guided walkthroughs, practice challenges, quizzes, complexity comparisons, and code examples in one responsive interface.

## Features

### Algorithm and data-structure labs
- **Sorting Lab:** Bubble, Selection, Insertion, Merge, and Quick Sort.
- **Searching Lab:** Linear Search and Binary Search.
- **Graph Traversal Lab:** Breadth-First Search (BFS) and Depth-First Search (DFS).
- **Dijkstra Lab:** shortest-path exploration on a weighted graph.
- **Data Structures:** Stack, Queue, Hash Table with Linear Probing, Binary Search Tree, and Min/Max Heap.
- **Dynamic Programming:** Fibonacci, 0/1 Knapsack, and Longest Common Subsequence.
- **Recursion Lab:** factorial and Fibonacci call-tree walkthroughs.

### Practice and learning tools
- Sorting and searching output-based practice challenges with test cases.
- Algorithm MCQ quiz and quick-revision notes.
- Big O time-complexity growth comparison.
- Step-by-step pseudocode walkthroughs for Bubble Sort, Binary Search, and BFS.
- Custom array and graph playgrounds.
- Sorting performance comparison across five algorithms.
- Searchable code snippet library with C++, Java, Python, and JavaScript examples.

### Personalization and usability
- Global Search across labs, algorithm concepts, learning resources, settings, and progress sections, with category filters and keyboard controls.
- Learning dashboard with practice and quiz statistics.
- Dark and light themes.
- Customizable sorting defaults and reduced-motion preference.
- Browser-based saving of selected preferences and progress.
- Responsive layouts for desktop, tablet, and mobile.
- Keyboard navigation improvements, visible focus states, and a skip link.

## Run locally

**Option 1:** Open `index.html` in a modern browser.

**Option 2:** Open the folder in Visual Studio Code and use the Live Server extension.

No package installation, build step, or backend server is required for the current static version.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage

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

## Data and privacy notes

The current project does not have user accounts, a backend, or cloud synchronization. Settings and learning statistics that use Local Storage remain in the browser profile on the current device. Clearing browser site data may remove them.

## Documentation

- [Project overview](PROJECT_OVERVIEW.md)
- [Contribution guide](CONTRIBUTING.md)

## Known limitations

- Benchmark timings depend on the browser, device, and system load; they are illustrative measurements, not universal performance guarantees.
- The Practice Arena checks entered expected outputs; it is not a code-submission compiler or online judge.
- Code walkthroughs are guided educational demonstrations, not a full code execution environment.
- Accessibility work is ongoing. The project does not claim full WCAG conformance.

## Contributing

Bug reports, clearer explanations, accessibility fixes, test cases, and focused new visualizations are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before making changes.

## Project status

AlgoVerse is an evolving educational portfolio project. The features listed above are present in the current project version; suggested future improvements are not represented as completed features.


## Automated Testing Lab

Run built-in correctness checks for sorting, searching, graph traversal, recursion, and BST inorder traversal. Results include pass/fail status, total counts, pass rate, and elapsed time. These are in-browser educational reference tests; they do not replace full UI or device testing.


## Algorithm Comparison Lab (v27)

Compare two sorting algorithms on identical random, sorted, reverse-sorted, or custom integer inputs. The lab reports comparisons, writes/moves, browser execution time, and validates both outputs against a sorted reference. Browser timings vary by device and load; operation counts are more stable for learning.


## Export Center

The Export Center downloads a browser-local learning progress report as JSON and the latest validated sorting comparison as CSV. Reports are generated on the user's device; no account or server upload is involved. A comparison CSV becomes available after a successful run in **Compare Algorithms**.


## Profile & Achievements

The Profile section summarizes browser-local practice points, completed challenges, quiz activity, and roadmap milestones. It includes six progress-based achievements and an optional display name. This is a local learning profile, not an account system; data stays in the current browser and is not synced across devices.

## Certificate Center

AlgoVerse includes a browser-local Certificate Center for unlocked learning milestones. Choose an achievement in the Certificates section and open the print dialog; select **Save as PDF** to keep a copy. The certificate uses the display name saved in Profile & Achievements.

These certificates are personal learning recognition only. They are not accredited qualifications, formal academic credentials, or independently verified awards. Progress is read from the current browser's local storage.


## Notifications & Activity Center (v32)

The Activity section summarizes practice, quiz, and roadmap progress and records selected learning actions in browser local storage. Use **Clear activity** to clear the activity feed; this does not reset learning progress.


## Learning Flashcards (v34)
Review 15 seeded algorithm and data-structure flashcards, filter by topic, reveal answers, shuffle the deck, and mark cards as remembered or needing review. Review progress is stored locally in the current browser.


## Challenge Arena

The Challenge Arena provides short multiple-choice algorithm problems across searching, sorting, graphs, data structures, and Big O. Each problem includes a sample situation and an explanation after an answer is selected. Attempts are saved in the current browser using local storage. This is a learning/reasoning arena, not an online code compiler or automated judge.


## v36 — Simplified navigation

AlgoVerse now groups its many destinations into five clear navigation areas: Learn, Practice, Tools, Progress, and About. This is a navigation and usability improvement; it does not add another learning module or remove existing functionality. On desktop, open a category dropdown. On mobile, open the menu and expand a category. The global search remains available for direct access to any section.
