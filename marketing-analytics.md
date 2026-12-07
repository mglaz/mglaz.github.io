---
layout: page
title: Marketing analytics
permalink: /marketing-analytics/
---

Measurement, marketing mix modelling, experimentation and case studies.

{% assign posts = site.categories["marketing-analytics"] %}
{% if posts.size > 0 %}
<ul>
{% for post in posts %}
  <li><a href="{{ post.url | relative_url }}">{{ post.title }}</a> <small>{{ post.date | date: "%-d %b %Y" }}</small></li>
{% endfor %}
</ul>
{% else %}
No posts yet.
{% endif %}
