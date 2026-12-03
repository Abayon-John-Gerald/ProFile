/* =====================================================================
   PFPaginate - shared page layout for the built resume (editor.js),
   the live preview (form.html) and the admin review (admin.html).

   What it does
   1. layout():  walks the rendered resume and inserts invisible spacers so
      no line, entry or heading is ever cut by a page edge. Every page has a
      bottom margin (end of page) and every page after the first has a top
      margin (header area), and nothing is placed inside them.
   2. buildPages(): makes one fixed-size page per slice of the resume. The
      template backgrounds (sidebars etc.) are stretched to the full height
      of ALL pages, so they never depend on how much text a page holds.
   Pages are counted from the real content, so deleting everything on page 2
   removes page 2.
   ===================================================================== */
window.PFPaginate = (function () {
  var CANVAS_W = 794
  var PAPERS = { a4: { w: 794, h: 1123 }, letter: { w: 816, h: 1056 } }
  var MARGIN_TOP = 44      // blank header area at the top of pages 2, 3, ...
  var MARGIN_BOTTOM = 44   // blank area at the end of every page
  var ATOMIC_MAX = 150     // blocks up to this tall are moved as one piece
  var MAX_PAGES = 10

  function geometry(paperKey) {
    var paper = PAPERS[paperKey] || PAPERS.a4
    var scale = paper.w / CANVAS_W
    return { paper: paper, scale: scale, pageH: paper.h / scale }   // pageH is in canvas units
  }

  function layout(root, paperKey) {
    var g = geometry(paperKey)
    var H = g.pageH, T = MARGIN_TOP, B = MARGIN_BOTTOM
    var out = { paper: g.paper, scale: g.scale, pageH: H, pages: 1, contentBottom: 0, marginTop: T, marginBottom: B }
    if (!root || !root.isConnected || !root.getClientRects().length) return out

    function cs(el) { return getComputedStyle(el) }
    function baseTop() { return root.getBoundingClientRect().top }
    function R(el) {
      var r = el.getBoundingClientRect(), b = baseTop()
      return { top: r.top - b, bottom: r.bottom - b, height: r.height }
    }
    function isSpacer(el) { return el.classList && el.classList.contains('pf-pg-spacer') }
    function kids(el) { return Array.prototype.filter.call(el.children, function (c) { return !isSpacer(c) }) }
    function isAbs(el) { var p = cs(el).position; return p === 'absolute' || p === 'fixed' }
    function isInline(el) { return cs(el).display.indexOf('inline') === 0 }
    function isMedia(el) { return /^(IMG|SVG|CANVAS|VIDEO)$/i.test(el.tagName) }

    // Where must this box go? null = it already sits in a legal place.
    function dest(r) {
      var p = Math.floor((r.top + 0.5) / H)
      var limit = (p + 1) * H - B
      if (r.bottom > limit + 0.5) return { y: (p + 1) * H + T, kind: 'bottom', limit: limit }
      if (p >= 1 && r.top < p * H + T - 0.5) return { y: p * H + T, kind: 'top', limit: limit }
      return null
    }

    // Inserts a spacer (or nudges a top-level block) so `target` starts at y.
    function moveTo(target, y) {
      if (target.parentElement === root) {
        target.style.top = ((parseFloat(target.style.top) || 0) + (y - R(target).top)) + 'px'
        return
      }
      var sp = document.createElement('div')
      sp.className = 'pf-pg-spacer'
      sp.setAttribute('aria-hidden', 'true')
      sp.style.cssText = 'display:block;height:0;margin:0;padding:0;border:0;flex:none;pointer-events:none;'
      target.parentNode.insertBefore(sp, target)
      for (var i = 0; i < 3; i++) {                 // margins can shift the result by a px or two: correct it
        var diff = y - R(target).top
        if (Math.abs(diff) < 0.5) break
        sp.style.height = Math.max(0, (parseFloat(sp.style.height) || 0) + diff) + 'px'
      }
    }

    function push(el, d) {
      var target = el
      // a cell of a row/grid moves together with its whole row/grid
      while (target.parentElement && target.parentElement !== root) {
        var pd = cs(target.parentElement)
        var row = pd.display.indexOf('grid') !== -1 || (pd.display.indexOf('flex') !== -1 && !/column/.test(pd.flexDirection))
        if (!row) break
        target = target.parentElement
      }
      // keep a section heading together with the first entry below it
      var prev = target.previousElementSibling
      if (prev && !isSpacer(prev) && target.parentElement && prev === target.parentElement.firstElementChild && !isAbs(prev)) {
        var pr = R(prev), pp = Math.floor((pr.top + 0.5) / H)
        if (pr.height <= 46 && pr.top > pp * H + T + 60) target = prev
      }
      moveTo(target, d.y)
    }

    // Splits a long paragraph at a line boundary. true = split made.
    function splitLeaf(el, limitY) {
      if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return false
      var tn = el.firstChild, txt = tn.nodeValue
      var style = cs(el)
      var lh = parseFloat(style.lineHeight)
      if (!lh || isNaN(lh)) lh = (parseFloat(style.fontSize) || 12) * 1.2
      var cand = [], re = /\s+/g, m
      while ((m = re.exec(txt))) cand.push(m.index)
      if (cand.length < 3) return false
      var range = document.createRange()
      function info(k) {
        range.setStart(tn, 0); range.setEnd(tn, k)
        var rects = Array.prototype.filter.call(range.getClientRects(), function (r) { return r.height > 0 })
        if (!rects.length) return null
        var base = baseTop(), bottom = -Infinity, tops = []
        rects.forEach(function (r) {
          bottom = Math.max(bottom, (r.top + r.bottom) / 2 + lh / 2)
          tops.push(r.top)
        })
        tops.sort(function (a, b) { return a - b })
        var lines = 1
        for (var i = 1; i < tops.length; i++) if (tops[i] - tops[i - 1] > lh * 0.5) lines++
        return { bottom: bottom - base, lines: lines }
      }
      var full = info(txt.length)
      if (!full || full.lines < 4) return false
      var maxLines = full.lines - 2                        // never leave a single line behind
      var lo = 0, hi = cand.length - 1, best = -1
      while (lo <= hi) {
        var mid = (lo + hi) >> 1, inf = info(cand[mid])
        if (inf && inf.bottom <= limitY + 0.5 && inf.lines <= maxLines) { best = mid; lo = mid + 1 } else hi = mid - 1
      }
      if (best < 0) return false
      var bi = info(cand[best])
      if (!bi || bi.lines < 2) return false                // never leave a single line on the old page
      var first = txt.slice(0, cand[best]).replace(/\s+$/, '')
      var rest = txt.slice(cand[best]).replace(/^\s+/, '')
      if (!first || !rest) return false
      var clone = el.cloneNode(false)
      clone.textContent = rest
      el.textContent = first
      el.parentNode.insertBefore(clone, el.nextSibling)
      return true
    }

    function visit(el) {
      if (isSpacer(el) || isAbs(el)) return
      for (var guard = 0; guard < 25; guard++) {
        var r = R(el)
        if (r.height < 0.5) return
        var d = dest(r)
        if (!d) return
        var list = kids(el)
        var leaf = list.length === 0 || list.some(isInline)
        var fitsPage = r.height <= H - T - B

        if (r.height <= ATOMIC_MAX) { push(el, d); return }                 // small block: move it whole

        if (!leaf) {                                                         // big container: handle each child
          var c = el.firstElementChild
          while (c) { if (!isSpacer(c)) visit(c); c = c.nextElementSibling }
          return
        }
        // big text block
        if (d.kind === 'bottom' && el.parentElement !== root && splitLeaf(el, d.limit)) return           // clone follows and is visited next
        if (!fitsPage && d.kind === 'bottom') return                         // nothing sensible left to do
        push(el, d)
        if (!fitsPage) return
      }
    }

    // run: every top-level block is a container; its descendants are moved when they would cross a page edge
    Array.prototype.slice.call(root.children).forEach(function (top) {
      if (isSpacer(top)) return
      var c = top.firstElementChild
      while (c) { if (!isSpacer(c)) visit(c); c = c.nextElementSibling }
    })

    // height of the real content (text / images only, so backgrounds and margins never create a blank page)
    var bottom = 0
    ;(function scan(el) {
      if (isSpacer(el)) return
      var ownText = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && /\S/.test(n.nodeValue) })
      if (ownText || isMedia(el)) { var r = R(el); if (r.height > 0) bottom = Math.max(bottom, r.bottom) }
      if (isMedia(el)) return
      kids(el).forEach(scan)
    })(root)
    out.contentBottom = bottom
    out.pages = Math.min(MAX_PAGES, Math.max(1, Math.floor((bottom - 0.5) / H) + 1))
    return out
  }

  // Fills `host` with one wrapper per page (clones of `canvas`, shifted up by one page each).
  function buildPages(canvas, host, info, opts) {
    opts = opts || {}
    var paper = info.paper, s = info.scale, H = info.pageH
    var totalH = info.pages * H
    for (var i = 0; i < info.pages; i++) {
      var w = document.createElement('div')
      w.className = 'resume-page-wrapper'
      w.setAttribute('data-page', String(i + 1))
      w.style.cssText = 'width:' + paper.w + 'px;height:' + paper.h + 'px;margin-bottom:24px;flex-shrink:0;' +
        'background:#fff;position:relative;overflow:hidden;transform-origin:top center;' +
        (opts.flat ? '' : 'box-shadow:0 4px 20px rgba(0,0,0,0.15);')
      var clone = canvas.cloneNode(true)
      clone.style.display = 'block'
      clone.style.position = 'absolute'
      clone.style.left = '0'
      clone.style.top = '-' + (i * paper.h) + 'px'
      clone.style.margin = '0'
      clone.style.width = CANVAS_W + 'px'
      clone.style.height = 'auto'
      clone.style.minHeight = '0'
      clone.style.overflow = 'visible'
      clone.style.boxShadow = 'none'
      if (s !== 1) { clone.style.transformOrigin = '0 0'; clone.style.transform = 'scale(' + s + ')' }
      // backgrounds (sidebars, bands) cover the full height of all pages, whatever the text amount
      // Only blocks that already span (nearly) a full page are stretched; a header band that happens to say
      // height:100% inside a 112px box must stay 112px.
      var SEL = '[style*="height:1123px"], [style*="height:100%"]'
      var srcBgs = canvas.querySelectorAll(SEL)
      Array.prototype.forEach.call(clone.querySelectorAll(SEL), function (bg, k) {
        if (/^(IMG|SVG|CANVAS)$/i.test(bg.tagName) || bg.closest('.img-element')) return
        var src = srcBgs[k]
        if (src && src.getBoundingClientRect().height < H * 0.85) return
        bg.style.height = totalH + 'px'
      })
      w.appendChild(clone)
      if (!opts.flat) addGuides(w, info, i)
      host.appendChild(w)
    }
  }

  // On-screen only: dashed lines for the end-of-page and header areas. They are removed from print and PDF.
  function addGuides(w, info, i) {
    var paper = info.paper, s = info.scale
    function line(y, label, labelPos) {
      var l = document.createElement('div')
      l.className = 'pf-guide'
      l.style.cssText = 'position:absolute;left:0;right:0;top:' + y + 'px;border-top:1px dashed rgba(100,116,139,0.55);pointer-events:none;z-index:9000;'
      w.appendChild(l)
    }
    line((info.pageH - info.marginBottom) * s)
    if (i > 0) line(info.marginTop * s)
    var tag = document.createElement('div')
    tag.className = 'pf-guide'
    tag.textContent = 'Page ' + (i + 1) + ' of ' + info.pages
    tag.style.cssText = 'position:absolute;left:0;right:0;bottom:' + (info.marginBottom * s / 2 - 7) + 'px;text-align:center;' +
      "font:500 10px 'DM Sans',Arial,sans-serif;letter-spacing:0.06em;color:rgba(100,116,139,0.9);pointer-events:none;z-index:9000;"
    w.appendChild(tag)
  }

  // Page HTML for the PDF server: no guides, no screen scaling, no shadows.
  function pdfPagesHTML(host) {
    var pages = Array.prototype.slice.call(host.querySelectorAll('.resume-page-wrapper'))
    return pages.map(function (p) {
      var c = p.cloneNode(true)
      Array.prototype.forEach.call(c.querySelectorAll('.pf-guide'), function (n) { n.remove() })
      c.style.transform = ''; c.style.margin = '0'; c.style.boxShadow = 'none'
      return c.outerHTML
    }).join('')
  }

  // Shrinks the pages to the available width. Keeps the layout height correct (no gaps, no overlap).
  function fit(host, availWidth) {
    var pages = host.querySelectorAll('.resume-page-wrapper')
    if (!pages.length) return 1
    var w = parseFloat(pages[0].style.width) || CANVAS_W
    var scale = Math.min(1, availWidth / w)
    Array.prototype.forEach.call(pages, function (p) {
      var h = parseFloat(p.style.height) || 1123
      p.style.transform = scale < 1 ? 'scale(' + scale + ')' : ''
      p.style.marginBottom = (h * scale - h + 24) + 'px'
    })
    return scale
  }

  return { layout: layout, buildPages: buildPages, pdfPagesHTML: pdfPagesHTML, fit: fit, geometry: geometry, PAPERS: PAPERS, CANVAS_W: CANVAS_W }
})()

function initResumeEditor({ templateNum, storageKey, renderFromFormData }) {
  const SERVER = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://profile-07v0.onrender.com'
  const PAPER_KEY = 'profile_paper_size'
  const PAPER_SIZES = { a4: { w: 794, h: 1123 }, letter: { w: 816, h: 1056 } }

  // --- POPUP (replaces alert) ---
  function showPopup({ type = 'info', title = '', message = '', buttonText = 'OK' } = {}) {
    return new Promise(resolve => {
      if (!document.getElementById('pf-popup-style')) {
        const style = document.createElement('style')
        style.id = 'pf-popup-style'
        style.textContent = `
          .pf-popup-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 99999; animation: pfFade 0.15s ease; }
          .pf-popup { background: #fff; color: #1a1a18; width: 100%; max-width: 380px; border-radius: 14px; padding: 28px 24px 22px; text-align: center; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3); font-family: 'DM Sans', Arial, sans-serif; animation: pfPop 0.18s ease; }
          .pf-popup-icon { width: 56px; height: 56px; border-radius: 50%; margin: 0 auto 14px; display: flex; align-items: center; justify-content: center; }
          .pf-popup-icon.success { background: #dcf5e4; color: #1f9d55; }
          .pf-popup-icon.error { background: #fde2e0; color: #d64541; }
          .pf-popup-icon.info { background: #E8F5E9; color: #168C42; }
          .pf-popup-title { font-size: 18px; font-weight: 700; margin: 0 0 6px; }
          .pf-popup-message { font-size: 14px; line-height: 1.5; color: #5b6270; margin: 0 0 20px; }
          .pf-popup-btn { min-width: 110px; padding: 10px 22px; border: none; border-radius: 8px; font-family: inherit; font-size: 14px; font-weight: 600; color: #fff; cursor: pointer; }
          .pf-popup-btn.success { background: #1f9d55; }
          .pf-popup-btn.error { background: #d64541; }
          .pf-popup-btn.info { background: #168C42; }
          .pf-popup-btn:hover { filter: brightness(0.92); }
          @keyframes pfFade { from { opacity: 0; } to { opacity: 1; } }
          @keyframes pfPop { from { opacity: 0; transform: translateY(8px) scale(0.97); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) { .pf-popup-overlay, .pf-popup { animation: none; } }
        `
        document.head.appendChild(style)
      }
      const old = document.getElementById('pf-popup'); if (old) old.remove()
      const icons = {
        success: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        error: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="7" x2="12" y2="13"/><circle cx="12" cy="17" r="0.5"/></svg>',
        info: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="11" x2="12" y2="17"/><circle cx="12" cy="7.5" r="0.5"/></svg>'
      }
      const kind = icons[type] ? type : 'info'
      const overlay = document.createElement('div'); overlay.id = 'pf-popup'; overlay.className = 'pf-popup-overlay'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true')
      const box = document.createElement('div'); box.className = 'pf-popup'
      const icon = document.createElement('div'); icon.className = 'pf-popup-icon ' + kind; icon.innerHTML = icons[kind]
      const h = document.createElement('h3'); h.className = 'pf-popup-title'; h.textContent = title
      const p = document.createElement('p'); p.className = 'pf-popup-message'; p.textContent = message
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pf-popup-btn ' + kind; btn.textContent = buttonText
      box.append(icon, h, p, btn); overlay.appendChild(box); document.body.appendChild(overlay)
      function close() { document.removeEventListener('keydown', onKey, true); overlay.remove(); resolve() }
      function onKey(e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close() } }
      btn.addEventListener('click', close); overlay.addEventListener('click', e => { if (e.target === overlay) close() }); document.addEventListener('keydown', onKey, true); btn.focus()
    })
  }

  function getPageSize() {
    return PAPER_SIZES[localStorage.getItem(PAPER_KEY)] || PAPER_SIZES.a4;
  }

  function updatePageBreaks(resumeEl) {
    const wrapper = document.querySelector('.canvas-area');
    if (!wrapper || !resumeEl) return;

    // remove the old pages, show the raw canvas so it can be measured
    wrapper.querySelectorAll('.resume-page-wrapper').forEach(el => el.remove());
    resumeEl.style.display = 'block';

    // 1) keep text from being cut by a page edge  2) one fixed-size page per slice, backgrounds stretched to all pages
    const info = PFPaginate.layout(resumeEl, localStorage.getItem(PAPER_KEY) || 'a4');
    PFPaginate.buildPages(resumeEl, wrapper, info);

    resumeEl.style.display = 'none'; // hide the raw canvas; the pages are what the person sees, prints and exports

    wrapper.style.background = '#E5E7EB';
    wrapper.style.padding = '24px 0';
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.alignItems = 'center';

    scaleResumePreview();
  }

  function applyPaperSize(size) {
    const key = PAPER_SIZES[size] ? size : 'a4'
    const resume = document.getElementById('resume')
    if (!resume) return
    // The canvas is always drawn 794px wide (that is what the templates are designed for).
    // Letter pages are made by scaling the finished pages, see PFPaginate.buildPages.
    resume.style.width = PFPaginate.CANVAS_W + 'px'
    resume.style.minHeight = PFPaginate.geometry(key).pageH + 'px'
    resume.style.height = 'auto'
    resume.style.overflow = 'visible'
    localStorage.setItem(PAPER_KEY, key)
    if (typeof scaleResumePreview === 'function') setTimeout(scaleResumePreview, 50);
  }
  window.applyPaperSize = applyPaperSize

  const resume = document.getElementById('resume')

  function buildTextElement(opts = {}) {
    const el = document.createElement('div')
    el.className = 'text'
    if (opts.classes) opts.classes.forEach(c => el.classList.add(c))
    el.style.position = 'absolute'
    el.style.left = (typeof opts.left === 'number' ? opts.left : parseInt(opts.left) || 0) + 'px'
    el.style.top = (typeof opts.top === 'number' ? opts.top : parseInt(opts.top) || 0) + 'px'
    if (opts.width) el.style.width = (parseInt(opts.width) || 200) + 'px'
    el.style.height = 'auto'
    const content = document.createElement('div')
    content.className = 'text-content'
    content.style.cursor = 'default'; content.style.userSelect = 'none'; content.style.overflow = 'visible'
    content.style.wordWrap = 'break-word'; content.style.whiteSpace = 'normal'; content.style.height = 'auto'; content.style.padding = '0'
    if (opts.html) content.innerHTML = opts.html
    else content.innerText = opts.text ?? ''
    if (opts.fontSize) content.style.fontSize = opts.fontSize
    if (opts.color) content.style.color = opts.color
    if (opts.fontWeight) content.style.fontWeight = opts.fontWeight
    el.appendChild(content); resume.appendChild(el); return el
  }

  function buildHtmlElement(opts = {}) {
    return buildTextElement({ ...opts, html: opts.html })
  }

  function buildImageElement(opts = {}) {
    const el = document.createElement('div')
    el.className = 'text img-element'
    el.style.position = 'absolute'
    el.style.left = (opts.left ?? 0) + 'px'
    el.style.top = (opts.top ?? 0) + 'px'
    el.style.width = (opts.width ?? 100) + 'px'
    el.style.height = (opts.height ?? 100) + 'px'
    const img = document.createElement('img')
    img.src = opts.src
    img.style.width = '100%'; img.style.height = '100%'; img.style.objectFit = 'cover'
    img.style.borderRadius = opts.borderRadius ?? '0'; img.style.display = 'block'; img.draggable = false
    el.appendChild(img); resume.appendChild(el); return el
  }

  // Draws the resume from the data, then lays out the pages. Called again once web fonts have loaded,
  // because a different font changes the text height and therefore where the pages break.
  let lastData = null
  function renderResume(data) {
    lastData = data
    const resumeEl = document.getElementById('resume')
    resumeEl.querySelectorAll('.text').forEach(el => el.remove())
    renderFromFormData({ data, buildTextElement, buildHtmlElement, buildImageElement })
    updatePageBreaks(resumeEl)
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (lastData) renderResume(lastData) }).catch(() => { })
  }

  function loadFormData() {
    const raw = localStorage.getItem('profile_form_data') || localStorage.getItem('profile_form_draft_t' + templateNum)
    if (!raw) return false
    try {
      const data = JSON.parse(raw)
      localStorage.removeItem('profile_form_data')
      applyPaperSize(data.paperSize || 'a4')
      if (data.fontFamily) {
        const fontName = data.fontFamily.replace(/'/g, '').split(',')[0].trim();
        if (fontName && fontName !== 'Times New Roman' && fontName !== 'Georgia') {
          const link = document.createElement('link');
          const weights = { 'Playfair Display': '400;700', 'Merriweather': '300;400;700', 'Lato': '300;400;700', 'DM Sans': '300;400;500;700' }[fontName] || '400;700';
          link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, '+')}:wght@${weights}&display=swap`;
          link.rel = 'stylesheet'; document.head.appendChild(link);
        }
      }
      let styleTag = document.getElementById('global-font-override');
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'global-font-override';
        document.head.appendChild(styleTag);
      }

      const selectedFont = data.fontFamily || "'DM Sans', sans-serif";
      const align = data.textAlign || 'left';
      const spacing = data.lineSpacing || '1.45';

      styleTag.innerHTML = `
        #resume, #resume * { 
          font-family: ${selectedFont} !important; 
        }
        #resume .text-content, 
        #resume [style*="line-height"],
        #resume [style*="text-align"] { 
          text-align: ${align} !important;
          line-height: ${spacing} !important;
        }
        #resume .text-content { 
          overflow-wrap: anywhere; 
          word-break: break-word; 
        }
      `;
      document.querySelectorAll('#resume .text').forEach(el => el.remove())
      const resumeEl = document.getElementById('resume')
      Array.from(resumeEl.children).forEach(child => {
        if (!child.classList.contains('text')) {
          child.querySelectorAll('.text').forEach(el => el.remove())
        }
      })
      renderResume(data)
      return true
    } catch (e) {
      console.warn('Could not load form data:', e)
      return false
    }
  }

  function loadFromDraft() {
    const raw = localStorage.getItem('profile_form_draft_t' + templateNum)
    if (!raw) return false
    try {
      const data = JSON.parse(raw)
      applyPaperSize(data.paperSize || 'a4')
      renderResume(data)
      return true
    } catch (e) { return false }
  }

  window.resetSession = function () {
    if (!confirm('Clear this resume? You\'ll go back to the form.')) return
    localStorage.removeItem('profile_form_draft_t' + templateNum)
    localStorage.removeItem('profile_canvas_state')
    localStorage.removeItem('profile_canvas_state_t2')
    localStorage.removeItem('profile_canvas_state_t3')
    localStorage.removeItem('profile_canvas_state_t4')
    window.location.href = 'form.html?template=' + templateNum
  }

  let cachedPdf = { key: null, file: null }

  function getPdfKey() {
    const sizeKey = localStorage.getItem(PAPER_KEY) || 'a4'
    return sizeKey + '|' + document.getElementById('resume').outerHTML
  }

  function isPdfCached() { return !!cachedPdf.file && cachedPdf.key === getPdfKey() }

  function fetchWithTimeout(url, options, ms) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms)
    return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(t))
  }

  async function requestPdf() {
    if (isPdfCached()) return cachedPdf.file
    const sizeKey = localStorage.getItem(PAPER_KEY) || 'a4'
    const size = PAPER_SIZES[sizeKey] || PAPER_SIZES.a4
    const token = localStorage.getItem('profile_token')
    const key = getPdfKey()

    // Clean copy of the pages: no on-screen scaling, margins, shadows or page guides (those broke the PDF on phones)
    const canvasArea = document.querySelector('.canvas-area')
    const pagesHtml = canvasArea ? PFPaginate.pdfPagesHTML(canvasArea) : ''
    const pdfHTML = pagesHtml
      ? `<div class="pdf-pages">${pagesHtml}</div>`
      : document.getElementById('resume').outerHTML;

    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({
        html: pdfHTML,
        width: size.w,
        height: size.h,
        template: templateNum
      })
    }

    let res
    try { res = await fetchWithTimeout(`${SERVER}/generate-pdf`, options, 45000) }
    catch (err) { res = await fetchWithTimeout(`${SERVER}/generate-pdf`, options, 60000) }
    if (!res.ok) throw new Error('Server error: ' + res.status)

    const blob = new Blob([await res.arrayBuffer()], { type: 'application/pdf' })
    const file = new File([blob], 'My_Resume.pdf', { type: 'application/pdf', lastModified: Date.now() })
    cachedPdf = { key, file }
    return file
  }

  function downloadFile(file) {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a'); a.href = url; a.download = file.name || 'My_Resume.pdf'
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  fetch(SERVER + '/', { mode: 'no-cors' }).catch(() => { })

  window.generatePDF = async function () {
    try { const file = await requestPdf(); downloadFile(file) }
    catch (e) { console.error('PDF error:', e); alert('Could not generate PDF. The server may be waking up, please try again in a few seconds.') }
  }

  window.printResume = function () {
    const sizeKey = localStorage.getItem(PAPER_KEY) || 'a4'
    const paper = PAPER_SIZES[sizeKey] || PAPER_SIZES.a4
    const old = document.getElementById('dynamic-print-style'); if (old) old.remove()
    const printStyle = document.createElement('style');
    printStyle.id = 'dynamic-print-style';
    // Print the finished pages (every page, one per sheet), not the raw canvas.
    printStyle.innerHTML = `
      @media print {
        @page { size: ${paper.w}px ${paper.h}px; margin: 0; }
        html, body { width: auto !important; max-width: none !important; margin: 0 !important; padding: 0 !important; background: #fff !important; overflow: visible !important; height: auto !important; }
        body > *:not(.canvas-area) { display: none !important; }

        .canvas-area {
          display: block !important;
          position: static !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #fff !important;
          height: auto !important;
          min-height: 0 !important;
          overflow: visible !important;
        }

        .canvas-area > #resume { display: none !important; }

        .canvas-area > .resume-page-wrapper {
          display: block !important;
          position: relative !important;
          width: ${paper.w}px !important;
          height: ${paper.h}px !important;
          margin: 0 !important;
          transform: none !important;
          box-shadow: none !important;
          overflow: hidden !important;
          break-after: page;
          page-break-after: always;
          break-inside: avoid;
        }
        .canvas-area > .resume-page-wrapper:last-child { break-after: auto; page-break-after: auto; }

        .pf-guide, .page-break-line { display: none !important; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      }
    `;
    document.head.appendChild(printStyle);
    setTimeout(() => { window.print(); setTimeout(() => { const el = document.getElementById('dynamic-print-style'); if (el) el.remove(); }, 1000); }, 150);
  }

  window.shareResume = async function (e) {
    if (e && e.preventDefault) e.preventDefault()
    const btn = e && e.currentTarget ? e.currentTarget : null
    if (btn && btn.dataset.originalHtml === undefined) btn.dataset.originalHtml = btn.innerHTML
    const originalHTML = btn ? btn.dataset.originalHtml : ''
    const setBtn = (html, disabled) => { if (btn) { btn.innerHTML = html; btn.disabled = disabled } }
    let keepLabel = false
    try {
      if (!isPdfCached()) setBtn('Generating...', true)
      const file = await requestPdf()
      if (!(navigator.canShare && navigator.canShare({ files: [file] }))) {
        alert('Direct file sharing is not supported on this browser. Your PDF will download instead.')
        downloadFile(file); return
      }
      try { await navigator.share({ files: [file], title: 'My Resume', text: 'Here is my resume generated from ProFile.' }) }
      catch (err) {
        if (err.name === 'AbortError') return
        if (err.name === 'NotAllowedError') { keepLabel = true; setBtn('PDF ready - tap to share', false); return }
        throw err
      }
    } catch (err) {
      console.error('Share error:', err)
      alert('Could not share the resume. The server may be waking up, so please try again in a few seconds, or download it instead.')
    } finally { if (btn && !keepLabel) setBtn(originalHTML, false) }
  }

  window.submitToAdmin = async function () {
    const token = localStorage.getItem('profile_token')
    if (!token) return showPopup({ type: 'error', title: 'Please log in', message: 'You need to be logged in to submit your resume.' })
    const urlParams = new URLSearchParams(window.location.search)
    const resumeId = urlParams.get('id')
    if (!resumeId) {
      return showPopup({ type: 'info', title: 'Save your resume first', message: "This resume hasn't been saved to your account yet. Click Save first, then submit it to the admin." })
    }
    document.getElementById('submitModal').style.display = 'flex'
  }

  window.confirmSubmit = async function () {
    const category = document.getElementById('sub-category').value
    const college = document.getElementById('sub-college').value
    const program = document.getElementById('sub-program').value
    const year = document.getElementById('sub-year').value
    const urlParams = new URLSearchParams(window.location.search)
    const resumeId = urlParams.get('id')
    const token = localStorage.getItem('profile_token')
    if (!category || !college) {
      return showPopup({ type: 'error', title: 'Missing information', message: 'Please select a category and college.' })
    }
    const btn = document.getElementById('btnConfirmSubmit')
    const resetBtn = () => { if (btn) { btn.textContent = 'Send to Admin'; btn.disabled = false } }
    try {
      if (btn) { btn.textContent = 'Sending...'; btn.disabled = true }
      const res = await fetch(`${SERVER}/api/resumes/${resumeId}/submit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ category, college, program, year_level: year })
      })
      if (!res.ok) throw new Error('Failed to submit')
      resetBtn()
      document.getElementById('submitModal').style.display = 'none'
      await showPopup({ type: 'success', title: 'Resume sent!', message: 'Your resume was sent to the admin for review.' })
    } catch (e) {
      console.error('Submit error:', e); resetBtn()
      showPopup({ type: 'error', title: 'Could not send resume', message: 'Something went wrong while sending your resume. Please check your connection and try again.' })
    }
  }

  window.saveResume = async function () {
    const token = localStorage.getItem('profile_token')
    if (!token) return showPopup({ type: 'error', title: 'Please log in', message: 'You need to be logged in to save your resume.' })
    const btn = document.getElementById('btnSaveResume')
    const originalText = btn ? btn.innerHTML : 'Save'
    if (btn) { btn.innerHTML = 'Saving...'; btn.disabled = true }
    try {
      const raw = localStorage.getItem('profile_form_latest') || localStorage.getItem('profile_form_draft_t' + templateNum)
      if (!raw) throw new Error('No data to save')
      const data = JSON.parse(raw)
      const urlParams = new URLSearchParams(window.location.search)
      let resumeId = urlParams.get('id')
      if (resumeId) {
        const res = await fetch(`/api/resumes/${resumeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ title: data.name ? data.name + "'s Resume" : 'Untitled Resume', template_num: parseInt(templateNum, 10), resume_data: data })
        })
        if (!res.ok) throw new Error('Failed to update')
      } else {
        const res = await fetch('/api/resumes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ title: data.name ? data.name + "'s Resume" : 'Untitled Resume', template_num: parseInt(templateNum, 10), resume_data: data })
        })
        if (!res.ok) throw new Error('Failed to save')
        const result = await res.json()
        resumeId = result.id
        const newUrl = new URL(window.location.href)
        newUrl.searchParams.set('id', resumeId)
        window.history.replaceState({}, '', newUrl)
      }
      showPopup({ type: 'success', title: 'Resume saved', message: 'Your resume was saved to your account. You can now submit it to the admin.' })
    } catch (e) {
      console.error(e)
      showPopup({ type: 'error', title: 'Could not save resume', message: 'Make sure you have built the resume first, then try again.' })
    } finally { if (btn) { btn.innerHTML = originalText; btn.disabled = false } }
  }

  function scaleResumePreview() {
    const wrapper = document.querySelector('.canvas-area');
    if (!wrapper) return;

    const wrapperStyle = window.getComputedStyle(wrapper);
    const paddingLeft = parseFloat(wrapperStyle.paddingLeft) || 0;
    const paddingRight = parseFloat(wrapperStyle.paddingRight) || 0;
    let availableWidth = wrapper.clientWidth - paddingLeft - paddingRight;
    if (window.innerWidth < 768) availableWidth = Math.min(availableWidth, window.innerWidth - 32);

    // Screen-only shrink to fit. The PDF and print copies never use this (see pdfPagesHTML / printResume).
    PFPaginate.fit(wrapper, availableWidth);
  }

  window.addEventListener('resize', scaleResumePreview);
  applyPaperSize(localStorage.getItem(PAPER_KEY) || 'a4')
  if (!loadFormData()) loadFromDraft()
  setTimeout(scaleResumePreview, 150);
}