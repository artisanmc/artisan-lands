# Architecture — the map

ArtisanLands: Land claims by chunk for Paper and Folia. Formerly MSLands; the package stays `fr.iban.lands` so Warps and MSBoosts run unchanged. One page: the parts, the patterns, where new code goes.
The developer's detail is in `README.md`; size rules are in `CLAUDE.md`.

## The parts

```
src/main/java/fr/iban/lands/   the Paper plugin (one Gradle module)
```

## Patterns, and what enforces them

| Pattern | What it means here | Enforced by |
|---|---|---|
| Add-on of Artisan | From Artisan, the plugin imports `net.artisanmc.modules.api.*` only. Artisan provides the database, the menus, the translations and the editor. | The `compileOnly` dependency on `artisan-core-api` |
| Composition root | `LandsPlugin` builds every object at start and hands each its dependencies. No global state elsewhere. | Review |
| Service over a repository | `LandService` holds the rules, `LandRepository` the lands in memory and their saving; both are interfaces in `api`. | Review |
| Ports for optional plugins | BlueMap and guilds are reached through interfaces (`ClaimVisualization`, `AbstractGuildDataAccess`) so the plugin runs without them. | Review |

## Packages

Packages (`fr.iban.lands`):

| Package | Holds |
|---|---|
| (root) | `LandsPlugin` (start, wiring) |
| `api` | `LandService`, `LandRepository`: what other plugins call |
| `model`, `model.land`, `enums` | Lands (`PlayerLand`, `GuildLand`, `SystemLand`, `SubLand`), chunks, trusts, flags and actions |
| `service` | The implementations of `api` |
| `storage` | SQL: schema, queries, the import from MSLands |
| `sync` | Changes sent to the other servers |
| `listeners` | One listener per kind of protected event (blocks, damage, pistons, portals…) |
| `commands` | `/land`, `/lands` and the others |
| `menu` | The Artisan module (`LandsModule`): data and actions of the menus |
| `integration.claims`, `integration.bluemap` | Claims drawn on BlueMap |
| `guild` | Access to ArtisanGuilds |
| `events` | Bukkit events the plugin fires |
| `utils`, `task`, `messages` | Selection tools, the potion task, messages |

## Where does new code go?

| You are adding… | Put it in |
|---|---|
| A protection (what a flag allows) | `listeners`, asking `LandService` |
| A rule on lands or trusts | `service` |
| A column or a query | `storage` |
| Something a menu shows or a button does | `menu` |
| A helper | the package of what it helps; `utils` is already too broad |

## Tests

`src/test/`, in the same package as the class tested. `./gradlew build` runs them.
