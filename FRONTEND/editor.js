function initResumeEditor({ templateNum, storageKey, renderFromFormData }) {

  const SERVER = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : 'https://profile-07v0.onrender.com'

  const PAPER_KEY = 'profile_paper_size'

  const PAPER_SIZES = {
    a4: { w: 794, h: 1123 },
    letter: { w: 816, h: 1056 }
  }

  // Templates that flow across multiple pages. Add template numbers here as you convert them.
  const PAGINATED_TEMPLATES = [5]
  const PAGINATED = PAGINATED_TEMPLATES.includes(templateNum)
  // Top/bottom margin on every page of the PDF (keep in sync with PAGE_MARGIN in server.js)
  const PAGE_MARGIN = 30

  // --- Template switching ---
  const TEMPLATE_COUNT = 12
  // Resume data currently shown, kept so it can be carried over to another template
  let currentData = null

  // Where template N's editor page lives. By default it reuses the current page name with the
  // number swapped (template5.html -> template8.html, template 1 = no number).
  // If your pages are named differently, edit this one function.
  function templatePageUrl(n) {
    const m = location.pathname.match(/^(.*\/)?([^\/]*?)(\d*)\.html$/)
    if (!m) return 'form.html?template=' + n
    return (m[1] || '') + m[2] + (n === 1 ? '' : n) + '.html'
  }

  function switchTemplate(n) {
    n = parseInt(n)
    if (!n || n === templateNum) return
    if (currentData) {
      const json = JSON.stringify(currentData)
      localStorage.setItem('profile_form_draft_t' + n, json)
      localStorage.setItem('profile_form_data', json)
    }
    window.location.href = currentData ? templatePageUrl(n) : 'form.html?template=' + n
  }
  window.switchTemplate = switchTemplate

  function mountTemplateSwitcher() {
    if (document.getElementById('tpl-switch-bar')) return
    const bar = document.createElement('div')
    bar.id = 'tpl-switch-bar'
    bar.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #d6d3cc;border-radius:10px;padding:8px 10px;box-shadow:0 4px 14px rgba(0,0,0,.15);font:500 13px sans-serif;'

    const label = document.createElement('span')
    label.textContent = 'Template'
    const select = document.createElement('select')
    select.style.cssText = 'font:inherit;padding:4px 6px;border-radius:6px;border:1px solid #ccc;'
    for (let i = 1; i <= TEMPLATE_COUNT; i++) {
      const o = document.createElement('option')
      o.value = i
      o.textContent = String(i)
      if (i === templateNum) o.selected = true
      select.appendChild(o)
    }
    select.addEventListener('change', () => switchTemplate(select.value))
    bar.append(label, select)

    // Only add Clear if the page doesn't already have its own button for it
    if (!document.querySelector('[onclick*="resetSession"]')) {
      const clear = document.createElement('button')
      clear.type = 'button'
      clear.textContent = 'Clear'
      clear.style.cssText = 'font:inherit;padding:4px 10px;border-radius:6px;border:1px solid #e05252;color:#e05252;background:#fff;cursor:pointer;'
      clear.addEventListener('click', () => window.resetSession())
      bar.appendChild(clear)
    }
    document.body.appendChild(bar)
  }

  function getPaper() {
    return PAPER_SIZES[localStorage.getItem(PAPER_KEY) || 'a4'] || PAPER_SIZES.a4
  }

  function applyPaperSize(size) {
    const s = PAPER_SIZES[size] || PAPER_SIZES.a4
    const resume = document.getElementById('resume')
    if (!resume) return
    resume.style.width = s.w + 'px'
    if (PAGINATED) {
      // Paginated templates grow with their content
      resume.style.setProperty('height', 'auto', 'important')
      resume.style.setProperty('min-height', s.h + 'px', 'important')
      resume.style.setProperty('overflow', 'visible', 'important')
    } else {
      resume.style.height = s.h + 'px'
      resume.style.overflow = 'hidden'
    }
    localStorage.setItem(PAPER_KEY, size)
    if (PAGINATED) {
      const doc = resume.querySelector('.t5-document')
      if (doc) {
        doc.style.width = s.w + 'px'
        doc.style.minHeight = s.h + 'px'
      }
      const block = resume.querySelector(':scope > .text')
      if (block) block.style.width = s.w + 'px'
    }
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
    content.style.cursor = 'default'
    content.style.userSelect = 'none'
    content.style.overflow = 'visible'
    content.style.wordWrap = 'break-word'
    content.style.whiteSpace = 'normal'
    content.style.height = 'auto'
    content.style.padding = '0'

    if (opts.html) content.innerHTML = opts.html
    else content.innerText = opts.text ?? ''

    // Font FAMILY comes from the global override below so the selected font applies everywhere.
    // Font SIZE is set per element so headings keep their size relative to body text.
    if (opts.fontSize) content.style.fontSize = opts.fontSize
    if (opts.color) content.style.color = opts.color
    if (opts.fontWeight) content.style.fontWeight = opts.fontWeight

    el.appendChild(content)
    resume.appendChild(el)
    return el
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
    img.style.width = '100%'
    img.style.height = '100%'
    img.style.objectFit = 'cover'
    img.style.borderRadius = opts.borderRadius ?? '0'
    img.style.display = 'block'
    img.draggable = false

    el.appendChild(img)
    resume.appendChild(el)
    return el
  }

  function finalizePaginationLayout() {
    if (!PAGINATED) return
    const resumeEl = document.getElementById('resume')
    if (!resumeEl) return
    const paper = getPaper()
    // Paginated templates use normal document flow so the browser can split pages.
    resumeEl.style.width = paper.w + 'px'
    resumeEl.style.setProperty('height', 'auto', 'important')
    resumeEl.style.setProperty('min-height', paper.h + 'px', 'important')
    resumeEl.style.setProperty('overflow', 'visible', 'important')
    const contentBlock = resumeEl.querySelector(':scope > .text')
    if (contentBlock) {
      contentBlock.style.setProperty('position', 'relative', 'important')
      contentBlock.style.setProperty('left', '0px', 'important')
      contentBlock.style.setProperty('top', '0px', 'important')
      contentBlock.style.setProperty('width', paper.w + 'px', 'important')
      contentBlock.style.setProperty('height', 'auto', 'important')
      contentBlock.style.setProperty('overflow', 'visible', 'important')
    }
    const content = resumeEl.querySelector('.t5-document')
    if (content) {
      content.style.width = paper.w + 'px'
      content.style.setProperty('height', 'auto', 'important')
      content.style.setProperty('min-height', paper.h + 'px', 'important')
      content.style.setProperty('overflow', 'visible', 'important')
    }
    if (typeof scaleResumePreview === 'function') setTimeout(scaleResumePreview, 80)
  }

  // Dashed "Page N" markers in the preview (hidden in the PDF and in print).
  // Each PDF page holds (paper height - 2 * PAGE_MARGIN) of content, and the first
  // page's content starts PAGE_MARGIN down, so break k sits at PAGE_MARGIN + k * contentHeight.
  // Entries that can't be split are pushed to the next page, so a real break can land a bit earlier.
  function updatePageGuides() {
    if (!PAGINATED) return
    const resumeEl = document.getElementById('resume')
    if (!resumeEl) return
    resumeEl.querySelectorAll('.page-break-guide').forEach(g => g.remove())

    const doc = resumeEl.querySelector('.t5-document')
    if (!doc) return
    if (getComputedStyle(resumeEl).position === 'static') resumeEl.style.position = 'relative'

    const paper = getPaper()
    const pageContentH = paper.h - PAGE_MARGIN * 2
    const contentH = doc.offsetHeight - PAGE_MARGIN * 2 // doc has 30px padding top and bottom in the preview
    const pages = Math.max(1, Math.ceil(contentH / pageContentH))

    for (let k = 1; k < pages; k++) {
      const g = document.createElement('div')
      g.className = 'page-break-guide'
      g.style.cssText = `position:absolute;left:0;right:0;top:${PAGE_MARGIN + k * pageContentH}px;height:0;border-top:2px dashed #e05252;pointer-events:none;z-index:50;`
      const label = document.createElement('span')
      label.textContent = 'Page ' + (k + 1)
      label.style.cssText = 'position:absolute;right:8px;top:2px;font:600 11px sans-serif;color:#e05252;background:rgba(255,255,255,0.9);padding:1px 6px;border-radius:4px;'
      g.appendChild(label)
      resumeEl.appendChild(g)
    }
  }

  function loadFormData() {
    const raw = localStorage.getItem('profile_form_data') || localStorage.getItem('profile_form_draft_t' + templateNum)
    if (!raw) return false
    try {
      const data = JSON.parse(raw)
      currentData = data
      localStorage.removeItem('profile_form_data')
      applyPaperSize(data.paperSize || 'a4')

      // --- FIX: Load the selected font dynamically from Google Fonts ---
      if (data.fontFamily) {
        const fontName = data.fontFamily.replace(/'/g, '').split(',')[0].trim();
        if (fontName && fontName !== 'Times New Roman' && fontName !== 'Georgia') {
          const link = document.createElement('link');
          const weights = { 'Playfair Display': '400;700', 'Merriweather': '300;400;700', 'Lato': '300;400;700', 'DM Sans': '300;400;500;700' }[fontName] || '400;700';
          link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, '+')}:wght@${weights}&display=swap`;
          link.rel = 'stylesheet';
          document.head.appendChild(link);
        }
      }

      // --- FIX: Override ALL fonts and sizes globally based on user selection ---
      let styleTag = document.getElementById('global-font-override');
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'global-font-override';
        document.head.appendChild(styleTag);
      }

      const selectedFont = data.fontFamily || "'DM Sans', sans-serif";

      styleTag.innerHTML = `
        /* Force the selected font family on the entire resume (names included) */
        #resume, #resume * {
          font-family: ${selectedFont} !important;
        }
        /* Long words (emails etc.) wrap instead of running out of their column */
        #resume .text-content {
          overflow-wrap: anywhere;
          word-break: break-word;
        }
      `;
      // ------------------------------------------------------------------------

      document.querySelectorAll('#resume .text').forEach(el => el.remove())
      const resumeEl = document.getElementById('resume')
      Array.from(resumeEl.children).forEach(child => {
        if (!child.classList.contains('text')) {
          child.querySelectorAll('.text').forEach(el => el.remove())
        }
      })

      renderFromFormData({ data, buildTextElement, buildHtmlElement, buildImageElement })
      finalizePaginationLayout()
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
      currentData = data
      applyPaperSize(data.paperSize || 'a4')
      document.querySelectorAll('#resume .text').forEach(el => el.remove())
      renderFromFormData({ data, buildTextElement, buildHtmlElement, buildImageElement })
      finalizePaginationLayout()
      return true
    } catch (e) {
      return false
    }
  }

  window.resetSession = function () {
    if (!confirm('Clear this resume? You\'ll go back to the form.')) return
    // Drafts are shared between templates when switching, so clear all of them
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('profile_form_draft_t') || k.startsWith('profile_canvas_state') || k === 'profile_form_data') {
        localStorage.removeItem(k)
      }
    })
    window.location.href = 'form.html?template=' + templateNum
  }

  // --- PDF helpers (shared by download + share) ---
  let cachedPdf = { key: null, file: null }

  function getPdfKey() {
    const sizeKey = localStorage.getItem(PAPER_KEY) || 'a4'
    return sizeKey + '|' + document.getElementById('resume').outerHTML
  }

  function isPdfCached() {
    return !!cachedPdf.file && cachedPdf.key === getPdfKey()
  }

  function fetchWithTimeout(url, options, ms) {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), ms)
    return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(t))
  }

  async function requestPdf() {
    if (isPdfCached()) return cachedPdf.file

    const sizeKey = localStorage.getItem(PAPER_KEY) || 'a4'
    const size = PAPER_SIZES[sizeKey] || PAPER_SIZES.a4
    const token = localStorage.getItem('profile_token')
    const key = getPdfKey()

    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({
        html: document.getElementById('resume').outerHTML,
        width: size.w,
        height: size.h,
        template: templateNum
      })
    }

    // The Render server may be asleep, so try once more if the first try fails
    let res
    try {
      res = await fetchWithTimeout(`${SERVER}/generate-pdf`, options, 45000)
    } catch (err) {
      res = await fetchWithTimeout(`${SERVER}/generate-pdf`, options, 60000)
    }
    if (!res.ok) throw new Error('Server error: ' + res.status)

    const blob = new Blob([await res.arrayBuffer()], { type: 'application/pdf' })
    const file = new File([blob], 'My_Resume.pdf', { type: 'application/pdf', lastModified: Date.now() })
    cachedPdf = { key, file }
    return file
  }

  function downloadFile(file) {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name || 'My_Resume.pdf'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // Wake up the Render server as soon as the page opens
  fetch(SERVER + '/', { mode: 'no-cors' }).catch(() => { })

  window.generatePDF = async function () {
    try {
      const file = await requestPdf()
      downloadFile(file)
    } catch (e) {
      console.error('PDF error:', e)
      alert('Could not generate PDF. The server may be waking up, please try again in a few seconds.')
    }
  }

  window.printResume = function () {
    const printStyle = document.createElement('style');
    printStyle.id = 'dynamic-print-style';
    const paper = localStorage.getItem(PAPER_KEY) || 'a4'
    const paperName = paper === 'letter' ? 'letter portrait' : 'A4 portrait'
    const pw = getPaper().w
    printStyle.innerHTML = PAGINATED ? `
      @media print {
        @page { size: ${paperName}; margin: ${PAGE_MARGIN}px 0; }
        html, body { width: auto !important; height: auto !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: white !important; }
        body > *:not(.canvas-area) { display: none !important; }
        .canvas-area { display: block !important; position: static !important; margin: 0 !important; padding: 0 !important; transform: none !important; width: auto !important; height: auto !important; overflow: visible !important; }
        #resume { display: block !important; position: relative !important; top: 0 !important; left: 0 !important; width: ${pw}px !important; height: auto !important; min-height: 0 !important; box-shadow: none !important; transform: none !important; margin: 0 !important; border: none !important; overflow: visible !important; }
        #resume .text { position: relative !important; left: 0 !important; top: 0 !important; width: ${pw}px !important; }
        #resume .t5-document { width: ${pw}px !important; height: auto !important; min-height: 0 !important; overflow: visible !important; padding-top: 0 !important; padding-bottom: 0 !important; }
        .page-break-guide { display: none !important; }
        .t5-entry { break-inside: avoid !important; page-break-inside: avoid !important; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      }
    ` : `
      @media print {
        @page { size: A4 portrait; margin: 0; }
        html, body { width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; background: white !important; }
        body > *:not(.canvas-area) { display: none !important; }
        .canvas-area { display: block !important; position: static !important; margin: 0 !important; padding: 0 !important; transform: none !important; width: 100% !important; height: 100% !important; overflow: hidden !important; }
        #resume { display: block !important; position: relative !important; top: 0 !important; left: 0 !important; box-shadow: none !important; transform: none !important; margin: 0 !important; border: none !important; page-break-after: avoid !important; page-break-inside: avoid !important; overflow: hidden !important; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      }
    `;
    document.head.appendChild(printStyle);
    setTimeout(() => { window.print(); setTimeout(() => { const el = document.getElementById('dynamic-print-style'); if (el) el.remove(); }, 1000); }, 150);
  }

  // --- SMART QUICK SHARE (Mobile & Desktop) ---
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
        downloadFile(file)
        return
      }

      try {
        await navigator.share({
          files: [file],
          title: 'My Resume',
          text: 'Here is my resume generated from ProFile.'
        })
      } catch (err) {
        if (err.name === 'AbortError') return
        if (err.name === 'NotAllowedError') {
          // The browser needs a fresh tap. The PDF is cached, so the next tap shares instantly.
          keepLabel = true
          setBtn('PDF ready - tap to share', false)
          return
        }
        throw err
      }
    } catch (err) {
      console.error('Share error:', err)
      alert('Could not share the resume. The server may be waking up, so please try again in a few seconds, or download it instead.')
    } finally {
      if (btn && !keepLabel) setBtn(originalHTML, false)
    }
  }

  function scaleResumePreview() {
    const wrapper = document.querySelector('.canvas-area');
    const resumeEl = document.getElementById('resume');
    if (!wrapper || !resumeEl) return;

    updatePageGuides();

    const wrapperStyle = window.getComputedStyle(wrapper);
    const paddingLeft = parseFloat(wrapperStyle.paddingLeft);
    const paddingRight = parseFloat(wrapperStyle.paddingRight);
    const availableWidth = wrapper.clientWidth - paddingLeft - paddingRight;
    const paperWidth = resumeEl.offsetWidth;

    let scale = availableWidth / paperWidth;
    if (scale > 1) scale = 1;

    resumeEl.style.transform = `scale(${scale})`;
    resumeEl.style.transformOrigin = 'top center';

    const paperHeight = Math.max(resumeEl.offsetHeight, resumeEl.scrollHeight);
    wrapper.style.height = (paperHeight * scale) + 'px';
  }

  window.addEventListener('resize', scaleResumePreview);
  applyPaperSize(localStorage.getItem(PAPER_KEY) || 'a4')

  if (!loadFormData()) loadFromDraft()
  setTimeout(scaleResumePreview, 150);
  mountTemplateSwitcher()

  // Re-measure once fonts finish loading and whenever the resume's height changes
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scaleResumePreview)
  if (PAGINATED && window.ResizeObserver) {
    let raf = null
    new ResizeObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(scaleResumePreview)
    }).observe(resume)
  }
}