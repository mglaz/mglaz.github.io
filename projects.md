---
description: "Case studies by Maciej Głazek: the question, the method, the result and the code."
title: Projects
permalink: /projects/
lead: Case studies with the question, the method, the result and the code.
---

{% assign projects = site.projects | sort: "order" %}
{% if projects.size > 0 %}
<div class="grid">{% for p in projects %}{% include project-card.html project=p %}{% endfor %}</div>
{% else %}
No projects published yet. The first ones are on the way.
{% endif %}
