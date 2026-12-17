/* 博客交互：主题、侧栏、搜索、排序、进度、复制、目录高亮 */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var body = document.body;

  /* ---------- 显示设置（主题 / 字号 / 宽度 / 字体 / 进度条 / 换行） ---------- */
  var SET = {
    theme: 'blog-theme',
    fs: 'blog-fs',
    rw: 'blog-rw',
    font: 'blog-font',
    progress: 'blog-progress',
    wrap: 'blog-wrap'
  };
  var DEFAULTS = { theme: 'dark', fs: 'm', rw: 'm', font: 'sans', progress: 'on', wrap: 'off' };

  function pref(key) {
    try { return localStorage.getItem(SET[key]) || DEFAULTS[key]; } catch (e) { return DEFAULTS[key]; }
  }
  function savePref(key, val) {
    try { localStorage.setItem(SET[key], val); } catch (e) {}
  }
  /* auto 跟随系统，其余按值 */
  function resolvedTheme(t) {
    if (t === 'auto') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return t === 'light' ? 'light' : 'dark';
  }

  /* 评论框跟着站点主题走（giscus 在 iframe 里，只能 postMessage） */
  function syncGiscus(t) {
    var f = document.querySelector('iframe.giscus-frame');
    if (!f || !f.contentWindow) return;
    f.contentWindow.postMessage(
      { giscus: { setConfig: { theme: t === 'light' ? 'light' : 'transparent_dark' } } },
      'https://giscus.app'
    );
  }

  function applyTheme() {
    var t = resolvedTheme(pref('theme'));
    root.setAttribute('data-theme', t);
    syncGiscus(t);
  }

  function applyAll() {
    applyTheme();
    root.setAttribute('data-fs', pref('fs'));
    root.setAttribute('data-rw', pref('rw'));
    root.setAttribute('data-font', pref('font'));
    root.setAttribute('data-progress', pref('progress'));
    root.setAttribute('data-wrap', pref('wrap'));
  }
  applyAll();

  /* 系统主题变了，只有 auto 模式跟着变 */
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onMq = function () { if (pref('theme') === 'auto') { applyTheme(); syncSeg(); } };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  var themeBtn = $('#themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      savePref('theme', resolvedTheme(pref('theme')) === 'dark' ? 'light' : 'dark');
      applyAll();
      syncSeg();
    });
  }

  /* ---------- 设置面板 ---------- */
  var setLayer = $('#setLayer');
  var setBtn = $('#setBtn');
  var setClose = $('#setClose');
  var segs = $$('.seg');

  function syncSeg() {
    segs.forEach(function (seg) {
      var key = seg.getAttribute('data-key');
      var v = pref(key);
      $$('button', seg).forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-val') === v);
      });
    });
  }

  segs.forEach(function (seg) {
    var key = seg.getAttribute('data-key');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-val]') : null;
      if (!b) return;
      savePref(key, b.getAttribute('data-val'));
      applyAll();
      syncSeg();
    });
  });

  function openSet() {
    if (!setLayer) return;
    setLayer.hidden = false;
    body.classList.add('set-open');
    syncSeg();
  }
  function closeSet() {
    if (!setLayer) return;
    setLayer.hidden = true;
    body.classList.remove('set-open');
  }

  if (setBtn) setBtn.addEventListener('click', openSet);
  if (setClose) setClose.addEventListener('click', closeSet);
  if (setLayer) setLayer.addEventListener('click', function (e) { if (e.target === setLayer) closeSet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && setLayer && !setLayer.hidden) closeSet();
  });

  var setReset = $('#setReset');
  if (setReset) {
    setReset.addEventListener('click', function () {
      Object.keys(SET).forEach(function (k) { try { localStorage.removeItem(SET[k]); } catch (e) {} });
      applyAll();
      syncSeg();
    });
  }
  syncSeg();

  /* ---------- 侧栏 ---------- */
  try {
    if (localStorage.getItem('blog-sb') === 'collapsed') body.classList.add('sb-collapsed');
  } catch (e) {}

  var collapseBtn = $('#sbCollapse');
  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      body.classList.toggle('sb-collapsed');
      try {
        localStorage.setItem('blog-sb', body.classList.contains('sb-collapsed') ? 'collapsed' : 'open');
      } catch (e) {}
    });
  }

  var scrim = $('#scrim');
  function closeDrawer() {
    body.classList.remove('sb-open');
    if (scrim) scrim.hidden = true;
  }
  var openBtn = $('#sbOpen');
  if (openBtn) {
    openBtn.addEventListener('click', function () {
      body.classList.add('sb-open');
      if (scrim) scrim.hidden = false;
    });
  }
  if (scrim) scrim.addEventListener('click', closeDrawer);

  /* ---------- 阅读进度 ---------- */
  var bar = $('#progress');
  if (bar) {
    var onScroll = function () {
      var el = document.documentElement;
      var max = el.scrollHeight - el.clientHeight;
      bar.style.width = max > 0 ? (el.scrollTop / max) * 100 + '%' : '0%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 代码复制 ---------- */
  $$('.prose pre').forEach(function (pre) {
    var code = pre.querySelector('code');
    if (!code) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '复制';
    btn.addEventListener('click', function () {
      var text = code.innerText;
      var done = function () {
        btn.textContent = '已复制';
        setTimeout(function () { btn.textContent = '复制'; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        ta.remove();
        done();
      }
    });
    pre.appendChild(btn);
  });

  /* ---------- 目录高亮 ---------- */
  var tocLinks = $$('.a-aside .toc a');
  if (tocLinks.length) {
    var targets = tocLinks.map(function (a) {
      var href = a.getAttribute('href') || '';
      var id = href.slice(1);
      try { id = decodeURIComponent(id); } catch (e) {}
      return document.getElementById(id);
    }).filter(Boolean);

    var highlight = function () {
      var current = -1;
      targets.forEach(function (el, i) {
        if (el.getBoundingClientRect().top < 140) current = i;
      });
      tocLinks.forEach(function (a) { a.classList.remove('active'); });
      if (current >= 0 && tocLinks[current]) tocLinks[current].classList.add('active');
    };
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();
  }

  /* ---------- 推荐 / 最新排序 ---------- */
  var grid = $('#grid');
  var tabs = $$('.tab');
  if (grid && tabs.length) {
    var originals = $$('.card', grid);
    var sortCards = function (mode) {
      var list = originals.slice();
      list.sort(function (a, b) {
        if (mode === 'rec') {
          var fa = a.dataset.featured === '1' ? 1 : 0;
          var fb = b.dataset.featured === '1' ? 1 : 0;
          if (fa !== fb) return fb - fa;
        }
        return (+b.dataset.date || 0) - (+a.dataset.date || 0);
      });
      var frag = document.createDocumentFragment();
      list.forEach(function (c) { frag.appendChild(c); });
      grid.appendChild(frag);
    };

    var activeTab = tabs.filter(function (t) { return t.classList.contains('on'); })[0] || tabs[0];
    sortCards(activeTab.getAttribute('data-tab'));

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('on'); });
        tab.classList.add('on');
        sortCards(tab.getAttribute('data-tab'));
      });
    });
  }

  /* ---------- 搜索 ---------- */
  var layer = $('#searchLayer');
  var input = $('#searchInput');
  var results = $('#searchResults');
  var DATA = null;
  var loading = false;

  function loadIndex() {
    if (DATA || loading) return Promise.resolve(DATA);
    loading = true;
    var url = body.getAttribute('data-index');
    return fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d; loading = false; return d; })
      .catch(function () { loading = false; DATA = []; return []; });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function mark(text, q) {
    text = String(text == null ? '' : text);
    if (!q) return esc(text);
    var i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }

  var activeIdx = -1;

  function render(q) {
    q = (q || '').trim();
    if (!results) return;
    if (!q) {
      results.innerHTML = '<p class="sp-hint">输入关键词，标题、摘要、标签和正文都会被搜到。</p>';
      return;
    }
    var kw = q.toLowerCase();
    var hits = (DATA || []).map(function (p) {
      var score = 0;
      if (String(p.title || '').toLowerCase().indexOf(kw) >= 0) score += 10;
      if ((p.tags || []).some(function (t) { return String(t).toLowerCase().indexOf(kw) >= 0; })) score += 6;
      if (String(p.desc || '').toLowerCase().indexOf(kw) >= 0) score += 3;
      if (String(p.text || '').toLowerCase().indexOf(kw) >= 0) score += 1;
      return { p: p, s: score };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 10);

    if (!hits.length) {
      results.innerHTML = '<p class="sp-hint">没有找到「' + esc(q) + '」相关的文章。</p>';
      return;
    }

    results.innerHTML = hits.map(function (h) {
      var p = h.p;
      var tag = p.tags && p.tags[0] ? '<span>' + esc(p.tags[0]) + '</span>' : '';
      return '<a class="sr-item" href="' + esc(p.url) + '">' +
        '<h4>' + mark(p.title, q) + '</h4>' +
        '<p>' + mark(p.desc || '', q) + '</p>' +
        '<div class="sr-meta"><span>' + esc(p.date) + '</span>' + tag + '</div>' +
        '</a>';
    }).join('');

    activeIdx = -1;
  }

  function openSearch(q) {
    if (!layer) return;
    layer.hidden = false;
    body.style.overflow = 'hidden';
    loadIndex().then(function () {
      if (q) { input.value = q; render(q); }
      else { render(''); }
    });
    setTimeout(function () { if (input) input.focus(); }, 30);
  }

  function closeSearch() {
    if (!layer) return;
    layer.hidden = true;
    body.style.overflow = '';
  }

  $$('[data-search-open]').forEach(function (el) {
    el.addEventListener('click', function () { openSearch(''); });
  });

  if (input) {
    var timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      var v = input.value;
      timer = setTimeout(function () { render(v); }, 110);
    });
  }

  if (layer) {
    layer.addEventListener('click', function (e) {
      if (e.target === layer) closeSearch();
    });
    var closeBtn = $('#searchClose');
    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
  }

  document.addEventListener('keydown', function (e) {
    var open = layer && !layer.hidden;

    if (e.key === 'Escape') {
      if (open) { closeSearch(); }
      else if (body.classList.contains('sb-open')) { closeDrawer(); }
      return;
    }

    if (!open) {
      if (e.key === '/' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
        e.preventDefault();
        openSearch('');
      }
      return;
    }

    var items = $$('.sr-item', results);
    if (!items.length) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx += e.key === 'ArrowDown' ? 1 : -1;
      if (activeIdx < 0) activeIdx = items.length - 1;
      if (activeIdx >= items.length) activeIdx = 0;
      items.forEach(function (it) { it.classList.remove('on'); });
      items[activeIdx].classList.add('on');
    } else if (e.key === 'Enter') {
      var target = activeIdx >= 0 ? items[activeIdx] : items[0];
      if (target) window.location.href = target.getAttribute('href');
    }
  });

  /* 首页搜索框：聚焦即开面板 */
  var heroInput = $('#heroInput');
  if (heroInput) {
    heroInput.addEventListener('focus', function () {
      var v = heroInput.value;
      heroInput.blur();
      openSearch(v);
    });
  }
  var heroGo = $('#heroGo');
  if (heroGo) {
    heroGo.addEventListener('click', function () {
      openSearch(heroInput ? heroInput.value : '');
    });
  }
  $$('.hot[data-q]').forEach(function (b) {
    b.addEventListener('click', function () { openSearch(b.getAttribute('data-q')); });
  });
})();
