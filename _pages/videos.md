---
layout: academic
permalink: /videos/
title: Research videos
description: Four video demonstrations of spacecraft navigation, satellite traffic, and the effects of space weather on observations from Earth.
films:
  - id: imaging
    title: Tracking a tumbling spacecraft
    status: Submitted
    duration: "0:41"
    summary: Four cameras observe a rotating spacecraft from different angles. The animation shows how their views combine to estimate its position and orientation, followed by a comparison with laboratory images.
  - id: rendezvous
    title: Spacecraft rendezvous under sensor loss
    status: Submitted
    duration: "1:04"
    summary: What happens when several cameras lose sight of a spacecraft at once? A simulated approach and laboratory footage show how changes in lighting can interrupt tracking and when the approaching vehicle pulls away.
  - id: orbits
    title: Geomagnetic storms and orbital traffic
    status: Submitted
    duration: "0:47"
    summary: A storm changes atmospheric drag on many satellites at once. The animation compares satellites flying together with those on crossing paths and shows how uncertainty changes collision alerts.
  - id: storm
    title: Satellite tracks in a changing sky
    status: Submitted
    duration: "1:40"
    summary: A time-lapse over Chile compares the tracks of satellites that adjust their orbits with those that drift. The video explores what that difference means for optical and radio astronomy during a solar storm.
---

<h1>Research videos</h1>
<p class="lead">Spacecraft navigation and space weather in low Earth orbit</p>
<div class="films">
{% for film in page.films %}
  {% assign path = '/assets/academic/' | append: film.id %}
  <article id="{{ film.id }}" class="film">
    <div class="screen">
      <video controls playsinline preload="none" aria-labelledby="{{ film.id }}-title" aria-describedby="{{ film.id }}-summary" width="1600" height="900" poster="{{ path | append: '.jpg' | relative_url }}" src="{{ path | append: '.mp4' | relative_url }}"></video>
      <button class="start-film" type="button" hidden aria-label="Play {{ film.title | escape }}"><svg class="icon" aria-hidden="true"><path fill="currentColor" d="M7 4.5 19 12 7 19.5Z"/></svg></button>
    </div>
    <div class="film-info">
      <span>{{ film.status }}</span>
      <span>{{ film.duration }} · Silent</span>
      <a class="text-link" href="{{ path | append: '.mp4' | relative_url }}" aria-label="Open {{ film.title | escape }} as MP4">MP4 <svg class="icon"><use href="#diagonal"/></svg></a>
    </div>
    <h2 id="{{ film.id }}-title">{{ film.title }}</h2>
    <p id="{{ film.id }}-summary">{{ film.summary }}</p>
  </article>
{% endfor %}
</div>
