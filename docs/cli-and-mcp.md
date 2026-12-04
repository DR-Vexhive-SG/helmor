# Vexwing CLI & MCP Server

Vexwing ships a companion CLI inside the desktop app bundle. Release builds
install `vexwing`; debug builds install `vexwing-dev`. The terminal entrypoint
always points at the currently installed desktop app so CLI and desktop
versions stay aligned.

## Install

### Settings UI

Open the desktop app → Settings → Experimental → **Command Line Tool** → Install.
This installs a managed launcher to the app bundle's `vexwing-cli`:

- macOS release: `/usr/local/bin/vexwing`
- macOS debug: `/usr/local/bin/vexwing-dev`
- Windows release: `%LOCALAPPDATA%\Vexwing\bin\vexwing.cmd`
- Windows debug: `%LOCALAPPDATA%\Vexwing\bin\vexwing-dev.cmd`

On Windows, open a new terminal after installing so the updated user `PATH` is visible.

### Development

```bash
bun run dev:cli:build
./src-tauri/target/debug/vexwing-cli cli-status
bun run dev:cli:install
vexwing-dev cli-status
```

The debug build reads `~/vexwing-dev/` — same database as `bun run dev`.

## CLI Usage

```bash
vexwing data info
vexwing repo list
vexwing repo add /path/to/repo
vexwing workspace list
vexwing workspace show vexwing/earth            # human-readable ref
vexwing workspace new --repo vexwing
vexwing workspace stack vexwing/earth           # show PR stack for a workspace
vexwing session list --workspace vexwing/earth
vexwing session new --workspace vexwing/earth
vexwing send --workspace vexwing/earth "Refactor the auth module"
```

Debug builds use the same commands under `vexwing-dev`.

`--json` on any command outputs machine-readable JSON. `--data-dir <path>` overrides the data directory.

### Workspace References

Most commands accept either a UUID or a `repo-name/directory-name` shorthand:

```bash
vexwing workspace show 5508edf1-bc73-4c6e-9c3d-21de3eeb25be   # UUID
vexwing workspace show ai-shipany-template/draco                 # shorthand
```

## MCP Server

Run `vexwing mcp` (or `vexwing-dev mcp` in debug) to start a stdio MCP server implementing JSON-RPC 2.0.

### Exposed Tools

| Tool | Description |
|------|-------------|
| `vexwing_data_info` | Data directory and build mode |
| `vexwing_repo_list` | List repositories |
| `vexwing_repo_add` | Register a local Git repo |
| `vexwing_workspace_list` | List workspaces by status |
| `vexwing_workspace_show` | Workspace details |
| `vexwing_workspace_create` | Create workspace |
| `vexwing_session_list` | List sessions |
| `vexwing_session_create` | Create session |
| `vexwing_send` | Send prompt to AI agent |

## Agent Commands

Vexwing agents understand special commands you can send through `vexwing send` or directly in the UI:

### Stacked PR Workflow

Vexwing supports building a large change as a **stack of small, dependent PRs** — one workspace = one branch = one PR, linked by `parentWorkspaceId`. Each PR builds on the one below instead of all branching from `main`, keeping every PR small and reviewable while you keep moving.

The agent provides three commands for stacked PR workflows:

- **`/vexwing-cli stack`** — Plan and build a large change as a stack of dependent PRs, built one layer at a time. The workspace you start from becomes the stack's base (no throwaway launchpad).
- **`/vexwing-cli break`** — Split a change you've *already written* into a stack, confirming the slicing granularity with you first. The starting workspace becomes the root.
- **`/vexwing-cli restack`** — Re-sync a stack after a lower layer changes or merges. Also triggered by the composer's **Restack** button.

**Stack structure:**
- Each layer is a workspace with its own branch
- The sidebar groups stack workspaces together (tip on top → base at bottom) with connector lines
- A stacked workspace's panel header shows a clickable parent-workspace chip instead of a raw target-branch name
- `vexwing workspace stack <ref>` displays the full PR stack chain

## CLI Commands

### Workspace Commands

#### vexwing workspace stack <ref>

Display a workspace's PR stack — shows the whole chain of dependent workspaces from root to tip.

Options:
- `--json` — Output machine-readable JSON format matching the render_stack.py input spec

Example:
```bash
vexwing workspace stack vexwing/earth
vexwing workspace stack vexwing/earth --json | python3 scripts/render_stack.py -
```

#### vexwing workspace new

Create a new workspace, either from a repository or as a stacked workspace on top of an existing workspace.

Syntax:
```bash
vexwing workspace new [--repo <repo>] [--parent <workspace>]
```

Either `--repo` OR `--parent` is required:
- **`--repo <repo>`** — Create a workspace from a repository (for starting fresh)
- **`--parent <workspace-ref>`** — Create a stacked workspace that builds on top of an existing workspace (for stacked PRs). Records the parent workspace ID and sets the child's target branch to the parent's branch.

Examples:
```bash
# Start fresh from a repository
vexwing workspace new --repo vexwing

# Create a stacked workspace for dependent PRs
vexwing workspace new --parent vexwing/earth
```

### Register with Claude Code

macOS:

```bash
claude mcp add vexwing -- /usr/local/bin/vexwing mcp
```

Windows:

```powershell
claude mcp add vexwing -- vexwing mcp
```

Verify: `claude mcp list`

### Register with Claude Desktop

macOS: edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "vexwing": {
      "command": "/usr/local/bin/vexwing",
      "args": ["mcp"]
    }
  }
}
```

Windows: edit Claude Desktop's `claude_desktop_config.json` and use either `vexwing`
after restarting Claude Desktop, or the absolute `vexwing.cmd` path under
`%LOCALAPPDATA%\Vexwing\bin`.

Restart Claude Desktop after changing the config.

### Register with Cursor

macOS: edit `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "vexwing": {
      "command": "/usr/local/bin/vexwing",
      "args": ["mcp"]
    }
  }
}
```

Windows: use `vexwing` after restarting Cursor, or the absolute `vexwing.cmd`
path under `%LOCALAPPDATA%\Vexwing\bin`.

### Dev Mode

Use the debug entrypoint instead:

macOS:

```bash
claude mcp add vexwing-dev -- /usr/local/bin/vexwing-dev mcp
```

Windows:

```powershell
claude mcp add vexwing-dev -- vexwing-dev mcp
```

## Testing the MCP Server

### MCP Inspector (Web UI)

```bash
npx @modelcontextprotocol/inspector -- ./src-tauri/target/debug/vexwing-cli mcp
```

Opens a browser UI to browse tools, invoke them, and inspect protocol traffic.

### Terminal Inspector

```bash
npx @wong2/mcp-cli -- ./src-tauri/target/debug/vexwing-cli mcp
```

### Manual (pipe JSON-RPC)

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
| ./src-tauri/target/debug/vexwing-cli mcp
```
