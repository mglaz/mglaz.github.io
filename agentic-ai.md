---
layout: page
title: Agentic AI
permalink: /agentic-ai/
---

Working with frontier models, building agents, and notes from courses.

{% assign posts = site.categories["agentic-ai"] %}
{% if posts.size > 0 %}
<ul>
{% for post in posts %}
  <li><a href="{{ post.url | relative_url }}">{{ post.title }}</a> <small>{{ post.date | date: "%-d %b %Y" }}</small></li>
{% endfor %}
</ul>
{% else %}
No posts yet.
{% endif %}
