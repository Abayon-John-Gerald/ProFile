initResumeEditor({
    templateNum: 5,
    storageKey: 'profile_canvas_state_t5',
    renderFromFormData({ data, buildHtmlElement }) {
        const fontSize = Math.min(Math.max(parseFloat(data.fontSize) || 12, 9), 15)
        const accent = data.accentDark || '#0B132B'
        const esc = v => String(v == null ? '' : v)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

        const secHead = title => `<div class="t5-heading" style="break-after:avoid;page-break-after:avoid;background:${accent};border-radius:6px;color:white;font-size:${fontSize + 4}px;text-align:center;padding:5px 0;margin-bottom:10px;">${title}</div>`
        const bar = 'border-left:2px solid #A0A0A0;padding-left:12px;'
        const spacer = '<div style="height:8px;"></div>'

        // Fixed header and About Me area remain outside the movable section list.
        let html = `<div class="t5-document" style="width:794px;min-height:1123px;height:auto;padding:30px 40px;box-sizing:border-box;font-family:'DM Serif Display',serif;color:#111;overflow:visible;">`
        html += `<div style="text-align:center;margin-bottom:12px;">`
        html += `<div style="font-family:'Playfair Display',serif;font-size:${fontSize * 2.4}px;font-weight:700;color:${accent};letter-spacing:2px;text-transform:uppercase;margin-bottom:4px;">${esc(data.name || 'Your Name')}</div>`
        html += `<div style="font-size:${fontSize + 3}px;color:#333;margin-bottom:10px;">${esc(data.jobtitle || 'Job Title')}</div>`
        const contacts = [data.email, data.location, data.phone].filter(Boolean).map(esc)
        html += `<div style="display:flex;justify-content:center;gap:20px;font-size:${fontSize}px;flex-wrap:wrap;">${contacts.map(c => `<span>${c}</span>`).join('')}</div>`
        html += `</div>`

        html += `<div style="position:relative;height:4px;background:${accent};margin:20px 0 18px;">`
        html += `<div style="position:absolute;left:50%;transform:translateX(-50%);top:-14px;background:${accent};color:white;padding:3px 22px;border-radius:20px;font-size:${fontSize + 1}px;letter-spacing:1px;white-space:nowrap;">ABOUT ME</div>`
        html += `</div>`
        if (data.summary && String(data.summary).trim()) {
            html += `<div style="text-align:center;font-size:${fontSize + 2}px;line-height:1.4;margin-bottom:16px;padding:0 16px;">${esc(data.summary)}</div>`
        }

        const renderers = {
            'sec-edu': () => {
                const entries = (data.edu || []).filter(e => e && (e.school || e.course))
                if (!entries.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead('Education')}${entries.map(e => `<div class="t5-entry" style="break-inside:avoid;page-break-inside:avoid;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:3px;font-size:${fontSize + 2}px;color:${accent};"><span>${esc(e.school)}</span><span style="white-space:nowrap;">${esc(e.year)}</span></div>${e.course ? `<div style="${bar}font-size:${fontSize}px;margin-bottom:4px;white-space:pre-wrap;">${esc(e.course)}</div>` : ''}</div>`).join('')}</section>`
            },
            'sec-skills': () => {
                const skills = String(data.skills || '').split(',').map(s => s.trim()).filter(Boolean)
                if (!skills.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead('Skills')}<div style="${bar}font-size:${fontSize + 1}px;line-height:1.5;">${skills.map(s => `<div class="t5-entry" style="display:flex;gap:8px;margin-bottom:2px;break-inside:avoid;page-break-inside:avoid;"><span>•</span><span>${esc(s)}</span></div>`).join('')}</div></section>`
            },
            'sec-work': () => {
                const jobs = (data.work || []).filter(w => w && (w.title || w.company))
                if (!jobs.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead('Work Experience’s')}${jobs.map(w => `<div class="t5-entry" style="margin-bottom:12px;break-inside:avoid;page-break-inside:avoid;"><div style="font-size:${fontSize + 2}px;color:${accent};margin-bottom:3px;">${esc(w.company)}</div><div style="${bar}margin-left:6px;"><div style="font-size:${fontSize + 1}px;">${esc(w.title)}${w.duration ? ` <span style="opacity:0.75;">— ${esc(w.duration)}</span>` : ''}</div>${w.desc ? `<div style="font-size:${fontSize}px;line-height:1.35;margin-top:4px;white-space:pre-wrap;">${esc(w.desc)}</div>` : ''}</div></div>`).join('')}</section>`
            },
            'sec-awards': () => {
                const awards = (data.awards || []).filter(a => a && (a.name || a.issuer))
                if (!awards.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead('Awards and Achievement')}${awards.map(a => `<div class="t5-entry" style="${bar}font-size:${fontSize + 2}px;margin-bottom:6px;break-inside:avoid;page-break-inside:avoid;">${esc(a.name)}${a.issuer ? ` - ${esc(a.issuer)}` : ''}${a.year ? ` (${esc(a.year)})` : ''}</div>`).join('')}${spacer}</section>`
            },
            'sec-cert': () => {
                const certs = (data.certifications || []).filter(c => c && (c.name || c.org))
                if (!certs.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead('Certification')}${certs.map(c => `<div class="t5-entry" style="${bar}margin-bottom:8px;break-inside:avoid;page-break-inside:avoid;"><div style="display:flex;justify-content:space-between;gap:8px;font-size:${fontSize + 2}px;"><span>${esc(c.name)}</span><span style="white-space:nowrap;">${esc(c.date)}</span></div>${c.org ? `<div style="font-size:${fontSize}px;">${esc(c.org)}</div>` : ''}</div>`).join('')}</section>`
            },
            'sec-languages': () => {
                const languages = (data.languages || []).filter(l => l && l.name)
                if (!languages.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead('Language’s')}${languages.map(l => `<div class="t5-entry" style="${bar}display:flex;gap:10px;font-size:${fontSize + 2}px;margin-bottom:6px;break-inside:avoid;page-break-inside:avoid;"><span>${esc(l.name)}</span>${l.level ? `<span style="font-size:${fontSize}px;">(${esc(l.level)})</span>` : ''}</div>`).join('')}</section>`
            },
            'sec-custom': () => (data.customSections || []).map(sec => {
                const items = (sec.entries || []).filter(e => e && String(e).trim())
                if (!items.length) return ''
                return `<section class="t5-section" style="margin-bottom:14px;">${secHead(esc(sec.name))}${items.map(item => `<div class="t5-entry" style="display:flex;gap:8px;margin-bottom:3px;font-size:${fontSize + 1}px;line-height:1.35;break-inside:avoid;page-break-inside:avoid;"><span>•</span><span>${esc(item)}</span></div>`).join('')}${spacer}</section>`
            }).join('')
        }

        const defaultOrder = ['sec-edu', 'sec-skills', 'sec-work', 'sec-awards', 'sec-custom', 'sec-cert', 'sec-languages']
        const formDefaultOrder = ['sec-personal', 'sec-work', 'sec-edu', 'sec-cert', 'sec-awards', 'sec-languages', 'sec-skills', 'sec-summary', 'sec-custom']
        const incomingOrder = Array.isArray(data.sectionOrder) ? data.sectionOrder : null
        // The shared form has a generic default order. Translate that untouched default
        // to Template 5's original visual order, but preserve any user-customized order.
        const isUntouchedFormDefault = incomingOrder && incomingOrder.length === formDefaultOrder.length && incomingOrder.every((id, index) => id === formDefaultOrder[index])
        const requestedOrder = !incomingOrder || isUntouchedFormDefault ? defaultOrder : incomingOrder
        const validIds = new Set(Object.keys(renderers))
        const orderedIds = []
        requestedOrder.forEach(id => { if (validIds.has(id) && !orderedIds.includes(id)) orderedIds.push(id) })
        defaultOrder.forEach(id => { if (!orderedIds.includes(id)) orderedIds.push(id) })

        // Preserve Template 5's original paired presentation when those sections
        // remain adjacent; when users separate/reorder them, each renders independently.
        const pairedSections = {
            'sec-edu|sec-skills': true,
            'sec-cert|sec-languages': true
        }
        for (let i = 0; i < orderedIds.length; i++) {
            const id = orderedIds[i]
            const nextId = orderedIds[i + 1]
            const pairKey = id + '|' + nextId
            if (pairedSections[pairKey]) {
                const leftHtml = renderers[id]()
                const rightHtml = renderers[nextId]()
                if (leftHtml || rightHtml) {
                    html += `<div style="display:flex;gap:24px;margin-bottom:14px;align-items:flex-start;"><div style="flex:1;min-width:0;">${leftHtml}</div><div style="flex:1;min-width:0;">${rightHtml}</div></div>`
                }
                i++
            } else {
                html += renderers[id]()
            }
        }
        html += `</div>`
        buildHtmlElement({ left: 0, top: 0, width: 794, html })
    }
})
