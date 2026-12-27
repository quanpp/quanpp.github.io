(function () {
  'use strict';

  var questionMap = {
    '/2026/12/24/MySQL基础篇-从建表到事务/': {
      text: '为什么 CREATE 要写 TABLE，DESC 却不用？',
      target: '#1-3-DDL-操作其实就这四类'
    },
    '/2026/12/23/2026-12-23-clwy-api-review/': {
      text: '为什么 express.json() 必须在路由前？',
      target: '#2-2-中间件顺序-执行顺序'
    },
  };

  function addPageClass() {
    var path = location.pathname;
    var body = document.body;
    var pageClasses = ['pp-cat-index', 'pp-cat-detail', 'pp-tag-index', 'pp-tag-detail', 'pp-archive', 'pp-about'];
    if (!body) return;

    for (var i = 0; i < pageClasses.length; i++) body.classList.remove(pageClasses[i]);
    var isPreviewHome = document.documentElement.hasAttribute('data-pp-preview-home');
    body.classList.toggle('pp-home-page', path === '/' || path === '/index.html' || isPreviewHome);
    body.classList.toggle('pp-article-page', !!document.querySelector('#post #article-container'));
    body.classList.toggle('pp-archive-page', path.indexOf('/archives/') === 0);
    body.classList.toggle('pp-category-page', path.indexOf('/categories/') === 0);
    body.classList.toggle('pp-tag-page', path.indexOf('/tags/') === 0);
    body.classList.toggle('pp-about-page', path.indexOf('/about/') === 0);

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

  function buildMasthead() {
    var header = document.querySelector('#page-header.full_page');
    if (!header || header.querySelector('.pp-masthead')) return;

    var originalInfo = header.querySelector('#site-info');
    if (!originalInfo) return;

    var titleSource = originalInfo.querySelector('#site-title');
    var subtitleSource = originalInfo.querySelector('#subtitle, #site-subtitle');
    var subtitleText = subtitleSource ? subtitleSource.textContent.trim() : '';
    var masthead = document.createElement('section');
    masthead.className = 'pp-masthead';
    masthead.setAttribute('aria-label', 'PP 的笔记与分类索引');

    var copy = document.createElement('div');
    copy.className = 'pp-masthead-copy';
    var brand = document.createElement('div');
    brand.className = 'pp-brand-line';
    var mark = document.createElement('span');
    mark.className = 'pp-brand-mark';
    mark.textContent = 'PP';
    var fullTitle = titleSource ? titleSource.textContent.trim() : 'PP 的笔记';
    var restTitle = fullTitle.replace(/^\s*PP\s*/i, '');
    if (!restTitle) restTitle = '的笔记';
    var title = document.createElement('h1');
    title.textContent = restTitle;
    brand.appendChild(mark);
    brand.appendChild(title);
    var deck = document.createElement('p');
    deck.className = 'pp-masthead-deck';
    deck.textContent = subtitleText || '学过的东西，写下来才算数。';
    copy.appendChild(brand);
    copy.appendChild(deck);

    var index = document.createElement('nav');
    index.className = 'pp-masthead-index';
    index.setAttribute('aria-label', '文章分类');
    masthead.appendChild(copy);
    masthead.appendChild(index);
    header.insertBefore(masthead, originalInfo);
    originalInfo.remove();

    var scrollDown = header.querySelector('#scroll-down');
    if (scrollDown) scrollDown.remove();
  }

  function buildHeroIndex() {
    var header = document.querySelector('#page-header.full_page');
    if (!header) return;
    var container = header.querySelector('.pp-masthead-index');
    if (!container || container.querySelector('.pp-hero-index')) return;

    var aside = document.querySelector('#aside-content');
    if (!aside) return;
    var categories = aside.querySelectorAll('.card-categories .card-category-list > .card-category-list-item.parent > a');
    if (!categories.length) return;

    var box = document.createElement('div');
    box.className = 'pp-hero-index';
    for (var i = 0; i < categories.length; i++) {
      var source = categories[i];
      var link = document.createElement('a');
      link.className = 'pp-hero-index-row';
      link.href = source.getAttribute('href');
      var nameEl = source.querySelector('.card-category-list-name');
      var countEl = source.querySelector('.card-category-list-count');
      var name = document.createElement('span');
      name.className = 'pp-hero-index-name';
      name.textContent = nameEl ? nameEl.textContent.trim() : source.textContent.trim();
      var count = document.createElement('span');
      count.className = 'pp-hero-index-count';
      count.textContent = countEl ? countEl.textContent.trim() : '';
      link.appendChild(name);
      link.appendChild(count);
      box.appendChild(link);
    }
    container.appendChild(box);
  }

  function buildHomeEntries() {
    if (!document.body.classList.contains('pp-home-page')) return;
    var items = document.querySelectorAll('#recent-posts .recent-post-item');

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var info = item.querySelector('.recent-post-info');
      var title = info && info.querySelector('.article-title');
      var meta = info && info.querySelector('.article-meta-wrap');
      var summary = info && info.querySelector('.content');
      if (!info || !title || !meta) continue;
      if (info.querySelector('.pp-entry-main')) continue;

      var main = document.createElement('div');
      main.className = 'pp-entry-main';
      title.parentNode.insertBefore(main, title);
      main.appendChild(title);
      if (summary) main.appendChild(summary);

      var entryMeta = document.createElement('div');
      entryMeta.className = 'pp-entry-meta';
      entryMeta.appendChild(meta);
      item.appendChild(entryMeta);
      item.appendChild(main);

      var path;
      try {
        path = decodeURIComponent(new URL(title.getAttribute('href'), location.origin).pathname);
      } catch (e) {
        path = title.getAttribute('href') || '';
      }
      var question = questionMap[path];
      var note = document.createElement('a');
      note.className = 'pp-entry-note';
      if (question && question.target !== '#_') {
        note.href = title.getAttribute('href') + question.target;
        note.textContent = question.text;
        note.setAttribute('aria-label', '阅读问题：' + question.text);
      } else if (question) {
        note.href = title.getAttribute('href');
        note.textContent = question.text;
        note.setAttribute('aria-label', '打开文章：' + question.text);
      } else {
        note.hidden = true;
        note.setAttribute('aria-hidden', 'true');
      }
      item.appendChild(note);
    }
  }

  function organizeCategoryCounts() {
    var items = document.querySelectorAll('.category-lists > .category-list > .category-list-item');
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var link = item.querySelector(':scope > .category-list-link');
      var count = item.querySelector(':scope > .category-list-count');
      if (link && count && count.parentNode === item) link.appendChild(count);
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
    list.addEventListener('click', function (event) {
      if (event.target.closest('i.expand')) return;
      var link = event.target.closest('.card-category-list-item.parent > a');
      if (!link || !list.contains(link)) return;
      var child = link.parentNode.querySelector(':scope > .card-category-list.child');
      if (!child || link.classList.contains('expand')) return;
      event.preventDefault();
      link.classList.add('expand');
      link.setAttribute('aria-expanded', 'true');
    });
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
      var start = Math.max(0, articleTop - 80);
      var end = Math.max(start + 1, articleTop + article.offsetHeight - window.innerHeight + 80);
      var progress = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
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
    var mobile = window.matchMedia && window.matchMedia('(max-width: 1023px)').matches;
    if (toc && mobile) toc.classList.add('pp-mobile-drawer');
    if (toc && !mobile) toc.classList.remove('pp-mobile-drawer', 'open');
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
      var current = document.getElementById('card-toc');
      if (!current || !window.matchMedia) return;
      if (window.matchMedia('(max-width: 1023px)').matches) current.classList.add('pp-mobile-drawer');
      else current.classList.remove('pp-mobile-drawer', 'open');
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
          }, 1500);
        });
      })(buttons[i]);
    }
  }

  function init() {
    addPageClass();
    organizeCategoryCounts();
    initSidebarCategoryToggle();
    buildMasthead();
    buildHeroIndex();
    buildHomeEntries();
    initGlassSurface();
    initReadingProgress();
    initCodeCopyFeedback();
    initMobileToc();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  if (window.btf && typeof window.btf.addGlobalFn === 'function') window.btf.addGlobalFn('pjaxComplete', init);
})();
