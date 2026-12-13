---
layout: academic
permalink: /datasets/
title: Datasets
description: Open research datasets, reproducible benchmarks, figures, documentation, and citation information from Shimin Wang’s HALO Lab.
---

<p class="section-kicker">HALO Lab · Open Data &amp; Benchmarks</p>
<h1>Datasets</h1>
<p class="lead">Open research datasets, reproducible simulation benchmarks, documentation, and citation metadata from HALO Lab.</p>
{% if site.data.datasets.releases.size > 0 %}
{% for release in site.data.datasets.releases %}
<article class="release">
  <div class="release-meta">
    <div class="kicker">Version {{ release.version | escape }} · {{ release.license | escape }}</div>
{% if release.status %}
    <span class="release-status">{{ release.status | escape }}</span>
{% endif %}
  </div>
  <h2>{{ release.title | escape }}</h2>
  <p class="release-desc">{{ release.description | escape }}</p>
{% if release.specs and release.specs.size > 0 %}
  <ul class="chip-list" aria-label="Release highlights">
{% for item in release.specs %}
    <li>{{ item | escape }}</li>
{% endfor %}
  </ul>
{% endif %}
  <div class="actions release-actions">
    <a class="button primary" href="{{ release.url | escape }}"><svg aria-hidden="true" class="icon"><use href="#github"/></svg>View repository</a>
{% if release.data_url %}
    <a class="button" href="{{ release.data_url | escape }}">{{ release.data_label | default: "Dataset files" | escape }} <svg aria-hidden="true" class="icon"><use href="#diagonal"/></svg></a>
{% endif %}
{% if release.code_url %}
    <a class="button" href="{{ release.code_url | escape }}">{{ release.code_label | default: "Simulation code" | escape }} <svg aria-hidden="true" class="icon"><use href="#diagonal"/></svg></a>
{% endif %}
  </div>
{% if release.figures and release.figures.size > 0 %}
  <details class="release-figures">
    <summary>Preview figures ({{ release.figures.size }})</summary>
    <div class="release-gallery">
{% for fig in release.figures %}
  <figure class="release-fig">
  <a class="release-fig-frame" href="{{ fig.src | relative_url }}"><img src="{{ fig.src | relative_url }}" alt="{{ fig.alt | default: fig.title | escape }}" loading="lazy"></a>
  <figcaption><strong>{{ fig.title | escape }}</strong><span>{{ fig.caption | escape }}</span></figcaption>
  </figure>
{% endfor %}
    </div>
  </details>
{% endif %}
  <details class="release-cite">
    <summary>Citation{% if release.bibtex %} &amp; BibTeX{% endif %}</summary>
    <p>{{ release.citation | escape }}</p>
{% if release.bibtex %}
<pre>{{ release.bibtex | strip | escape }}</pre>
{% endif %}
  </details>
</article>
{% endfor %}
<section class="callout" aria-labelledby="data-inquiries">
  <div>
    <p class="section-kicker">Open Science &amp; Collaboration</p>
    <h2 id="data-inquiries">Questions about data or benchmarks?</h2>
    <p>For questions about benchmark reproducibility, sensor documentation, or upcoming releases from HALO Lab, feel free to get in touch.</p>
  </div>
  <a class="button primary" href="mailto:{{ site.email }}?subject=Research%20data%20inquiry"><svg aria-hidden="true" class="icon"><use href="#mail"/></svg>Ask about data</a>
</section>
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
