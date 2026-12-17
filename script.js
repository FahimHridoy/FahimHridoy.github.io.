(function () {
  'use strict';
  var root = document.documentElement,
    reduce = matchMedia('(prefers-reduced-motion:reduce)').matches,
    fine = matchMedia('(hover:hover) and (pointer:fine)').matches,
    $ = function (id) { return document.getElementById(id); };

  var toastEl = $('toast'), toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function makeSvgFallback(kind, label) {
    var safe = (label || 'MFH').replace(/[<>&"']/g, '');
    if (kind === 'portrait') {
      return 'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 700"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff2a5f"/><stop offset="50%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#00f5a0"/></linearGradient></defs><rect width="560" height="700" fill="#080d1a"/><circle cx="280" cy="285" r="118" fill="none" stroke="url(#g)" stroke-width="3" stroke-dasharray="10 6"/><text x="280" y="305" font-family="Poppins,sans-serif" font-size="56" font-weight="800" fill="#f4f7fb" text-anchor="middle">MFH</text></svg>'
      );
    }
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#0b1021"/><circle cx="400" cy="260" r="90" fill="rgba(255,42,95,0.16)" stroke="#ff2a5f" stroke-width="2"/><text x="400" y="505" font-family="Poppins,sans-serif" font-size="22" font-weight="600" fill="#f4f7fb" text-anchor="middle">' + safe + '</text></svg>'
    );
  }
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    img.addEventListener('error', function onErr() {
      img.removeEventListener('error', onErr);
      img.src = makeSvgFallback(img.getAttribute('data-fallback'), img.alt);
    });
  });

  $('theme').onclick = function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('mfh_prism_theme', next); } catch (e) {}
    showToast(next === 'light' ? 'Theme: Prism Alabaster (Light)' : 'Theme: Cosmic Obsidian (Dark)');
  };

  var menu = $('menu'), burger = $('burger');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.onclick = function () { setMenu(!menu.classList.contains('open')); };
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });

  /* 3D holographic canvas background */
  var canvas = $('holoCanvas'), ctx = canvas.getContext('2d');
  var pointerX = 0, pointerY = 0, targetPX = 0, targetPY = 0;
  if (fine && !reduce) {
    window.addEventListener('pointermove', function (e) {
      targetPX = (e.clientX / innerWidth - 0.5) * 2;
      targetPY = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
  }
  function resizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  var phi = (1 + Math.sqrt(5)) / 2;
  var rawVerts = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]].map(function (v) {
    var len = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / len, v[1] / len, v[2] / len];
  });
  var icoEdges = [];
  for (var i = 0; i < rawVerts.length; i++) {
    for (var j = i + 1; j < rawVerts.length; j++) {
      var dist = Math.hypot(rawVerts[i][0] - rawVerts[j][0], rawVerts[i][1] - rawVerts[j][1], rawVerts[i][2] - rawVerts[j][2]);
      if (dist < 1.15) icoEdges.push([i, j]);
    }
  }
  var stars = [], starCount = innerWidth < 700 ? 45 : 85;
  for (var s = 0; s < starCount; s++) {
    stars.push({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), size: 0.8 + Math.random() * 1.6, hue: s % 3 });
  }
  var gridOffset = 0;
  function renderHoloFrame(now) {
    var w = innerWidth, h = innerHeight, isLight = root.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, w, h);
    pointerX += (targetPX - pointerX) * 0.06;
    pointerY += (targetPY - pointerY) * 0.06;
    var cCrimson = isLight ? 'rgba(217, 27, 76,' : 'rgba(255, 42, 95,';
    var cViolet = isLight ? 'rgba(109, 40, 217,' : 'rgba(124, 58, 237,';
    var cMint = isLight ? 'rgba(5, 150, 105,' : 'rgba(0, 245, 160,';

    for (var a = 0; a < stars.length; a++) {
      var st = stars[a];
      if (!reduce) { st.z -= 0.0014; if (st.z <= 0.02) st.z = 1; }
      var sx = w * 0.5 + (st.x - pointerX * 0.18) * (w * 0.48) / (st.z + 0.35);
      var sy = h * 0.45 + (st.y - pointerY * 0.14) * (h * 0.48) / (st.z + 0.35);
      if (sx < 0 || sx > w || sy < 0 || sy > h) continue;
      var alpha = (1 - st.z) * (isLight ? 0.35 : 0.65);
      ctx.fillStyle = (st.hue === 0 ? cCrimson : st.hue === 1 ? cViolet : cMint) + alpha.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, st.size * (1.2 - st.z * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }

    var horizonY = h * 0.66 - pointerY * 18, vanishX = w * 0.5 + pointerX * 45;
    if (!reduce) gridOffset = (gridOffset + 0.45) % 40;
    ctx.save();
    ctx.strokeStyle = cCrimson + (isLight ? '0.10)' : '0.16)');
    ctx.lineWidth = 1;
    for (var gx = -12; gx <= 12; gx++) {
      ctx.beginPath();
      ctx.moveTo(vanishX + gx * 36, horizonY);
      ctx.lineTo(vanishX + gx * 190, h);
      ctx.stroke();
    }
    for (var gy = 0; gy < 9; gy++) {
      var t = (gy + gridOffset / 40) / 9, yLine = horizonY + Math.pow(t, 1.85) * (h - horizonY);
      ctx.strokeStyle = cViolet + ((isLight ? 0.08 : 0.14) * t).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(0, yLine);
      ctx.lineTo(w, yLine);
      ctx.stroke();
    }
    ctx.restore();

    var coreX = w * (w < 840 ? 0.78 : 0.84) + pointerX * 24, coreY = h * 0.24 + pointerY * 20;
    var radius = Math.min(w, h) * (w < 840 ? 0.11 : 0.13);
    var angleY = now * 0.00045 + pointerX * 0.6, angleX = now * 0.00032 + pointerY * 0.5;
    var cosY = Math.cos(angleY), sinY = Math.sin(angleY), cosX = Math.cos(angleX), sinX = Math.sin(angleX);
    var projected = rawVerts.map(function (v) {
      var x1 = v[0] * cosY - v[2] * sinY, z1 = v[2] * cosY + v[0] * sinY;
      var y2 = v[1] * cosX - z1 * sinX, z2 = z1 * cosX + v[1] * sinX;
      var scale = 2.6 / (2.6 + z2);
      return [coreX + x1 * radius * scale, coreY + y2 * radius * scale, z2];
    });
    ctx.strokeStyle = cMint + (isLight ? '0.20)' : '0.26)');
    ctx.lineWidth = 1.1;
    for (var e = 0; e < icoEdges.length; e++) {
      var p1 = projected[icoEdges[e][0]], p2 = projected[icoEdges[e][1]];
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
    }
    for (var k = 0; k < projected.length; k++) {
      var pt = projected[k];
      ctx.fillStyle = (k % 2 === 0 ? cCrimson : cMint) + (isLight ? '0.45)' : '0.75)');
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], pt[2] < 0 ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (var sat = 0; sat < 2; sat++) {
      var satAng = now * (sat === 0 ? 0.0011 : -0.00085) + sat * 2.1, satR = radius * (sat === 0 ? 1.48 : 1.72);
      ctx.fillStyle = (sat === 0 ? cCrimson : cMint) + '0.85)';
      ctx.beginPath();
      ctx.arc(coreX + Math.cos(satAng) * satR, coreY + Math.sin(satAng) * satR * 0.42, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(renderHoloFrame);
  }
  if (reduce) renderHoloFrame(0); else requestAnimationFrame(renderHoloFrame);

  /* typing roles + 3D portrait tilt */
  var roles = ['a BSc CSE Student at DIU', 'a Cybersecurity Enthusiast', 'an AI Workflow Automator', 'an Air Rover Scout', 'a DSLR Photographer'],
    wi = 0, pos = 0, erase = false, tyOut = $('ty');
  function runTypewriter() {
    var word = roles[wi], wait = erase ? 34 : 76;
    pos += erase ? -1 : 1;
    tyOut.textContent = word.slice(0, pos);
    if (!erase && pos === word.length) { erase = true; wait = 1550; }
    else if (erase && pos === 0) { erase = false; wi = (wi + 1) % roles.length; wait = 340; }
    setTimeout(runTypewriter, wait);
  }
  if (reduce) tyOut.textContent = roles[0]; else runTypewriter();

  var tiltBox = $('tilt'), phFrame = document.querySelector('.ph');
  if (fine && !reduce && tiltBox) {
    var tiltFrame = 0, mx = 0, my = 0;
    document.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(function () {
        tiltFrame = 0;
        var nx = mx / innerWidth - 0.5, ny = my / innerHeight - 0.5;
        tiltBox.style.transform = 'rotateY(' + (nx * 20).toFixed(2) + 'deg) rotateX(' + (-ny * 16).toFixed(2) + 'deg)';
        phFrame.style.setProperty('--gx', (50 + nx * 85) + '%');
        phFrame.style.setProperty('--gy', (35 + ny * 85) + '%');
      });
    }, { passive: true });
  }
  if (fine && !reduce) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* reveal, count-up, scroll progress, nav spy */
  function animateCount(el) {
    var end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10), suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = end.toFixed(dec) + suffix; return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1250, 1), ease = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * ease).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      revealObs.unobserve(en.target);
      en.target.querySelectorAll('[data-count]').forEach(animateCount);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.rv').forEach(function (el) { revealObs.observe(el); });

  var navLinks = document.querySelectorAll('#menu a');
  var spyObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
    });
  }, { rootMargin: '-42% 0px -52% 0px' });
  document.querySelectorAll('main section[id]').forEach(function (sec) { spyObs.observe(sec); });

  var bar = $('bar'), topBtn = $('top'), prg = $('prg'), tpill = $('tpill'), termSec = $('terminal'), scTick = false;
  function updateScroll() {
    var max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    var pr = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    bar.style.transform = 'scaleX(' + pr.toFixed(4) + ')';
    prg.style.strokeDashoffset = (131.95 * (1 - pr)).toFixed(2);
    topBtn.classList.toggle('show', y > 550);
    tpill.classList.toggle('show', y > 450);
    scTick = false;
  }
  window.addEventListener('scroll', function () { if (!scTick) { scTick = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  updateScroll();
  topBtn.onclick = function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); };
  tpill.onclick = function () {
    termSec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setTimeout(function () { $('ti').focus({ preventScroll: true }); }, 450);
  };
  new IntersectionObserver(function (l) { tpill.hidden = l[0].isIntersecting; }, { threshold: 0.22 }).observe(termSec);

  /* skill filters */
  var skillTabs = document.querySelectorAll('#skillFilters .filter-tab'), skillCards = document.querySelectorAll('#skillGrid .card');
  skillTabs.forEach(function (tab) {
    tab.onclick = function () {
      var filter = tab.getAttribute('data-filter');
      skillTabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
      skillCards.forEach(function (card) { card.hidden = !(filter === 'all' || card.getAttribute('data-cat') === filter); });
    };
  });

  /* live GitHub */
  var GH_USER = 'FahimHridoy', ghStats = $('ghstats'), panelRepos = $('panelRepos'), panelEvents = $('panelEvents'), tabRepos = $('tabRepos'), tabEvents = $('tabEvents');
  var KNOWN_REPOS = [['Blood Bank Management System', 'Java', 'Blood-Bank-Management-System-Java'], ['Inventory Management System', 'PHP', 'Inventory-Management-System'], ['LudoPlay', 'JavaScript', 'LudoPlay'], ['Tic-Tac-Toe', 'HTML', 'Tic-Tac-Toe'], ['Equal Interval Interpolation Solver', 'HTML', 'Equal-Interval-Interpolation-Solver']];
  function ghFetch(path) {
    var key = 'gh_prism:' + path;
    try {
      var cached = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (cached && Date.now() - cached.t < 600000) return Promise.resolve(cached.d);
    } catch (e) {}
    return fetch('https://api.github.com/' + path).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      return d;
    });
  }
  function timeAgo(iso) {
    var sec = (Date.now() - new Date(iso).getTime()) / 1000;
    if (sec < 3600) return Math.max(1, Math.round(sec / 60)) + ' min ago';
    if (sec < 86400) return Math.round(sec / 3600) + ' h ago';
    if (sec < 2592000) return Math.round(sec / 86400) + ' days ago';
    return new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  }
  function appendRepoRow(parent, name, url, lang, stars, when) {
    var li = document.createElement('li'), a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = name;
    li.appendChild(a);
    if (lang) { var b = document.createElement('b'); b.textContent = lang; li.appendChild(b); }
    if (stars) { var st = document.createElement('span'); st.style.fontSize = '0.8rem'; st.style.color = 'var(--mut)'; st.textContent = '\u2605 ' + stars; li.appendChild(st); }
    if (when) { var em = document.createElement('em'); em.textContent = when; li.appendChild(em); }
    parent.appendChild(li);
  }
  KNOWN_REPOS.forEach(function (kr) { appendRepoRow(panelRepos, kr[0], 'https://github.com/' + GH_USER + '/' + kr[2], kr[1], 0, ''); });
  var emptyEv = document.createElement('li');
  emptyEv.style.color = 'var(--mut)';
  emptyEv.textContent = 'Recent public activity loads here on live connection.';
  panelEvents.appendChild(emptyEv);
  function switchGhTab(which) {
    var isRepos = which === 'repos';
    tabRepos.setAttribute('aria-selected', isRepos ? 'true' : 'false');
    tabEvents.setAttribute('aria-selected', !isRepos ? 'true' : 'false');
    panelRepos.hidden = !isRepos;
    panelEvents.hidden = isRepos;
  }
  tabRepos.onclick = function () { switchGhTab('repos'); };
  tabEvents.onclick = function () { switchGhTab('events'); };
  if (window.fetch) {
    Promise.all([ghFetch('users/' + GH_USER), ghFetch('users/' + GH_USER + '/repos?per_page=100&sort=pushed')]).then(function (res) {
      var user = res[0], own = res[1].filter(function (r) { return !r.fork && r.name !== GH_USER; }), stars = 0, forks = 0;
      own.forEach(function (r) { stars += r.stargazers_count; forks += r.forks_count; });
      var vals = [user.public_repos, stars, forks, user.followers];
      ghStats.querySelectorAll('b').forEach(function (b, idx) { b.textContent = vals[idx]; });
      panelRepos.textContent = '';
      own.forEach(function (r) { appendRepoRow(panelRepos, r.name.replace(/[-_]/g, ' '), r.html_url, r.language, r.stargazers_count, 'Updated ' + timeAgo(r.pushed_at)); });
    }).catch(function () {});
    ghFetch('users/' + GH_USER + '/events/public?per_page=20').then(function (evs) {
      if (!Array.isArray(evs) || !evs.length) return;
      panelEvents.textContent = '';
      evs.slice(0, 8).forEach(function (ev) {
        var li = document.createElement('li'), repo = ev.repo && ev.repo.name ? ev.repo.name.split('/').pop() : '', p = ev.payload || {};
        var text = ev.type.replace('Event', '') + ' in ' + repo;
        if (ev.type === 'PushEvent') { var n = p.size || (p.commits && p.commits.length) || 1; text = 'Pushed ' + n + ' commit' + (n > 1 ? 's' : '') + ' to ' + repo; }
        else if (ev.type === 'CreateEvent') text = 'Created ' + (p.ref_type || 'repository') + ' in ' + repo;
        else if (ev.type === 'WatchEvent') text = 'Starred ' + repo;
        var sp = document.createElement('span'); sp.textContent = text;
        var em = document.createElement('em'); em.textContent = timeAgo(ev.created_at);
        li.appendChild(sp); li.appendChild(em);
        panelEvents.appendChild(li);
      });
    }).catch(function () {});
  }

  /* lightbox */
  var galBtns = [].slice.call(document.querySelectorAll('#gal button')), lb = $('lb'), lbi = $('lbi'), lbc = $('lbc'), curIdx = 0, opener = null, touchStartX = 0;
  function showPhoto(i) {
    curIdx = (i + galBtns.length) % galBtns.length;
    var im = galBtns[curIdx].querySelector('img');
    lbi.src = im.src; lbi.alt = im.alt;
    lbc.textContent = im.alt + '  (' + (curIdx + 1) + ' / ' + galBtns.length + ')';
  }
  function openLb(i) { opener = document.activeElement; showPhoto(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (opener && opener.focus) opener.focus(); }
  galBtns.forEach(function (b, idx) { b.onclick = function () { openLb(idx); }; });
  lb.querySelector('.lb-x').onclick = closeLb;
  lb.querySelector('.lb-p').onclick = function () { showPhoto(curIdx - 1); };
  lb.querySelector('.lb-n').onclick = function () { showPhoto(curIdx + 1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - touchStartX; if (Math.abs(dx) > 48) showPhoto(curIdx + (dx < 0 ? 1 : -1)); }, { passive: true });

  /* dual deck: CLI terminal + AI twin */
  var CMD = {
    help: 'Available commands:\n  about, whoami, skills, projects, airrover, certs, education, hobbies, contact, github, linkedin, cv, clear',
    about: 'Md. Fahim Mushtarik Hridoy\nBSc in CSE, Daffodil International University (Batch 67)\nFocus: Cybersecurity & AI Automation | DIU Air Rover Scout',
    whoami: 'fahim: BSc CSE Student, Cybersecurity Enthusiast, Air Rover Scout, DSLR Photographer',
    skills: 'Programming : C, Java, Python, PHP, JavaScript, SQL, HTML/CSS\nCyber/Tools : Kali Linux, Nmap, Cisco Packet Tracer, Make.com, MySQL, phpMyAdmin, Git & GitHub\nSoftware    : Word, PowerPoint, Excel, Photoshop, Proshow Producer, Canva Pro',
    projects: '1. Stadium E-Ticketing System (3D Seat-View Prototype)\n2. Country Management Simulation (coming soon)\n3. Blood Bank Management System (Java)\n4. Inventory Management System (PHP & MySQL)\n5. LudoPlay (JavaScript)\n6. Neon 3D Tic-Tac-Toe (HTML/JS/PeerJS)\n7. Equal Interval Interpolation Solver\n8. Personal Cyber Portfolio Website',
    airrover: 'DIU Air Rover Scout Group:\n- 7-Day Scout Camp at Mouchak, Gazipur (Nov 2026)\n- Completed 4.5 km Shalbon Hike & Subarnagram Excursion\n- Completed Air Rover Scout Basic & Mate Courses',
    certs: '1. Introduction to Cybersecurity Awareness (HP LIFE, 2024)\n2. Digital Literacy Course for Youth (ICT Division, 2022)\n3. Air Rover Scout Basic Course\n4. Air Rover Scout Mate Course\n5. JOTA-JOTI 2026\n6. Safe from Harm\n7. DIU Job Utshob Volunteer (2024)\n8. AI+ Prompt Engineer Level 1',
    education: 'BSc in CSE — Daffodil International University (Batch 67, Present)\nHSC (Science) — Gabtali Govt College, Bogura (GPA 4.58)\nSSC (Science) — Bogra YMCA Public School & College (GPA 5.00)',
    hobbies: 'Playing Cricket (3rd Division League), DSLR Photography (Canon EOS 700D · 50mm f/1.8 STM), Watching Movies, Travelling',
    contact: 'Email   : hridoy242-15-989@diu.edu.bd\nGitHub  : github.com/FahimHridoy\nLinkedIn: linkedin.com/in/fahimhridoy\nLocation: Bogura Sadar / Savar, Bangladesh',
    github: 'https://github.com/FahimHridoy',
    linkedin: 'https://www.linkedin.com/in/fahimhridoy',
    cv: 'assets/Md_Fahim_Mushtarik_Hridoy_CV.pdf'
  };
  var tout = $('tout'), tin = $('ti'), tch = $('tch'), deckTitle = $('deckTitle'), tprompt = $('tprompt');
  var modeCliBtn = $('modeCli'), modeAiBtn = $('modeAi'), deckMode = 'cli', hist = [], hp = 0;
  function appendLine(text, cls) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    d.textContent = text;
    tout.appendChild(d);
    tout.scrollTop = tout.scrollHeight;
  }
  function aiReply(q) {
    var s = q.toLowerCase();
    if (s.indexOf('scout') !== -1 || s.indexOf('air') !== -1 || s.indexOf('camp') !== -1 || s.indexOf('mouchak') !== -1) return 'I am an active member of the DIU Air Rover Scout Group! In November 2026, I joined our 7-day residential camp at Mouchak, Gazipur, completing the 4.5 km Shalbon hike and the Subarnagram excursion alongside my Basic & Mate courses.';
    if (s.indexOf('cyber') !== -1 || s.indexOf('ai') !== -1 || s.indexOf('skill') !== -1 || s.indexOf('kali') !== -1) return 'My technical focus is Cybersecurity (SOC/GRC fundamentals, Kali Linux, Nmap, Cisco Packet Tracer, HP LIFE certified) and AI Workflow Automation (Make.com & AI+ Prompt Engineer Level 1). I also code in C, Java, Python, PHP, JavaScript, SQL, and HTML/CSS.';
    if (s.indexOf('project') !== -1 || s.indexOf('work') !== -1 || s.indexOf('github') !== -1) return 'I have 8 featured projects including the Stadium E-Ticketing System prototype, a Country Management Simulation in progress, Blood Bank Management System (Java), Inventory Management System (PHP/MySQL), LudoPlay, Neon 3D Tic-Tac-Toe, and an Equal Interval Interpolation Solver. Check github.com/FahimHridoy for source code!';
    if (s.indexOf('contact') !== -1 || s.indexOf('email') !== -1 || s.indexOf('hire') !== -1) return 'You can reach me directly at hridoy242-15-989@diu.edu.bd or connect on LinkedIn (linkedin.com/in/fahimhridoy) and GitHub (github.com/FahimHridoy).';
    if (s.indexOf('photo') !== -1 || s.indexOf('camera') !== -1 || s.indexOf('cricket') !== -1) return 'Outside tech, I shoot street, nature, and golden-hour photography with my Canon EOS 700D (50mm f/1.8 STM) and play competitive cricket (3rd Division League at Bogura Shaheed Chandu Stadium).';
    return 'Hi! I am Fahim\'s AI Twin. Ask me about my DIU Air Rover Scout expeditions, Cybersecurity & AI Automation skills, 7 software projects, Canon EOS 700D photography, or contact details!';
  }
  function renderDeckChips() {
    tch.textContent = '';
    var list = deckMode === 'cli' ? ['help', 'airrover', 'skills', 'projects', 'certs', 'contact'] : ['Tell me about your Air Rover Scout experience', 'What are your Cybersecurity & AI skills?', 'Show your top projects', 'How can I contact you?'];
    list.forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = label;
      b.onclick = function () { handleDeckSubmit(label); };
      tch.appendChild(b);
    });
  }
  function switchDeckMode(mode) {
    deckMode = mode;
    var isCli = mode === 'cli';
    modeCliBtn.classList.toggle('active', isCli);
    modeCliBtn.setAttribute('aria-selected', isCli ? 'true' : 'false');
    modeAiBtn.classList.toggle('active', !isCli);
    modeAiBtn.setAttribute('aria-selected', !isCli ? 'true' : 'false');
    tout.textContent = '';
    if (isCli) {
      deckTitle.textContent = 'fahim@portfolio: ~';
      tprompt.textContent = 'fahim@portfolio:~$';
      tin.placeholder = 'type help or airrover';
      appendLine('Welcome to Fahim\'s Cyber CLI. Type help to list all commands.');
    } else {
      deckTitle.textContent = 'fahim-ai-twin // interactive concierge';
      tprompt.textContent = 'you >';
      tin.placeholder = 'Ask anything about Fahim...';
      appendLine('Hello! I am Fahim\'s AI Twin. Tap a prompt below or ask me anything about his CSE journey, Air Rover Scouting, or projects.', 'ai-msg');
    }
    renderDeckChips();
  }
  function handleDeckSubmit(raw) {
    var val = raw.trim();
    if (!val) return;
    if (deckMode === 'cli') {
      var cmd = val.toLowerCase();
      appendLine('$ ' + val, 'cmd');
      hist.push(val); hp = hist.length;
      if (cmd === 'clear') { tout.textContent = ''; return; }
      appendLine(Object.prototype.hasOwnProperty.call(CMD, cmd) ? CMD[cmd] : 'command not found: ' + cmd + '. Type help.');
    } else {
      appendLine(val, 'user-msg');
      setTimeout(function () { appendLine(aiReply(val), 'ai-msg'); }, 180);
    }
  }
  modeCliBtn.onclick = function () { switchDeckMode('cli'); };
  modeAiBtn.onclick = function () { switchDeckMode('ai'); };
  $('tf').onsubmit = function (e) { e.preventDefault(); handleDeckSubmit(tin.value); tin.value = ''; };
  tin.addEventListener('keydown', function (e) {
    if (deckMode !== 'cli' || !hist.length) return;
    if (e.key === 'ArrowUp') { e.preventDefault(); hp = Math.max(0, hp - 1); tin.value = hist[hp]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hp = Math.min(hist.length, hp + 1); tin.value = hist[hp] || ''; }
  });
  switchDeckMode('cli');

  /* command palette, clipboard, mail form */
  var cmdModal = $('cmdModal'), cmdSearch = $('cmdSearch'), cmdList = $('cmdList');
  function jump(h) { return function () { location.hash = h; }; }
  var COMMANDS = [
    { label: 'Jump to Hero / Top', hint: '#home', run: jump('#home') },
    { label: 'Jump to About & Air Rover Scouting', hint: '#about', run: jump('#about') },
    { label: 'Jump to Interactive Skills Matrix', hint: '#skills', run: jump('#skills') },
    { label: 'Jump to Projects & Live GitHub', hint: '#projects', run: jump('#projects') },
    { label: 'Jump to Experience & Cricket', hint: '#experience', run: jump('#experience') },
    { label: 'Jump to Canon EOS 700D Photography', hint: '#hobbies', run: jump('#hobbies') },
    { label: 'Jump to Certifications (8)', hint: '#certs', run: jump('#certs') },
    { label: 'Open CLI Terminal', hint: '#terminal', run: function () { switchDeckMode('cli'); location.hash = '#terminal'; } },
    { label: 'Ask Fahim\'s AI Twin', hint: 'AI Concierge', run: function () { switchDeckMode('ai'); location.hash = '#terminal'; } },
    { label: 'Toggle Light / Dark Theme', hint: 'Prism / Obsidian', run: function () { $('theme').click(); } },
    { label: 'Copy University Email', hint: 'hridoy242-15-989@diu.edu.bd', run: function () { $('copy').click(); } },
    { label: 'Open GitHub Profile', hint: '@FahimHridoy', run: function () { window.open('https://github.com/FahimHridoy', '_blank', 'noopener'); } },
    { label: 'Open LinkedIn Profile', hint: '/in/fahimhridoy', run: function () { window.open('https://www.linkedin.com/in/fahimhridoy', '_blank', 'noopener'); } }
  ];
  function renderCmdList(query) {
    var q = (query || '').trim().toLowerCase();
    cmdList.textContent = '';
    COMMANDS.filter(function (c) { return !q || c.label.toLowerCase().indexOf(q) !== -1 || c.hint.toLowerCase().indexOf(q) !== -1; }).forEach(function (c) {
      var li = document.createElement('li'), b = document.createElement('button'), l = document.createElement('strong'), hnt = document.createElement('span');
      b.type = 'button'; l.textContent = c.label; hnt.textContent = c.hint;
      b.appendChild(l); b.appendChild(hnt);
      b.onclick = function () { closeCmdModal(); c.run(); };
      li.appendChild(b);
      cmdList.appendChild(li);
    });
  }
  function openCmdModal() { cmdModal.hidden = false; cmdSearch.value = ''; renderCmdList(''); cmdSearch.focus(); }
  function closeCmdModal() { cmdModal.hidden = true; }
  $('cmdBtn').onclick = openCmdModal;
  cmdSearch.addEventListener('input', function () { renderCmdList(cmdSearch.value); });
  cmdModal.addEventListener('click', function (e) { if (e.target === cmdModal) closeCmdModal(); });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal.hidden) openCmdModal(); else closeCmdModal();
    } else if (e.key === 'Escape') {
      if (!cmdModal.hidden) closeCmdModal(); else if (!lb.hidden) closeLb(); else setMenu(false);
    } else if (!lb.hidden) {
      if (e.key === 'ArrowLeft') showPhoto(curIdx - 1); else if (e.key === 'ArrowRight') showPhoto(curIdx + 1);
    }
  });

  var EMAIL = 'hridoy242-15-989@diu.edu.bd', copyBtn = $('copy');
  function fallbackCopy(str) {
    var ta = document.createElement('textarea');
    ta.value = str; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  copyBtn.onclick = function () {
    function done() {
      copyBtn.textContent = 'Copied!';
      showToast('Copied: ' + EMAIL);
      setTimeout(function () { copyBtn.textContent = 'Copy Email'; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(EMAIL).then(done, function () { fallbackCopy(EMAIL); done(); });
    else { fallbackCopy(EMAIL); done(); }
  };
  $('cf').onsubmit = function (e) {
    e.preventDefault();
    var subj = $('sb').value || 'Portfolio Inquiry', body = 'From: ' + $('nm').value + '\n\n' + $('tx').value;
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
  };
})();
