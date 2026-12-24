/* HealTalks — shared behaviour for every page.
   Every block checks that its elements exist, so one page missing a section never stops the rest. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s) };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)) };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)) };

  /* ---- loader (home only) ---- */
  var loader = $('#loader');
  if (loader) {
    if (reduce) loader.style.display = 'none';
    else setTimeout(function () { loader.classList.add('gone'); setTimeout(function () { loader.style.display = 'none'; }, 1100); }, 1150);
  }

  /* ---- hero title (home only) ---- */
  var line = $('#heroLine');
  if (line) line.innerHTML = line.textContent.split(' ').map(function (w, i) { return '<span class="w" style="animation-delay:' + (1.25 + i * .1) + 's">' + w + '</span>'; }).join(' ');
  var rots = $$('#rot em'), ri = 0;
  if (rots.length) {
    if (reduce) rots[0].classList.add('on');
    else {
      setTimeout(function () { rots[0].classList.add('on'); }, 1600);
      setInterval(function () {
        var cur = rots[ri]; cur.classList.remove('on'); cur.classList.add('out');
        setTimeout(function () { cur.classList.remove('out'); }, 900);
        ri = (ri + 1) % rots.length; rots[ri].classList.add('on');
      }, 2600);
    }
  }

  /* ---- hero video (home only) ---- */
  var hv = $('#heroVideo'), vt = $('#vidToggle');
  if (hv && vt) {
    var syncVid = function () { var on = !hv.paused; vt.innerHTML = on ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>'; vt.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' background video'); };
    if (reduce) { hv.removeAttribute('autoplay'); hv.pause(); }
    vt.onclick = function () { hv.paused ? hv.play() : hv.pause(); };
    hv.addEventListener('play', syncVid); hv.addEventListener('pause', syncVid); syncVid();
  }

  /* ---- aura backgrounds ---- */
  if (!reduce) $$('.has-aura').forEach(function (s) { var a = document.createElement('div'); a.className = 'aura'; a.innerHTML = '<i></i><i></i>'; s.style.overflow = 'clip'; s.insertBefore(a, s.firstChild); });

  /* ---- headline word masks + mission statement ---- */
  function splitWords(root, wrap) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) { if (!t.trim()) { f.appendChild(document.createTextNode(t)); return; } f.appendChild(wrap(t, i++)); });
          node.replaceChild(f, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(root);
    return i;
  }
  if (!reduce) {
    /* only headings that sit inside a revealed block get the mask, so none can stay hidden */
    $$('main h2').forEach(function (h) {
      if (!h.closest('.reveal, .final-card')) return;
      splitWords(h, function (t, i) { var m = document.createElement('span'); m.className = 'wm'; var w = document.createElement('span'); w.className = 'wi'; w.textContent = t; w.style.setProperty('--i', i); m.appendChild(w); return m; });
    });
  }
  var statement = $('#statement'), hws = [];
  if (statement) {
    splitWords(statement, function (t) { var s = document.createElement('span'); s.className = 'hw'; s.textContent = t; return s; });
    hws = $$('.hw', statement);
  }

  /* ---- reviews: three endless columns (home only) ---- */
  var grid = $('#revGrid');
  if (grid && !reduce) {
    var revs = $$('.rev', grid), cols = document.createElement('div'); cols.className = 'rev-cols reveal';
    for (var c = 0; c < 3; c++) {
      var col = document.createElement('div'); col.className = 'rev-col';
      for (var pass = 0; pass < 2; pass++) revs.forEach(function (_, k) {
        var n = revs[(k + c * 2) % revs.length].cloneNode(true); n.classList.remove('feature');
        if ((k + c) % 4 === 0) n.classList.add('feature');
        if (pass) n.setAttribute('aria-hidden', 'true'); col.appendChild(n);
      });
      cols.appendChild(col);
    }
    grid.parentNode.replaceChild(cols, grid);
  }

  /* ---- scroll reveal ---- */
  function show(el) { el.classList.add('in'); setTimeout(function () { el.classList.add('done'); }, 1600); }
  var targets = $$('.reveal, .final-card');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); show(e.target); });
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else targets.forEach(show);
  /* content added later (filters, booking steps) can ask to be revealed */
  window.HTReveal = function (root) { $$('.reveal:not(.in)', root || document).forEach(show); };

  /* ---- services: hover list drives the image stage (home only) ---- */
  var rows = $$('.svc-row'), imgs = $$('#svcStage img'), tag = $('#svcTag'), svcList = $('#svcList'), cur = 0;
  if (rows.length && imgs.length === rows.length && svcList) {
    var setSvc = function (i) {
      if (i === cur) return;
      imgs.forEach(function (im) { im.classList.remove('was'); });
      imgs[cur].classList.remove('on'); imgs[cur].classList.add('was');
      rows[cur].classList.remove('on');
      cur = i; rows[i].classList.add('on');
      var im = imgs[i]; im.classList.remove('on'); void im.offsetWidth; im.classList.add('on');
      if (tag) tag.textContent = '0' + (i + 1) + ' / 0' + rows.length;
    };
    rows.forEach(function (r, i) { r.addEventListener('pointerenter', function () { setSvc(i); }); r.addEventListener('focus', function () { setSvc(i); }); });
    var svcWide = matchMedia('(min-width:1081px)'), svcTick = false;
    var svcScroll = function () {
      svcTick = false;
      if (!svcWide.matches) return;
      var lr = svcList.getBoundingClientRect(), vh = innerHeight;
      if (lr.bottom < 0 || lr.top > vh) return;
      var focal = vh * .42, best = 0, bd = Infinity;
      rows.forEach(function (r, i) { var b = r.getBoundingClientRect(), d = Math.abs((b.top + b.bottom) / 2 - focal); if (d < bd) { bd = d; best = i; } });
      setSvc(best);
    };
    /* tablets/phones: first tap opens a row, a tap on an open row follows its link */
    rows.forEach(function (r) {
      r.addEventListener('click', function (e) {
        if (svcWide.matches || r.classList.contains('open')) return;
        e.preventDefault();
        rows.forEach(function (o) { o.classList.remove('open'); o.setAttribute('aria-expanded', 'false'); });
        r.classList.add('open'); r.setAttribute('aria-expanded', 'true');
      });
    });
    addEventListener('scroll', function () { if (!svcTick) { svcTick = true; requestAnimationFrame(svcScroll); } }, { passive: true });
  }

  /* ---- guided audio practices ---- */
  var fmt = function (s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var audioCards = $$('.audio[data-src]');
  audioCards.forEach(function (card) {
    var a = new Audio(), dur = $('.dur', card), bar = $('.prog i', card), title = $('.audio-body b', card).textContent;
    a.preload = 'metadata'; a.src = card.dataset.src; card._a = a;
    // show the real length of the finished MP3
    a.addEventListener('loadedmetadata', function () { if (isFinite(a.duration) && dur) dur.textContent = fmt(a.duration); });
    a.addEventListener('timeupdate', function () { if (bar && a.duration) bar.style.transform = 'scaleX(' + (a.currentTime / a.duration) + ')'; });
    function set(on) { card.classList.toggle('playing', on); card.setAttribute('aria-pressed', on); card.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + title); }
    a.addEventListener('play', function () { card.classList.add('started'); set(true); });
    a.addEventListener('pause', function () { set(false); });
    a.addEventListener('ended', function () { set(false); card.classList.remove('started'); a.currentTime = 0; if (bar) bar.style.transform = 'scaleX(0)'; });
    function toggle() {
      if (a.paused) { audioCards.forEach(function (c) { if (c !== card && c._a) c._a.pause(); }); a.play().catch(function () { }); }
      else a.pause();
    }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  /* ---- closing banner video ---- */
  var fv = $('#finalVideo');
  if (fv && 'IntersectionObserver' in window) new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (!e.isIntersecting || reduce) return; o.disconnect(); var s = $('source', fv); s.src = s.dataset.src; fv.load(); fv.play().catch(function () { }); }); }, { rootMargin: '300px' }).observe(fv);

  /* ---- FAQ accordions (one open per list) ---- */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentNode, open = item.classList.contains('open'), list = item.parentNode;
      $$('.faq-item', list).forEach(function (it) { it.classList.remove('open'); $('.faq-q', it).setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---- drawer ---- */
  var drawer = $('#drawer'), burger = $('#burger'), drawerClose = $('#drawerClose');
  function setDrawer(o) { if (!drawer) return; drawer.classList.toggle('open', o); drawer.setAttribute('aria-hidden', !o); if (burger) burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; }
  if (drawer) {
    if (burger) burger.onclick = function () { setDrawer(true); };
    if (drawerClose) drawerClose.onclick = function () { setDrawer(false); };
    $$('a', drawer).forEach(function (a, i) { a.style.transitionDelay = (i * 30) + 'ms'; a.addEventListener('click', function () { setDrawer(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
  }

  /* ---- pointer effects ---- */
  $$('.glow').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });
  var assess = $('#assess');
  if (assess) assess.addEventListener('pointermove', function (e) { var r = assess.getBoundingClientRect(); assess.style.setProperty('--sx', (e.clientX - r.left) + 'px'); assess.style.setProperty('--sy', (e.clientY - r.top) + 'px'); });
  if (canHover && !reduce) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateX(' + (-py * 9) + 'deg) rotateY(' + (px * 11) + 'deg) translateY(-6px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    var hero = $('#hero'), floats = $$('.float');
    if (hero && floats.length) hero.addEventListener('pointermove', function (e) {
      var px = e.clientX / innerWidth - .5, py = e.clientY / innerHeight - .5;
      floats.forEach(function (f) { var d = +f.dataset.depth; f.style.transform = 'translate(' + px * d + 'px,' + py * d + 'px)'; });
    });
  }

  /* ---- scroll-driven effects ---- */
  var header = $('#header'), dock = $('#dock'), prog = $('#progress');
  var heroMedia = $('#heroMedia'), heroBody = $('#heroBody'), who = $('#who');
  var timeline = $('#timeline'), tlFill = $('#tlFill'), tls = $$('.tl');
  var fin = $('#finalCard');
  var tall = !!$('#hero');                       /* home has a full-screen hero; inner pages a short one */
  if (who) who.addEventListener('animationend', function () { who.style.animation = 'none'; who.style.opacity = 1; who.style.transform = 'none'; });
  function progress(el, start, end) { var r = el.getBoundingClientRect(), vh = innerHeight; return clamp((vh * start - r.top) / (r.height + vh * (start - end)), 0, 1); }
  var lastY = 0, ticking = false;
  function frame() {
    ticking = false;
    var y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh, fold = tall ? vh : 320;
    if (header) {
      header.classList.toggle('scrolled', y > 60);
      if (y > fold && y > lastY + 4 && !(drawer && drawer.classList.contains('open'))) header.classList.add('hide');
      if (y < lastY - 4 || y <= fold) header.classList.remove('hide');
    }
    lastY = y;
    if (dock) dock.classList.toggle('show', y > fold * .6);
    if (timeline && tlFill) {
      var tp = progress(timeline, .6, .6), h = timeline.offsetHeight - 20;
      tlFill.style.height = (tp * h) + 'px';
      tls.forEach(function (t) { t.classList.toggle('on', reduce || t.offsetTop + 30 <= tp * h + 12); });
    }
    if (statement) {
      var lit = Math.round(progress(statement, .82, .45) * hws.length);
      hws.forEach(function (w, k) { w.classList.toggle('lit', k < lit); });
    }
    if (reduce) return;
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (heroMedia && heroBody && y < vh) {
      var f = clamp(y / (vh * .7), 0, 1);
      heroMedia.style.transform = 'translateY(' + y * .18 + 'px) scale(' + (1 + f * .08) + ')';
      heroBody.style.opacity = 1 - f; heroBody.style.transform = 'translateY(' + y * .22 + 'px) scale(' + (1 - f * .06) + ')';
      if (who) who.style.opacity = 1 - clamp(y / (vh * .45), 0, 1);
    }
    if (fin) {
      var fr = fin.getBoundingClientRect();
      if (fr.top < vh && fr.bottom > 0) { var t = clamp((vh - fr.top) / (vh * .75), 0, 1); fin.style.transform = 'scale(' + (.84 + .16 * t) + ')'; fin.style.borderRadius = (90 - 54 * t) + 'px'; }
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame); frame();
})();
