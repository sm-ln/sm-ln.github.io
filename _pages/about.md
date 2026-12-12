---
layout: academic
title: About
permalink: /
---

<section class="hero" aria-labelledby="name">
  <div class="wrap intro">
    <div class="identity">
      <h1 id="name">Shimin Wang</h1>
      <div class="position">Assistant Professor, <a href="{{ site.faculty_url }}">Lingnan University, Hong Kong</a></div>
      <div class="institution">School of Data Science</div>
    </div>
    <div class="portrait">
      <img src="{{ '/assets/img/prof_pic.jpg' | relative_url }}" alt="Shimin Wang" width="751" height="1008" fetchpriority="high">
    </div>
    <div class="bio">
      <p>I am a faculty member in the Division of Industrial Data Science and an adjunct at MIT. My research combines control theory and machine learning, with applications in autonomous vessels, aerial robotics, and battery management.</p>
      <div class="actions">
        <a class="button primary" href="mailto:{{ site.email }}"><svg class="icon"><use href="#mail"/></svg>Email</a>
        <a class="button" href="{{ site.scholar_url | escape }}"><svg class="icon"><use href="#cap"/></svg>Google Scholar</a>
        <a class="button" href="https://github.com/{{ site.github_username }}"><svg class="icon"><use href="#github"/></svg>GitHub</a>
      </div>
    </div>
  </div>
</section>
<section class="wrap block" id="research" aria-labelledby="areas">
  <div class="section-heading">
    <h2 id="areas">Research interests</h2>
    <a class="text-link" href="{{ '/publications/' | relative_url }}">All publications <svg class="icon"><use href="#right"/></svg></a>
  </div>
  <div class="topics">
    <a class="topic" href="{{ '/publications/' | relative_url }}?topic=marine">
      <img src="{{ '/assets/academic/marine.svg' | relative_url }}" alt="" width="360" height="138">
      <div><h3>Marine robotics <svg class="icon"><use href="#diagonal"/></svg></h3>
      <p>Path following and cooperative berthing for autonomous vessels and harbor tugs.</p></div>
    </a>
    <a class="topic" href="{{ '/publications/' | relative_url }}?topic=aerial">
      <img src="{{ '/assets/academic/aerial.svg' | relative_url }}" alt="" width="360" height="138">
      <div><h3>Aerial robotics <svg class="icon"><use href="#diagonal"/></svg></h3>
      <p>Trajectory tracking for quadrotors and coordination between aircraft and ground vehicles.</p></div>
    </a>
    <a class="topic" href="{{ '/publications/' | relative_url }}?topic=learning">
      <img src="{{ '/assets/academic/learning.svg' | relative_url }}" alt="" width="360" height="138">
      <div><h3>Machine learning <svg class="icon"><use href="#diagonal"/></svg></h3>
      <p>Learning models of physical systems from data for feedback control and embodied AI.</p></div>
    </a>
    <a class="topic" href="{{ '/publications/' | relative_url }}?topic=battery">
      <img src="{{ '/assets/academic/battery.svg' | relative_url }}" alt="" width="360" height="138">
      <div><h3>Battery management <svg class="icon"><use href="#diagonal"/></svg></h3>
      <p>Combining physical models and sensor data to track battery health over time.</p></div>
    </a>
    <a class="topic" href="{{ '/publications/' | relative_url }}?topic=multi-agent">
      <img src="{{ '/assets/academic/network.svg' | relative_url }}" alt="" width="360" height="138">
      <div><h3>Multi-agent control <svg class="icon"><use href="#diagonal"/></svg></h3>
      <p>How autonomous vehicles and robots coordinate using only local information.</p></div>
    </a>
  </div>
</section>
<section class="wrap block selected" aria-labelledby="selected">
  <div class="section-heading">
    <h2 id="selected">Selected publications</h2>
    <a class="text-link" href="{{ '/publications/' | relative_url }}">View all <svg class="icon"><use href="#right"/></svg></a>
  </div>
  {% bibliography --group_by none --query @*[key=che2026mechanistically || key=wang2025extremum || key=wang2024distributed] --template publication %}
</section>
