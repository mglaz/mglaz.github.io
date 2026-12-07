# mglaz.github.io

Marketing analytics, algo trading and agentic AI: notes and projects. Published at https://mglaz.github.io.

## Writing a post

Add a Markdown file to `_posts/` named `YYYY-MM-DD-short-title.md`:

```markdown
---
title: "Post title"
categories: [agentic-ai]   # one of: marketing-analytics, agentic-ai, algo-trading
---

Post text.
```

The category puts the post on its topic page. GitHub Pages rebuilds the site after each push to `main`.

## Preview locally

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.
