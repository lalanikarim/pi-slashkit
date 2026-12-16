# AGENTS.md

Guidance for AI agents working in this repository.

## What this is

`pi-slashkit` is a [pi](https://pi.dev) package: a collection of custom slash commands, installable via `pi install git:github.com/lalanikarim/pi-slashkit@main`. Each command is one TypeScript extension file in `extensions/`, auto-discovered by pi (no `pi.extensions` manifest needed).

## Hard rules

1. **Host-provided packages go in `peerDependencies` with `"*"`, never in `dependencies`.** Pi supplies `@earendil-works/pi-coding-agent`, `@earendil-works/pi-agent-core`, `@earendil-works/pi-ai`, `@earendil-works/pi-tui`, and `typebox` to extensions. A physical copy in `node_modules` bypasses pi's module mapping and creates duplicate classes/registries (pi warns about this).
2. **No build step.** Pi loads extensions via jiti — plain TypeScript files, no compilation or bundling.
3. **Never register a command that collides with a built-in slash command.** Built-ins: `settings`, `model`, `tree`, `thinking`, `scoped-models`, `export`, `import`, `share`, `bug`, `copy`, `name`, `session`, `changelog`, `hotkeys`, `fork`, `clone`, `trust`, `login`, `logout`, `new`, `compact`, `resume`, `reload`, `quit`. Colliding names are skipped from autocomplete (or exposed under a mangled invocation name) and produce diagnostics.
4. **After `ctx.newSession()` / `ctx.fork()` / `ctx.switchSession()`, the old `pi` and command `ctx` are stale** — using them throws. Post-switch work goes in the `withSession` callback (replacement ctx only). Note the replacement ctx has no `setModel`/`setThinkingLevel`.
5. **State that must survive session replacement**: capture it as plain data before the switch, stash it in module-level state (the jiti module cache survives replacement; only `/reload` or a cwd change clears it), and re-apply it from the new instance's `session_start` handler. See `extensions/clear.ts` for the reference pattern.

## Adding a command

1. New file `extensions/<command-name>.ts` — one command per file, self-contained (module-level state is per-file).
2. Import types only where possible (`import type ...`) so nothing is needed at runtime beyond host packages.
3. Update the Commands section of `README.md`.
4. Bump `version` in `package.json` and add a `CHANGELOG.md` entry with a `## x.y.z - YYYY-MM-DD` heading — pi matches changelog entries against the version field and shows them to users on package updates.

## Testing

- Install locally: `pi install /path/to/this/repo`, then `/reload` in pi (or one-off: `pi -e ./extensions/<command>.ts`).
- Always verify in a **fresh pi session** — extension module state is per-process, and session-replacement behavior only manifests across a `/new`-style switch.
- Check the slash-command autocomplete for your command; package-sourced commands show a `[u:git:...]` source tag prefix, which is normal.

## Style

- Follow the existing `extensions/clear.ts` structure: doc comment explaining *why* (especially non-obvious pi lifecycle behavior), then imports, module state, and the default export factory.
- Prefer explicit error surfacing via `ctx.ui.notify(..., "warning")` over silent fallbacks.
- Keep commands small; if a command grows multiple concerns, split into separate files rather than one large extension.
