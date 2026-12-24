(function () {
  'use strict';

  function addPageClass() {
    var path = location.pathname;
    var body = document.body;
    if (!body) return;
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

  function init() {
    addPageClass();
    organizeCategoryCounts();
    initSidebarCategoryToggle();
    buildHeroIndex();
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
