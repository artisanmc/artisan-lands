# ArtisanLands — Claude instructions

Land claims by chunk for Paper and Folia. Formerly MSLands; the package stays `fr.iban.lands` so Warps and MSBoosts run unchanged. An add-on of Artisan: from Artisan it imports `net.artisanmc.modules.api.*` only.

```bash
./gradlew build   # compile + tests
```

The map of the code is `ARCHITECTURE.md`; the developer's detail is `README.md`.

## Code size and readability

The code is read by a human. These limits are checked in CI (`node tools/code-size/check-sizes.mjs`)
for files and folders, and are rules to follow for the rest:

- A source file has at most **400 lines**; a folder holds at most **25 source files** directly.
  What is over today is listed in `tools/code-size/code-size.json` and may only shrink: never
  add lines to a listed file without taking at least as many out, and never raise a number there.
- A function has at most **80 lines**, a React component at most **200**. One exported component
  per file; a sub-component of more than 50 lines gets its own file.
- A class takes at most **10 constructor parameters**. More means it does several jobs: split it.
- A class receives what it needs through its constructor: its dependencies are read in one place
  and a test can replace them. It does not fetch them from the plugin. No interface for a class
  with a single implementation, unless it sits at a module boundary or a test needs a fake.
- Before adding to a big file, ask where the new code belongs. A new file in a package named
  after what it does is the default; `utils` and the root package are not places to drop it.
- A test lives in the same package as the class it tests.
- A test's name says what is expected, in the words of whoever sees it (`settings the owner
  edited survive the update`, not `migrate returns false`): the tests are where the expected
  behaviour is written, because they fail when it stops being true. The test of a pure helper
  keeps the helper's own terms.
- One class, one job, named after that job with the usual words: `…Service` (rules),
  `…Repository` (storage), `…Registry` (what is in memory), `…Factory`, `…Mapper`, `…Listener`,
  `…Command`. A class is split when it has several reasons to change: the reader then opens only
  the part that matters. A split has gone too far when following one action means opening more
  than three files, or when a class of under twenty lines only passes a call along.
- An abstraction (interface, base class, factory) is created at the second real case, never for
  an imagined one: three similar lines are easier to read than an early abstraction. When the
  same `when`/`switch` on a type comes back in three functions or more, one implementation per
  variant behind an interface reads better; a single `when` on a sealed type stays as it is.
- These rules exist so that a human can read the code. Where applying one makes the code harder
  to read, the reason wins over the rule: say so in the pull request.
- The code reads without comments: names say what a thing is in ordinary words
  (`previewValues`, not `tried`), and a block that needs explaining becomes a function with a name.
  No comment that repeats the code. A comment says what holds now,
  never what changed or when: that history is in git (a version number raised: the reason goes in
  the commit message).
  A reason the code cannot show goes where it is read once:
  a rule that holds in many places (threads, what a module may import) is written in this file
  or in the invariants, never repeated in comments; a reason that holds at one place only (a
  quirk of the Minecraft client at this packet) is one plain sentence there, and a test that
  fails when it is broken where one can be written. Javadoc stays on the public API that add-ons call.
- The map of the code is `ARCHITECTURE.md`: keep it to one page and update it when a package or a
  Gradle module is added, moved or removed.
