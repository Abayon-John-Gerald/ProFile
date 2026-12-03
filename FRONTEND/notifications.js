/* ProFile student inbox
   Adds a bell with an unread badge and a dropdown inbox to any page that includes this file.
   It goes into the header's .header-actions (before the Sign Out button) when that exists,
   otherwise it floats in the top-right corner. */
(function () {
  const token = localStorage.getItem('profile_token')
  if (!token) return

  let me = null
  try { me = JSON.parse(localStorage.getItem('profile_user') || 'null') } catch (e) { }
  if (me && me.role === 'admin') return   // the admin portal has its own screens

  const POLL_MS = 60000
  let items = []
  let unread = 0
  let isOpen = false
  let els = {}

  /* ---------- styles ---------- */
  function addStyles() {
    if (document.getElementById('pf-notif-style')) return
    const style = document.createElement('style')
    style.id = 'pf-notif-style'
    style.textContent = `
      .pf-notif-wrap { position: relative; display: inline-flex; align-items: center; margin-right: 10px; vertical-align: middle; font-family: 'DM Sans', Arial, sans-serif; }
      .pf-notif-wrap.pf-floating { position: fixed; top: 14px; right: 16px; margin: 0; z-index: 9000; }
      .pf-notif-bell { position: relative; width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center; background: transparent; color: inherit; border: 1px solid rgba(120, 120, 120, 0.35); border-radius: 10px; cursor: pointer; padding: 0; }
      .pf-notif-bell:hover { background: rgba(120, 120, 120, 0.12); }
      .pf-notif-badge { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #d64541; color: #fff; font-size: 11px; font-weight: 700; line-height: 18px; text-align: center; box-sizing: border-box; display: none; }
      .pf-notif-panel { position: absolute; top: calc(100% + 10px); right: 0; width: min(360px, 92vw); max-height: 440px; display: none; flex-direction: column; background: #fff; color: #1a1a18; border: 1px solid #E5E7EB; border-radius: 14px; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18); z-index: 9500; overflow: hidden; text-align: left; }
      .pf-notif-panel.open { display: flex; }
      .pf-notif-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid #E5E7EB; }
      .pf-notif-head strong { font-size: 15px; }
      .pf-notif-markall { background: none; border: none; color: #168C42; font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer; padding: 4px 6px; border-radius: 6px; }
      .pf-notif-markall:hover { background: #E8F0FE; }
      .pf-notif-markall:disabled { color: #b0ada4; cursor: default; background: none; }
      .pf-notif-list { overflow-y: auto; flex: 1; }
      .pf-notif-empty { padding: 36px 16px; text-align: center; color: #7a776e; font-size: 13px; }
      .pf-notif-item { display: flex; gap: 12px; padding: 14px 16px; border-bottom: 1px solid #f3f1ea; cursor: pointer; }
      .pf-notif-item:last-child { border-bottom: none; }
      .pf-notif-item:hover { background: #F9FAFB; }
      .pf-notif-item.unread { background: #EFF6FF; }
      .pf-notif-item.unread:hover { background: #DBEAFE; }
      .pf-notif-icon { flex-shrink: 0; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; }
      .pf-notif-icon.approved { background: #dcf5e4; color: #1f9d55; }
      .pf-notif-icon.rejected { background: #fde2e0; color: #d64541; }
      .pf-notif-icon.info { background: #E8F5E9; color: #168C42; }
      .pf-notif-body { flex: 1; min-width: 0; }
      .pf-notif-title { font-size: 14px; font-weight: 700; margin-bottom: 2px; display: flex; align-items: center; gap: 6px; }
      .pf-notif-dot { width: 8px; height: 8px; border-radius: 50%; background: #d64541; flex-shrink: 0; }
      .pf-notif-msg { font-size: 13px; line-height: 1.5; color: #4b5060; white-space: pre-wrap; overflow-wrap: anywhere; }
      .pf-notif-time { font-size: 11px; color: #9a978e; margin-top: 4px; }
      @media (max-width: 640px) {
        .pf-notif-wrap { position: static; }
        .pf-notif-bell { width: 44px; height: 44px; }
        /* full-width sheet under the header instead of a 360px box hanging off the bell (that clipped the text) */
        .pf-notif-panel { position: fixed; left: 10px; right: 10px; top: 64px; width: auto; max-width: none; max-height: calc(100vh - 80px); max-height: calc(100dvh - 80px); border-radius: 12px; }
        .pf-notif-head { padding: 12px 14px; }
        .pf-notif-markall { padding: 8px 10px; font-size: 13px; }
        .pf-notif-item { padding: 12px 14px; gap: 10px; }
        .pf-notif-title { font-size: 14px; flex-wrap: wrap; }
        .pf-notif-msg { font-size: 14px; }
        .pf-notif-wrap.pf-floating { top: 10px; right: 10px; position: fixed; }
      }
    `
    document.head.appendChild(style)
  }

  /* ---------- helpers ---------- */
  async function api(path, options) {
    const res = await fetch(path, Object.assign({}, options, {
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
    }))
    if (!res.ok) throw new Error('Request failed (' + res.status + ')')
    return res.json().catch(() => ({}))
  }

  function timeAgo(value) {
    const d = new Date(value)
    if (isNaN(d)) return ''
    const sec = Math.floor((Date.now() - d.getTime()) / 1000)
    if (sec < 60) return 'Just now'
    if (sec < 3600) return Math.floor(sec / 60) + ' min ago'
    if (sec < 86400) return Math.floor(sec / 3600) + ' hr ago'
    if (sec < 604800) return Math.floor(sec / 86400) + ' day' + (Math.floor(sec / 86400) === 1 ? '' : 's') + ' ago'
    return d.toLocaleDateString()
  }

  function make(tag, className, text) {
    const el = document.createElement(tag)
    if (className) el.className = className
    if (text != null) el.textContent = text
    return el
  }

  /* ---------- rendering ---------- */
  function renderBadge() {
    els.badge.textContent = unread > 9 ? '9+' : String(unread)
    els.badge.style.display = unread > 0 ? 'block' : 'none'
    els.bell.setAttribute('aria-label', unread > 0 ? 'Inbox, ' + unread + ' unread' : 'Inbox')
    els.markAll.disabled = unread === 0
  }

  function renderList() {
    els.list.innerHTML = ''
    if (!items.length) {
      els.list.appendChild(make('div', 'pf-notif-empty', 'No messages yet. Updates about your submitted resumes will show up here.'))
      return
    }
    items.forEach(n => {
      const row = make('div', 'pf-notif-item' + (n.is_read ? '' : ' unread'))
      const type = n.type === 'approved' || n.type === 'rejected' ? n.type : 'info'
      row.appendChild(make('div', 'pf-notif-icon ' + type, type === 'approved' ? '✓' : type === 'rejected' ? '!' : 'i'))

      const body = make('div', 'pf-notif-body')
      const title = make('div', 'pf-notif-title', n.title)
      if (!n.is_read) title.appendChild(make('span', 'pf-notif-dot'))
      body.appendChild(title)
      body.appendChild(make('div', 'pf-notif-msg', n.message || ''))
      body.appendChild(make('div', 'pf-notif-time', timeAgo(n.created_at)))
      row.appendChild(body)

      row.addEventListener('click', () => markRead(n))
      els.list.appendChild(row)
    })
  }

  function render() {
    renderBadge()
    renderList()
  }

  /* ---------- actions ---------- */
  async function load() {
    try {
      const data = await api('/api/notifications')
      items = Array.isArray(data.items) ? data.items : []
      unread = Number(data.unread) || 0
      render()
    } catch (e) {
      console.warn('Could not load inbox:', e.message)
    }
  }

  async function markRead(n) {
    if (n.is_read) return
    n.is_read = true
    unread = Math.max(0, unread - 1)
    render()
    try { await api('/api/notifications/' + n.id + '/read', { method: 'PUT' }) }
    catch (e) { console.warn('Could not mark as read:', e.message); load() }
  }

  async function markAllRead() {
    if (!unread) return
    items.forEach(n => { n.is_read = true })
    unread = 0
    render()
    try { await api('/api/notifications/read-all', { method: 'PUT' }) }
    catch (e) { console.warn('Could not mark all as read:', e.message); load() }
  }

  function setOpen(open) {
    isOpen = open
    els.panel.classList.toggle('open', open)
    els.bell.setAttribute('aria-expanded', open ? 'true' : 'false')
    if (open) {
      // on phones the panel is a fixed full-width sheet: put it right under the bell / header
      if (window.innerWidth <= 640) {
        const r = els.bell.getBoundingClientRect()
        els.panel.style.top = Math.max(8, Math.round(r.bottom + 8)) + 'px'
      } else {
        els.panel.style.top = ''
      }
      load()
    }
  }

  /* ---------- mount ---------- */
  function mount() {
    if (document.getElementById('pf-notif')) return
    addStyles()

    const wrap = make('div', 'pf-notif-wrap')
    wrap.id = 'pf-notif'

    const bell = make('button', 'pf-notif-bell')
    bell.type = 'button'
    bell.setAttribute('aria-label', 'Inbox')
    bell.setAttribute('aria-haspopup', 'true')
    bell.setAttribute('aria-expanded', 'false')
    bell.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
    const badge = make('span', 'pf-notif-badge')
    bell.appendChild(badge)

    const panel = make('div', 'pf-notif-panel')
    const head = make('div', 'pf-notif-head')
    head.appendChild(make('strong', null, 'Inbox'))
    const markAll = make('button', 'pf-notif-markall', 'Mark all as read')
    markAll.type = 'button'
    head.appendChild(markAll)
    const list = make('div', 'pf-notif-list')
    panel.append(head, list)

    wrap.append(bell, panel)

    const host = document.querySelector('.header-actions')
    if (host) {
      host.insertBefore(wrap, host.querySelector('.btn-reset') || null)
    } else {
      wrap.classList.add('pf-floating')
      document.body.appendChild(wrap)
    }

    els = { wrap, bell, badge, panel, list, markAll }

    bell.addEventListener('click', e => { e.stopPropagation(); setOpen(!isOpen) })
    markAll.addEventListener('click', e => { e.stopPropagation(); markAllRead() })
    panel.addEventListener('click', e => e.stopPropagation())
    document.addEventListener('click', () => { if (isOpen) setOpen(false) })
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) setOpen(false) })
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load() })

    render()
    load()
    setInterval(() => { if (!document.hidden) load() }, POLL_MS)
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
  else mount()
})()