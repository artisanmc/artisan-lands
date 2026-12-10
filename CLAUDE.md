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
- Before adding to a big file, ask where the new code belongs. A new file in a package named
  after what it does is the default; `utils` and the root package are not places to drop it.
- A test lives in the same package as the class it tests.
- One class, one job (single responsibility), named after that job with the usual words:
  `…Service` (rules), `…Repository` (storage), `…Registry` (what is in memory), `…Factory`,
  `…Mapper`, `…Listener`, `…Command`. Many small classes are better than one large one.
- The code reads without comments: names say what a thing is in ordinary words
  (`previewValues`, not `tried`), and a block that needs explaining becomes a function with a name.
  No comment that repeats the code. A reason the code cannot show goes where it is read once:
  a rule that holds in many places (threads, what a module may import) is written in this file
  or in the invariants, never repeated in comments; a reason that holds at one place only (a
  quirk of the Minecraft client at this packet) is one plain sentence there, and a test that
  fails when it is broken where one can be written. Javadoc stays on the public API that add-ons call.
- The map of the code is `ARCHITECTURE.md`: keep it to one page and update it when a package or a
  Gradle module is added, moved or removed.
