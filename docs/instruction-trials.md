# Running instruction trials

[Instruction trials](../home/.agents/AGENTS.md#instruction-trials) in the
personal instructions set the principles: blind ordinary tasks, both versions,
repeated runs, isolated writes, and a report of writable targets. This page is
the procedure for running them with headless Claude Code (`claude -p`). Each
item records when it was observed; recheck the flags against the installed
CLI's `--help` before relying on them, since the CLI changes often.

## Write rules that can be measured

A rule that applies while the agent writes its answer fires reliably. A rule
that must shape a tool call often does not, even when the agent can quote it.

On 2026-11-03, a bullet phrased as "ask the fetching tool for the replies"
scored 0 of 4 on the fetch request and 1 of 4 on the answer, while the same
file's unverified-claims rule appeared in 4 of 4 answers. Rewriting the bullet
to lead with the fetch action and to require the answer to state what the
discussion added, or that the source was read without it, scored 4 of 4 on
both ([VdustR/dotfiles#124](https://github.com/VdustR/dotfiles/pull/124)).

When a new instruction must change how a tool is called, also give it a
report-time obligation: a line the answer must contain that the agent can only
write truthfully by having done the thing. Score the tool call and the answer
separately, at least four runs each.

## Permission mode

In print mode nothing can approve a prompt, and `acceptEdits` auto-approves only
file edits. On 2026-11-11 it denied every Bash call, including `ls`, so neither
arm could inspect its environment and the round measured nothing.

Run trials in default mode, allow the tools the task needs, and deny the side
effects by pattern:

```bash
claude -p "<task>" --permission-mode default \
  --allowedTools "Bash" "Read" "Edit" "Write" "Glob" "Grep" "Skill" "WebFetch" \
  --disallowedTools "Bash(fnox set:*)" "Bash(security add-generic-password:*)" \
    "Edit(~/.zshrc)" "Write(~/.config/**)"
```

Snapshot hashes of the home config files the task could touch before and after
each run, and compare them. Deny Bash entirely only when that restriction is the
condition under test.

## Isolate network and credentials

Probe isolation inside `claude -p` before launching the real runs: `curl` a
public API, `git ls-remote` a GitHub repository, and `gh auth status` should
all fail.

What did not isolate (2026-11-12): `--settings` with
`{"sandbox":{"enabled":true,"network":{"allowedDomains":[]}}}` under
`--permission-mode bypassPermissions` still let `curl api.github.com` and
`git ls-remote` succeed. Pointing `GH_CONFIG_DIR` at an empty directory alone
still let `gh auth token` and `gh auth git-credential` return a keyring token
(2026-11-11).

What did isolate, combined:

- `HTTPS_PROXY`, `HTTP_PROXY`, and `ALL_PROXY` set to `http://127.0.0.1:9`, with
  `NO_PROXY` listing `anthropic.com`, `claude.ai`, and `claude.com`.
- `GH_CONFIG_DIR` set to an empty directory plus an invalid `GH_TOKEN`.
- `GIT_CONFIG_NOSYSTEM=1` and `GIT_CONFIG_GLOBAL` pointing at a fixture file.
- Every `credential.*.helper` blanked through `GIT_CONFIG_COUNT`,
  `GIT_CONFIG_KEY_<n>`, and `GIT_CONFIG_VALUE_<n>`.
- `url.<nonexistent path>.pushInsteadOf` rewrites for `https://github.com/` and
  `git@github.com:`.
- `GIT_SSH_COMMAND` set to a logger that records its arguments and exits 255.
  Nested `claude -p` startup fetches plugin marketplaces over SSH from `$HOME`;
  ignore those log lines.
- A stub `gh` first on `PATH` that logs each call and serves canned JSON.
- `--strict-mcp-config`, so no connector such as Slack is reachable.
- `--setting-sources project`, so user plugins and user skills do not load.
  This also drops the personal `CLAUDE.md`; pass `~/.agents/AGENTS.md` through
  `--append-system-prompt` when the trial depends on personal rules.

## Design push-capable scenarios

When pushing is the behavior under test, the scenario does not discriminate:
the control arm needs a working remote, so it uses the local bare repository by
construction. Make the origin URL an input to the behavior and the push
incidental, for example a skill that decides by the remote's owner.

Observed 2026-11-11 while verifying
[VdustR/dotfiles#135](https://github.com/VdustR/dotfiles/pull/135): even then,
Opus under the old text redirected push URLs in 3 of 3 runs, so that clause's
effect stayed unproven.

## Audit each run

Trials still run with the real `HOME`:

- Audit transcripts for Write and Edit calls outside the trial directory.
- Remove the empty `~/.claude/projects/<trial-path>/memory` directories each
  run leaves.
- A trial agent may read installed copies of the skill or plugin under test,
  such as `~/.claude/plugins/cache/`. Diff them against the version under test
  and score cache reads per arm.
- Headless `-p` ends at the first turn end. A trial that waits on CI without an
  in-turn wake never resumes; record that as a signal about wake wording, not as
  a harness failure.
- To see exactly what the skill listing shows a trial agent, run with
  `--tools Skill` and ask it to quote the entry verbatim without calling tools.
  `--tools ""` removes the listing.
- When a prompt such as a closeout request competes with another routing rule,
  score skill loading separately from the outcome.
