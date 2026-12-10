(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function fmtDate(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function fmtINR(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  // ---- Toast helper ----
  var toastEl = $('toast'), toastTimer;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  // ---- Dark / Light Theme Toggle ----
  function toggleTheme() {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    showToast('Switched to ' + next + ' mode');
  }
  $('themeBtn').addEventListener('click', toggleTheme);

  // ---- Mobile Menu ----
  var burger = $('burger'), menu = $('menu');
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
  });

  // ---- Footer Year ----
  $('year').textContent = new Date().getFullYear();

  // ---- Copy Email Pill ----
  var copyBtn = $('copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.dataset.email;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.querySelector('.copy-badge').textContent = 'Copied!';
          showToast('Email copied: ' + email);
          setTimeout(function () { copyBtn.querySelector('.copy-badge').textContent = 'Copy'; }, 2000);
        });
      } else {
        location.href = 'mailto:' + email;
      }
    });
  }

  // ---- Ambient Automation-Rail Canvas (Subtle grid + glowing data packets) ----
  var canvas = $('bgCanvas');
  if (canvas && !reduced) {
    var ctx = canvas.getContext('2d'), w = 0, h = 0, step = 64, pulses = [];
    function resize() {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
    }
    resize();
    addEventListener('resize', resize, { passive: true });
    for (var i = 0; i < 14; i++) {
      pulses.push({
        horiz: i % 2 === 0,
        line: Math.floor(Math.random() * 24) * step,
        pos: Math.random() * 1400,
        speed: (0.7 + Math.random() * 1.1) * (Math.random() < 0.5 ? 1 : -1),
        amber: i % 4 === 0
      });
    }
    (function draw() {
      ctx.clearRect(0, 0, w, h);
      var light = root.dataset.theme === 'light';
      ctx.fillStyle = light ? 'rgba(5,150,105,0.16)' : 'rgba(16,185,129,0.14)';
      for (var x = step; x < w; x += step) {
        for (var y = step; y < h; y += step) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
      pulses.forEach(function (p) {
        p.pos += p.speed;
        var limit = p.horiz ? w + 120 : h + 120;
        if (p.pos > limit) { p.pos = -100; p.line = Math.floor(Math.random() * Math.ceil((p.horiz ? h : w) / step)) * step; }
        if (p.pos < -120) { p.pos = limit - 20; p.line = Math.floor(Math.random() * Math.ceil((p.horiz ? h : w) / step)) * step; }
        var color = p.amber ? '245,158,11' : '16,185,129';
        var grad = p.horiz
          ? ctx.createLinearGradient(p.pos - 70, p.line, p.pos + 70, p.line)
          : ctx.createLinearGradient(p.line, p.pos - 70, p.line, p.pos + 70);
        grad.addColorStop(0, 'rgba(' + color + ',0)');
        grad.addColorStop(0.5, 'rgba(' + color + ',' + (light ? '0.32' : '0.45') + ')');
        grad.addColorStop(1, 'rgba(' + color + ',0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (p.horiz) { ctx.moveTo(p.pos - 70, p.line); ctx.lineTo(p.pos + 70, p.line); }
        else { ctx.moveTo(p.line, p.pos - 70); ctx.lineTo(p.line, p.pos + 70); }
        ctx.stroke();
      });
      requestAnimationFrame(draw);
    })();
  }

  // ---- Rotating Typewriter Hero Phrase ----
  var rot = $('rot');
  if (rot && !reduced) {
    var phrases = ['auditable workflows', 'live executive dashboards', 'smart approval engines', 'clean financial ops'];
    var pi = 0, ci = phrases[0].length, del = true;
    (function tick() {
      var word = phrases[pi];
      if (!del) {
        ci++;
        rot.textContent = word.slice(0, ci);
        if (ci === word.length) { del = true; setTimeout(tick, 2200); return; }
        setTimeout(tick, 65);
      } else {
        ci--;
        rot.textContent = word.slice(0, ci);
        if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; setTimeout(tick, 280); return; }
        setTimeout(tick, 34);
      }
    })();
  }

  // ---- 3D Portrait Tilt ----
  var tilt = $('tilt');
  if (tilt && !reduced && matchMedia('(pointer: fine)').matches) {
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'perspective(800px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 12) + 'deg)';
    });
    tilt.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  // ---- Spotlight Hover Glow on .spot-card ----
  document.addEventListener('mousemove', function (e) {
    var card = e.target.closest('.spot-card');
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // ---- Interactive Before/After Workflow Simulator ----
  var simShell = document.querySelector('.sim-shell');
  var modeAfter = $('modeAfter'), modeBefore = $('modeBefore'), simStatus = $('simStatus'), simExplain = $('simExplain');
  var pipeNodes = document.querySelectorAll('#simPipe .pipe-node');
  var simData = {
    after: {
      status: 'STATUS: AUDITABLE · LIVE',
      nodes: [
        { t: 'Mobile Intake', s: 'Photos + Mandatory Cause', d: '<strong>Step 1 — Structured Mobile Intake:</strong> Field staff pick their site, plants, planter type, damage photo, and mortality cause (overwatering, pests, low light). Drafts autosave on weak networks.' },
        { t: 'Budget Guard', s: 'Allowance vs. Order Cost', d: '<strong>Step 2 — Automated Budget Check:</strong> The system instantly compares the order cost against the site\'s monthly replacement allowance (% of billing) — no manual spreadsheet lookup.' },
        { t: 'PIN Approval', s: 'Line-by-Line · 3 Levels', d: '<strong>Step 3 — Three-Level Line Approval:</strong> Site ASM → Regional Admin → Regional Manager. Each plant line gets a unique ID and personal PIN sign-off, so one rejected item never blocks the rest.' },
        { t: 'Live Dashboard', s: 'Tracker + Daily Digest', d: '<strong>Step 4 — Visibility & Fulfilment:</strong> Nursery deliveries are matched against approved quantities, management gets a live regional analytics dashboard, and one daily digest email replaces chat noise.' }
      ]
    },
    before: {
      status: 'STATUS: FRAGMENTED · MANUAL',
      nodes: [
        { t: 'WhatsApp & Calls', s: 'Unstructured messages', d: '<strong>Bottleneck 1 — Informal Requests:</strong> Site staff sent plant photos and counts in scattered WhatsApp groups and phone calls. Missing SKUs and unclear locations caused endless back-and-forth.' },
        { t: 'No Cost Check', s: 'Spend invisible until billing', d: '<strong>Bottleneck 2 — Zero Budget Control:</strong> Nobody checked replacement spend against site billing before ordering. Overspend was only discovered weeks later during monthly reconciliation.' },
        { t: 'Verbal Sign-off', s: 'No audit trail', d: '<strong>Bottleneck 3 — Unclear Ownership:</strong> Approvals happened verbally or in buried chats. If a dispute arose, there was no clear record of who approved which plant or why.' },
        { t: 'Blind Delivery', s: 'Manual Excel compilation', d: '<strong>Bottleneck 4 — No Root-Cause Data:</strong> Nursery deliveries were rarely reconciled against approved orders, and nobody had clean data on why plants were dying across regions.' }
      ]
    }
  };
  var simMode = 'after', simIdx = 0;
  function renderSim() {
    var d = simData[simMode];
    simShell.classList.toggle('before', simMode === 'before');
    modeAfter.classList.toggle('active', simMode === 'after');
    modeAfter.setAttribute('aria-selected', simMode === 'after');
    modeBefore.classList.toggle('active', simMode === 'before');
    modeBefore.classList.toggle('warn', simMode === 'before');
    modeBefore.setAttribute('aria-selected', simMode === 'before');
    simStatus.textContent = d.status;
    simStatus.classList.toggle('warn', simMode === 'before');
    pipeNodes.forEach(function (n, i) {
      n.classList.toggle('active', i === simIdx);
      n.querySelector('.pn-title').textContent = d.nodes[i].t;
      n.querySelector('.pn-sub').textContent = d.nodes[i].s;
    });
    simExplain.innerHTML = d.nodes[simIdx].d;
  }
  if (modeAfter && modeBefore) {
    modeAfter.addEventListener('click', function () { simMode = 'after'; renderSim(); });
    modeBefore.addEventListener('click', function () { simMode = 'before'; renderSim(); });
    pipeNodes.forEach(function (n) {
      n.addEventListener('click', function () { simIdx = +n.dataset.node; renderSim(); });
    });
    renderSim();
  }

  // ---- Interactive Budget Rule Playground ----
  var allowRange = $('allowRange'), orderRange = $('orderRange');
  function updateRule() {
    if (!allowRange || !orderRange) return;
    var allow = +allowRange.value, order = +orderRange.value;
    $('allowVal').textContent = fmtINR(allow);
    $('orderVal').textContent = fmtINR(order);
    var pct = Math.round((order / allow) * 100);
    var fill = $('meterFill'), verdict = $('ruleVerdict'), note = $('meterNote');
    fill.style.width = Math.min(pct, 100) + '%';
    if (order <= allow) {
      fill.classList.remove('esc');
      verdict.className = 'rule-verdict ok';
      verdict.textContent = '✓ Fast-Track Approved (Level 1)';
      note.textContent = pct + '% of monthly allowance used → Approved quickly after Site ASM review, no management bottleneck.';
    } else {
      fill.classList.add('esc');
      verdict.className = 'rule-verdict esc';
      verdict.textContent = '▲ Escalated to Regional Manager';
      note.textContent = pct + '% of allowance (' + fmtINR(order - allow) + ' over budget) → Automatically routed to Level 2 & Level 3 for scrutiny.';
    }
  }
  if (allowRange && orderRange) {
    allowRange.addEventListener('input', updateRule);
    orderRange.addEventListener('input', updateRule);
    updateRule();
  }

  // ---- Live Task Assigner Demo (Generates Task ID, logs locally, dispatches email) ----
  var taskForm = $('taskForm'), tList = $('tList'), tStatusText = $('tStatusText');
  var tDue = $('tDue');
  if (tDue) {
    var d3 = new Date(); d3.setDate(d3.getDate() + 2);
    tDue.value = d3.toISOString().slice(0, 10);
  }
  var tasks = [];
  try { tasks = JSON.parse(localStorage.getItem('demo_tasks') || '[]'); } catch (e) { tasks = []; }
  function saveTasks() { try { localStorage.setItem('demo_tasks', JSON.stringify(tasks.slice(0, 12))); } catch (e) {} }
  function buildTaskEmail(t) {
    var subj = '[' + t.id + ' · ' + t.priority + '] ' + t.subject;
    var body = 'Hi,\n\nA new task has been assigned to you:\n\n' +
      'Task ID: ' + t.id + '\n' +
      'Assigned By: ' + t.manager + '\n' +
      'Priority: ' + t.priority + '\n' +
      'Due Date: ' + t.due + '\n\n' +
      'Details:\n' + t.desc + '\n\n' +
      '— Dispatched via Sarvesh Agarwal\'s Live Workflow Demo';
    return { subj: subj, body: body };
  }
  function renderTasks() {
    if (!tList) return;
    tList.innerHTML = '';
    if (!tasks.length) {
      tList.innerHTML = '<p class="t-empty">No tasks dispatched yet. Fill the form on the left to test live.</p>';
      return;
    }
    tasks.forEach(function (t, idx) {
      var el = document.createElement('div');
      el.className = 't-item' + (t.done ? ' done' : '');
      el.innerHTML =
        '<div class="t-top"><span class="mono t-id">' + esc(t.id) + '</span><span class="t-pri ' + esc(t.priority) + '">' + esc(t.priority) + '</span></div>' +
        '<strong>' + esc(t.subject) + '</strong>' +
        '<div class="t-meta">To: ' + esc(t.email) + ' · Due ' + esc(t.due) + ' · By ' + esc(t.manager) + '</div>' +
        '<div class="t-foot">' +
          '<button type="button" data-act="done" data-idx="' + idx + '">' + (t.done ? '↩ Reopen' : '✓ Mark Done') + '</button>' +
          '<button type="button" data-act="copy" data-idx="' + idx + '">Copy Brief</button>' +
          '<button type="button" data-act="gmail" data-idx="' + idx + '">Open Gmail ↗</button>' +
        '</div>';
      tList.appendChild(el);
    });
  }
  function dispatchTask(mode) {
    if (!taskForm.reportValidity()) return;
    var t = {
      id: 'TSK-' + Math.floor(1000 + Math.random() * 9000),
      manager: $('tManager').value.trim(),
      email: $('tEmail').value.trim(),
      subject: $('tSubject').value.trim(),
      priority: $('tPriority').value,
      due: $('tDue').value,
      desc: $('tDesc').value.trim(),
      done: false
    };
    tasks.unshift(t);
    saveTasks();
    renderTasks();
    var em = buildTaskEmail(t);
    tStatusText.textContent = 'DISPATCHED · ' + t.id + ' queued for ' + t.email;
    showToast('Task ' + t.id + ' created! Opening email dispatch...');
    if (mode === 'mailto') {
      location.href = 'mailto:' + encodeURIComponent(t.email) + '?subject=' + encodeURIComponent(em.subj) + '&body=' + encodeURIComponent(em.body);
    } else {
      window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(t.email) + '&su=' + encodeURIComponent(em.subj) + '&body=' + encodeURIComponent(em.body), '_blank');
    }
    $('tSubject').value = '';
    $('tDesc').value = '';
  }
  if (taskForm) {
    renderTasks();
    taskForm.addEventListener('submit', function (e) { e.preventDefault(); dispatchTask('gmail'); });
    $('tMailto').addEventListener('click', function () { dispatchTask('mailto'); });
    $('tClear').addEventListener('click', function () { tasks = []; saveTasks(); renderTasks(); tStatusText.textContent = 'READY · Waiting for task payload'; });
    tList.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var t = tasks[+b.dataset.idx]; if (!t) return;
      if (b.dataset.act === 'done') { t.done = !t.done; saveTasks(); renderTasks(); }
      else if (b.dataset.act === 'copy') {
        var em = buildTaskEmail(t);
        if (navigator.clipboard) navigator.clipboard.writeText(em.subj + '\n\n' + em.body).then(function () { showToast('Copied ' + t.id + ' brief!'); });
      } else if (b.dataset.act === 'gmail') {
        var em2 = buildTaskEmail(t);
        window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(t.email) + '&su=' + encodeURIComponent(em2.subj) + '&body=' + encodeURIComponent(em2.body), '_blank');
      }
    });
  }

  // ---- Filterable Skills ----
  var filterBtns = document.querySelectorAll('.f-pill');
  var skillCards = document.querySelectorAll('#skillGrid .sk-card');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.dataset.filter;
      filterBtns.forEach(function (x) { x.classList.toggle('active', x === b); });
      skillCards.forEach(function (c) { c.classList.toggle('hide', cat !== 'all' && c.dataset.cat !== cat); });
    });
  });

  // ---- Image Lightbox ----
  var lbox = $('lightbox'), lboxImg = $('lboxImg'), lboxCap = $('lboxCap');
  function openLightbox(src, cap) {
    if (!lbox) return;
    lboxImg.src = src;
    lboxImg.alt = cap || 'Preview';
    lboxCap.textContent = cap || '';
    lbox.showModal();
  }
  if (lbox) {
    lbox.addEventListener('click', function (e) { if (e.target === lbox || e.target.closest('.lbox-close')) lbox.close(); });
  }

  // ---- Dynamic Links: load links.json (managed via admin.html) ----
  fetch('links.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (links) {
    if (!Array.isArray(links) || !links.length) return;
    var heroRow = document.querySelector('.social-row');
    if (heroRow) {
      heroRow.innerHTML = links.map(function (l) {
        var ext = l.url.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '';
        return '<a href="' + esc(l.url) + '"' + ext + '>' + esc(l.label) + ' ↗</a>';
      }).join('');
    }
    var contactList = document.querySelector('.contact-links');
    if (contactList) {
      contactList.innerHTML = links.map(function (l) {
        var ext = l.url.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '';
        return '<li><a class="spot-card" href="' + esc(l.url) + '"' + ext + '><span class="mono">' + esc(l.category || l.label.toUpperCase()) + '</span><strong>' + esc(l.display || l.url.replace(/^https?:\/\/|^mailto:/, '')) + ' ↗</strong></a></li>';
      }).join('');
    }
    var footLinks = document.querySelector('.foot-links');
    if (footLinks) {
      footLinks.innerHTML = links.map(function (l) {
        var ext = l.url.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '';
        return '<a href="' + esc(l.url) + '"' + ext + '>' + esc(l.label) + '</a>';
      }).join('') + '<a class="btn primary sm" href="assets/resume.pdf" download>Resume ↓</a>';
    }
  }).catch(function () {});

  // ---- Projects: load projects.json (managed via admin.html) ----
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function gallery(p) {
    var im = p.images || (p.image ? [p.image] : []);
    if (!im.length) return '';
    return '<div class="gallery n' + Math.min(im.length, 3) + '">' + im.map(function (s, idx) {
      return '<button type="button" data-lb="' + esc(s) + '" data-cap="' + esc(p.title + ' — Screenshot ' + (idx + 1)) + '"><img src="' + esc(s) + '" alt="' + esc(p.title) + ' screenshot" loading="lazy"></button>';
    }).join('') + '</div>';
  }
  function projectHtml(p) {
    var h = '<span class="badge">' + esc(p.badge || 'Project') + '</span><h3>' + esc(p.title) + '</h3>' +
      (p.summary ? '<p class="lead2">' + esc(p.summary) + '</p>' : '') +
      (p.role ? '<p><strong>My role:</strong> ' + esc(p.role) + '</p>' : '') +
      gallery(p);
    (p.sections || []).forEach(function (s) {
      h += '<h4>' + esc(s.heading) + '</h4>';
      s.blocks.forEach(function (b) {
        if (b.t === 'p') b.items.forEach(function (t) { h += '<p>' + rich(t) + '</p>'; });
        else h += '<' + b.t + ' class="' + (b.t === 'ol' ? 'steps' : 'tick') + '">' + b.items.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</' + b.t + '>';
      });
    });
    if (p.tech && p.tech.length) h += '<h4>Technology</h4><div class="chips sm">' + p.tech.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>';
    if (p.links && p.links.length) h += '<div class="work">' + p.links.map(function (l, k) {
      return '<a class="btn ' + (k ? 'ghost' : 'primary') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    }).join('') + '</div>';
    return h;
  }
  var projBox = $('projectList');
  if (projBox) {
    fetch('projects.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      d.forEach(function (p) {
        var a = document.createElement('article');
        a.className = 'feature spot-card';
        a.id = p.id || '';
        a.innerHTML = projectHtml(p);
        projBox.appendChild(a);
      });
      $('projectsEmpty').hidden = d.length > 0;
    }).catch(function () { $('projectsEmpty').hidden = false; });

    projBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (b) openLightbox(b.dataset.lb, b.dataset.cap);
    });
  }

  // ---- Blog: load posts.json (written by admin.html) ----
  var box = $('posts'), dlg = $('postDlg'), list = [];
  function ytId(u) { var m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }
  function mediaHtml(m) {
    if (m.type === 'image') return '<figure><img src="' + esc(m.src) + '" alt="' + esc(m.caption || '') + '" loading="lazy" style="cursor:zoom-in" data-lb="' + esc(m.src) + '" data-cap="' + esc(m.caption || '') + '">' + (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') + '</figure>';
    if (m.type === 'video') return '<figure><video src="' + esc(m.src) + '" controls preload="metadata" playsinline></video>' + (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') + '</figure>';
    if (m.type === 'youtube' && ytId(m.src)) return '<figure class="yt"><iframe src="https://www.youtube-nocookie.com/embed/' + ytId(m.src) + '" title="' + esc(m.caption || 'Video') + '" allowfullscreen loading="lazy"></iframe></figure>';
    return '';
  }
  function renderPosts() {
    box.innerHTML = '';
    $('postsEmpty').hidden = list.length > 0;
    list.forEach(function (p, i) {
      var img = (p.media || []).filter(function (m) { return m.type === 'image'; })[0];
      var vid = (p.media || []).some(function (m) { return m.type !== 'image'; });
      var a = document.createElement('article');
      a.className = 'post spot-card';
      a.innerHTML = (img ? '<div class="post-cover"><img src="' + esc(img.src) + '" alt="" loading="lazy">' + (vid ? '<span class="play">▶ Video</span>' : '') + '</div>' : (vid ? '<div class="post-cover vid">▶ Video</div>' : '')) +
        '<div class="post-main"><div class="post-top"><time datetime="' + esc(p.date) + '">' + fmtDate(p.date) + '</time>' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') + '</div>' +
        '<h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p><button class="linkbtn" data-i="' + i + '">Read more →</button></div>';
      box.appendChild(a);
    });
  }
  fetch('posts.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
    list = d.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    renderPosts();
  }).catch(function () { $('postsEmpty').hidden = false; });

  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]'); if (!b) return;
    var p = list[+b.dataset.i];
    $('dlgBody').innerHTML = '<p class="tag">' + esc(p.tag || '') + '</p><h2>' + esc(p.title) + '</h2><time>' + fmtDate(p.date) + '</time>' +
      (p.body || [p.summary]).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
      (p.media || []).map(mediaHtml).join('');
    dlg.showModal();
  });
  dlg.addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lb]');
    if (lb) { openLightbox(lb.dataset.lb, lb.dataset.cap); return; }
    if (e.target === dlg || e.target.closest('.dlg-close')) { dlg.close(); $('dlgBody').innerHTML = ''; }
  });
  dlg.addEventListener('close', function () { $('dlgBody').innerHTML = ''; });

  // ---- Command Palette (Ctrl+K / Cmd+K) ----
  var cmdDlg = $('cmdDlg'), cmdInput = $('cmdInput'), cmdList = $('cmdList');
  var commands = [
    { label: 'Interactive Workflow Simulator', hint: 'Section', run: function () { location.hash = '#simulator'; } },
    { label: 'Featured Projects (Plant Automation & Finmo)', hint: 'Section', run: function () { location.hash = '#projects'; } },
    { label: 'Live Task Assigner Demo', hint: 'Tool', run: function () { location.hash = '#taskdemo'; } },
    { label: 'Experience, MBA & Certifications', hint: 'Section', run: function () { location.hash = '#experience'; } },
    { label: 'Skills & Toolkit', hint: 'Section', run: function () { location.hash = '#skills'; } },
    { label: 'Project Notes & Blog', hint: 'Section', run: function () { location.hash = '#blog'; } },
    { label: 'Contact / Refer Me', hint: 'Section', run: function () { location.hash = '#contact'; } },
    { label: 'Copy Email (sarveshagarwal87@gmail.com)', hint: 'Action', run: function () { copyBtn.click(); } },
    { label: 'Download Resume (PDF)', hint: 'Action', run: function () { var a = document.createElement('a'); a.href = 'assets/resume.pdf'; a.download = ''; a.click(); } },
    { label: 'Toggle Dark / Light Mode', hint: 'Theme', run: toggleTheme },
    { label: 'Open LinkedIn Profile', hint: 'External', run: function () { window.open('https://www.linkedin.com/in/sarveshagarwal18', '_blank', 'noopener'); } },
    { label: 'Open GitHub Profile', hint: 'External', run: function () { window.open('https://github.com/sarvesh0135', '_blank', 'noopener'); } }
  ];
  function renderCmds(q) {
    cmdList.innerHTML = '';
    var term = (q || '').toLowerCase();
    var filtered = commands.filter(function (c) { return c.label.toLowerCase().indexOf(term) > -1; });
    filtered.forEach(function (c, i) {
      var b = document.createElement('button');
      b.className = 'cmd-item' + (i === 0 ? ' sel' : '');
      b.innerHTML = '<span>' + esc(c.label) + '</span><span class="mono">' + esc(c.hint) + '</span>';
      b.onclick = function () { cmdDlg.close(); c.run(); };
      cmdList.appendChild(b);
    });
  }
  function openCmd() { cmdInput.value = ''; renderCmds(''); cmdDlg.showModal(); cmdInput.focus(); }
  if ($('cmdBtn')) $('cmdBtn').addEventListener('click', openCmd);
  cmdInput.addEventListener('input', function () { renderCmds(cmdInput.value); });
  cmdInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var first = cmdList.querySelector('.cmd-item');
      if (first) first.click();
    }
  });
  cmdDlg.addEventListener('click', function (e) { if (e.target === cmdDlg) cmdDlg.close(); });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdDlg.open ? cmdDlg.close() : openCmd(); }
  });

  // ---- Scroll Progress, Reveal & Count-Up Stats ----
  var bar = $('progress');
  addEventListener('scroll', function () {
    var h = document.documentElement;
    bar.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
  }, { passive: true });

  function countUp(el) {
    var target = +el.dataset.count, suffix = el.dataset.suffix || '', n = 0, step = Math.max(1, target / 35);
    var t = setInterval(function () {
      n += step;
      if (n >= target) { n = target; clearInterval(t); }
      el.textContent = Math.round(n) + suffix;
    }, 28);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
  }

  // ---- Scroll-Spy Active Nav Link ----
  var navLinks = document.querySelectorAll('#menu a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  // ---- Contact Form (Formspree or Gmail fallback) ----
  var form = $('contactForm'), status = $('formStatus');
  form.addEventListener('submit', function (e) {
    if (form.action.indexOf('YOUR_FORM_ID') > -1) {
      e.preventDefault();
      var d = new FormData(form);
      var body = encodeURIComponent(d.get('message') + '\n\nFrom: ' + d.get('name') + ' (' + d.get('email') + ') - ' + d.get('type'));
      var subj = encodeURIComponent('Portfolio enquiry from ' + d.get('name'));
      window.open('https://mail.google.com/mail/?view=cm&fs=1&to=sarveshagarwal87@gmail.com&su=' + subj + '&body=' + body, '_blank');
      status.className = 'status ok';
      status.innerHTML = 'Opened Gmail in a new tab. Press Send there, or email <a href="mailto:sarveshagarwal87@gmail.com">sarveshagarwal87@gmail.com</a>.';
      return;
    }
    if (form.hasAttribute('data-netlify')) return;
    e.preventDefault();
    status.className = 'status'; status.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (r.ok) { form.reset(); status.className = 'status ok'; status.textContent = 'Thanks! Your message was sent.'; }
        else throw new Error();
      })
      .catch(function () { status.className = 'status err'; status.textContent = 'Something went wrong. Please email me directly.'; });
  });
})();
