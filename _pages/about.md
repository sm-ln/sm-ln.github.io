---
layout: academic
title: About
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
---

<section class="hero" aria-labelledby="position">
  <div class="wrap intro">
    <div class="identity">
      <h1 class="position" id="position">Assistant Professor, <a href="{{ site.faculty_url }}">Lingnan University, Hong Kong</a></h1>
      <div class="institution">School of Data Science</div>
    </div>
    <div class="portrait">
      <img src="{{ '/assets/img/prof_pic.jpg' | relative_url }}" alt="Shimin Wang" width="751" height="1008" fetchpriority="high">
    </div>
    <div class="bio">
      <p>I work in the Division of Industrial Data Science and hold an adjunct position at MIT. I study how robots and spacecraft can navigate and coordinate with limited information. My research also uses control theory and machine learning to study battery health and the effects of space weather on satellites.</p>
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
    <a class="text-link" href="{{ '/videos/' | relative_url }}">Research videos <svg class="icon"><use href="#right"/></svg></a>
  </div>
  {% for group in page.groups %}
    <h3 class="research-group">{{ group.name }}</h3>
    <div class="topics">
    {% for topic in group.topics %}
      <a class="topic" href="{{ topic.link | relative_url }}">
        <img src="{{ '/assets/academic/' | append: topic.image | append: '.svg' | relative_url }}" alt="" width="360" height="138">
        <div><h4>{{ topic.title }} <svg class="icon"><use href="#diagonal"/></svg></h4>
        <p>{{ topic.summary }}</p></div>
      </a>
    {% endfor %}
    </div>
  {% endfor %}
</section>
<section class="wrap block selected" aria-labelledby="selected">
  <div class="section-heading">
    <h2 id="selected">Selected publications</h2>
    <a class="text-link" href="{{ '/publications/' | relative_url }}">View all <svg class="icon"><use href="#right"/></svg></a>
  </div>
  {% bibliography --group_by none --query @*[key=scholar9878aed6e0043ec8 || key=che2026mechanistically || key=wang2025extremum || key=wang2024distributed] --template publication %}
</section>
