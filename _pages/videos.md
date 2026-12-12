---
layout: academic
permalink: /videos/
title: Research videos
description: Four video demonstrations of embodied visual tracking, autonomous spacecraft rendezvous under sensor loss, satellite traffic, and space weather effects.
films:
  - id: imaging
    tag: "6-DOF POSE ESTIMATION"
    title: Tracking a tumbling spacecraft
    status: Submitted
    duration: "0:41"
    summary: Four cameras observe a rotating spacecraft from different angles. The animation shows how their views combine to estimate its position and orientation, followed by a comparison with laboratory images.
  - id: rendezvous
    tag: "SAFETY ENVELOPE"
    title: Spacecraft rendezvous under sensor loss
    status: Submitted
    duration: "1:04"
    summary: What happens when several cameras lose sight of a spacecraft at once? A simulated approach and laboratory footage show how changes in lighting can interrupt tracking and when the approaching vehicle pulls away.
  - id: orbits
    tag: "ORBITAL SWARMS"
    title: Geomagnetic storms and orbital traffic
    status: Submitted
    duration: "0:47"
    summary: A storm changes atmospheric drag on many satellites at once. The animation compares satellites flying together with those on crossing paths and shows how uncertainty changes collision alerts.
  - id: storm
    tag: "SKY OBSERVATION"
    title: Satellite tracks in a changing sky
    status: Submitted
    duration: "1:40"
    summary: A time-lapse over Chile compares the tracks of satellites that adjust their orbits with those that drift. The video explores what that difference means for optical and radio astronomy during a solar storm.
---

<p class="section-kicker">Laboratory &amp; Simulation Demonstrations</p>
<h1>Research videos</h1>
<p class="lead">Embodied perception, safe rendezvous, and orbital multi-agent dynamics in low Earth orbit</p>
<div class="films">
{% for film in page.films %}
  {% assign path = '/assets/academic/' | append: film.id %}
  <article id="{{ film.id }}" class="film">
    <div class="screen">
      <video controls playsinline preload="none" aria-labelledby="{{ film.id }}-title" aria-describedby="{{ film.id }}-summary" width="1600" height="900" poster="{{ path | append: '.jpg' | relative_url }}" src="{{ path | append: '.mp4' | relative_url }}"></video>
      <button class="start-film" type="button" hidden aria-label="Play {{ film.title | escape }}"><svg class="icon" aria-hidden="true"><use href="#play"/></svg></button>
    </div>
    <div class="film-info">
      <span class="film-tag">{{ film.tag }}</span>
      <span>{{ film.status }}</span>
      <span>{{ film.duration }} · Silent</span>
      <a class="text-link" href="{{ path | append: '.mp4' | relative_url }}" aria-label="Open {{ film.title | escape }} as MP4">MP4 <svg class="icon"><use href="#diagonal"/></svg></a>
    </div>
    <h2 id="{{ film.id }}-title">{{ film.title }}</h2>
    <p id="{{ film.id }}-summary">{{ film.summary }}</p>
  </article>
{% endfor %}
</div>
