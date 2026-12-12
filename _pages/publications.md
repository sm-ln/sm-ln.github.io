---
layout: academic
permalink: /publications/
title: Publications
description: Journal articles, conference papers, and preprints by Shimin Wang and collaborators.
---

<div class="section-heading">
  <h1>Publications</h1>
  <a class="text-link" href="{{ site.scholar_url | escape }}">Google Scholar <svg class="icon"><use href="#diagonal"/></svg></a>
</div>
<form class="filters" role="search">
  <label class="query"><svg class="icon"><use href="#search"/></svg><input aria-label="Search publications" name="q" type="search" placeholder="Search by title, author, or venue" autocomplete="off"></label>
  <select aria-label="Filter by research topic" name="topic">
    <option value="">All topics</option>
    <option value="marine">Marine robotics</option>
    <option value="aerial">Aerial robotics</option>
    <option value="mobile">Mobile robotics</option>
    <option value="spacecraft">Spacecraft autonomy</option>
    <option value="battery">Battery health</option>
    <option value="nonlinear">Nonlinear control</option>
    <option value="learning">Machine learning</option>
    <option value="multi-agent">Multi-agent control</option>
  </select>
  <select aria-label="Filter by year" name="year"><option value="">All years</option></select>
  <button class="button" type="reset">Reset</button>
</form>
<div class="list-info"><span role="status" id="matches"></span><a class="text-link" href="https://github.com/{{ site.github_username }}/{{ site.github_username }}.github.io/actions/workflows/sync_scholar.yml" title="Repository maintainers can run the sync in GitHub Actions">Scholar sync <svg class="icon"><use href="#diagonal"/></svg></a></div>
<div id="archive">
  {% bibliography %}
</div>
