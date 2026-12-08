# A story that times out is retried with the browser to itself

`test` now retries a story that timed out, under the same `retries` as a `play` that threw ([ADR 0017](0017-a-play-that-throws-is-retried.md)). Each of its retries has the browser to itself: it waits for the captures already running to finish, and no new capture starts until it's done ([#338](https://github.com/visual-check/visual-check/issues/338)).

ADR 0017 left `timeout` unretried because a timeout often has a real cause, such as memory pressure or too many workers, that a passing retry would hide. The twenty trial then showed timeouts coming and going like the flaky `play`s. In a 10-run matrix on 4-CPU runners with 4 workers, all 10 runs failed. 106 of the 120 failed snapshots were `timeout`, and they mostly came in whole stories files, when every worker took the same heavy file at once. A per-file `readyTimeout` 40% above the slowest capture measured didn't stop them. A 30 s `readyTimeout` for the whole config did, but it makes every real hang take three times as long to report.

A retry with the browser to itself removes the load that caused the timeout. If it passes, the timeout was the load, not the story. If the story is truly slow or hangs, it times out again, with no other capture beside it, and stays broken.

These options lost:

- **Retrying straight away, beside the other captures.** The retry runs under the same load, often while the rest of the same stories file still holds the other workers. So it would mostly time out again and add a full `readyTimeout` per story.
- **Retrying only when few stories time out in a run.** That count is known only at the end, so these retries would have to wait for the end anyway. It also leaves the clusters failing, and clusters were the case the trial saw.
- **A separate opt-in key.** It lost for the same reason it lost in ADR 0017.
- **Only a hint to raise `readyTimeout` for the stories that timed out.** The stories that time out change from run to run, so the hint would point at the wrong ones next time. The run would still fail.

The overload ADR 0017 worried about stays visible. Each timeout that a retry recovers is listed as a flaky pass that keeps its first capture's `timeout`. The run-level hint for many timeouts ([#337](https://github.com/visual-check/visual-check/issues/337)) counts those first-capture timeouts and suggests fewer workers.

## Consequences

- The retries are shared with a `play` that threw and a snapshot that differs. A retry that breaks because its `play` threw or it timed out goes on retrying. One that breaks for any other reason ends the retries.
- Once a capture of a snapshot has timed out, every retry of that snapshot has the browser to itself, including a retry of a capture that then differs.
- Retries that need the browser to themselves run one at a time, in the order they asked. While they wait and run, the other workers start no new captures. So a cluster of timeouts pauses the run once, and its retries then run back to back.
- The page errors of the broken captures before the one that recovered don't count, as for a `play` that threw. A real page error shows up again on the capture that passed.
- `crashed` is still never retried, since it signals memory pressure more directly than a timeout does.
- `update` doesn't use `retries`, and a timeout there still breaks the story.
