
initResumeEditor({
    templateNum: 7,
    storageKey: 'profile_canvas_state_t7',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(Math.max(parseFloat(data.fontSize) || 12, 9), 15)
        const accent = data.accentDark || '#2F4C32'

        const esc = v => String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')

        const defaultOrder = [
            'sec-personal',
            'sec-work',
            'sec-edu',
            'sec-cert',
            'sec-awards',
            'sec-languages',
            'sec-skills',
            'sec-summary',
            'sec-custom'
        ]

        const order = Array.isArray(data.sectionOrder)
            ? data.sectionOrder
            : defaultOrder

        const defaultColumns = {
            'sec-work': 'main',
            'sec-edu': 'main',
            'sec-cert': 'main',
            'sec-awards': 'main',
            'sec-languages': 'side',
            'sec-skills': 'side',
            'sec-custom': 'main'
        }

        const columns = { ...defaultColumns }

        if (data.sectionColumns && typeof data.sectionColumns === 'object') {
            Object.keys(defaultColumns).forEach(id => {
                if (
                    data.sectionColumns[id] === 'side' ||
                    data.sectionColumns[id] === 'main'
                ) {
                    columns[id] = data.sectionColumns[id]
                }
            })
        }

        const secHead = title => `
            <div style="text-align:center;margin-bottom:12px;">
                <div style="font-size:${fontSize + 6}px;font-weight:bold;border-bottom:2px solid ${accent};display:inline-block;padding-bottom:3px;">
                    ${title}
                </div>
            </div>`

        // Individual section renderers
        const renderers = {
            'sec-skills': () => {
                if (!data.skills) return ''

                let html = `
                    <div style="font-size:${fontSize + 8}px;font-weight:bold;margin-bottom:10px;">
                        Skills
                    </div>
                    <div style="font-size:${fontSize + 1}px;line-height:1.5;">`

                data.skills.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
                    html += `
                        <div style="display:flex;gap:8px;margin-bottom:3px;">
                            <span>•</span>
                            <span>${esc(s)}</span>
                        </div>`
                })

                return html + `</div><div style="height:24px;"></div>`
            },

            'sec-languages': () => {
                const languages = (data.languages || []).filter(l => l && l.name)
                if (!languages.length) return ''

                let html = `
                    <div style="font-size:${fontSize + 8}px;font-weight:bold;margin-bottom:10px;">
                        Language’s
                    </div>`

                languages.forEach(l => {
                    html += `
                        <div style="display:flex;gap:8px;align-items:baseline;font-size:${fontSize + 1}px;margin-bottom:6px;">
                            <span>${esc(l.name)}</span>
                            ${l.level ? `<span style="font-size:${fontSize}px;">(${esc(l.level)})</span>` : ''}
                        </div>`
                })

                return html + `<div style="height:24px;"></div>`
            },

            'sec-edu': () => {
                if (!data.edu || !data.edu.length) return ''

                let html = secHead('Education')

                data.edu.forEach(e => {
                    if (!e.school) return

                    html += `
                        <div style="margin-bottom:10px;">
                            <div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:${fontSize + 2}px;margin-bottom:2px;">
                                <span>${esc(e.school)}</span>
                                <span style="opacity:0.8;">${esc(e.year)}</span>
                            </div>
                            ${e.course ? `<div style="font-size:${fontSize + 1}px;">${esc(e.course)}</div>` : ''}
                        </div>`
                })

                return html
            },

            'sec-work': () => {
                if (!data.work || !data.work.length) return ''

                let html = secHead('Work Experience’s')

                data.work.forEach(w => {
                    if (!w.title) return

                    html += `
                        <div style="margin-bottom:12px;">
                            <div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:${fontSize + 2}px;margin-bottom:4px;">
                                <span>${esc(w.title)}${w.company ? ' | ' + esc(w.company) : ''}</span>
                                <span style="opacity:0.8;">${esc(w.duration)}</span>
                            </div>`

                    if (w.desc) {
                        html += `<div style="font-size:${fontSize + 1}px;line-height:1.35;">`

                        w.desc.split('\n').filter(Boolean).forEach(line => {
                            html += `
                                <div style="display:flex;gap:8px;margin-bottom:2px;">
                                    <span>•</span>
                                    <span>${esc(line)}</span>
                                </div>`
                        })

                        html += `</div>`
                    }

                    html += `</div>`
                })

                return html
            },

            'sec-awards': () => {
                if (!data.awards || !data.awards.length) return ''

                let html = secHead('Awards and Achievement')

                data.awards.forEach(a => {
                    if (!a.name) return

                    html += `
                        <div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:${fontSize + 2}px;margin-bottom:8px;">
                            <span>
                                ${esc(a.name)}
                                ${a.issuer ? '<br><span style="font-size:' + fontSize + 'px;">' + esc(a.issuer) + '</span>' : ''}
                            </span>
                            <span style="opacity:0.8;">${esc(a.year)}</span>
                        </div>`
                })

                return html
            },

            'sec-cert': () => {
                if (!data.certifications || !data.certifications.length) return ''

                let html = secHead('Certification')

                data.certifications.forEach(c => {
                    if (!c.name) return

                    html += `
                        <div style="margin-bottom:8px;">
                            <div style="font-size:${fontSize + 2}px;font-weight:bold;">
                                ${esc(c.name)}
                            </div>
                            ${c.org ? `<div style="font-size:${fontSize + 1}px;">${esc(c.org)}</div>` : ''}
                            ${c.date ? `<div style="font-size:${fontSize + 1}px;">${esc(c.date)}</div>` : ''}
                        </div>`
                })

                return html
            },

            'sec-custom': () => {
                return (data.customSections || []).map(sec => {
                    const items = (sec.entries || []).filter(e => e && String(e).trim())
                    if (!items.length) return ''

                    return secHead(esc(sec.name)) +
                        items.map(i => `
                            <div style="display:flex;gap:8px;margin-bottom:3px;font-size:${fontSize + 1}px;line-height:1.35;">
                                <span>•</span>
                                <span>${esc(i)}</span>
                            </div>`
                        ).join('') +
                        `<div style="height:10px;"></div>`
                }).join('')
            }
        }

        // Decorative circles remain behind all content.
        buildHtmlElement({
            left: 544,
            top: 823,
            width: 400,
            html: `<div style="width:400px;height:400px;background:${accent};border-radius:50%;opacity:0.9;"></div>`
        })

        buildHtmlElement({
            left: -100,
            top: -100,
            width: 300,
            html: `<div style="width:300px;height:300px;background:${accent};border-radius:50%;"></div>`
        })

        // Fixed photo
        if (data.photo) {
            buildImageElement({
                src: data.photo,
                left: 40,
                top: 40,
                width: 160,
                height: 160,
                borderRadius: '50%'
            })
        }

        // Fixed name, job title, and summary
        const header = `
            <div style="margin-left:20px;">
                <div style="font-family:'Playfair Display',serif;font-size:${fontSize * 2.2}px;font-weight:700;text-transform:uppercase;margin-bottom:6px;">
                    ${esc(data.name)}
                </div>
                <div style="font-size:${fontSize + 3}px;margin-bottom:12px;">
                    ${esc(data.jobtitle)}
                </div>
                ${data.summary ? `
                    <div style="font-size:${fontSize + 1}px;line-height:1.45;">
                        ${esc(data.summary)}
                    </div>` : ''}
            </div>`

        buildHtmlElement({
            left: 230,
            top: 40,
            width: 520,
            html: header
        })

        // Fixed horizontal divider
        buildHtmlElement({
            left: 0,
            top: 280,
            width: 794,
            html: `<div style="width:794px;height:2px;background:#111;"></div>`
        })

        // Fixed contact information in sidebar
        let side = `<div style="padding-right:10px;">`

        const contacts = [data.email, data.phone, data.location].filter(Boolean)

        if (contacts.length) {
            side += `<div style="margin-bottom:30px;">`

            contacts.forEach(c => {
                side += `
                    <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:12px;">
                        <div style="width:28px;height:28px;background:#ccc;border-radius:50%;flex-shrink:0;"></div>
                        <div style="font-size:${fontSize}px;margin-top:5px;word-break:break-word;min-width:0;">
                            ${esc(c)}
                        </div>
                    </div>`
            })

            side += `</div>`
        }

        // Fixed vertical divider
        buildHtmlElement({
            left: 310,
            top: 300,
            width: 2,
            html: `<div style="width:2px;height:780px;background:#111;"></div>`
        })

        // Render sections in their selected columns, following sectionOrder.
        const orderedSections = order.filter(id => renderers[id])

        // Include any movable sections missing from an older saved order.
        Object.keys(renderers).forEach(id => {
            if (!orderedSections.includes(id)) orderedSections.push(id)
        })

        const sideSections = []
        const mainSections = []

        orderedSections.forEach(id => {
            const html = renderers[id]()
            if (!html) return

            if (columns[id] === 'side') {
                sideSections.push(html)
            } else {
                mainSections.push(html)
            }
        })

        side += sideSections.join('')
        side += `</div>`

        buildHtmlElement({
            left: 50,
            top: 300,
            width: 240,
            html: side
        })

        // Main column: fixed header is above; movable sections follow.
        let main = `<div style="padding-left:20px;">`
        main += mainSections.join('')
        main += `</div>`

        buildHtmlElement({
            left: 340,
            top: 300,
            width: 420,
            html: main
        })
    }
})
