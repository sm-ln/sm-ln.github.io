---
layout: academic
title: Shimin Wang
permalink: /
description: Shimin Wang leads research in Embodied AI, safe machine learning, nonlinear control, underwater sonar world models, and multi-agent autonomy across orbit, air, sea, subsea, and ground platforms at Lingnan University, Hong Kong.
scenes:
  - name: Embodied AI
    art: embodied
    file: embodied-hero.jpg
    width: 1344
    height: 756
    tag: "CROSS-DOMAIN EMBODIED AI"
    telemetry: "ORBIT · AIR · SEA · SUBSEA · GROUND"
    brief: "Our lab advances Embodied AI across physical worlds—uniting onboard perception, physics-informed world models, and mathematically certified control so autonomous systems across orbit, air, sea, subsea, and ground cooperate reliably."
    description: Autonomous satellite, quadrotor, surface vessel, underwater AUV mapping the seabed with sonar, and ground robots linked in a cross-domain Embodied AI network
    url: /#architecture
  - name: Spacecraft autonomy
    art: orbit
    file: orbit-hero.webp
    width: 1817
    height: 866
    tag: "ORBITAL DOMAIN · 6-DOF POSE"
    telemetry: "MULTI-CAM FUSION · SAFE RENDEZVOUS"
    brief: "We study multi-camera 6-DoF pose estimation for tumbling spacecraft, safety-certified autonomous rendezvous under sensor dropouts, and orbital risk modeling during severe geomagnetic storms."
    description: A satellite above the night side of Earth
    url: /videos/#imaging
  - name: Aerial robotics
    art: aerial
    file: aerial-hero.webp
    width: 1817
    height: 866
    tag: "AERIAL DOMAIN · KOOPMAN MPC + INDI"
    telemetry: "ONBOARD UAV · AIR–GROUND COOPERATION"
    brief: "We design Koopman-based linear MPC with incremental nonlinear dynamic inversion for agile quadrotor tracking, alongside real-time onboard air–ground cooperative control."
    description: A quadrotor over a city at dusk
    url: /publications/?topic=aerial
  - name: Marine robotics
    art: marine
    file: marine-hero.webp
    width: 1817
    height: 866
    tag: "MARITIME DOMAIN · WAKE-AWARE LIDAR"
    telemetry: "DIGITAL TWIN · ADAPTIVE MPC BERTHING"
    brief: "We engineer wake-aware LiDAR perception, adaptive robust MPC path following, and digital-twin parallel collaborative berthing for autonomous surface vessels in dynamic maritime conditions."
    description: An autonomous surface vessel at sea
    url: /publications/?topic=marine
  - name: Underwater robotics
    art: underwater
    file: underwater-hero.jpg
    width: 1344
    height: 756
    tag: "SUBSEA · MULTI-BASELINE SONAR"
    telemetry: "ACOUSTIC SLAM · 3D WORLD MODEL"
    brief: "We fuse multi-baseline acoustic sonar arrays with hydrodynamic priors to localize autonomous underwater vehicles and construct dense 3D underwater world models in GPS-denied, low-visibility seas."
    description: An autonomous underwater vehicle using multi-baseline acoustic sonar transponders to construct a 3D wireframe subsea world model
    url: /#tab-model
  - name: Mobile robotics
    art: mobile
    file: mobile-hero.jpg
    width: 1344
    height: 756
    tag: "GROUND DOMAIN · 6-UGV FORMATION"
    telemetry: "BIPARTITE SWARM · ESCORT CONTROL"
    brief: "We develop output-feedback bipartite formation, escort control, and mixed-platoon coordination validated across fleets of autonomous wheeled ground vehicles operating under local sensing."
    description: Six autonomous wheeled ground robots moving in coordinated LiDAR formation at night
    url: /publications/?topic=mobile
stack:
  - id: sense
    code: "01"
    label: "Perception & State"
    tag: "EMBODIED SENSING · ESTIMATION"
    title: "Physical perception under occlusion & noise"
    summary: "Extracting accurate pose, wake geometry, acoustic range, and hidden physical state from intermittent, partial, or degraded onboard sensors—across both single embodiments and distributed sensor networks."
    metrics:
      - "Multi-Baseline Sonar"
      - "Wake-Aware LiDAR"
      - "Multi-Camera 6-DoF Pose"
      - "Distributed Observers"
      - "Set-Membership Filtering"
    anchor: "IEEE TAES 2026 (Wake-Aware LiDAR for USVs) · Automatica 2024 & 2025 (Distributed State Estimation)"
    link: /publications/?topic=embodied
    link_label: "Explore perception & estimation"
    secondary_link: /videos/#imaging
    secondary_label: "Watch 6-DoF pose tracking"
  - id: model
    code: "02"
    label: "Physics World Models"
    tag: "MECHANISTIC AI · SUBSEA & DIGITAL TWINS"
    title: "Physics-informed world models that generalize"
    summary: "Fusing first-principles dynamics and multi-baseline sonar sensing with residual neural networks, Gaussian processes, and Koopman lifting—building 3D underwater world models and digital twins that stay accurate under aging, currents, and orbital drag."
    metrics:
      - "Underwater World Models"
      - "Multi-Baseline Sonar"
      - "Mechanistic Residual AI"
      - "Koopman Lifting"
      - "Gaussian Processes"
    anchor: "Nature Communications 2026 (Mechanistically Guided Battery AI) · ICCA 2026 (Koopman Linear MPC)"
    link: /publications/?topic=learning
    link_label: "Explore learning & world models"
    secondary_link: /publications/?topic=battery
    secondary_label: "Battery physics-AI papers"
  - id: control
    code: "03"
    label: "Safe Learning & Control"
    tag: "CERTIFIED ACTION · REAL-TIME NMPC"
    title: "Closed-loop control with mathematical guarantees"
    summary: "Closing the perception-action loop with certified stability, execution-time bounds, and disturbance rejection—even under unknown control directions, faults, and adversarial differential games."
    metrics:
      - "Safe Learning Control"
      - "Execution-Certified NMPC"
      - "Extremum Seeking"
      - "Pursuit–Evasion RL"
      - "Predictive-Coding SNN"
    anchor: "IEEE TAC 2026 (Safe Learning Control) · IEEE TNNLS 2026 (Pursuit–Evasion RL) · Automatica 2025"
    link: /publications/?topic=nonlinear
    link_label: "Explore safe & nonlinear control"
    secondary_link: /videos/#rendezvous
    secondary_label: "Watch sensor-loss rendezvous"
  - id: swarm
    code: "04"
    label: "Multi-Agent Embodiment"
    tag: "COOPERATIVE SWARMS · AIR–GROUND–SEA"
    title: "Heterogeneous fleets acting from local sensing"
    summary: "Coordinating autonomous ground rovers, quadrotors, marine tugs, and orbital constellations over time-varying and signed communication graphs using only local measurements."
    metrics:
      - "Air–Ground Cooperation"
      - "Bipartite Formation"
      - "Event-Triggered Swarms"
      - "Graphical Nash Games"
    anchor: "IEEE TCST 2026 (Bipartite Multivehicle Formation) · IEEE IoT 2026 (Onboard Air–Ground Control)"
    link: /publications/?topic=multi-agent
    link_label: "Explore multi-agent systems"
    secondary_link: /videos/#orbits
    secondary_label: "Watch orbital swarm traffic"
groups:
  - name: Embodied domains
    id: domains
    topics:
      - title: Underwater robotics
        tag: "SUBSEA · SONAR WORLD MODEL"
        image: underwater
        link: /#tab-model
        summary: Multi-baseline acoustic sonar localization and dense 3D underwater world model reconstruction for AUVs operating in GPS-denied, low-visibility ocean environments.
      - title: Marine robotics
        tag: "MARITIME · LIDAR + TWIN"
        image: marine
        link: /publications/?topic=marine
        summary: Wake-aware LiDAR perception, adaptive robust MPC path following, and digital-twin collaborative ship berthing for autonomous surface vessels.
      - title: Aerial robotics
        tag: "AERIAL · KOOPMAN + UAV"
        image: aerial
        link: /publications/?topic=aerial
        summary: Koopman-based linear MPC with INDI for agile quadrotor trajectory tracking and real-time air–ground cooperative control with onboard compute.
      - title: Mobile & ground robots
        tag: "GROUND · 6-UGV SWARM"
        image: mobile
        link: /publications/?topic=mobile
        summary: Output-feedback bipartite formation, escort control, and mixed-platoon coordination validated across fleets of autonomous ground vehicles.
      - title: Spacecraft & orbital autonomy
        tag: "ORBITAL · POSE + SPACE WEATHER"
        image: spacecraft
        link: /videos/#imaging
        summary: Multi-camera motion estimation of tumbling spacecraft, sensor-loss autonomous rendezvous, and geomagnetic storm orbital risk modeling in low Earth orbit.
      - title: Energy & battery AI
        tag: "ENERGY · MECHANISTIC AI"
        image: battery
        link: /publications/?topic=battery
        summary: Mechanistically guided residual learning that combines electrochemical physics with sensor data to track battery state of health across full lifetime.
  - name: Intelligence stack
    id: stack-methods
    topics:
      - title: Safe learning & embodied AI
        tag: "SAFE RL · GP · PC-SNN"
        image: learning
        link: /publications/?topic=embodied
        summary: Safe learning control with optimality and stability guarantees, Gaussian process regulation, pursuit–evasion RL, and local predictive-coding spiking networks.
      - title: Nonlinear & optimal control
        tag: "NMPC · REGULATION · ES"
        image: nonlinear
        link: /publications/?topic=nonlinear
        summary: Execution-time-certified real-time NMPC, output regulation, disturbance rejection, and extremum seeking when physical dynamics and control directions are uncertain.
      - title: Multi-agent coordination
        tag: "SWARM · CONSENSUS · GAMES"
        image: network
        link: /publications/?topic=multi-agent
        summary: Distributed state estimation over switching networks, bipartite consensus, event-triggered control, and strategic Nash/minmax graphical games.
demos:
  - id: imaging
    title: Tracking a tumbling spacecraft
    tag: "6-DOF POSE"
    duration: "0:41"
    summary: Multi-camera fusion estimating position and orientation of a rotating spacecraft, validated on laboratory footage.
  - id: rendezvous
    title: Rendezvous under sensor loss
    tag: "SAFETY ENVELOPE"
    duration: "1:04"
    summary: Closed-loop approach and safe pull-away maneuvers when lighting changes interrupt multiple cameras simultaneously.
  - id: orbits
    title: Geomagnetic storms & orbital traffic
    tag: "ORBITAL SWARMS"
    duration: "0:47"
    summary: How storm-driven atmospheric drag shifts satellite formations, crossing constellations, and collision uncertainty.
  - id: storm
    title: Satellite tracks in a changing sky
    tag: "OBSERVATION"
    duration: "1:40"
    summary: Time-lapse over Chile comparing active orbit-keeping satellites with ballistic drift during a severe solar storm.
---

<section class="hero" aria-labelledby="position">
  <div class="panorama">
    {% for scene in page.scenes %}
      <div class="scene {{ scene.art }}" {% if forloop.first %}data-active{% else %}aria-hidden="true"{% endif %}>
        <img src="{{ '/assets/academic/' | append: scene.file | relative_url }}" width="{{ scene.width }}" height="{{ scene.height }}" alt="{{ scene.description }} (AI-generated concept illustration)" fetchpriority="{% if forloop.first %}high{% else %}low{% endif %}">
      </div>
    {% endfor %}
  </div>
  <canvas id="embodied-field" class="field-canvas" aria-hidden="true"></canvas>
  <div class="hud-frame" aria-hidden="true">
    <span class="hud-corner tl"></span>
    <span class="hud-corner tr"></span>
    <span class="hud-corner bl"></span>
    <span class="hud-corner br"></span>
  </div>
  <div class="wrap stage">
    <div class="intro">
      <p class="eyebrow">
        <span class="signal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
        <span>Embodied AI · Autonomous Systems</span>
        <span class="hud-pill"><span class="pulse-dot" aria-hidden="true"></span>Lingnan · MIT Adjunct</span>
      </p>
      <h1 id="position">Embodied <span>intelligence.</span></h1>
      <div class="mission-deck">
        {% for scene in page.scenes %}
          <p class="mission mission-item" {% unless forloop.first %}hidden{% endunless %}>
            <span class="mission-label">0{{ forloop.index }} // {{ scene.name }}</span>
            {{ scene.brief }}
          </p>
        {% endfor %}
      </div>
      <div class="actions">
        <a class="button primary" href="#architecture">Explore Embodied Stack <svg class="icon down" aria-hidden="true"><use href="#right"/></svg></a>
        <a class="button play" href="{{ '/videos/' | relative_url }}"><svg aria-hidden="true" class="icon"><use href="#play"/></svg>Watch lab videos</a>
        <a class="text-link hero-pub-link" href="{{ '/publications/' | relative_url }}">Publications <svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg></a>
      </div>
    </div>
    <div class="hero-foot">
      <div class="hero-meta">
        <div class="social">
          <a href="{{ site.scholar_url | escape }}" aria-label="Google Scholar"><svg class="icon" aria-hidden="true"><use href="#cap"/></svg><span>Google Scholar</span></a>
          <a href="https://github.com/{{ site.github_username }}" aria-label="GitHub"><svg class="icon" aria-hidden="true"><use href="#github"/></svg><span>GitHub</span></a>
          <a href="mailto:{{ site.email }}" aria-label="Email Shimin Wang"><svg class="icon" aria-hidden="true"><use href="#mail"/></svg><span>Email</span></a>
        </div>
        <div class="telemetry-strip" aria-live="polite">
          {% for scene in page.scenes %}
            <span class="telemetry-item" {% unless forloop.first %}hidden{% endunless %}>
              <strong>{{ scene.tag }}</strong>
              <span>{{ scene.telemetry }}</span>
            </span>
          {% endfor %}
        </div>
      </div>
      <div class="showcase" role="group" aria-label="Research illustrations">
        <div class="scene-title" aria-live="polite" aria-atomic="true">
          {% for scene in page.scenes %}
            <a href="{{ scene.url | relative_url }}" {% unless forloop.first %}hidden{% endunless %} title="Explore {{ scene.name | downcase }}">
              <span class="target" aria-hidden="true"></span>{{ scene.name }} <svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>
            </a>
          {% endfor %}
        </div>
        <div class="progress">
          <span id="scene-index" aria-hidden="true">01</span>
          <span class="segments" role="group" aria-label="Choose research showcase scene">
            {% for item in page.scenes %}
              <button type="button" class="seg{% if forloop.first %} lit{% endif %}" data-scene="{{ forloop.index0 }}" aria-label="Show {{ item.name }}"></button>
            {% endfor %}
          </span>
          <span aria-hidden="true">0{{ page.scenes.size }}</span>
        </div>
        <button id="previous-scene" type="button" aria-label="Previous research illustration"><svg class="icon" aria-hidden="true"><use href="#right"/></svg></button>
        <button id="next-scene" type="button" aria-label="Next research illustration"><svg class="icon" aria-hidden="true"><use href="#right"/></svg></button>
      </div>
    </div>
  </div>
</section>

<section class="wrap block architecture" id="architecture" aria-labelledby="stack-heading">
  <div class="section-heading">
    <div>
      <p class="section-kicker">Closed-Loop System Architecture</p>
      <h2 id="stack-heading">The Embodied AI Loop</h2>
    </div>
    <p class="section-note">From noisy onboard sensors to mathematically certified physical action and cooperative swarms.</p>
  </div>
  <div class="loop-shell">
    <div class="loop-tabs" role="tablist" aria-label="Embodied AI closed-loop stages">
      {% for stage in page.stack %}
        <button
          type="button"
          role="tab"
          id="tab-{{ stage.id }}"
          class="loop-tab"
          aria-selected="{% if forloop.first %}true{% else %}false{% endif %}"
          aria-controls="panel-{{ stage.id }}"
          data-stage="{{ stage.id }}"
        >
          <span class="loop-code">{{ stage.code }}</span>
          <span class="loop-label">{{ stage.label }}</span>
          <span class="loop-arrow" aria-hidden="true">→</span>
        </button>
      {% endfor %}
    </div>
    <div class="loop-console">
      <div class="loop-panels">
        {% for stage in page.stack %}
          <div
            role="tabpanel"
            id="panel-{{ stage.id }}"
            class="loop-panel"
            aria-labelledby="tab-{{ stage.id }}"
            {% unless forloop.first %}hidden{% endunless %}
          >
            <p class="panel-tag">{{ stage.tag }}</p>
            <h3>{{ stage.title }}</h3>
            <p class="panel-copy">{{ stage.summary }}</p>
            <ul class="chip-list" aria-label="Core methods">
              {% for item in stage.metrics %}
                <li>{{ item }}</li>
              {% endfor %}
            </ul>
            <p class="panel-anchor"><span>Recent anchors:</span> {{ stage.anchor }}</p>
            <div class="actions">
              <a class="text-link" href="{{ stage.link | relative_url }}">{{ stage.link_label }} <svg class="icon" aria-hidden="true"><use href="#right"/></svg></a>
              <a class="text-link muted-link" href="{{ stage.secondary_link | relative_url }}">{{ stage.secondary_label }} <svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg></a>
            </div>
          </div>
        {% endfor %}
      </div>
      <div class="loop-diagram" aria-hidden="true" data-active-stage="sense">
        <svg viewBox="0 0 380 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="loop-svg">
          <defs>
            <linearGradient id="bus-grad" x1="40" y1="30" x2="340" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#6ddcff" stop-opacity="0.9"/>
              <stop offset="50%" stop-color="#4e8dff" stop-opacity="0.7"/>
              <stop offset="100%" stop-color="#3ce8b5" stop-opacity="0.9"/>
            </linearGradient>
          </defs>
          <rect x="44" y="42" width="292" height="196" rx="28" class="bus-track"/>
          <rect x="44" y="42" width="292" height="196" rx="28" stroke="url(#bus-grad)" class="bus-pulse"/>
          <circle cx="190" cy="140" r="44" class="core-ring"/>
          <circle cx="190" cy="140" r="28" class="core-inner"/>
          <path d="M174 140h32M190 124v32" class="core-cross"/>
          <text x="190" y="108" text-anchor="middle" class="svg-micro">PHYSICAL</text>
          <text x="190" y="180" text-anchor="middle" class="svg-micro">WORLD LOOP</text>

          <g class="diag-node" data-node="sense" transform="translate(88 42)">
            <rect x="-64" y="-22" width="128" height="44" rx="12" class="node-box"/>
            <circle cx="-46" cy="0" r="4" class="node-dot"/>
            <text x="-34" y="-3" class="node-code">01 · SENSE</text>
            <text x="-34" y="11" class="node-sub">Sonar · LiDAR · Cam</text>
          </g>
          <g class="diag-node" data-node="model" transform="translate(292 42)">
            <rect x="-64" y="-22" width="128" height="44" rx="12" class="node-box"/>
            <circle cx="-46" cy="0" r="4" class="node-dot"/>
            <text x="-34" y="-3" class="node-code">02 · MODEL</text>
            <text x="-34" y="11" class="node-sub">World Model · Twin</text>
          </g>
          <g class="diag-node" data-node="control" transform="translate(292 238)">
            <rect x="-64" y="-22" width="128" height="44" rx="12" class="node-box"/>
            <circle cx="-46" cy="0" r="4" class="node-dot"/>
            <text x="-34" y="-3" class="node-code">03 · CONTROL</text>
            <text x="-34" y="11" class="node-sub">Safe RL · NMPC</text>
          </g>
          <g class="diag-node" data-node="swarm" transform="translate(88 238)">
            <rect x="-64" y="-22" width="128" height="44" rx="12" class="node-box"/>
            <circle cx="-46" cy="0" r="4" class="node-dot"/>
            <text x="-34" y="-3" class="node-code">04 · ACT</text>
            <text x="-34" y="11" class="node-sub">Multi-Agent</text>
          </g>
        </svg>
      </div>
    </div>
  </div>
</section>

<section class="wrap block" id="research" aria-labelledby="areas">
  <div class="section-heading">
    <div>
      <p class="section-kicker">Domains &amp; Foundations</p>
      <h2 id="areas">Research areas</h2>
    </div>
    <div class="group-toggle" role="group" aria-label="Browse research areas">
      {% for group in page.groups %}
        <button type="button" aria-pressed="{% if forloop.first %}true{% else %}false{% endif %}" aria-controls="{{ group.id }}">{{ group.name }}</button>
      {% endfor %}
    </div>
  </div>
  {% for group in page.groups %}
    <div class="topics" id="{{ group.id }}" {% unless forloop.first %}hidden{% endunless %}>
    {% for topic in group.topics %}
      <a class="topic" href="{{ topic.link | relative_url }}">
        <div class="schematic">
          <span class="schematic-meta" aria-hidden="true">0{{ forloop.index }} // {{ topic.tag }}</span>
          <svg class="icon" aria-hidden="true"><use href="#diagonal"/></svg>
          <img src="{{ '/assets/academic/' | append: topic.image | append: '.svg' | relative_url }}" alt="" loading="lazy" width="360" height="138">
        </div>
        <div class="topic-info">
          <h3>{{ topic.title }}</h3>
          <p>{{ topic.summary }}</p>
        </div>
      </a>
    {% endfor %}
    </div>
  {% endfor %}
</section>

<section class="wrap block demos" id="demos" aria-labelledby="demos-heading">
  <div class="section-heading">
    <div>
      <p class="section-kicker">Laboratory &amp; Simulation Footage</p>
      <h2 id="demos-heading">Embodied systems in action</h2>
    </div>
    <a class="text-link" href="{{ '/videos/' | relative_url }}">Open video theater <svg class="icon" aria-hidden="true"><use href="#right"/></svg></a>
  </div>
  <div class="demo-grid">
    {% for demo in page.demos %}
      <a class="demo-card" href="{{ '/videos/#' | append: demo.id | relative_url }}">
        <div class="demo-frame">
          <img src="{{ '/assets/academic/' | append: demo.id | append: '.jpg' | relative_url }}" alt="{{ demo.title }}" width="1600" height="900" loading="lazy">
          <span class="demo-badge">{{ demo.tag }}</span>
          <span class="demo-time">{{ demo.duration }}</span>
          <span class="demo-play" aria-hidden="true"><svg class="icon"><use href="#play"/></svg></span>
        </div>
        <div class="demo-body">
          <h3>{{ demo.title }}</h3>
          <p>{{ demo.summary }}</p>
        </div>
      </a>
    {% endfor %}
  </div>
</section>

<section id="profile" class="profile" aria-labelledby="about">
  <div class="wrap block profile-grid">
    <div class="portrait-wrap">
      <img class="portrait" src="{{ '/assets/img/prof_pic.jpg' | relative_url }}" alt="Shimin Wang" width="751" height="1008" loading="lazy">
      <div class="portrait-tag" aria-hidden="true">PI // LINGNAN · MIT</div>
    </div>
    <div>
      <p class="eyebrow">Principal investigator</p>
      <h2 id="about">Shimin Wang</h2>
      <p>I’m an Assistant Professor in the Division of Industrial Data Science, School of Data Science at <a href="{{ site.faculty_url }}">Lingnan University, Hong Kong</a>, and hold an adjunct position at MIT.</p>
      <p>My research asks a central question of Embodied AI: how can autonomous agents—individually or in cooperative teams—perceive reliably, construct physical world models from limited sensor streams, and act with provable safety and stability in uncertain environments? Our group bridges control theory, machine learning, and cyber-physical engineering across ground, marine, subsea, aerial, orbital, and energy systems.</p>
      <div class="lab-stats" aria-label="Research group highlights">
        <div class="stat-card">
          <strong>5 Physical Worlds</strong>
          <span>Orbit · Air · Sea · Subsea · Ground</span>
        </div>
        <div class="stat-card">
          <strong>Certified AI</strong>
          <span>Nature Comms · IEEE TAC · Automatica</span>
        </div>
        <div class="stat-card">
          <strong>Open Positions</strong>
          <span>PhD, Postdoc &amp; Visiting Researchers</span>
        </div>
      </div>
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
    <div>
      <p class="section-kicker">Peer-Reviewed Highlights</p>
      <h2 id="selected">Selected publications</h2>
    </div>
    <a class="text-link" href="{{ '/publications/' | relative_url }}">View all publications <svg class="icon"><use href="#right"/></svg></a>
  </div>
  {% bibliography --group_by none --query @*[key=che2026mechanistically || key=scholar58ade92d211afe20 || key=scholar82112fcddc46f167 || key=scholar9878aed6e0043ec8 || key=wang2024distributed] --template publication %}
</section>
