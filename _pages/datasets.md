---
layout: academic
permalink: /datasets/
title: Datasets
description: Open research datasets, benchmarks, documentation, and citation information from Shimin Wang’s Embodied AI and Autonomous Systems group.
---

<p class="section-kicker">Open Data &amp; Benchmarks</p>
<h1>Datasets</h1>
{% if site.data.datasets.releases.size > 0 %}
{% for release in site.data.datasets.releases %}
<article class="release">
  <div class="kicker">Version {{ release.version | escape }} · {{ release.license | escape }}</div>
  <h2>{{ release.title | escape }}</h2>
  <p>{{ release.description | escape }}</p>
  <a class="button primary" href="{{ release.url | escape }}">Access dataset <svg class="icon"><use href="#diagonal"/></svg></a>
  <details><summary>Citation</summary><p>{{ release.citation | escape }}</p></details>
</article>
{% endfor %}
{% else %}
<section class="pending">
  <div>
    <p class="section-kicker">Release Pipeline</p>
    <h2>Coming soon</h2>
    <p>Our first public dataset will appear here with download links, sensor/benchmark documentation, licensing terms, and a suggested citation.</p>
    <a class="button primary" href="mailto:{{ site.email }}?subject=Research%20data%20inquiry"><svg class="icon"><use href="#mail"/></svg>Ask about data</a>
  </div>
  <img src="{{ '/assets/academic/data.svg' | relative_url }}" alt="" width="360" height="250">
</section>
{% endif %}
