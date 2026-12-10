// OneStep:Log site interactions: header state, scroll reveal, screenshot carousel, one video at a time.
// No analytics, no cookies, no network calls.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var JA = (document.documentElement.lang || '').indexOf('ja') === 0;
  var T = JA ? {
    copied: 'コピーしました',
    selected: 'アドレスを選択しました。コピーのショートカットでコピーしてください。',
    nth: function (n) { return n + '枚目の画面'; },
    prev: '前の画面', next: '次の画面'
  } : {
    copied: '복사했어요',
    selected: '주소를 선택했어요. 복사 단축키로 복사해 주세요.',
    nth: function (n) { return n + '번째 화면'; },
    prev: '이전 화면', next: '다음 화면'
  };

  var signupToggle = document.getElementById('signup-mail-toggle');
  if (signupToggle) {
    var signupOptions = document.getElementById('signup-mail-options');
    var signupAddress = document.getElementById('signup-mail-address');
    var signupStatus = document.getElementById('signup-mail-status');

    signupToggle.addEventListener('click', function () {
      var opening = signupOptions.hidden;
      signupOptions.hidden = !opening;
      signupToggle.setAttribute('aria-expanded', String(opening));
    });

    document.getElementById('signup-mail-copy').addEventListener('click', async function () {
      signupStatus.textContent = '';
      try {
        await navigator.clipboard.writeText(signupAddress.textContent);
        signupStatus.textContent = T.copied;
      } catch (err) {
        signupAddress.focus();
        var range = document.createRange();
        range.selectNodeContents(signupAddress);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        signupStatus.textContent = T.selected;
      }
    });

    document.getElementById('signup-mail-fallback').hidden = true;
    signupToggle.hidden = false;
  }

  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Carousel: native scroll-snap for touch; mouse drag, wheel, arrows and keys on desktop.
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.track');
    var items = Array.prototype.slice.call(track.children);
    var dots = root.querySelector('.dots');
    var count = root.querySelector('.count');
    var last = items.length - 1;
    var current = 0, target = 0, navUntil = 0;
    var prevBtns = [], nextBtns = [];

    items.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', T.nth(i + 1));
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    track.querySelectorAll('img').forEach(function (img) { img.draggable = false; });

    // Side arrows over the track (shown only on hover-capable desktop pointers via CSS).
    var stage = document.createElement('div');
    stage.className = 'track-stage';
    track.parentNode.insertBefore(stage, track);
    stage.appendChild(track);
    [['prev', T.prev, 'M15 6l-6 6 6 6'], ['next', T.next, 'M9 6l6 6-6 6']].forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'arrow side side-' + d[0];
      b.setAttribute('aria-label', d[1]);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d[2] + '"/></svg>';
      stage.appendChild(b);
      (d[0] === 'prev' ? prevBtns : nextBtns).push(b);
    });
    var p0 = root.querySelector('[data-prev]'), n0 = root.querySelector('[data-next]');
    if (p0) prevBtns.push(p0);
    if (n0) nextBtns.push(n0);
    prevBtns.forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
    nextBtns.forEach(function (b) { b.addEventListener('click', function () { step(1); }); });

    function base() { return Date.now() < navUntil ? target : current; }
    function step(dir) { go(base() + dir); }
    function go(i) {
      i = Math.max(0, Math.min(last, i));
      target = i;
      navUntil = Date.now() + 450;
      var el = items[i];
      track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.clientWidth) / 2, behavior: 'smooth' });
    }
    function nearest() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bestD = Infinity;
      items.forEach(function (el, k) {
        var d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
        if (d < bestD) { bestD = d; best = k; }
      });
      return best;
    }
    function mark(i) {
      current = i;
      items.forEach(function (el, k) { el.classList.toggle('active', k === i); });
      Array.prototype.forEach.call(dots.children, function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      if (count) count.textContent = (i + 1) + ' / ' + items.length;
      prevBtns.forEach(function (b) { b.disabled = i === 0; });
      nextBtns.forEach(function (b) { b.disabled = i === last; });
    }
    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var best = nearest();
        if (best !== current) mark(best);
      });
    }, { passive: true });

    // Keyboard when the track (or anything inside the carousel) is focused.
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(last); }
    });

    // Vertical wheel -> one slide per gesture, only while the carousel can still move that way.
    var wheelAcc = 0, wheelLock = 0;
    track.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;
      var dx = e.deltaX, dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 16; dy *= 16; }
      if (Math.abs(dx) >= Math.abs(dy)) return; // native horizontal scroll (trackpads, shift+wheel)
      var dir = dy > 0 ? 1 : -1, b = base();
      if ((dir > 0 && b >= last) || (dir < 0 && b <= 0)) { wheelAcc = 0; return; } // let the page scroll
      e.preventDefault();
      var now = Date.now();
      if (now < wheelLock) return;
      if (wheelAcc * dir < 0) wheelAcc = 0;
      wheelAcc += dy;
      if (Math.abs(wheelAcc) >= 40) { wheelAcc = 0; wheelLock = now + 380; go(b + dir); }
    }, { passive: false });

    // Mouse drag (pointer events). Touch and pen keep native swiping.
    var drag = null, suppressClick = false, snapTimer = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: track.scrollLeft, from: current, moved: false, id: e.pointerId };
    });
    track.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 5) return;
        drag.moved = true;
        clearTimeout(snapTimer);
        try { track.setPointerCapture(e.pointerId); } catch (err) {}
        track.classList.add('dragging');
      }
      track.scrollLeft = drag.left - dx;
    });
    function endDrag(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag;
      drag = null;
      if (!d.moved) return;
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 0);
      var moved = d.left - track.scrollLeft, i = nearest();
      if (i === d.from && Math.abs(moved) > 40) i = d.from + (moved < 0 ? 1 : -1);
      go(i);
      snapTimer = setTimeout(function () { track.classList.remove('dragging'); }, 500);
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('lostpointercapture', endDrag);
    track.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    mark(0);
  });

  // Guide videos: play one at a time; pause when scrolled away.
  var videos = document.querySelectorAll('video[data-guide]');
  videos.forEach(function (v) {
    v.addEventListener('play', function () {
      videos.forEach(function (o) { if (o !== v) o.pause(); });
    });
  });
  if ('IntersectionObserver' in window && videos.length) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (!e.isIntersecting && !e.target.paused) e.target.pause(); });
    }, { threshold: 0 });
    videos.forEach(function (v) { vio.observe(v); });
  }
})();
