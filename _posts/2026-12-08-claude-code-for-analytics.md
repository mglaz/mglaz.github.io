---
title: "Claude Code for analytics work: the practices that actually matter"
categories: [agentic-ai]
description: "Claude Code best practices, translated from software engineering to everyday marketing analytics: context, CLAUDE.md, guardrails, verification, review and unattended runs."
---

I'm a marketing data analyst. Most of my week is marketing mix models, experiment readouts, reporting pipelines and the odd LLM tool. I run almost all of that work through Claude Code, with MCP connections to the warehouse, GitLab, Jira and Confluence, and Slack.

Most Claude Code advice is written for software engineers: fix the login bug, add the widget, make the tests pass. Analytics is different. The code is usually short. The hard part is knowing which table is right, which KPI definition the business uses, and whether the number at the end is actually true.

This post collects the practices that changed my results most, translated to that kind of work. It's based on Anthropic's [Claude Code best practices](https://code.claude.com/docs/en/best-practices) and my own habits, as of December 2026.

## 1. Start plain, add setup only when it earns its place

Claude Code is good out of the box. A fresh session with a plain, specific prompt gets you most of the way on a typical task, with no custom configuration at all.

So I don't start with an elaborate setup. I add a rule, a skill or a hook only after I've seen Claude get the same thing wrong twice. Everything below is something that earned its place that way.

## 2. Tell Claude what it can't see

This is the single most important habit for analytics. When Claude builds the wrong thing, it's usually because it was missing information, not because it reasoned badly.

In analytics, the missing information is almost never in the code. It's in people's heads:

- which of three revenue tables is the source of truth
- that a market was paused in March, so its zero spend isn't a data error
- that "CPA" in the leadership deck means cost per first-time deposit, not per registration
- that one ad platform double-counts conversions on app installs

Compare two prompts (the numbers are made up):

| Vague | Specific |
| --- | --- |
| "Why did CPA go up last month?" | "CPA per first-time deposit rose about 15% in Germany in November. Check spend by channel and the FTD count against the warehouse. We paused affiliate traffic mid-month, so separate the before and after periods. Report the drivers with numbers, not a narrative." |
| "Build an MMM for Poland." | "Fit a Meridian model for Poland on the weekly data in `data/pl_weekly.parquet`. Use the same channel priors as the Germany config. Hold out the last 8 weeks and report wMAPE on the holdout before anything else." |

Vague prompts still have their place. "What would you improve in this notebook?" leads somewhere wider. It may not be where you wanted, but sometimes it's somewhere you wouldn't have thought of.

If you want the fuller version of something, say "be ambitious". Claude tends to build the smallest thing that satisfies a request, because it can't see how much you were hoping for.

## 3. Use CLAUDE.md for knowledge that isn't in the repo

`CLAUDE.md` is loaded into every session. That makes it the right home for the head-knowledge from the previous section. Things like KPI definitions, table caveats, the fiscal calendar, naming conventions for reports, and who signs off on what.

What doesn't belong there is anything Claude can read for itself, like the folder layout or what a function does.

A few habits that keep it useful:

- **Start with `/init`, then cut.** It drafts a file from the codebase; your job is to delete what's obvious and fix what's wrong. Aim for under about 200 lines.
- **Scope rules to where they apply.** A rule file can carry a `paths:` list, so SQL style rules only load when Claude works in `sql/`, and modelling conventions only in `models/`.
- **Check what actually loaded.** `/context` shows which memory files are in the session.

## 4. Guidelines go in CLAUDE.md, guarantees go in configuration

This one took me a while to appreciate. Claude follows `CLAUDE.md` almost every time, but it's allowed to decide a guideline doesn't apply. For most rules that's fine. For a few, "almost" isn't good enough.

In analytics those few are usually about data access: never read the credentials file, never open raw customer-level exports, never push to a shared branch without review. Those belong in a deny rule or a hook, which Claude Code itself enforces, whatever the model decides.

```json
{
  "permissions": {
    "allow": ["Bash(pytest tests/ -q)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./secrets/**)", "Read(./data/raw/customers/**)"]
  }
}
```

Two things to know about where the edges are. Rules match tool calls, not intent, so a script that opens the file isn't caught by a `Read` rule. For a real operating-system limit on files and network, turn on the sandbox with `/sandbox` as well.

Keep the enforced set small. Every rule occasionally fires when it shouldn't, and someone has to maintain it. If you have forty of them, most are probably preferences.

## 5. Define "done" and give Claude a way to check it

Claude does its best work when it knows what finished looks like and can check for itself. In software that's a failing test that has to pass. In analytics, the best check is usually reconciliation.

My creative performance dashboard, for example, only counts as done when its totals reconcile to the warehouse. The monthly marketing deck is checked against both the warehouse and Tableau. Turn that into something Claude can run, and it stops handing back numbers that look plausible but aren't.

A `Stop` hook runs a check every time Claude tries to finish, and sends it back to work if the check fails:

```json
{
  "hooks": {
    "Stop": [
      { "hooks": [
        { "type": "command", "command": "python checks/reconcile.py 1>&2 || exit 2" }
      ] }
    ]
  }
}
```

Good analytics checks to wire in this way:

- totals match the warehouse within a tolerance
- row counts per market and date aren't missing any days
- unit tests on metric functions, such as CPA with zero deposits
- a model's holdout error is reported before its coefficients

## 6. Get an independent review, not a self-review

I learned this building an LLM compliance checker: a model is unreliable at grading its own work. What worked was a separate judge, plus code checks on every claim. Tuning that judge against the compliance team's labels cut false flags by about 75%.

The same applies inside Claude Code. Asking the same session "is this right?" mostly gets agreement. A fresh reviewer that hasn't seen the reasoning is much more useful. I keep a read-only reviewer subagent for analysis work:

```markdown
---
name: reviewer
description: Reviews an analysis against the spec it was built from. Use before sharing results.
tools: Read, Grep, Glob
---
You're reviewing an analysis you didn't write. Compare it with the spec you're given.
Check that every requirement is met, that the method matches the spec (control
groups, date windows, exclusions), and that every headline number can be traced to
a query. Report only gaps that affect correctness. Skip style.
```

## 7. Plan in one session, build in a fresh one

For anything bigger than a quick query, I brainstorm with Claude first and write the result to a `SPEC.md`. That might be an experiment design, a model specification or a dashboard's metric definitions. Then I start a new session to build from the spec, with clean context.

This is how I ran a 60-day pricing experiment readout. First came a methodology guide and the analysis spec (difference-in-differences, bootstrap intervals, power analysis). Then the build, then a review against that spec. The spec also became the re-test plan.

## 8. Turn repeatable jobs into skills

Anything you do every month is a skill waiting to be written: partnership reporting, deck verification, data-quality checks before a model refresh. A skill holds the detailed procedure, so the result is the same every time and anyone on the team can run it. I use my own for planning, scaffolding a new analysis and kicking off a project.

## 9. Connect the tools you use, and disconnect the rest

MCP connections to the warehouse, Jira, Confluence and Slack are what make Claude Code an analytics tool, not just a coding tool. But every connected server adds its tool names and instructions to the context, whether you use them or not. Turn off the ones a project doesn't need.

## 10. Effort is a setting, not a phrase

"Think step by step", "think hard" and "be thorough" are ordinary prompt text, not switches. They nudge Claude within its current effort level but can't raise it. For a hard modelling question, raise the [effort level](https://code.claude.com/docs/en/model-config#adjust-effort-level) instead, or use `ultrathink` for deeper reasoning on a single turn.

## 11. Letting it run unattended

Some analytics jobs are natural batch runs: the same check across 12 markets, or a compliance scan across thousands of partner pages. `claude -p` runs a single prompt and exits, so it fits in a script, a scheduled job or CI.

Before I let a run go without watching, I check five things:

1. **Does it know what done looks like?** A spec, a goal or a check it has to pass.
2. **Can it check its own work?** A reconciliation script, a `Stop` hook, a review step.
3. **What may it touch?** Permission rules, the sandbox, one branch it may push to.
4. **What stops it?** `--max-turns`, `--max-budget-usd`, a spend limit.
5. **Where does the result go, and who signs off?** A pull request or a summary, and a person approves anything you can't take back.

```bash
for market in $(cat markets.txt); do
  claude -p "Run the monthly data-quality checks for $market and write the report to reports/$market.md. Reply OK or FAIL." \
    --allowedTools "Read,Write,Bash(python checks/*)" \
    --permission-mode dontAsk \
    --max-turns 20
done
```

For recurring work, `/loop` repeats a prompt inside an open session, and `/schedule` sets up a cloud task that runs while your laptop is closed.

## 12. Habits you can drop

Some popular advice was a workaround for older models:

- **ALL CAPS and "IMPORTANT".** Current models follow a plainly worded line, and shouting makes Claude over-apply the rule. If a rule can't bend, make it a deny rule or a hook.
- **"Keep going, don't stop until done."** This now causes over-work more often than it fixes a stall. Give Claude a check to pass instead.
- **Describing your folder structure in CLAUDE.md.** Claude reads the repo itself.
- **Subagents just to save context.** Context windows are large and compaction is automatic. Subagents are still worth it for parallel work and independent review, but they cost extra tokens.

`/clear` between unrelated tasks still matters, though. A focused session gives better answers and costs less.

## What's next

I'm turning each of these into a short video with a concrete analytics example. If there's one you'd like to see first, let me know on [LinkedIn](https://www.linkedin.com/in/maciej-glazek).

**Sources:** [Claude Code best practices](https://code.claude.com/docs/en/best-practices), [permissions](https://code.claude.com/docs/en/permissions), [sandboxing](https://code.claude.com/docs/en/sandboxing), [hooks](https://code.claude.com/docs/en/hooks), [headless mode](https://code.claude.com/docs/en/headless), [scheduled tasks](https://code.claude.com/docs/en/scheduled-tasks).
