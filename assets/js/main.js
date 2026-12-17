/* ======================================================================
   全站脚本：深浅色、阅读进度、代码复制、目录高亮
   没有任何依赖，改坏了大不了清缓存重来
   ====================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var supportsMatchMedia = !!(window.matchMedia);

  /* ---------------- 深浅色 ---------------- */
  var ICONS = {
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    sun: 'M12 3v2m0 14v2M5.6 5.6l1.4 1.4m10 10l1.4 1.4M3 12h2m14 0h2M5.6 18.4l1.4-1.4m10-10l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
  };

  function paintTheme(theme) {
    root.setAttribute('data-theme', theme);
    var path = document.getElementById('icoPath');
    if (path) path.setAttribute('d', theme === 'dark' ? ICONS.sun : ICONS.moon);
    var btn = document.getElementById('themeBtn');
    if (btn) btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色' : '切换到深色');
  }

  // head 里的内联脚本已经设过一次，这里只是同步图标
  paintTheme(root.getAttribute('data-theme') || 'light');

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      paintTheme(next);
      try { localStorage.setItem('blog-theme', next); } catch (e) {}
    });
  }

  // 没有手动选过，就跟着系统走
  if (supportsMatchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('blog-theme'); } catch (err) {}
      if (!saved) paintTheme(e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
  }

  /* ---------------- 阅读进度 ---------------- */
  var bar = document.getElementById('progress');
  var prose = document.querySelector('.prose');

  function onScroll() {
    if (!bar || !prose) return;
    var rect = prose.getBoundingClientRect();
    var total = rect.height - window.innerHeight * 0.6;
    var passed = window.innerHeight * 0.4 - rect.top;
    var p = total > 0 ? passed / total : (passed > 0 ? 1 : 0);
    p = Math.min(1, Math.max(0, p));
    bar.style.transform = 'scaleX(' + p + ')';
    bar.classList.add('on');
  }

  if (bar && prose) {
    bar.classList.add('on');
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        onScroll();
        ticking = false;
      });
    }, { passive: true });
    onScroll();
  }

  /* ---------------- 代码复制 ---------------- */
  document.querySelectorAll('.highlight').forEach(function (block) {
    var code = block.querySelector('code');
    if (!code) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '复制';

    btn.addEventListener('click', function () {
      var text = code.innerText;
      var done = function () {
        btn.textContent = '已复制';
        btn.classList.add('done');
        setTimeout(function () {
          btn.textContent = '复制';
          btn.classList.remove('done');
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
      } else {
        fallback(text, done);
      }
    });

    block.appendChild(btn);
  });

  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------------- 目录滚动高亮 ---------------- */
  var tocLinks = document.querySelectorAll('.toc nav#TableOfContents a, .toc-mobile nav#TableOfContents a');
  var headings = document.querySelectorAll('.prose h2[id], .prose h3[id]');

  if (tocLinks.length && headings.length) {
    var map = {};
    tocLinks.forEach(function (a) {
      var id = decodeURIComponent((a.getAttribute('href') || '').replace(/^#/, ''));
      if (id) map[id] = a;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var link = map[entry.target.id];
        if (!link) return;
        tocLinks.forEach(function (a) { a.classList.remove('active'); });
        link.classList.add('active');
      });
    }, { rootMargin: '-84px 0px -70% 0px', threshold: 0 });

    headings.forEach(function (h) { observer.observe(h); });
  }
})();
