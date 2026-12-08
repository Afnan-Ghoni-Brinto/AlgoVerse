# AlgoVerse
**Understand Algorithms. Visualize Logic. Master Problem Solving.**

Interactive algorithm and data-structure learning platform.

## Current features
- Responsive dark developer-style homepage
- Sorting Lab with Bubble Sort, Selection Sort, Insertion Sort, Merge Sort and Quick Sort
- Adjustable array size and animation speed
- Generate new arrays, run, pause/resume and reset
- Comparison, move and elapsed-time counters
- Searching Lab with Linear Search and Binary Search animations
- Target input, generated sorted lists, comparison counter, current index and found/not-found result
- Search animation pause/resume and reset controls
- Graph Traversal Lab with Breadth-First Search (BFS) and Depth-First Search (DFS)
- Selectable starting node, animated graph visits, visit count and traversal order
- Graph traversal pause/resume and reset controls
- Time and space complexity information
- Recursion Lab with factorial and Fibonacci call trees, step-by-step returns, and active call-stack visualization

## Run locally
Open `index.html` in a browser, or use the VS Code Live Server extension. No package installation is required.

## Technologies
HTML5, CSS3 and vanilla JavaScript.

## Project structure
```text
AlgoVerse/
├── index.html
├── assets/
│   ├── css/style.css
│   └── js/main.js
├── README.md
└── .gitignore
```

## Current interactive labs
- Sorting: Bubble, Selection, Insertion, Merge and Quick Sort
- Searching: Linear and Binary Search
- Graph traversal: BFS and DFS
- Data structures: Stack and Queue operations (push, pop, peek, enqueue and dequeue)

## Planned
Trees, shortest-path algorithms, step-by-step code explanations, backend and saved learning progress.

**Status:** Early development. Only the features listed as current are implemented.


## Binary Search Tree Lab
- Insert values into a Binary Search Tree (BST).
- Generate a random seven-node tree or clear the tree.
- Animate inorder, preorder, and postorder traversals.
- Duplicate values are ignored; supported values are whole numbers from -99 to 999.


## Dijkstra Shortest Path Lab
- Explore a six-node weighted graph with positive edge weights.
- Choose a source and destination, then animate Dijkstra’s algorithm.
- View visited nodes, tentative distances, final shortest distance, and route.
- Includes pause, resume, reset, and clear-result controls.


## Dynamic Programming Lab
- Fibonacci tabulation
- 0/1 Knapsack with selected-item reconstruction
- Longest Common Subsequence (LCS) with sequence reconstruction
- Input validation and DP table display

## Heap Lab (v11)

The Heap Lab adds an interactive Min Heap and Max Heap visualizer. You can insert integer values, remove the root, generate a random heap, clear the structure, and switch heap type. The tree view shows each node's array index. The visualizer uses an array-backed binary heap with sift-up and sift-down operations and is limited to 31 values for readability.


## Sorting & Searching Practice Arena

The Practice Arena includes output-based challenges for sorting an array, binary search, linear search, and reversing an array. Each challenge asks the learner to enter an expected output for each of three test cases, then checks all answers. Correctly completing a challenge earns 10 points; score and completed challenges are saved in the browser when local storage is available. This beginner practice mode checks final outputs and does not execute user-submitted code.

## Algorithm Quiz & Knowledge Center (v14)
- 18 multiple-choice questions across sorting, searching, graphs, data structures, Big O, recursion, and dynamic programming.
- Filter questions by topic and Beginner, Intermediate, or Advanced difficulty.
- Instant correct/incorrect feedback with short explanations.
- Session score, answered count, and progress indicator.
- Quick-revision notes for six core topic groups.
- Quiz progress is session-only; it resets when the page is refreshed.

## Code Explanation Studio (v15)

The Code Explanation Studio adds guided pseudocode walkthroughs for Bubble Sort, Binary Search, and Breadth-First Search (BFS). Choose an algorithm, move backward or forward through its steps, and inspect the highlighted pseudocode, current data state, and plain-language explanation. Each walkthrough also displays its time and space complexity.

This is an educational pseudocode walkthrough, not a compiler or code execution environment.

- Algorithm Playground with custom integer arrays for Bubble Sort, Selection Sort and Linear Search
- Custom undirected graph input with BFS and DFS traversal
- Input validation, comparison counts, search results and traversal order

## Code Snippet Library v18
- Search and filter beginner-friendly algorithm reference implementations.
- Browse Bubble Sort, Binary Search, Breadth-First Search, and Factorial Recursion.
- Switch between C++, Java, Python, and JavaScript examples.
- View time/space complexity and plain-language explanations.
- Copy the selected code snippet to the clipboard.

## User Dashboard (v19)
- View practice points and the number of unique challenges completed.
- Track total quiz questions answered and overall quiz accuracy.
- See practice completion and quiz accuracy progress bars.
- Dashboard values update as practice challenges are passed and quiz answers are submitted.
- Progress is stored in browser local storage on the current device; it does not sync across browsers or devices.

## Customizable User Settings (v21)

The Settings section lets visitors choose a default sorting algorithm, starting array size, animation speed, and reduced-motion preference. Preferences are saved in this browser using local storage. They do not create an account or sync across devices. Use **Reset to defaults** to restore the original settings.


## Accessibility updates (v22)
- Added a keyboard-accessible skip link to the main content.
- Added a labelled main navigation landmark and expanded-state announcements for the mobile menu.
- Added visible keyboard focus indicators and improved disabled-control feedback.
- Added reduced-motion support for both the operating-system preference and the saved in-app preference.
- Added clearer accessible descriptions for sorting and searching visualizations.
- Escape closes the mobile navigation and returns focus to its menu button.

Accessibility note: these improvements make the interface easier to navigate, but they do not guarantee full WCAG conformance. Test with keyboard-only navigation and a screen reader before making a conformance claim.

## Mobile Responsive Update (v23)
- Added responsive layouts for desktop, tablet, and mobile widths.
- Improved mobile navigation menu sizing and scrolling.
- Reworked lab controls and settings into narrow-screen layouts.
- Added overflow handling for code, tables, graphs, and visualizations.
- Improved touch-friendly control spacing and small-screen typography.

## Mobile Responsive Update (v23)
- Added responsive layouts for desktop, tablet, and mobile widths.
- Improved mobile navigation menu sizing and scrolling.
- Reworked lab controls and settings into narrow-screen layouts.
- Added overflow handling for code, tables, graphs, and visualizations.
- Improved touch-friendly control spacing and small-screen typography.
