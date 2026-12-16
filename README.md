# pi-slashkit

Extra slash commands for [pi](https://pi.dev) — session and context management that keeps your model and thinking settings intact.

## Commands

### `/clear`

Start a fresh session (like the built-in `/new`) **without** resetting your currently selected model or thinking level.

The built-in `/new` resolves the new session's model from CLI args / saved defaults / scoped models, and its thinking level from configured defaults — your in-session selection (`Ctrl+P`, `Shift+Tab`) is lost. `/clear` captures both before the switch and re-applies them on the replacement session.

The old session file is kept and remains resumable via `/resume` or `/tree`.

## Install

From git:

```bash
pi install git:github.com/<you>/pi-slashkit@main
```

From npm (once published):

```bash
pi install npm:<you>/pi-slashkit
```

From a local checkout:

```bash
pi install /path/to/pi-slashkit
```

Then `/reload` (or restart pi). Verify with `pi list`.

## Development

- Extensions live in `extensions/`, one file per command, auto-discovered by pi.
- Host-provided packages (`@earendil-works/pi-*`, `typebox`) are declared as `peerDependencies` only — never in `dependencies`.
- Session-replacement pattern: after `ctx.newSession()` the old `pi`/`ctx` are stale and the replacement ctx has no model/thinking setters. State that must survive the switch is captured as plain data before the call, stashed in module-level state (the jiti module cache survives session replacement; only `/reload` or a cwd change clears it), and re-applied from the new instance's `session_start` handler.

## License

MIT
