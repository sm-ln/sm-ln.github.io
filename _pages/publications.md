---
layout: academic
permalink: /publications/
title: Publications
description: Journal articles, conference papers, and preprints in Embodied AI, nonlinear control, safe learning, and multi-agent autonomy by Shimin Wang and collaborators.
---

<div class="section-heading">
  <div>
    <p class="section-kicker">Peer-Reviewed Research Archive</p>
    <h1>Publications</h1>
  </div>
  <a class="text-link" href="{{ site.scholar_url | escape }}">Google Scholar <svg class="icon"><use href="#diagonal"/></svg></a>
</div>
<form class="filters" role="search">
  <label class="query"><svg class="icon"><use href="#search"/></svg><input aria-label="Search publications" name="q" type="search" placeholder="Search title, author, or venue" autocomplete="off"></label>
  <select aria-label="Filter by research topic" name="topic">
    <option value="">All topics</option>
    <option value="embodied">Embodied AI &amp; safe learning</option>
    <option value="marine">Marine robotics</option>
    <option value="aerial">Aerial robotics</option>
    <option value="mobile">Mobile &amp; ground robots</option>
    <option value="spacecraft">Spacecraft autonomy</option>
    <option value="battery">Energy &amp; battery AI</option>
    <option value="nonlinear">Nonlinear &amp; optimal control</option>
    <option value="learning">Machine learning &amp; physics AI</option>
    <option value="multi-agent">Multi-agent coordination</option>
  </select>
  <select aria-label="Filter by year" name="year"><option value="">All years</option></select>
  <button class="button" type="reset">Reset</button>
</form>
<div class="list-info"><span role="status" id="matches"></span><a class="text-link" href="https://github.com/{{ site.github_username }}/{{ site.github_username }}.github.io/actions/workflows/sync_scholar.yml" title="Repository maintainers can run the sync in GitHub Actions">Scholar sync <svg class="icon"><use href="#diagonal"/></svg></a></div>
<div id="archive">
  {% bibliography %}
</div>
