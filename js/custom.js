(function () {
  'use strict';

  function addPageClass() {
    var path = location.pathname;
    var body = document.body;
    var pageClasses = ['pp-cat-index', 'pp-cat-detail', 'pp-tag-index', 'pp-tag-detail', 'pp-archive', 'pp-about'];
    if (!body) return;

    for (var i = 0; i < pageClasses.length; i++) body.classList.remove(pageClasses[i]);

    if (path.indexOf('/categories/') === 0) {
      body.classList.add(document.querySelector('.category-lists') ? 'pp-cat-index' : 'pp-cat-detail');
    } else if (path.indexOf('/tags/') === 0) {
      body.classList.add(document.querySelector('.tag-cloud-list') ? 'pp-tag-index' : 'pp-tag-detail');
    } else if (path.indexOf('/archives/') === 0) {
      body.classList.add('pp-archive');
    } else if (path.indexOf('/about/') === 0) {
      body.classList.add('pp-about');
    }
  }

  function organizeCategoryCounts() {
    var items = document.querySelectorAll('.category-lists > .category-list > .category-list-item');
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var link = item.querySelector(':scope > .category-list-link');
      var count = item.querySelector(':scope > .category-list-count');
      if (link && count && count.parentNode === item) {
        link.appendChild(count);
        link.classList.add('pp-has-count');
      }
    }
  }

  function initSidebarCategoryToggle() {
    var list = document.getElementById('aside-cat-list');
    if (!list) return;

    var parents = list.querySelectorAll('.card-category-list-item.parent > a');
    for (var i = 0; i < parents.length; i++) {
      var link = parents[i];
      var child = link.parentNode.querySelector(':scope > .card-category-list.child');
      if (!child) continue;
      link.classList.remove('expand');
      link.setAttribute('aria-expanded', 'false');
      link.classList.add('pp-cat-parent');
    }

    if (list.getAttribute('data-pp-bound') === '1') return;
    list.setAttribute('data-pp-bound', '1');

    list.addEventListener('click', function (e) {
      // 点击右侧小箭头仍然只负责展开/收起，不跳转
      if (e.target.closest('i.expand')) return;

      var link = e.target.closest('.card-category-list-item.parent > a');
      if (!link || !list.contains(link)) return;

      var child = link.parentNode.querySelector(':scope > .card-category-list.child');
      if (!child) return;

      // 第一次点击：只展开子分类；展开后再次点击才进入大分类页面
      if (!link.classList.contains('expand')) {
        e.preventDefault();
        link.classList.add('expand');
        link.setAttribute('aria-expanded', 'true');
      }
    });
  }

  function buildHeroIndex() {
    var header = document.querySelector('#page-header.full_page');
    if (!header || header.querySelector('.pp-hero-index')) return;

    var aside = document.querySelector('#aside-content');
    if (!aside) return;

    var categories = aside.querySelectorAll('.card-categories .card-category-list > .parent > a');
    if (!categories.length) return;

    var postCountEl = aside.querySelector('.site-data a:nth-child(1) .length-num');
    var postCount = postCountEl ? postCountEl.textContent.trim() : '';

    var box = document.createElement('div');
    box.className = 'pp-hero-index';
    box.setAttribute('aria-label', '内容索引');

    var html = '<div class="pp-hero-index-head"><span>内容索引</span><span>INDEX</span></div>';

    for (var i = 0; i < categories.length; i++) {
      var link = categories[i];
      var nameEl = link.querySelector('.card-category-list-name');
      var countEl = link.querySelector('.card-category-list-count');
      var name = nameEl ? nameEl.textContent.trim() : '';
      var count = countEl ? countEl.textContent.trim() : '';
      var num = (i + 1 < 10 ? '0' : '') + (i + 1);

      html += '<a class="pp-hero-index-row" href="' + link.getAttribute('href') + '">' +
        '<span class="pp-hero-index-num">' + num + '</span>' +
        '<span class="pp-hero-index-name">' + name + '</span>' +
        '<span class="pp-hero-index-count">' + count + '</span>' +
        '<span class="pp-hero-index-arrow">↗</span>' +
        '</a>';
    }

    html += '<div class="pp-hero-index-foot">' +
      '<a href="/archives/">全部 ' + postCount + ' 篇笔记</a>' +
      '<span>2026 —</span>' +
      '</div>';

    box.innerHTML = html;
    header.appendChild(box);
  }

  function initGlassSurface() {
    if (typeof window.ppGlassSurfaceCleanup === 'function') {
      window.ppGlassSurfaceCleanup();
      window.ppGlassSurfaceCleanup = null;
    }

    var ticking = false;
    var frame = 0;

    function update() {
      ticking = false;
      document.body.classList.toggle('pp-scrolled', window.scrollY > 24);
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();

    window.ppGlassSurfaceCleanup = function () {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }

  function initReadingProgress() {
    var article = document.querySelector('#post #article-container');
    var oldBar = document.getElementById('pp-reading-progress');

    if (typeof window.ppReadingProgressCleanup === 'function') {
      window.ppReadingProgressCleanup();
      window.ppReadingProgressCleanup = null;
    }

    if (!article) {
      if (oldBar) oldBar.remove();
      return;
    }

    var bar = oldBar || document.createElement('div');
    bar.id = 'pp-reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    if (!oldBar) document.body.appendChild(bar);

    var ticking = false;
    var frame = 0;

    function update() {
      ticking = false;
      var rect = article.getBoundingClientRect();
      var articleTop = rect.top + window.scrollY;
      var start = Math.max(0, articleTop - 120);
      var end = articleTop + article.offsetHeight - window.innerHeight + 160;
      var range = Math.max(1, end - start);
      var progress = Math.min(1, Math.max(0, (window.scrollY - start) / range));
      bar.style.transform = 'scaleX(' + progress + ')';
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    update();

    window.ppReadingProgressCleanup = function () {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }

  function closeMobileToc() {
    var toc = document.getElementById('card-toc');
    if (toc) toc.classList.remove('open');
  }

  function initMobileToc() {
    var toc = document.getElementById('card-toc');
    if (toc && window.matchMedia && window.matchMedia('(max-width: 900px)').matches) {
      toc.classList.add('pp-mobile-drawer');
    }
    if (!toc) closeMobileToc();

    if (document.documentElement.getAttribute('data-pp-toc-events') === '1') return;
    document.documentElement.setAttribute('data-pp-toc-events', '1');

    document.addEventListener('click', function (event) {
      if (event.target.closest('#card-toc .toc-link')) closeMobileToc();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMobileToc();
    });

    window.addEventListener('resize', function () {
      var currentToc = document.getElementById('card-toc');
      if (!currentToc) return;
      if (window.matchMedia('(max-width: 900px)').matches) {
        currentToc.classList.add('pp-mobile-drawer');
      } else {
        currentToc.classList.remove('pp-mobile-drawer', 'open');
      }
    }, { passive: true });
  }

  function initCodeCopyFeedback() {
    var buttons = document.querySelectorAll('#article-container figure.highlight .copy-button');

    for (var i = 0; i < buttons.length; i++) {
      (function (button) {
        if (button.getAttribute('data-pp-copy-bound') === '1') return;
        button.setAttribute('data-pp-copy-bound', '1');
        button.setAttribute('type', 'button');
        button.setAttribute('aria-label', '复制代码');
        button.setAttribute('title', '复制代码');

        var tools = button.closest('.highlight-tools');
        if (!tools) return;

        var status = tools.querySelector('.pp-copy-status');
        if (!status) {
          status = document.createElement('span');
          status.className = 'pp-copy-status';
          status.setAttribute('aria-live', 'polite');
          tools.appendChild(status);
        }

        var timer = null;
        button.addEventListener('click', function () {
          // 复制动作仍由 Butterfly 原有功能完成，这里只补充轻量状态反馈。
          button.classList.add('pp-copied');
          button.setAttribute('aria-label', '代码已复制');
          button.setAttribute('title', '代码已复制');
          status.textContent = '已复制';
          status.classList.add('is-visible');

          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(function () {
            button.classList.remove('pp-copied');
            button.setAttribute('aria-label', '复制代码');
            button.setAttribute('title', '复制代码');
            status.classList.remove('is-visible');
          }, 1600);
        });
      })(buttons[i]);
    }
  }

  function init() {
    addPageClass();
    organizeCategoryCounts();
    initSidebarCategoryToggle();
    buildHeroIndex();
    initGlassSurface();
    initReadingProgress();
    initCodeCopyFeedback();
    initMobileToc();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  if (window.btf && typeof btf.addGlobalFn === 'function') {
    btf.addGlobalFn('pjaxComplete', init);
  }
})();
