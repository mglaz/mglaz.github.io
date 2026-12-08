---
title: "Claude Code for analytics work: the practices that actually matter"
categories: [agentic-ai]
description: "Claude Code best practices, each grounded in a real marketing analytics project: MMM, experiments, attribution, reporting and LLM compliance tools."
---

I'm a marketing data analyst at a global fintech broker. My week is marketing mix models across 12 markets, experiment readouts, attribution checks, reporting pipelines and LLM tools for compliance. I run almost all of that through Claude Code, with MCP connections to Redshift, GitLab, Jira and Confluence, and Slack.

Most Claude Code advice is written for software engineers. In analytics the code is usually short. The hard part is knowing which table is right, which KPI the business means, and whether the number at the end is true.

So instead of generic tips, here is each practice with the project where it mattered for me. It builds on Anthropic's [Claude Code best practices](https://code.claude.com/docs/en/best-practices), as of December 2026.

<!-- TODO(Maciej): section 1 needs a real example. See the PR questions. -->
## 1. Start plain, add setup only when it earns its place

Claude Code is good out of the box. A fresh session with a plain, specific prompt gets most typical tasks done, with no custom configuration.

So I don't start with an elaborate setup. I add a rule, a skill or a hook only after I've seen Claude get the same thing wrong twice. Every practice below earned its place that way.

## 2. Tell Claude what it can't see

**The project:** attribution validation for paid traffic. Part of the job was finding cost that landed in the wrong market because users came through a VPN, and spotting in-app fraud patterns.

None of that is visible in the data on its own. A VPN user's spend looks like ordinary spend in another country. Ask Claude "why is CPA high in market X?" and it will give a reasonable answer built on the wrong assumption.

What works is telling it what you know and it can't see: that VPN traffic misattributes cost, which signals you trust, and which ad platforms over-report. When Claude builds the wrong thing, it's usually missing information, not reasoning badly.

| Vague | Specific |
| --- | --- |
| "Why is CPA so high in this market?" | "CPA in this market looks too high. Some cost here may be VPN traffic from other markets. Compare spend against first-time deposits by registration country and IP country, and flag channels where they disagree. Report numbers, not a narrative." |

## 3. Put the knowledge that isn't in the repo into CLAUDE.md

**The project:** the creative performance dashboard. It benchmarks thousands of live ads across every major paid channel, each against similar ads, using KPIs that are matched to the campaign goal and filtered for fraud.

Those KPI rules are business decisions. They don't appear in any table, and Claude can't infer them from the code. That makes them exactly what belongs in `CLAUDE.md`, which loads into every session: KPI definitions, which ads count as comparable, which tables are the source of truth, and known data-quality issues.

What doesn't belong there is anything Claude can read for itself, like the folder layout.

- **Start with `/init`, then cut.** It drafts a file from the codebase; delete what's obvious and fix what's wrong. Aim for under about 200 lines.
- **Scope rules to where they apply.** A rule file can carry a `paths:` list, so SQL conventions only load when Claude works in the SQL folder.
- **Check what loaded.** `/context` shows which memory files are in the session.

<!-- TODO(Maciej): section 4 needs the specifics of your credential-hygiene controls. See the PR questions. -->
## 4. Guidelines go in CLAUDE.md, guarantees go in configuration

**The project:** my day-to-day setup. Claude Code connects to the warehouse, GitLab, Jira and Slack, so credentials sit close to everything it does. That's why I added credential-hygiene controls.

Claude follows `CLAUDE.md` almost every time, but it may decide a guideline doesn't apply. For credentials, "almost" isn't good enough. Those rules belong in a deny rule or a hook, which Claude Code enforces whatever the model decides.

A minimal version looks like this:

```json
{
  "permissions": {
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./secrets/**)"]
  }
}
```

Know where the edges are. Rules match tool calls, not intent, so a script that opens the file isn't caught by a `Read` rule. For an operating-system limit on files and network, also turn on the sandbox with `/sandbox`.

Keep the enforced set small. Every rule occasionally fires when it shouldn't, and someone has to maintain it.

## 5. Define "done" and give Claude a way to check it

**The project:** the creative dashboard again, plus the monthly marketing deck. The dashboard only counts as done when its totals reconcile to the warehouse. The deck is checked against both Redshift and Tableau before it goes to leadership.

That reconciliation is the analytics version of a passing test. Give Claude a check it can run, and it stops handing back numbers that look plausible but aren't.

A `Stop` hook runs a check every time Claude tries to finish and sends it back to work if the check fails:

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

## 6. Get an independent review, not a self-review

**The project:** two LLM compliance tools.

- **Partner website monitoring.** Claude judges partner pages against approved documents, and code checks every claim it makes. Tuning that judge against the compliance team's own labels cut false flags by about 75%.
- **Brand alignment.** I rebuilt an affiliate brand-compliance tool on a deterministic rubric of about 250 rules and 24 failure codes, and A/B tested GPT-4o against GPT-4o-mini. False-positive fact flags fell by about 97%.

The lesson from both: a model is unreliable at grading its own work. A separate judge with explicit rules, checked against human labels, is what made the results trustworthy.

The same applies inside Claude Code. Asking the same session "is this right?" mostly gets agreement. A fresh reviewer that hasn't seen the reasoning is far more useful. A read-only reviewer subagent looks like this:

```markdown
---
name: reviewer
description: Reviews an analysis against the spec it was built from. Use before sharing results.
tools: Read, Grep, Glob
---
You're reviewing an analysis you didn't write. Compare it with the spec you're given.
Check that every requirement is met, that the method matches the spec, and that every
headline number traces to a query. Report only gaps that affect correctness. Skip style.
```

<!-- TODO(Maciej): confirm how you used Claude Code on the pricing experiment. See the PR questions. -->
## 7. Plan first, then build from the plan

**The project:** a 60-day partner pricing experiment that I took over partway through and delivered. The method was difference-in-differences with bootstrap confidence intervals, a Poisson power analysis and a screen across markets to pick controls.

The deliverables were a readout, a methodology guide and a re-test spec. Writing the method down first was what made the readout defensible, and the spec is what lets someone run it again.

That's the same workflow Anthropic recommends for Claude Code. Brainstorm with Claude, write the result to a spec file, then start a fresh session and build from the spec with clean context.

## 8. Turn repeatable jobs into skills

**The project:** monthly partnership reporting. I automated it in Python, then rebuilt a full year of report history by script.

Any job you do every month is a skill waiting to be written. A skill holds the detailed procedure, so the result is the same every time and anyone can run it. I keep my own skills for planning, scaffolding a new analysis and kicking off a project.

## 9. Connect the tools you use, and disconnect the rest

**The project:** my everyday workflow. MCP connections to Redshift, GitLab, Jira and Confluence, and Slack are what make Claude Code an analytics tool, not just a coding tool. From one session it can reach the ticket, the warehouse, the spec and the team channel.

But every connected server adds its tool names and instructions to the context, whether you use them or not. Turn off the ones a project doesn't need.

<!-- TODO(Maciej): section 10 needs a real example. See the PR questions. -->
## 10. Effort is a setting, not a phrase

"Think step by step", "think hard" and "be thorough" are ordinary prompt text, not switches. They nudge Claude within its current effort level but can't raise it. For a hard modelling question, raise the [effort level](https://code.claude.com/docs/en/model-config#adjust-effort-level) instead, or use `ultrathink` for deeper reasoning on a single turn.

## 11. Let it run unattended, with limits

**The project:** the partner website monitor. A single unattended run covers the whole partner network, thousands of pages, with no one watching.

That only works when five questions have clear answers. For any unattended Claude Code run, items 3 and 4 map to permission rules or the sandbox, and to `--max-turns` or `--max-budget-usd`.

<!-- TODO(Maciej): confirm items 3 to 5 match how the monitor actually runs. See the PR questions. -->
1. **Does it know what done looks like?** Every page has a verdict against the approved documents.
2. **Can it check its own work?** Code checks on every claim the judge makes.
3. **What may it touch?** Read access to the pages and documents, and nothing that changes them.
4. **What stops it?** A fixed list of pages and a spend limit.
5. **Who signs off?** Flags go to the compliance team, not straight to partners.

`claude -p` runs a single prompt and exits, so it fits in a script or a scheduled job. For recurring work, `/loop` repeats a prompt inside an open session, and `/schedule` sets up a cloud task that runs while your laptop is closed.

<!-- TODO(Maciej): section 12 needs your own before/after habits. See the PR questions. -->
## 12. Habits you can drop

Some popular advice was a workaround for older models:

- **ALL CAPS and "IMPORTANT".** Current models follow a plainly worded line, and shouting makes Claude over-apply the rule. If a rule can't bend, make it a deny rule or a hook.
- **"Keep going, don't stop until done."** This now causes over-work more often than it fixes a stall. Give Claude a check to pass instead.
- **Describing your folder structure in CLAUDE.md.** Claude reads the repo itself.
- **Subagents just to save context.** Context windows are large and compaction is automatic. Subagents are still worth it for parallel work and independent review.

`/clear` between unrelated tasks still matters, though. A focused session gives better answers and costs less.

## What's next

I'm turning each of these into a short video with the same examples. If there's one you'd like to see first, let me know on [LinkedIn](https://www.linkedin.com/in/maciej-glazek).

**Sources:** [Claude Code best practices](https://code.claude.com/docs/en/best-practices), [permissions](https://code.claude.com/docs/en/permissions), [sandboxing](https://code.claude.com/docs/en/sandboxing), [hooks](https://code.claude.com/docs/en/hooks), [headless mode](https://code.claude.com/docs/en/headless), [scheduled tasks](https://code.claude.com/docs/en/scheduled-tasks).
