---
layout: page
title: Algo trading
permalink: /algo-trading/
---

Strategies, backtests and the tooling around them.

{% assign posts = site.categories["algo-trading"] %}
{% if posts.size > 0 %}
<ul>
{% for post in posts %}
  <li><a href="{{ post.url | relative_url }}">{{ post.title }}</a> <small>{{ post.date | date: "%-d %b %Y" }}</small></li>
{% endfor %}
</ul>
{% else %}
No posts yet.
{% endif %}
