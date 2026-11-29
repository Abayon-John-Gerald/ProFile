
initResumeEditor({
    templateNum: 9,
    storageKey: 'profile_canvas_state_t9',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        const accent = data.accentDark || '#6A4766';
        const sidebarBackground = '#F1EEF1';
        const textColor = '#37323A';
        const mutedColor = '#777078';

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
            'sec-cert': 'main',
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
        // COLUMN-AWARE STYLING
        // ==========================================

        const isSidebar = sectionId =>
            columns[sectionId] === 'side';

        const getHeading = (title, sectionId) => {
            if (isSidebar(sectionId)) {
                return `
                    <div style="
                        font-size:${fontSize + 4}px;
                        font-weight:700;
                        color:${accent};
                        text-align:left;
                        margin-bottom:10px;
                        padding-bottom:6px;
                        border-bottom:1px solid #CDBFCB;
                        letter-spacing:0.3px;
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
                    margin-bottom:12px;
                    margin-top:4px;
                ">
                    <div style="
                        width:4px;
                        height:24px;
                        background:${accent};
                        border-radius:4px;
                        flex-shrink:0;
                    "></div>

                    <div style="
                        font-size:${fontSize + 5}px;
                        font-weight:700;
                        color:${textColor};
                        letter-spacing:0.2px;
                    ">
                        ${title}
                    </div>
                </div>
            `;
        };

        const getBodyColor = sectionId =>
            isSidebar(sectionId) ? '#454047' : textColor;

        const getSectionSpacing = sectionId =>
            isSidebar(sectionId) ? 16 : 20;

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

                const color = getBodyColor('sec-skills');

                let html = getHeading('Skills', 'sec-skills');

                html += `
                    <div style="
                        font-size:${fontSize + 1}px;
                        line-height:1.6;
                        color:${color};
                    ">
                `;

                skills.forEach(skill => {
                    html += `
                        <div style="
                            display:flex;
                            align-items:flex-start;
                            gap:9px;
                            margin-bottom:5px;
                        ">
                            <span style="
                                color:${accent};
                                font-weight:bold;
                            ">•</span>

                            <span>${esc(skill)}</span>
                        </div>
                    `;
                });

                html += `</div>`;
                html += `<div style="height:${getSectionSpacing('sec-skills')}px;"></div>`;

                return html;
            },

            // --------------------------------------
            // LANGUAGES
            // --------------------------------------

            'sec-languages': () => {
                const languages = (data.languages || [])
                    .filter(l => l && l.name);

                if (!languages.length) return '';

                const color = getBodyColor('sec-languages');

                let html = getHeading(
                    'Languages',
                    'sec-languages'
                );

                languages.forEach(l => {
                    html += `
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:4px;
                            font-size:${fontSize + 1}px;
                            color:${color};
                            margin-bottom:8px;
                        ">
                            <span>${esc(l.name)}</span>

                            ${
                                l.level
                                    ? `<span style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                    ">${esc(l.level)}</span>`
                                    : ''
                            }
                        </div>
                    `;
                });

                html += `<div style="height:${getSectionSpacing('sec-languages')}px;"></div>`;

                return html;
            },

            // --------------------------------------
            // EDUCATION
            // --------------------------------------

            'sec-edu': () => {
                if (!data.edu || !data.edu.length) return '';

                const color = getBodyColor('sec-edu');

                let html = getHeading(
                    'Education',
                    'sec-edu'
                );

                data.edu.forEach(e => {
                    if (!e.school) return;

                    html += `
                        <div style="
                            margin-bottom:14px;
                            color:${color};
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                align-items:baseline;
                                gap:4px 10px;
                                margin-bottom:3px;
                            ">
                                <div style="
                                    font-size:${fontSize + 2}px;
                                    font-weight:700;
                                ">
                                    ${esc(e.school)}
                                </div>

                                <div style="
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    white-space:nowrap;
                                ">
                                    ${esc(e.year)}
                                </div>
                            </div>

                            ${
                                e.course
                                    ? `<div style="
                                        font-size:${fontSize + 1}px;
                                        line-height:1.4;
                                    ">
                                        ${esc(e.course)}
                                    </div>`
                                    : ''
                            }
                        </div>
                    `;
                });

                html += `<div style="height:${getSectionSpacing('sec-edu')}px;"></div>`;

                return html;
            },

            // --------------------------------------
            // WORK EXPERIENCE
            // --------------------------------------

            'sec-work': () => {
                if (!data.work || !data.work.length) return '';

                const color = getBodyColor('sec-work');

                let html = getHeading(
                    'Work Experience',
                    'sec-work'
                );

                data.work.forEach(w => {
                    if (!w.title) return;

                    html += `
                        <div style="
                            margin-bottom:16px;
                            color:${color};
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                align-items:baseline;
                                gap:4px 10px;
                                margin-bottom:3px;
                            ">
                                <div style="
                                    font-size:${fontSize + 2}px;
                                    font-weight:700;
                                ">
                                    ${esc(w.title)}
                                </div>

                                <div style="
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    white-space:nowrap;
                                ">
                                    ${esc(w.duration)}
                                </div>
                            </div>

                            ${
                                w.company
                                    ? `<div style="
                                        font-size:${fontSize + 1}px;
                                        color:${accent};
                                        font-weight:600;
                                        margin-bottom:5px;
                                    ">
                                        ${esc(w.company)}
                                    </div>`
                                    : ''
                            }
                    `;

                    if (w.desc) {
                        html += `
                            <div style="
                                font-size:${fontSize + 1}px;
                                line-height:1.45;
                            ">
                        `;

                        w.desc.split('\n')
                            .filter(Boolean)
                            .forEach(line => {
                                html += `
                                    <div style="
                                        display:flex;
                                        align-items:flex-start;
                                        gap:8px;
                                        margin-bottom:3px;
                                    ">
                                        <span style="color:${accent};">•</span>
                                        <span>${esc(line)}</span>
                                    </div>
                                `;
                            });

                        html += `</div>`;
                    }

                    html += `</div>`;
                });

                html += `<div style="height:${getSectionSpacing('sec-work')}px;"></div>`;

                return html;
            },

            // --------------------------------------
            // AWARDS
            // --------------------------------------

            'sec-awards': () => {
                if (!data.awards || !data.awards.length) return '';

                const color = getBodyColor('sec-awards');

                let html = getHeading(
                    'Awards and Achievements',
                    'sec-awards'
                );

                data.awards.forEach(a => {
                    if (!a.name) return;

                    html += `
                        <div style="
                            display:flex;
                            justify-content:space-between;
                            align-items:flex-start;
                            gap:10px;
                            margin-bottom:10px;
                            color:${color};
                        ">
                            <div style="
                                font-size:${fontSize + 1}px;
                                line-height:1.4;
                            ">
                                <div style="font-weight:600;">
                                    ${esc(a.name)}
                                </div>

                                ${
                                    a.issuer
                                        ? `<div style="
                                            font-size:${fontSize}px;
                                            color:${mutedColor};
                                        ">
                                            ${esc(a.issuer)}
                                        </div>`
                                        : ''
                                }
                            </div>

                            <div style="
                                font-size:${fontSize}px;
                                color:${mutedColor};
                                white-space:nowrap;
                            ">
                                ${esc(a.year)}
                            </div>
                        </div>
                    `;
                });

                html += `<div style="height:${getSectionSpacing('sec-awards')}px;"></div>`;

                return html;
            },

            // --------------------------------------
            // CERTIFICATIONS
            // --------------------------------------

            'sec-cert': () => {
                const certifications = (data.certifications || [])
                    .filter(c => c && c.name);

                if (!certifications.length) return '';

                const color = getBodyColor('sec-cert');

                let html = getHeading(
                    'Certifications',
                    'sec-cert'
                );

                certifications.forEach(c => {
                    html += `
                        <div style="
                            margin-bottom:11px;
                            color:${color};
                        ">
                            <div style="
                                display:flex;
                                justify-content:space-between;
                                align-items:baseline;
                                flex-wrap:wrap;
                                gap:4px 10px;
                            ">
                                <div style="
                                    font-size:${fontSize + 1}px;
                                    font-weight:600;
                                ">
                                    ${esc(c.name)}
                                </div>

                                <div style="
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    white-space:nowrap;
                                ">
                                    ${esc(c.date)}
                                </div>
                            </div>

                            ${
                                c.org
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        margin-top:2px;
                                    ">
                                        ${esc(c.org)}
                                    </div>`
                                    : ''
                            }
                        </div>
                    `;
                });

                html += `<div style="height:${getSectionSpacing('sec-cert')}px;"></div>`;

                return html;
            },

            // --------------------------------------
            // CUSTOM SECTIONS
            // --------------------------------------

            'sec-custom': () => {
                const color = getBodyColor('sec-custom');

                return (data.customSections || []).map(sec => {
                    const items = (sec.entries || [])
                        .filter(e => e && String(e).trim());

                    if (!items.length) return '';

                    let html = getHeading(
                        esc(sec.name),
                        'sec-custom'
                    );

                    items.forEach(item => {
                        html += `
                            <div style="
                                display:flex;
                                align-items:flex-start;
                                gap:9px;
                                margin-bottom:5px;
                                font-size:${fontSize + 1}px;
                                line-height:1.45;
                                color:${color};
                            ">
                                <span style="color:${accent};">•</span>
                                <span>${esc(item)}</span>
                            </div>
                        `;
                    });

                    html += `<div style="height:14px;"></div>`;

                    return html;
                }).join('');
            }
        };

        // ==========================================
        // SIDEBAR BACKGROUND
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: 0,
            width: 260,
            html: `
                <div style="
                    width:260px;
                    height:1123px;
                    background:${sidebarBackground};
                "></div>
            `
        });

        // ==========================================
        // MAIN BACKGROUND
        // ==========================================

        buildHtmlElement({
            left: 260,
            top: 0,
            width: 534,
            html: `
                <div style="
                    width:534px;
                    height:1123px;
                    background:#FFFFFF;
                "></div>
            `
        });

        // ==========================================
        // SIDEBAR PHOTO
        // ==========================================

        if (data.photo) {
            buildImageElement({
                src: data.photo,
                left: 50,
                top: 50,
                width: 160,
                height: 160,
                borderRadius: '18px'
            });
        }

        // ==========================================
        // SIDEBAR CONTACT INFORMATION
        // ==========================================

        let side = `
            <div style="
                padding:0 28px;
                box-sizing:border-box;
                color:${textColor};
            ">
                <div style="
                    margin-top:238px;
                    margin-bottom:28px;
                ">
        `;

        const contacts = [
            data.email,
            data.phone,
            data.location
        ].filter(Boolean);

        contacts.forEach((contact, index) => {
            side += `
                <div style="
                    display:flex;
                    align-items:flex-start;
                    gap:10px;
                    margin-bottom:14px;
                ">
                    <div style="
                        width:25px;
                        height:25px;
                        border:1.5px solid ${accent};
                        border-radius:50%;
                        flex-shrink:0;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        color:${accent};
                        font-size:11px;
                        font-weight:bold;
                    ">
                        ${['@', '•', '⌖'][index] || '•'}
                    </div>

                    <div style="
                        font-size:${fontSize}px;
                        line-height:1.4;
                        margin-top:3px;
                        word-break:break-word;
                        min-width:0;
                    ">
                        ${esc(contact)}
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
                padding:0 40px;
                box-sizing:border-box;
                color:${textColor};
            ">
                <div style="
                    margin-top:48px;
                    margin-bottom:24px;
                    text-align:left;
                ">
                    <div style="
                        font-family:'Playfair Display',serif;
                        font-size:${fontSize * 2.2}px;
                        font-weight:700;
                        text-transform:uppercase;
                        line-height:1.15;
                        margin-bottom:8px;
                        color:${textColor};
                    ">
                        ${esc(data.name)}
                    </div>

                    <div style="
                        font-size:${fontSize + 3}px;
                        color:${accent};
                        font-weight:600;
                        letter-spacing:0.3px;
                    ">
                        ${esc(data.jobtitle)}
                    </div>
                </div>
        `;

        // ==========================================
        // FIXED SUMMARY
        // ==========================================

        if (data.summary) {
            main += getHeading('Profile', 'sec-summary');

            main += `
                <div style="
                    font-size:${fontSize + 1}px;
                    line-height:1.55;
                    color:${textColor};
                    margin-bottom:24px;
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
            width: 260,
            html: side
        });

        // ==========================================
        // BUILD MAIN COLUMN
        // ==========================================

        main += mainSections.join('');
        main += `</div>`;

        buildHtmlElement({
            left: 260,
            top: 0,
            width: 534,
            html: main
        });
    }
});
