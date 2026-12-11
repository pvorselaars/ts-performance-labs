# Hints (open one at a time)

Boss fights have no per-defect hints. These are about method.

<details><summary>Hint 1: how to start</summary>

Draw the requests as a timeline (a lab-log sketch is enough): which ones **must** wait for another one's result, and which only *look* like they do because of the order the code was written in? Then ask of each response how much of it the page actually uses.
</details>

<details><summary>Hint 2: how to proceed</summary>

There are three different shapes of waste here: requests that wait for no reason, a response far larger than what is shown, and many tiny requests where the API offers one. Each fix helps on its own, but the time is the sum of the *critical path*, so measure after each change and expect the improvements to overlap.
</details>

<details><summary>Hint 3: how to know you are done</summary>

Count the requests and the bytes: the minimum is a handful of requests, and the largest one should be about the size of what the page shows. Then compare the median time with the longest chain of requests that really depends on each other.
</details>
