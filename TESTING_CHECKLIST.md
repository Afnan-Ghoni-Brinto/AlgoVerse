# AlgoVerse — Manual Testing Checklist

Use this checklist before presenting the project or recording a demo. Test in a current desktop browser first, then repeat the key checks on a phone-sized viewport. Mark each item only after trying it yourself.

## Startup and navigation

- [ ] Open `index.html`; confirm the page loads without a blank screen.
- [ ] Check the main navigation groups and open each destination.
- [ ] Use Global Search to find a lab and navigate to it.
- [ ] Test search filters, arrow-key selection, Enter, Escape, and Ctrl/Cmd+K.
- [ ] Use the mobile menu and expand/collapse its groups.

## Learning labs

- [ ] Run each sorting algorithm with a small array.
- [ ] Pause, resume, reset, and change the sorting settings.
- [ ] Test Linear Search and Binary Search with present and absent values.
- [ ] Test BFS and DFS on a small graph.
- [ ] Test Dijkstra on a weighted graph with a reachable destination.
- [ ] Try stack, queue, hash table, BST, and heap operations.
- [ ] Try the recursion and dynamic-programming demonstrations.

## Practice and learning

- [ ] Complete a quiz question and check its explanation.
- [ ] Review a flashcard and change its review status.
- [ ] Attempt a Challenge Arena question.
- [ ] Run the Automated Testing Lab and inspect its results.
- [ ] Create, edit, search, and delete a personal note.
- [ ] Add and remove a bookmark.

## Progress and settings

- [ ] Change the theme and refresh the page to check persistence.
- [ ] Change a setting and verify its saved behavior.
- [ ] Complete a small practice action and inspect the dashboard/activity area.
- [ ] Check roadmap and achievement progress.
- [ ] Try certificate printing using the browser print dialog.
- [ ] Export progress data and open the downloaded JSON/CSV files.

## Responsive and accessibility checks

- [ ] Check layout at desktop, tablet, and mobile widths.
- [ ] Confirm there is no unexpected horizontal page overflow.
- [ ] Navigate important controls using Tab, Shift+Tab, Enter, and Space.
- [ ] Confirm keyboard focus is visible.
- [ ] Check that dialogs/menus can be closed with Escape where supported.
- [ ] Enable reduced motion and check the relevant animations.

## Final checks

- [ ] Refresh after saving progress and confirm the expected data remains.
- [ ] Check browser developer tools for errors during the demo.
- [ ] Test in a second modern browser if available.
- [ ] Record any failed checks here before claiming the project is fully tested.

**Important:** Static code checks do not replace these manual browser tests. Do not mark an item complete unless you have tested it.
