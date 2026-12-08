# A story whose `play` threw is retried

`test` captures a story whose `play` threw again, under the same `retries` that recaptures a snapshot that differs, and a retry that passes makes the snapshot pass, flaky ([#293](https://github.com/visual-check/visual-check/issues/293)). Before, a broken story was never retried. In the twenty trial, with 2,068 snapshots and many interaction-test plays, every one of 20 CI runs failed although at most 0.3% of the snapshots failed in any run: a synchronous assertion ran before a React update landed under capture load, a different story each time, and disabling the stories that flaked only moved the failures to others. Rewriting every play, or disabling a long tail of stories, was the only way out.

Retrying `timeout` and `crashed` too lost because they often have a real cause, such as memory pressure or too many workers, that a passing retry would hide; a throwing `play` is the one reason the trial showed flaking on its own. A later trial showed timeouts flaking too, and [ADR 0018](0018-a-story-that-times-out-is-retried-alone.md) retries them, with the browser to itself. A setting per reason lost because it adds public config for a case one reason covers; a separate opt-in key lost because `retries` already defaults to `1` and the change only turns failures into flaky passes, which `retries: 0` still turns off.

## Consequences

- The retries are shared: a story whose `play` threw on its first capture and on one retry has one retry fewer left for a capture that then differs.
- A retry whose `play` throws again goes on retrying. One broken for another reason ends the retries. When no retry captures the snapshot, it's broken with the first capture's broken story, console and image.
- The first retry that captures the snapshot takes the first capture's place: a pass makes the snapshot pass, flaky; one that differs has its diff listed and is retried with the retries left.
- A flaky pass after a `play` that threw keeps the first capture's broken story: its report entry's message names it and its `details` carry `play`'s message and stack, so the flake can still be fixed.
- The page errors of the captures whose `play` threw don't count once a retry captures the snapshot. They are the `play`'s own failure, an assertion's `console.error` or uncaught error, and counting them would fail the run on the flake the retry recovered from. This narrows [ADR 0013](0013-page-errors-fail-test-without-breaking-the-story.md)'s every load of the snapshot. Real network requests still count from every load.
- `update` doesn't use `retries`, and a `play` that throws there still breaks the story.
