# Hints (open one at a time)

<details><summary>Hint 1: which tool</summary>

Run it with `--page`, open the URL in Chrome, and run Lighthouse from DevTools. Read the "Render-blocking requests" and "Improve image delivery" insights; the Network panel's Size column shows which files carry the bytes.
</details>

<details><summary>Hint 2: where to look</summary>

Compare the size of each image file with the size it is drawn at (the `width` and `height` attributes are already right). Then look at what the `<head>` makes the browser wait for before it may paint.
</details>

<details><summary>Hint 3: what to watch out for</summary>

A script that has to run in order with the page is not the same as one the page needs before it can paint. The footer text is filled in by a script, and the checksum covers it.
</details>
