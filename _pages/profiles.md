---
layout: academic
permalink: /people/
title: People
description: Members of Shimin Wang’s HALO Lab at Lingnan University, Hong Kong.
---

<p class="section-kicker">HALO Lab · Embodied AI</p>
<h1>People</h1>
<p class="lead">Research team at the School of Data Science, Lingnan University, Hong Kong</p>
<div class="rows">
  <article class="record">
    <div class="kicker">Principal investigator<span>Lingnan University, Hong Kong</span></div>
    <div>
      <h2>Shimin Wang</h2>
      <p>Assistant Professor in the Division of Industrial Data Science and an adjunct at MIT. Shimin studies how robots perceive their surroundings, learn models and coordinate their actions.</p>
      <a class="text-link" href="{{ '/#profile' | relative_url }}">Faculty profile <svg class="icon"><use href="#right"/></svg></a>
    </div>
  </article>
  <article class="record">
    <div class="kicker">Postdoctoral fellow<span>Control &amp; Optimization</span></div>
    <div>
      <h2>Shiqi Zhang</h2>
      <p>Shiqi earned his bachelor’s degree in 2017 and his PhD in 2022, both at Peking University. His research interests include robust control, multi-agent systems, and optimization.</p>
      <a class="text-link" href="https://scholar.google.com/citations?user=j3qvcccAAAAJ&amp;hl=en">Google Scholar <svg class="icon"><use href="#diagonal"/></svg></a>
    </div>
  </article>
  <article class="record">
    <div class="kicker">PhD student<span>Multimodal AI</span></div>
    <div>
      <h2>Zhuangyi Guo</h2>
      <p>Zhuangyi studies multimodal AI and model evaluation, focusing on when video adds useful evidence beyond text in cyberbullying detection.</p>
      <p>Zhuangyi earned an Honours BSc in Computer Science from Wilfrid Laurier University (2024) and an MSc in Smart City Technologies and Applications from Lingnan University, Hong Kong (2026).</p>
      <a class="text-link" href="https://zhuangyiguo.github.io/">Personal website <svg class="icon"><use href="#diagonal"/></svg></a>
    </div>
  </article>
</div>

<section class="callout" aria-labelledby="join-group">
  <div>
    <p class="section-kicker">Open Positions</p>
    <h2 id="join-group">Join the research group</h2>
    <p>We are recruiting PhD students, postdoctoral fellows and visiting researchers interested in robotics, control theory, reinforcement learning or embodied perception.</p>
  </div>
  <div class="actions">
    {% assign roles = 'PhD student,Postdoctoral fellow,Visiting researcher' | split: ',' %}
    {% for role in roles %}
      <a class="button" href="mailto:{{ site.email }}?subject={{ role | append: ' inquiry' | url_encode | replace: '+', '%20' }}" aria-label="Email Shimin Wang about the {{ role | downcase }} position"><svg class="icon" aria-hidden="true"><use href="#mail"/></svg>{{ role }}</a>
    {% endfor %}
  </div>
</section>
