# mglaz.github.io

Marketing analytics, algo trading and agentic AI: notes and projects. Published at https://mglaz.github.io.

The site is plain Jekyll on GitHub Pages with its own layouts (no theme), so GitHub builds it on every push to `main`.

## Writing a post

Add a Markdown file to `_posts/` named `YYYY-MM-DD-short-title.md`:

```markdown
---
title: "Post title"
categories: [agentic-ai]   # one or more of: marketing-analytics, agentic-ai, algo-trading, side-projects
description: "One sentence shown under the title and in post lists."
---

Post text.
```

Work in progress goes in `_drafts/` (no date in the file name). Drafts are never published.

## Adding a project (case study)

Copy `_projects/_template.md` to `_projects/my-project.md` and fill in the front matter: summary, business question, data, tools, status and links. The body follows Summary, Problem, Method, Validation, Results, Recommendation, Limitations. Projects appear on the home page and on `/projects/`.

## Adding an interactive chart

Charts use [Vega-Lite](https://vega.github.io/vega-lite/), which is what Altair produces in Python.

1. Build the chart in Python with Altair and save the spec:
   ```python
   chart.save("assets/charts/my-chart.json")
   ```
2. Add `charts: true` to the post's front matter.
3. Place it in the text:
   ```liquid
   {% raw %}{% include chart.html spec="/assets/charts/my-chart.json" caption="One sentence that states the finding." data="/assets/charts/my-chart.csv" %}{% endraw %}
   ```

The site styles every chart the same way (fonts, grid, a colourblind-safe palette, light and dark mode) and adds tooltips and a PNG/SVG download. Leave colours out of the spec unless they carry meaning. See `_drafts/chart-example.md`.

## Preview locally

```bash
bundle install
bundle exec jekyll serve --drafts
```

Then open http://localhost:4000.
