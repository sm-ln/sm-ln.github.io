---
layout: academic
title: Shimin Wang
permalink: /
description: Shimin Wang studies robotics, spacecraft autonomy, space weather, and battery health using nonlinear control, machine learning, and multi-agent systems at Lingnan University, Hong Kong.
groups:
  - name: Applications
    topics:
      - title: Marine robotics
        image: marine
        link: /publications/?topic=marine
        summary: How surface vessels follow a path, perceive their surroundings, and work together to berth a ship.
      - title: Aerial robotics
        image: aerial
        link: /publications/?topic=aerial
        summary: Trajectory tracking for quadrotors and coordination between aircraft and ground vehicles.
      - title: Mobile robotics
        image: mobile
        link: /publications/?topic=mobile
        summary: Formation control for mobile robots, tested with six autonomous ground vehicles.
      - title: Spacecraft autonomy
        image: spacecraft
        link: /videos/#imaging
        summary: Estimating the motion of a tumbling spacecraft from multiple cameras and maintaining separation during rendezvous.
      - title: Space weather and orbital risk
        image: weather
        link: /videos/#orbits
        summary: How geomagnetic storms shift satellite orbits, affect collision alerts, and change the sky seen by telescopes.
      - title: Battery health
        image: battery
        link: /publications/?topic=battery
        summary: Combining physical models with sensor data to estimate battery condition as cells age.
  - name: Methods
    topics:
      - title: Nonlinear control
        image: nonlinear
        link: /publications/?topic=nonlinear
        summary: Output regulation, disturbance rejection, and extremum seeking when system dynamics are uncertain.
      - title: Machine learning
        image: learning
        link: /publications/?topic=learning
        summary: Learning dynamics from data with Gaussian processes, neural networks, and reinforcement learning.
      - title: Multi-agent control
        image: network
        link: /publications/?topic=multi-agent
        summary: Distributed state estimation, consensus, and formation control using local measurements and communication.
scenes:
  - name: Spacecraft autonomy
    art: orbit
    description: A satellite above the night side of Earth
    url: /videos/#imaging
  - name: Marine robotics
    art: marine
    description: An autonomous surface vessel at sea
    url: /publications/?topic=marine
  - name: Aerial robotics
    art: aerial
    description: A quadrotor over a city at dusk
    url: /publications/?topic=aerial
---

<section class="hero" aria-labelledby="position">
  <div class="panorama">
    {% for scene in page.scenes %}
      <div class="scene {{ scene.art }}" {% if forloop.first %}data-active{% else %}aria-hidden="true"{% endif %}>
        <img src="{{ '/assets/academic/' | append: scene.art | append: '-hero.webp' | relative_url }}" width="1817" height="866" alt="{{ scene.description }} (AI-generated concept illustration)" fetchpriority="{% if forloop.first %}high{% else %}low{% endif %}">
      </div>
    {% endfor %}
  </div>
  <div class="wrap stage">
    <div class="intro">
      <p class="eyebrow"><span class="signal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>Robotics &amp; intelligent control</p>
      <h1 id="position">Autonomy<br><span>in motion.</span></h1>
      <p class="mission">I’m <a href="#profile">Shimin Wang</a>, an Assistant Professor at <a href="{{ site.faculty_url }}">Lingnan University, Hong Kong</a>. I study how robots and spacecraft navigate and work together.</p>
      <div class="actions">
        <a class="button primary" href="#research">Explore research <svg class="icon down" aria-hidden="true"><use href="#right"/></svg></a>
        <a class="button play" href="{{ '/videos/' | relative_url }}"><svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 4.7a1.45 1.45 0 0 1 2.2-1.2L20 10.8a1.4 1.4 0 0 1 0 2.4L8.2 20.5A1.45 1.45 0 0 1 6 19.3Z"/></svg>Watch videos</a>
      </div>
    </div>
    <div class="hero-foot">
      <div class="social">
        <a href="{{ site.scholar_url | escape }}" aria-label="Google Scholar"><svg class="icon" aria-hidden="true"><use href="#cap"/></svg><span>Google Scholar</span></a>
        <a href="https://github.com/{{ site.github_username }}" aria-label="GitHub"><svg class="icon" aria-hidden="true"><use href="#github"/></svg><span>GitHub</span></a>
        <a href="mailto:{{ site.email }}" aria-label="Email Shimin Wang"><svg class="icon" aria-hidden="true"><use href="#mail"/></svg><span>Email</span></a>
      </div>
      <div class="showcase" role="group" aria-label="Research illustrations">
        <div class="scene-title" aria-live="polite" aria-atomic="true">
          {% for scene in page.scenes %}
            <a href="{{ scene.url | relative_url }}" {% unless forloop.first %}hidden{% endunless %} title="Concept illustration · Explore {{ scene.name | downcase }}">
              <span class="target" aria-hidden="true"></span>{{ scene.name }} <svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>
            </a>
          {% endfor %}
        </div>
        <div class="progress" aria-hidden="true">
          <span id="scene-index">01</span>
          <span class="segments">{% for item in page.scenes %}<i {% if forloop.first %}class="lit"{% endif %}></i>{% endfor %}</span>
          0{{ page.scenes.size }}
        </div>
        <button id="previous-scene" aria-label="Previous research illustration"><svg class="icon" aria-hidden="true"><use href="#right"/></svg></button>
        <button id="next-scene" aria-label="Next research illustration"><svg class="icon" aria-hidden="true"><use href="#right"/></svg></button>
      </div>
    </div>
  </div>
</section>

<section class="wrap block" id="research" aria-labelledby="areas">
  <div class="section-heading">
    <h2 id="areas">Research areas</h2>
    <div class="group-toggle" role="group" aria-label="Browse research areas">
      {% for group in page.groups %}
        <button aria-pressed="{% if forloop.first %}true{% else %}false{% endif %}" aria-controls="{{ group.name | downcase }}">{{ group.name }}</button>
      {% endfor %}
    </div>
  </div>
  {% for group in page.groups %}
    <div class="topics" id="{{ group.name | downcase }}" {% unless forloop.first %}hidden{% endunless %}>
    {% for topic in group.topics %}
      <a class="topic" href="{{ topic.link | relative_url }}">
        <div class="schematic">
          <span aria-hidden="true">0{{ forloop.index }}</span>
          <svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>
          <img src="{{ '/assets/academic/' | append: topic.image | append: '.svg' | relative_url }}" alt="" loading="lazy" width="360" height="138">
        </div>
        <div class="topic-info"><h3>{{ topic.title }}</h3>
        <p>{{ topic.summary }}</p></div>
      </a>
    {% endfor %}
    </div>
  {% endfor %}
</section>

<section id="profile" class="profile" aria-labelledby="about">
  <div class="wrap block profile-grid">
    <img class="portrait" src="{{ '/assets/img/prof_pic.jpg' | relative_url }}" alt="Shimin Wang" width="751" height="1008" loading="lazy">
    <div>
      <p class="eyebrow">Principal investigator</p>
      <h2 id="about">Shimin Wang</h2>
      <p>I’m an Assistant Professor in the Division of Industrial Data Science, School of Data Science at <a href="{{ site.faculty_url }}">Lingnan University, Hong Kong</a>. I also hold an adjunct position at MIT.</p>
      <p>How can a team of robots move together when each robot sees only part of its surroundings? I use nonlinear control and machine learning to study that question. My group also studies how batteries age and how space weather changes satellite orbits.</p>
      <div class="actions">
        <a class="text-link" href="{{ '/people/' | relative_url }}">Meet the group <svg class="icon"><use href="#right"/></svg></a>
        <a class="text-link mobile-link" href="{{ site.scholar_url | escape }}">Google Scholar <svg class="icon"><use href="#cap"/></svg></a>
        <a class="text-link mobile-link" href="https://github.com/{{ site.github_username }}">GitHub <svg class="icon"><use href="#github"/></svg></a>
        <a class="text-link" href="mailto:{{ site.email }}">{{ site.email }} <svg class="icon"><use href="#diagonal"/></svg></a>
      </div>
    </div>
  </div>
</section>

<section class="wrap block selected" aria-labelledby="selected">
  <div class="section-heading">
    <h2 id="selected">Selected publications</h2>
    <a class="text-link" href="{{ '/publications/' | relative_url }}">View all <svg class="icon"><use href="#right"/></svg></a>
  </div>
  {% bibliography --group_by none --query @*[key=scholar9878aed6e0043ec8 || key=che2026mechanistically || key=wang2025extremum || key=wang2024distributed] --template publication %}
</section>
