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

    const { w: PAGE_W, h: PAGE_H } = getPageSize();
    const MARGIN = 40;                    // top/bottom safe margin on page breaks
    const FIRST_H = PAGE_H - MARGIN;      // page 1: no top margin
    const NEXT_H = PAGE_H - 2 * MARGIN;   // later pages: top and bottom margin
    const BG_SELECTOR = '[style*="height:1123px"], [style*="height:100%"]';

    wrapper.querySelectorAll('.resume-page-wrapper').forEach(el => el.remove());
    resumeEl.querySelectorAll('.page-break-line').forEach(el => el.remove());

    // Measure the real content height. Temporarily collapse the full-page
    // background blocks (like the sidebar's min-height) so they don't count.
    resumeEl.style.display = 'block';
    const saved = Array.from(resumeEl.querySelectorAll(BG_SELECTOR)).map(el => {
      const original = el.getAttribute('style');
      el.style.minHeight = '0px';
      el.style.height = 'auto';
      return { el, original };
    });

    let contentHeight = 0;
    Array.from(resumeEl.children).forEach(child => {
      if (child.classList.contains('page-break-line')) return;
      const bottom = child.offsetTop + child.offsetHeight;
      if (bottom > contentHeight) contentHeight = bottom;
    });

    // Restore the exact original style text so the selector still matches on clones.
    saved.forEach(({ el, original }) => {
      if (original === null) el.removeAttribute('style');
      else el.setAttribute('style', original);
    });

    let pages = contentHeight <= PAGE_H
      ? 1
      : 1 + Math.ceil((contentHeight - FIRST_H) / NEXT_H);
    if (pages > 5) pages = 5;

    const bgHeight = pages === 1
      ? PAGE_H
      : FIRST_H + (pages - 1) * NEXT_H + MARGIN;

    resumeEl.style.display = 'none';

    for (let i = 0; i < pages; i++) {
      // Where this page's slice starts in resume coordinates
      const start = i === 0 ? 0 : FIRST_H + (i - 1) * NEXT_H;

      const pageWrapper = document.createElement('div');
      pageWrapper.className = 'resume-page-wrapper';
      pageWrapper.style.cssText = `
        width: ${PAGE_W}px; height: ${PAGE_H}px; margin-bottom: 24px;
        flex-shrink: 0; box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        background: white; position: relative; overflow: hidden;
      `;

      const clone = resumeEl.cloneNode(true);
      clone.style.display = 'block';
      clone.style.position = 'absolute';
      clone.style.top = `${(i === 0 ? 0 : MARGIN) - start}px`;
      clone.style.left = '0';
      clone.style.margin = '0';
      clone.style.transform = 'none';

      // Stretch template backgrounds (e.g. the sidebar) to cover every page
      clone.querySelectorAll(BG_SELECTOR).forEach(bg => {
        bg.style.minHeight = bgHeight + 'px';
        bg.style.height = bgHeight + 'px';
      });

      pageWrapper.appendChild(clone);

      // Top margin mask only on pages after the first
      if (i > 0) {
        const maskTop = document.createElement('div');
        maskTop.style.cssText = `position:absolute;top:0;left:0;width:100%;height:${MARGIN}px;background:white;z-index:9999;pointer-events:none;`;
        pageWrapper.appendChild(maskTop);
      }

      // Bottom margin mask on every page except the last
      if (i < pages - 1) {
        const maskBottom = document.createElement('div');
        maskBottom.style.cssText = `position:absolute;bottom:0;left:0;width:100%;height:${MARGIN}px;background:white;z-index:9999;pointer-events:none;`;
        pageWrapper.appendChild(maskBottom);
      }

      wrapper.appendChild(pageWrapper);
    }

    wrapper.style.background = '#E5E7EB';
    wrapper.style.padding = '24px 0';
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.alignItems = 'center';

    window.dispatchEvent(new Event('resize'));
  }

  function applyPaperSize(size) {
    const s = PAPER_SIZES[size] || PAPER_SIZES.a4
    const resume = document.getElementById('resume')
    if (!resume) return
    resume.style.width = s.w + 'px'
    resume.style.minHeight = s.h + 'px'
    resume.style.height = 'auto'
    resume.style.overflow = 'visible'
    localStorage.setItem(PAPER_KEY, size)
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
      renderFromFormData({ data, buildTextElement, buildHtmlElement, buildImageElement })
      updatePageBreaks(resumeEl)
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
      document.querySelectorAll('#resume .text').forEach(el => el.remove())
      renderFromFormData({ data, buildTextElement, buildHtmlElement, buildImageElement })
      updatePageBreaks(document.getElementById('resume'))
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

    const resumeEl = document.getElementById('resume').cloneNode(true)
    resumeEl.style.display = 'block' // Make sure it's visible for Puppeteer
    resumeEl.querySelectorAll('.page-break-line').forEach(el => el.remove())

    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({
        html: resumeEl.outerHTML,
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
    const printStyle = document.createElement('style');
    printStyle.id = 'dynamic-print-style';
    printStyle.innerHTML = `
      @media print {
        @page { size: A4 portrait; margin: 0; }
        html, body { 
          width: 100% !important; 
          margin: 0 !important; 
          padding: 0 !important; 
          background: white !important; 
          overflow: visible !important; 
        }
        /* Hide the UI */
        body > *:not(.canvas-area) { display: none !important; }
        
        /* Reset canvas area */
        .canvas-area { 
          display: block !important; 
          position: static !important;
          margin: 0 !important; 
          padding: 0 !important; 
          background: white !important; 
          height: auto !important;
        }
        
        /* Hide the visual page wrappers */
        .resume-page-wrapper { display: none !important; }
        
        /* Show and reset the raw canvas so it naturally paginates */
        #resume { 
          display: block !important; 
          position: relative !important; 
          width: 794px !important; 
          min-height: 1123px !important; 
          height: auto !important; 
          box-shadow: none !important; 
          overflow: visible !important; 
          transform: none !important;
        }
        
        /* Hide the dashed page-break lines if any exist */
        .page-break-line { display: none !important; }
        
        /* Force backgrounds to print */
        * { 
          -webkit-print-color-adjust: exact !important; 
          print-color-adjust: exact !important; 
        }
      }
    `;
    document.head.appendChild(printStyle);

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        const el = document.getElementById('dynamic-print-style');
        if (el) el.remove();
      }, 1000);
    }, 150);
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
    const pages = wrapper.querySelectorAll('.resume-page-wrapper');
    if (!pages.length) return;

    const { w: PAGE_W, h: PAGE_H } = getPageSize();

    const wrapperStyle = window.getComputedStyle(wrapper);
    const paddingLeft = parseFloat(wrapperStyle.paddingLeft) || 0;
    const paddingRight = parseFloat(wrapperStyle.paddingRight) || 0;
    const availableWidth = wrapper.clientWidth - paddingLeft - paddingRight;

    let scale = Math.min(1, availableWidth / PAGE_W);
    if (window.innerWidth < 768) {
      scale = Math.min(scale, (window.innerWidth - 32) / PAGE_W);
    }

    pages.forEach(page => {
      page.style.transform = `scale(${scale})`;
      page.style.transformOrigin = 'top center';
      page.style.marginBottom = `${(PAGE_H * scale) - PAGE_H + 24}px`;
    });
  }

  window.addEventListener('resize', scaleResumePreview);
  applyPaperSize(localStorage.getItem(PAPER_KEY) || 'a4')
  if (!loadFormData()) loadFromDraft()
  setTimeout(scaleResumePreview, 150);
}