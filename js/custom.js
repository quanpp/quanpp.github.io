(() => {
  'use strict'
  const root = document.documentElement
  const byId = id => document.getElementById(id)
  const save = (key, value) => {
    try { localStorage.setItem(key, value) } catch { /* Storage can be disabled. */ }
  }
  const mode = byId('darkmode')
  const chrome = document.querySelector('meta[name="theme-color"]')
  const light = chrome.content
  function applyTheme() {
    const dark = root.dataset.theme === 'dark'
    chrome.content = dark ? chrome.dataset.dark : light
    mode.title = dark ? '切换浅色' : '切换深色'
    mode.setAttribute('aria-label', mode.title)
  }
  applyTheme()
  mode.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    applyTheme()
    save('pp-theme', root.dataset.theme)
  })

  const menu = byId('menu')
  const toggle = byId('toggle-menu')
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open))
    menu.classList.toggle('open', open)
    if (open) menu.querySelector('a').focus({ preventScroll: true })
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')))
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false)
  })
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false)
      toggle.focus()
    }
  })
  matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false))

  for (const button of document.querySelectorAll('.category-row button')) {
    const children = byId(button.getAttribute('aria-controls'))
    button.addEventListener('click', () => {
      children.hidden = !children.hidden
      button.setAttribute('aria-expanded', String(!children.hidden))
    })
  }

  const article = byId('article-container')
  const aside = byId('hide-aside-btn')
  const reader = byId('readmode')
  // Preserve the current paragraph when changing the width of a long article.
  function changeLayout(change) {
    const marker = document.elementFromPoint(innerWidth * .45, 100)
    const top = article?.contains(marker) ? marker.getBoundingClientRect().top : null
    change()
    if (top !== null) scrollBy(0, marker.getBoundingClientRect().top - top)
    requestUpdate()
  }
  aside?.addEventListener('click', () => changeLayout(() => {
    const hidden = root.classList.toggle('hide-aside')
    save('pp-aside', hidden ? 'hidden' : 'shown')
    aside.title = hidden ? '显示侧栏' : '隐藏侧栏'
  }))
  reader?.addEventListener('click', () => changeLayout(() => {
    const active = root.classList.toggle('reading')
    reader.setAttribute('aria-pressed', String(active))
    reader.title = active ? '退出阅读模式' : '阅读模式'
  }))

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const input = document.createElement('textarea')
      input.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
      input.value = text
      const focused = document.activeElement
      document.body.append(input)
      try {
        input.select()
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable')
      } finally {
        input.remove()
        focused?.focus({ preventScroll: true })
      }
    }
  }

  function prepareCode(figure, index) {
    const table = figure.querySelector('table')
    const pre = figure.querySelector('.code pre')
    if (!pre || !table) return
    table.id = `code-${index}`
    table.setAttribute('role', 'presentation')
    const tools = document.createElement('div')
    tools.className = 'highlight-tools'
    tools.innerHTML = `
      <button type="button" aria-expanded="true" title="展开或收起代码">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>
        <span></span>
      </button>
      <button type="button" class="copy-button" aria-label="复制代码">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2h1"/></svg>
        <span aria-live="polite">复制</span>
      </button>`
    const [fold, copy] = tools.querySelectorAll('button')
    const status = copy.querySelector('span')
    fold.setAttribute('aria-controls', table.id)
    fold.querySelector('span').textContent = (figure.classList[1] || 'text').toUpperCase()
    fold.addEventListener('click', () => {
      table.hidden = !table.hidden
      fold.setAttribute('aria-expanded', String(!table.hidden))
      requestUpdate()
    })
    let reset
    copy.addEventListener('click', async () => {
      clearTimeout(reset)
      const lines = Array.from(pre.querySelectorAll(':scope > .line'))
      const text = lines.length ? lines.map(line => line.textContent).join('\n') : pre.innerText
      try {
        await copyText(text)
        status.textContent = '已复制'
        copy.dataset.done = ''
      } catch {
        status.textContent = '复制失败，请手动复制'
      }
      reset = setTimeout(() => {
        status.textContent = '复制'
        delete copy.dataset.done
      }, 1800)
    })
    figure.prepend(tools)
  }

  article?.querySelectorAll('figure.highlight').forEach(prepareCode)
  article?.querySelectorAll('img[title]:not([alt])').forEach(img => { img.alt = img.title })
  article?.querySelectorAll('table:not(.highlight table)').forEach(table => {
    const wrapper = document.createElement('div')
    wrapper.className = 'table-wrap'
    wrapper.tabIndex = 0
    wrapper.setAttribute('role', 'region')
    wrapper.setAttribute('aria-label', '表格，内容较宽时可左右滚动')
    table.replaceWith(wrapper)
    wrapper.append(table)
  })

  const toc = byId('card-toc')
  const dialog = byId('toc-dialog')
  const list = toc?.querySelector('.toc-content')
  const percent = toc?.querySelector('.toc-percentage')
  const links = Array.from(toc?.querySelectorAll('.toc-link') || [])
  const sections = links.map(link => byId(decodeURIComponent(link.hash.slice(1))))
  let current = -1
  function revealCurrent() {
    if (!links[current] || !list.clientHeight) return
    const bounds = list.getBoundingClientRect()
    const item = links[current].getBoundingClientRect()
    if (item.top < bounds.top || item.bottom > bounds.bottom) {
      list.scrollTop += item.top - bounds.top - bounds.height * .35
    }
  }
  if (toc) {
    const compact = matchMedia('(max-width: 960px)')
    function moveToc() {
      if (dialog.open) dialog.close()
      const host = compact.matches ? dialog : byId('aside-content')
      host.append(toc)
      revealCurrent()
    }
    compact.addEventListener('change', moveToc)
    moveToc()
    byId('mobile-toc-button').addEventListener('click', () => {
      dialog.showModal()
      revealCurrent()
    })
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-close-toc], .toc-link')) dialog.close()
    })
  }

  const bar = byId('pp-reading-progress')
  const top = byId('go-up')
  const floating = top.parentElement
  const scrollLabel = top.querySelector('span')
  const header = byId('page-header')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }))
  let pending = false
  function update() {
    pending = false
    const offset = header.offsetHeight + 30
    const bounds = bar && article.getBoundingClientRect()
    const end = bounds ? scrollY + bounds.bottom : root.scrollHeight
    const progress = Math.min(1, scrollY / Math.max(1, end - innerHeight))
    const label = `${Math.round(progress * 100)}%`
    floating.hidden = scrollY < 240
    if (scrollLabel.textContent !== label) scrollLabel.textContent = label
    if (bar) bar.style.transform = `scaleX(${progress})`
    if (!toc) return
    if (percent.textContent !== label) percent.textContent = label
    let lo = 0, hi = sections.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (sections[mid]?.getBoundingClientRect().top <= offset) lo = mid + 1
      else hi = mid
    }
    const next = Math.max(0, lo - 1)
    if (current !== next) {
      links[current]?.removeAttribute('aria-current')
      current = next
      links[current]?.setAttribute('aria-current', 'location')
      revealCurrent()
    }
  }
  function requestUpdate() {
    if (!pending) requestAnimationFrame(update)
    pending = true
  }
  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate)
  if (article) new ResizeObserver(requestUpdate).observe(article)
  update()
})()
