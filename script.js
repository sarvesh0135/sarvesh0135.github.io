(function () {
  'use strict';
  var root = document.documentElement;

  // ---- Dark / light toggle (saved in localStorage) ----
  document.getElementById('themeBtn').addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // ---- Mobile menu ----
  var burger = document.getElementById('burger'), menu = document.getElementById('menu');
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }
  });

  // ---- Footer year ----
  document.getElementById('year').textContent = new Date().getFullYear();

  // ---- Dynamic hero: rotating typewriter phrase, 3D photo tilt, ambient cursor glow ----
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rot = document.getElementById('rot');
  if (rot && !reduced) {
    var phrases = ['automated workflows', 'live dashboards', 'audit-ready systems', 'scalable tools'];
    var pi = 0, ci = phrases[0].length, del = true;
    (function tick() {
      var word = phrases[pi];
      if (!del) {
        ci++;
        rot.textContent = word.slice(0, ci);
        if (ci === word.length) { del = true; setTimeout(tick, 2000); return; }
        setTimeout(tick, 70);
      } else {
        ci--;
        rot.textContent = word.slice(0, ci);
        if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; setTimeout(tick, 320); return; }
        setTimeout(tick, 38);
      }
    })();
  }

  var tilt = document.getElementById('tilt');
  if (tilt && !reduced) {
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'perspective(700px) rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 14) + 'deg)';
    });
    tilt.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  var glow = document.getElementById('glow');
  if (glow && !reduced && matchMedia('(pointer: fine)').matches) {
    addEventListener('mousemove', function (e) {
      glow.style.opacity = '1';
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive: true });
    document.addEventListener('mouseleave', function () { glow.style.opacity = '0'; });
  }

  // ---- Interactive "how I automate" flow in hero ----
  var steps = [
    'Something kicks it off: a form, a request, an email or a schedule. No more chasing people on chat.',
    'Check every entry as it arrives: required fields, correct sites, sensible numbers. Bad data is stopped at the source.',
    'Apply the business rules: costs, budget allowance, approval levels. The sums are done by the system, not by hand.',
    'Everyone sees the same live status: a tracker, a dashboard and one daily summary email.'
  ];
  var nodes = document.querySelectorAll('#flow .node'), detail = document.getElementById('flowDetail'), cur = 0, auto = null;
  function showStep(i) {
    cur = i;
    nodes.forEach(function (n, k) { n.classList.toggle('active', k === i); n.setAttribute('aria-selected', k === i); });
    detail.textContent = steps[i];
  }
  nodes.forEach(function (n) {
    n.addEventListener('click', function () { clearInterval(auto); showStep(+n.dataset.step); });
  });
  showStep(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    auto = setInterval(function () { showStep((cur + 1) % nodes.length); }, 3500);
  }

  // ---- Scroll progress bar ----
  var bar = document.getElementById('progress');
  addEventListener('scroll', function () {
    var h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  }, { passive: true });

  // ---- Projects: load projects.json (managed from admin.html) ----
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function gallery(p) {
    var im = p.images || (p.image ? [p.image] : []);
    if (!im.length) return '';
    return '<div class="gallery n' + Math.min(im.length, 3) + '">' + im.map(function (s) { return '<a href="' + esc(s) + '" target="_blank" rel="noopener"><img src="' + esc(s) + '" alt="' + esc(p.title) + ' screenshot" loading="lazy"></a>'; }).join('') + '</div>';
  }
  function projectHtml(p) {
    var h = '<span class="badge">' + esc(p.badge || 'Project') + '</span><h3>' + esc(p.title) + '</h3>' +
      (p.summary ? '<p class="lead2">' + esc(p.summary) + '</p>' : '') + (p.role ? '<p><strong>My role:</strong> ' + esc(p.role) + '</p>' : '') +
      gallery(p);
    (p.sections || []).forEach(function (s) {
      h += '<h4>' + esc(s.heading) + '</h4>';
      s.blocks.forEach(function (b) {
        if (b.t === 'p') b.items.forEach(function (t) { h += '<p>' + rich(t) + '</p>'; });
        else h += '<' + b.t + ' class="' + (b.t === 'ol' ? 'steps' : 'tick') + '">' + b.items.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</' + b.t + '>';
      });
    });
    if (p.tech && p.tech.length) h += '<h4>Technology</h4><div class="chips sm">' + p.tech.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>';
    if (p.links && p.links.length) h += '<div class="work">' + p.links.map(function (l, k) { return '<a class="btn ' + (k ? 'ghost' : 'primary') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'; }).join('') + '</div>';
    return h;
  }
  fetch('projects.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
    var box = document.getElementById('projectList');
    d.forEach(function (p) { var a = document.createElement('article'); a.className = 'feature in'; a.id = p.id || ''; a.innerHTML = projectHtml(p); box.appendChild(a); });
    document.getElementById('projectsEmpty').hidden = d.length > 0;
  }).catch(function () { document.getElementById('projectsEmpty').hidden = false; });
  // ---- Blog: load posts.json (written by admin.html) ----
  var box = document.getElementById('posts'), dlg = document.getElementById('postDlg'), list = [];
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function fmt(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function ytId(u) { var m = String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; }
  function mediaHtml(m) {
    if (m.type === 'image') return '<figure><img src="' + esc(m.src) + '" alt="' + esc(m.caption || '') + '" loading="lazy">' + (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') + '</figure>';
    if (m.type === 'video') return '<figure><video src="' + esc(m.src) + '" controls preload="metadata" playsinline></video>' + (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') + '</figure>';
    if (m.type === 'youtube' && ytId(m.src)) return '<figure class="yt"><iframe src="https://www.youtube-nocookie.com/embed/' + ytId(m.src) + '" title="' + esc(m.caption || 'Video') + '" allowfullscreen loading="lazy"></iframe></figure>';
    return '';
  }
  function render() {
    box.innerHTML = '';
    document.getElementById('postsEmpty').hidden = list.length > 0;
    list.forEach(function (p, i) {
      var img = (p.media || []).filter(function (m) { return m.type === 'image'; })[0];
      var vid = (p.media || []).some(function (m) { return m.type !== 'image'; });
      var a = document.createElement('article'); a.className = 'post in';
      a.innerHTML = (img ? '<div class="post-cover"><img src="' + esc(img.src) + '" alt="" loading="lazy">' + (vid ? '<span class="play">▶ Video</span>' : '') + '</div>' : (vid ? '<div class="post-cover vid">▶ Video</div>' : '')) +
        '<div class="post-main"><div class="post-top"><time datetime="' + esc(p.date) + '">' + fmt(p.date) + '</time>' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') + '</div>' +
        '<h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p><button class="link linkbtn" data-i="' + i + '">Read more →</button></div>';
      box.appendChild(a);
    });
  }
  fetch('posts.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
    list = d.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }); render();
  }).catch(function () { document.getElementById('postsEmpty').hidden = false; });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]'); if (!b) return;
    var p = list[+b.dataset.i];
    document.getElementById('dlgBody').innerHTML = '<p class="tag">' + esc(p.tag || '') + '</p><h2>' + esc(p.title) + '</h2><time>' + fmt(p.date) + '</time>' +
      (p.body || [p.summary]).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + (p.media || []).map(mediaHtml).join('');
    dlg.showModal();
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.dlg-close')) { dlg.close(); document.getElementById('dlgBody').innerHTML = ''; } });
  dlg.addEventListener('close', function () { document.getElementById('dlgBody').innerHTML = ''; });
  // ---- Reveal on scroll + count-up stats ----
  function countUp(el) {
    var target = +el.dataset.count, suffix = el.dataset.suffix || '', n = 0, step = Math.max(1, target / 40);
    var t = setInterval(function () {
      n += step;
      if (n >= target) { n = target; clearInterval(t); }
      el.textContent = Math.round(n) + suffix;
    }, 30);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
      document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
  }

  // ---- Highlight active nav link ----
  var links = document.querySelectorAll('#menu a');
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });

  // ---- Contact form (Formspree via fetch; works without page reload) ----
  var form = document.getElementById('contactForm'), status = document.getElementById('formStatus');
  form.addEventListener('submit', function (e) {
    if (form.action.indexOf('YOUR_FORM_ID') > -1) {
      // Fallback until Formspree is set up: open the visitor's email app with the message filled in
      e.preventDefault();
      var d = new FormData(form);
      var body = encodeURIComponent(d.get('message') + '\n\nFrom: ' + d.get('name') + ' (' + d.get('email') + ') - ' + d.get('type'));
      var subj = encodeURIComponent('Portfolio enquiry from ' + d.get('name'));
      window.open('https://mail.google.com/mail/?view=cm&fs=1&to=sarveshagarwal87@gmail.com&su=' + subj + '&body=' + body, '_blank');
      status.className = 'status ok'; status.innerHTML = 'Opened Gmail in a new tab. Press Send there. Nothing opened? Email me at <a href="mailto:sarveshagarwal87@gmail.com">sarveshagarwal87@gmail.com</a>.';
      return;
    }
    if (form.hasAttribute('data-netlify')) return; // let Netlify handle it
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






