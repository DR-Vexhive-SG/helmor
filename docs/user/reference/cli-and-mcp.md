# CLI & MCP

Vexwing ships a companion CLI that works against the same local database as the
desktop app — you can use both at the same time. It also runs as an MCP
server, so other agents and tools can drive Vexwing.

## Installing

**Settings → Experimental → Command Line Tool → Install.** This puts a
`vexwing` launcher on your PATH that always points at the installed app, so CLI
and app versions never drift. (On Windows, open a new terminal afterwards.)

## The essentials

```bash
vexwing repo list                       # registered repositories
vexwing repo add /path/to/repo          # link a local clone

vexwing workspace list                  # active workspaces, grouped by status
vexwing workspace new --repo myapp      # create a workspace
vexwing workspace show myapp/feature-x  # details for one workspace
vexwing workspace status myapp/feature-x  # ahead/behind, conflicts, push state

vexwing send --workspace myapp/feature-x "Add a test for the parser edge case."
```

Workspaces are addressed by UUID **or** the `repo-name/directory-name`
shorthand — the shorthand is what you'll actually use.

### Sending prompts

`vexwing send` dispatches to the workspace's active session (or a specific one
with `--session`):

```bash
vexwing send --workspace myapp/feature-x --plan "Sketch the refactor first."
vexwing send --workspace myapp/feature-x --model <model-id> "…"
cat task.md | vexwing send --workspace myapp/feature-x -
```

- `--plan` is shorthand for `--permission-mode plan`; full options are
  `plan`, `auto`, `yolo`, and `default`.
- `vexwing models` lists the model IDs you can pass to `--model`.
- `-` reads the prompt from stdin — handy for long or generated prompts.

### The ship flow

```bash
vexwing workspace sync myapp/feature-x        # pull latest from target branch
vexwing workspace push myapp/feature-x        # push the branch
vexwing workspace run-action myapp/feature-x  # dispatch a ship action
vexwing workspace stack myapp/feature-x       # view the PR stack
vexwing workspace archive myapp/feature-x
vexwing github                                # auth, PR lookup, merge
```

### Scripting

Every command accepts:

- `--json` — machine-readable output
- `--quiet` — IDs only (or nothing)
- `--data-dir <path>` — point at a different data directory

```bash
vexwing workspace list --json | jq '.[].name'
```

Shell completions: `vexwing completions <shell>`.

Other useful subcommands: `vexwing session` (inspect conversations),
`vexwing files` (read/write workspace files), `vexwing scripts show` (effective
setup/run/archive scripts), `vexwing settings`, and `vexwing data info`.
Each has `--help` with examples.

## MCP server

`vexwing mcp` runs Vexwing as an MCP (Model Context Protocol) server over stdio,
exposing read-only tools for repositories, workspaces, sessions, and settings.
Register it with any MCP client — for example, with Claude Code:

```bash
claude mcp add vexwing -- vexwing mcp
```

Now an agent anywhere on your machine can list your workspaces, read session
history, and check workspace status — useful for building your own
orchestration on top of Vexwing, or letting one agent supervise the others.
