# dotfiles

> There's no place like ~/ 🏠

Personal configuration files.

## Bootstrap the CLIs on macOS

If `mise` is missing, use the [official installer](https://mise.jdx.dev/getting-started.html) from your home directory.

```zsh
cd ~
curl -fsSL https://mise.run | sh
```

For the default install, add these lines to `~/.zshrc` once, skipping any setup you already have. Open a new terminal.

```zsh
export PATH="$HOME/.local/bin:$PATH"
eval "$(mise activate zsh --shims)"
```

To install only the three coding tools, run the following from your home directory. Skip this step if you already installed the full [mise configuration](home/.config/mise/config.toml).

```zsh
cd ~
mise use --global agy@latest claude-code@latest codex@latest
```

In a new terminal, run `mise --version`, `agy --version` (Antigravity), `claude --version` (Claude Code), and `codex --version`. If a desktop app also provides a CLI, compare `type -a codex` with `mise which codex` to check which installation runs.

## Quick Start with a Coding Agent

The easiest way to apply these dotfiles is using a coding agent in this repository:

```bash
cd ~/repo/VdustR/dotfiles  # or wherever you cloned this repo
```

Then start Claude Code or Codex from that directory:

```bash
claude
# or
codex
```

Then ask:

> Apply these dotfiles to my system

## Contents

| Path | Description |
|------|-------------|
| `AGENTS.md` | Shared repository instructions for coding agents |
| `CLAUDE.md` | Claude Code wrapper that imports root `AGENTS.md` |
| `.gitignore` | Repo-only ignores (worktrees, runtime artifacts) |
| `home/.bunfig.toml` | Bun waits 24 hours before resolving newly published npm versions |
| `home/.gitignore` | Global gitignore (macOS, local files) |
| `home/.agents/AGENTS.md` | Shared personal agent instructions, installed once and linked into each agent client |
| `home/.claude/session-naming/` | Native Claude Code lifecycle integration for automatic session naming |
| `home/.config/mise/config.toml` | mise global tool configuration |
| `home/.config/fnox/config.toml` | fnox global config: output redaction and the macOS Keychain provider, no secret entries |

## Manual Installation

See [AGENTS.md](AGENTS.md) for detailed installation steps.

For [Bun](https://bun.sh/docs/runtime/bunfig#install-minimumreleaseage), copy `home/.bunfig.toml` to `~/.bunfig.toml` if the file is missing. If it exists, set `minimumReleaseAge = 86400` under `[install]` and preserve the other settings.

## License

[MIT](LICENSE)
