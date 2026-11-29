
initResumeEditor({
    templateNum: 8,
    storageKey: 'profile_canvas_state_t8',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        const accent = data.accentDark || '#3A5F3E';
        const sidebarDark = data.accentLight || '#A3B89F';

        const esc = v => String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // ==========================================
        // SECTION ORDER
        // ==========================================

        const movableSections = [
            'sec-work',
            'sec-edu',
            'sec-cert',
            'sec-awards',
            'sec-languages',
            'sec-skills',
            'sec-custom'
        ];

        const defaultOrder = [
            'sec-work',
            'sec-edu',
            'sec-cert',
            'sec-awards',
            'sec-languages',
            'sec-skills',
            'sec-custom'
        ];

        const savedOrder = Array.isArray(data.sectionOrder)
            ? data.sectionOrder
            : [];

        const orderedSections = [
            ...new Set(
                savedOrder.filter(id => movableSections.includes(id))
            ),
            ...defaultOrder.filter(id => !savedOrder.includes(id))
        ];

        // ==========================================
        // SECTION COLUMNS
        // ==========================================

        const defaultColumns = {
            'sec-skills': 'side',
            'sec-languages': 'side',
            'sec-cert': 'side',
            'sec-edu': 'main',
            'sec-work': 'main',
            'sec-awards': 'main',
            'sec-custom': 'main'
        };

        const columns = { ...defaultColumns };

        if (data.sectionColumns && typeof data.sectionColumns === 'object') {
            Object.keys(defaultColumns).forEach(id => {
                const value = data.sectionColumns[id];

                if (value === 'side' || value === 'main') {
                    columns[id] = value;
                } else if (value === 'left') {
                    columns[id] = 'side';
                } else if (value === 'right') {
                    columns[id] = 'main';
                }
            });
        }

        // ==========================================
        // COLUMN-AWARE STYLES
        // ==========================================

        const isSidebar = sectionId =>
            columns[sectionId] === 'side';

        const getTextColor = sectionId =>
            isSidebar(sectionId) ? '#FFFFFF' : '#222222';

        const getHeading = (title, sectionId) => {
            if (isSidebar(sectionId)) {
                return `
                    <div style="
                        font-size:${fontSize + 5}px;
                        font-weight:bold;
                        color:#FFFFFF;
                        margin-bottom:10px;
                        padding-bottom:4px;
                        border-bottom:2px solid rgba(255,255,255,0.75);
                    ">
                        ${title}
                    </div>
                `;
            }

            return `
                <div style="
                    display:flex;
                    align-items:center;
                    gap:10px;
                    margin-bottom:10px;
                ">
                    <div style="
                        width:34px;
                        height:34px;
                        background:#E5E5E5;
                        border-radius:50%;
                        flex-shrink:0;
                    "></div>

                    <div style="
                        font-size:${fontSize + 6}px;
                        font-weight:bold;
                        color:#222;
                        border-bottom:2px solid #111;
                        padding-bottom:3px;
                        flex:1;
                    ">
                        ${title}
                    </div>
                </div>
            `;
        };

        // ==========================================
        // SECTION RENDERERS
        // ==========================================

        const renderers = {

            // --------------------------------------
            // SKILLS
            // --------------------------------------

            'sec-skills': () => {
                const skills = (data.skills || '')
                    .split(',')
                    .map(s => s.trim())
                    .filter(Boolean);

                if (!skills.length) return '';

                const color = getTextColor('sec-skills');

                let html = getHeading('Skills', 'sec-skills');

                html += `
                    <div style="
                        font-size:${fontSize + 1}px;
                        line-height:1.5;
                        color:${color};
                    ">
                `;

                skills.forEach(s => {
                    html += `
                        <div style="
                            display:flex;
                            gap:8px;
                            margin-bottom:3px;
                        ">
                            <span>•</span>
                            <span>${esc(s)}</span>
                        </div>
                    `;
                });

                return html + `</div><div style="height:18px;"></div>`;
            },

            // --------------------------------------
            // LANGUAGES
            // --------------------------------------

            'sec-languages': () => {
                const languages = (data.languages || [])
                    .filter(l => l && l.name);

                if (!languages.length) return '';

                const color = getTextColor('sec-languages');

                let html = getHeading(
                    'Language’s',
                    'sec-languages'
                );

                languages.forEach(l => {
                    html += `
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            gap:4px 8px;
                            align-items:baseline;
                            font-size:${fontSize + 1}px;
                            margin-bottom:6px;
                            color:${color};
                        ">
                            <span>${esc(l.name)}</span>

                            ${
                                l.level
                                    ? `<span style="
                                        font-size:${fontSize}px;
                                        opacity:0.85;
                                    ">(${esc(l.level)})</span>`
                                    : ''
                            }
                        </div>
                    `;
                });

                return html + `<div style="height:18px;"></div>`;
            },

            // --------------------------------------
            // CERTIFICATIONS
            // --------------------------------------

            'sec-cert': () => {
                const certifications = (data.certifications || [])
                    .filter(c => c && c.name);

                if (!certifications.length) return '';

                const color = getTextColor('sec-cert');

                let html = getHeading(
                    'Certification',
                    'sec-cert'
                );

                certifications.forEach(c => {
                    html += `
                        <div style="
                            margin-bottom:8px;
                            color:${color};
                        ">
                            <div style="
                                font-size:${fontSize + 1}px;
                                font-weight:bold;
                            ">
                                ${esc(c.name)}
                            </div>

                            ${
                                c.org
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        opacity:0.9;
                                    ">
                                        ${esc(c.org)}
                                    </div>`
                                    : ''
                            }

                            ${
                                c.date
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        opacity:0.9;
                                    ">
                                        ${esc(c.date)}
                                    </div>`
                                    : ''
                            }
                        </div>
                    `;
                });

                return html;
            },

            // --------------------------------------
            // EDUCATION
            // --------------------------------------

            'sec-edu': () => {
                if (!data.edu || !data.edu.length) return '';

                const color = getTextColor('sec-edu');

                let html = getHeading(
                    'Education',
                    'sec-edu'
                );

                data.edu.forEach(e => {
                    if (!e.school) return;

                    html += `
                        <div style="
                            margin-bottom:10px;
                            color:${color};
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                gap:4px 8px;
                                font-size:${fontSize + 2}px;
                                margin-bottom:2px;
                            ">
                                <span>${esc(e.school)}</span>
                                <span style="white-space:nowrap;">
                                    ${esc(e.year)}
                                </span>
                            </div>

                            ${
                                e.course
                                    ? `<div style="font-size:${fontSize + 1}px;">
                                        ${esc(e.course)}
                                    </div>`
                                    : ''
                            }
                        </div>
                    `;
                });

                return html;
            },

            // --------------------------------------
            // WORK EXPERIENCE
            // --------------------------------------

            'sec-work': () => {
                if (!data.work || !data.work.length) return '';

                const color = getTextColor('sec-work');

                let html = getHeading(
                    'Work Experience’s',
                    'sec-work'
                );

                data.work.forEach(w => {
                    if (!w.title) return;

                    html += `
                        <div style="
                            margin-bottom:10px;
                            color:${color};
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                gap:4px 8px;
                                font-size:${fontSize + 2}px;
                                margin-bottom:3px;
                            ">
                                <span>
                                    ${esc(w.title)}
                                    ${w.company ? ' | ' + esc(w.company) : ''}
                                </span>

                                <span style="white-space:nowrap;">
                                    ${esc(w.duration)}
                                </span>
                            </div>
                    `;

                    if (w.desc) {
                        html += `
                            <div style="
                                font-size:${fontSize + 1}px;
                                line-height:1.3;
                            ">
                        `;

                        w.desc.split('\n')
                            .filter(Boolean)
                            .forEach(line => {
                                html += `
                                    <div style="
                                        display:flex;
                                        gap:8px;
                                        margin-bottom:1px;
                                    ">
                                        <span>•</span>
                                        <span>${esc(line)}</span>
                                    </div>
                                `;
                            });

                        html += `</div>`;
                    }

                    html += `</div>`;
                });

                return html;
            },

            // --------------------------------------
            // AWARDS
            // --------------------------------------

            'sec-awards': () => {
                if (!data.awards || !data.awards.length) return '';

                const color = getTextColor('sec-awards');

                let html = getHeading(
                    'Awards and Achievement',
                    'sec-awards'
                );

                data.awards.forEach(a => {
                    if (!a.name) return;

                    html += `
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            gap:4px 8px;
                            font-size:${fontSize + 2}px;
                            margin-bottom:8px;
                            color:${color};
                        ">
                            <span>
                                ${esc(a.name)}

                                ${
                                    a.issuer
                                        ? '<br><span style="font-size:' +
                                          fontSize + 'px;">' +
                                          esc(a.issuer) +
                                          '</span>'
                                        : ''
                                }
                            </span>

                            <span style="white-space:nowrap;">
                                ${esc(a.year)}
                            </span>
                        </div>
                    `;
                });

                return html;
            },

            // --------------------------------------
            // CUSTOM SECTIONS
            // --------------------------------------

            'sec-custom': () => {
                const color = getTextColor('sec-custom');

                return (data.customSections || []).map(sec => {
                    const items = (sec.entries || [])
                        .filter(e => e && String(e).trim());

                    if (!items.length) return '';

                    return getHeading(
                        esc(sec.name),
                        'sec-custom'
                    ) +
                        items.map(i => `
                            <div style="
                                display:flex;
                                gap:8px;
                                margin-bottom:3px;
                                font-size:${fontSize + 1}px;
                                line-height:1.35;
                                color:${color};
                            ">
                                <span>•</span>
                                <span>${esc(i)}</span>
                            </div>
                        `).join('') +
                        `<div style="height:10px;"></div>`;
                }).join('');
            }
        };

        // ==========================================
        // FIXED SIDEBAR BACKGROUND
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: 0,
            width: 280,
            html: `
                <div style="
                    width:280px;
                    height:1123px;
                    background:${sidebarDark};
                    position:relative;
                ">
                    <div style="
                        position:absolute;
                        top:0;
                        left:0;
                        width:100%;
                        height:42%;
                        background:${accent};
                    "></div>

                    <div style="
                        position:absolute;
                        bottom:0;
                        left:0;
                        width:100%;
                        height:58%;
                        background:${sidebarDark};
                    "></div>
                </div>
            `
        });

        // ==========================================
        // FIXED PHOTO
        // ==========================================

        if (data.photo) {
            buildImageElement({
                src: data.photo,
                left: 40,
                top: 40,
                width: 200,
                height: 200,
                borderRadius: '50%'
            });
        }

        // ==========================================
        // FIXED CONTACT INFORMATION
        // ==========================================

        let side = `
            <div style="
                padding:0 26px;
                box-sizing:border-box;
            ">
                <div style="
                    margin-top:268px;
                    margin-bottom:0;
                    height:150px;
                    overflow:hidden;
                ">
        `;

        [data.email, data.phone, data.location]
            .filter(Boolean)
            .forEach(c => {
                side += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:10px;
                        margin-bottom:12px;
                    ">
                        <div style="
                            width:28px;
                            height:28px;
                            background:rgba(255,255,255,0.25);
                            border-radius:50%;
                            flex-shrink:0;
                        "></div>

                        <div style="
                            font-size:${fontSize}px;
                            color:white;
                            margin-top:5px;
                            word-break:break-word;
                            min-width:0;
                        ">
                            ${esc(c)}
                        </div>
                    </div>
                `;
            });

        side += `</div>`;

        // ==========================================
        // FIXED MAIN HEADER
        // ==========================================

        let main = `
            <div style="
                padding:0 34px 0 20px;
                box-sizing:border-box;
            ">
        `;

        main += `
            <div style="
                text-align:right;
                margin-top:36px;
                margin-bottom:22px;
            ">
                <div style="
                    font-family:'Playfair Display',serif;
                    font-size:${fontSize * 2.2}px;
                    font-weight:700;
                    text-transform:uppercase;
                    margin-bottom:4px;
                ">
                    ${esc(data.name)}
                </div>

                <div style="font-size:${fontSize + 4}px;">
                    ${esc(data.jobtitle)}
                </div>
            </div>
        `;

        // ==========================================
        // FIXED ABOUT ME / SUMMARY
        // ==========================================

        if (data.summary) {
            main += getHeading('About Me', 'sec-summary');

            main += `
                <div style="
                    font-size:${fontSize + 2}px;
                    line-height:1.4;
                    margin-bottom:18px;
                    color:#222;
                ">
                    ${esc(data.summary)}
                </div>
            `;
        }

        // ==========================================
        // DISTRIBUTE MOVABLE SECTIONS
        // ==========================================

        const sideSections = [];
        const mainSections = [];

        orderedSections.forEach(id => {
            const renderer = renderers[id];

            if (!renderer) return;

            const html = renderer();

            if (!html) return;

            if (columns[id] === 'side') {
                sideSections.push(html);
            } else {
                mainSections.push(html);
            }
        });

        // ==========================================
        // BUILD SIDEBAR
        // ==========================================

        side += sideSections.join('');
        side += `</div>`;

        buildHtmlElement({
            left: 0,
            top: 0,
            width: 280,
            html: side
        });

        // ==========================================
        // BUILD MAIN COLUMN
        // ==========================================

        main += mainSections.join('');
        main += `</div>`;

        buildHtmlElement({
            left: 280,
            top: 0,
            width: 514,
            html: main
        });
    }
});
