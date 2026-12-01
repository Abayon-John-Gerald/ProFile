
initResumeEditor({
    templateNum: 9,
    storageKey: 'profile_canvas_state_t9',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        const accent = data.accentDark || '#6A4766';
        const sidebarBg = '#EEECEF';
        const textColor = '#37323A';
        const mutedColor = '#777078';

        const esc = v => String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        const safeArray = value => Array.isArray(value) ? value : [];

        const wrapStyle = `
            min-width:0;
            overflow-wrap:anywhere;
            word-wrap:break-word;
            word-break:break-word;
            box-sizing:border-box;
        `;

        // ==========================================
        // SECTION ORDER
        // ==========================================

        const defaultOrder = [
            'sec-work',
            'sec-edu',
            'sec-cert',
            'sec-awards',
            'sec-languages',
            'sec-skills',
            'sec-custom'
        ];

        const validSections = new Set(defaultOrder);

        const savedOrder = Array.isArray(data.sectionOrder)
            ? data.sectionOrder
            : [];

        const orderedSections = [
            ...new Set(
                savedOrder.filter(id => validSections.has(id))
            ),
            ...defaultOrder.filter(id => !savedOrder.includes(id))
        ];

        // ==========================================
        // SECTION COLUMNS
        // ==========================================

        const defaultColumns = {
            'sec-skills': 'side',
            'sec-languages': 'side',
            'sec-edu': 'main',
            'sec-work': 'main',
            'sec-cert': 'main',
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

        const isSidebar = id => columns[id] === 'side';

        // ==========================================
        // SECTION HEADING
        // ==========================================

        const sectionHeading = title => `
            <div style="
                display:block;
                width:100%;
                box-sizing:border-box;
                background:${accent};
                color:#FFFFFF;
                padding:7px 11px;
                border-radius:4px;
                font-size:${fontSize + 3}px;
                font-weight:700;
                line-height:1.3;
                letter-spacing:0.35px;
                margin-bottom:12px;
                overflow-wrap:anywhere;
                word-break:break-word;
            ">
                ${title}
            </div>
        `;

        const sectionGap = id =>
            isSidebar(id) ? 20 : 24;

        // ==========================================
        // SKILLS
        // ==========================================

        const renderSkills = () => {
            const skills = String(data.skills || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            if (!skills.length) return '';

            let html = sectionHeading('Skills');

            html += `
                <div style="
                    font-size:${fontSize + 1}px;
                    line-height:1.55;
                    color:${textColor};
                    ${wrapStyle}
                ">
            `;

            skills.forEach(skill => {
                html += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:8px;
                        margin-bottom:7px;
                        ${wrapStyle}
                    ">
                        <span style="
                            color:${accent};
                            flex-shrink:0;
                            font-weight:bold;
                        ">•</span>

                        <span style="${wrapStyle}">
                            ${esc(skill)}
                        </span>
                    </div>
                `;
            });

            html += `</div>`;

            return html;
        };

        // ==========================================
        // LANGUAGES
        // ==========================================

        const renderLanguages = () => {
            const languages = safeArray(data.languages)
                .filter(l => l && l.name);

            if (!languages.length) return '';

            let html = sectionHeading('Languages');

            languages.forEach(l => {
                html += `
                    <div style="
                        display:flex;
                        flex-wrap:wrap;
                        align-items:baseline;
                        justify-content:space-between;
                        gap:3px 8px;
                        margin-bottom:9px;
                        color:${textColor};
                        font-size:${fontSize + 1}px;
                        line-height:1.4;
                        ${wrapStyle}
                    ">
                        <span style="
                            flex:1 1 80px;
                            ${wrapStyle}
                        ">
                            ${esc(l.name)}
                        </span>

                        ${
                            l.level
                                ? `<span style="
                                    flex:0 1 auto;
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    ${wrapStyle}
                                ">${esc(l.level)}</span>`
                                : ''
                        }
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // EDUCATION
        // ==========================================

        const renderEducation = () => {
            const entries = safeArray(data.edu)
                .filter(e => e && e.school);

            if (!entries.length) return '';

            let html = sectionHeading('Education');

            entries.forEach(e => {
                html += `
                    <div style="
                        margin-bottom:15px;
                        color:${textColor};
                        ${wrapStyle}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            align-items:baseline;
                            justify-content:space-between;
                            gap:3px 10px;
                            margin-bottom:4px;
                            ${wrapStyle}
                        ">
                            <div style="
                                flex:1 1 150px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                ${wrapStyle}
                            ">
                                ${esc(e.school)}
                            </div>

                            ${
                                e.year
                                    ? `<div style="
                                        flex:0 1 auto;
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        ${wrapStyle}
                                    ">${esc(e.year)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            e.course
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    line-height:1.45;
                                    ${wrapStyle}
                                ">${esc(e.course)}</div>`
                                : ''
                        }
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // WORK EXPERIENCE
        // ==========================================

        const renderWork = () => {
            const entries = safeArray(data.work)
                .filter(w => w && w.title);

            if (!entries.length) return '';

            let html = sectionHeading('Work Experience');

            entries.forEach(w => {
                html += `
                    <div style="
                        margin-bottom:17px;
                        color:${textColor};
                        ${wrapStyle}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:3px 10px;
                            margin-bottom:4px;
                            ${wrapStyle}
                        ">
                            <div style="
                                flex:1 1 180px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                ${wrapStyle}
                            ">
                                ${esc(w.title)}
                            </div>

                            ${
                                w.duration
                                    ? `<div style="
                                        flex:0 1 auto;
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        ${wrapStyle}
                                    ">${esc(w.duration)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            w.company
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    color:${accent};
                                    font-weight:600;
                                    margin-bottom:6px;
                                    ${wrapStyle}
                                ">${esc(w.company)}</div>`
                                : ''
                        }
                `;

                if (w.desc) {
                    html += `
                        <div style="
                            font-size:${fontSize + 1}px;
                            line-height:1.5;
                            ${wrapStyle}
                        ">
                    `;

                    String(w.desc)
                        .split('\n')
                        .filter(line => line.trim())
                        .forEach(line => {
                            html += `
                                <div style="
                                    display:flex;
                                    align-items:flex-start;
                                    gap:8px;
                                    margin-bottom:4px;
                                    ${wrapStyle}
                                ">
                                    <span style="
                                        color:${accent};
                                        flex-shrink:0;
                                    ">•</span>

                                    <span style="${wrapStyle}">
                                        ${esc(line)}
                                    </span>
                                </div>
                            `;
                        });

                    html += `</div>`;
                }

                html += `</div>`;
            });

            return html;
        };

        // ==========================================
        // AWARDS
        // ==========================================

        const renderAwards = () => {
            const entries = safeArray(data.awards)
                .filter(a => a && a.name);

            if (!entries.length) return '';

            let html = sectionHeading('Awards and Achievements');

            entries.forEach(a => {
                html += `
                    <div style="
                        display:flex;
                        flex-wrap:wrap;
                        justify-content:space-between;
                        align-items:flex-start;
                        gap:3px 10px;
                        margin-bottom:12px;
                        color:${textColor};
                        ${wrapStyle}
                    ">
                        <div style="
                            flex:1 1 180px;
                            font-size:${fontSize + 1}px;
                            line-height:1.4;
                            ${wrapStyle}
                        ">
                            <div style="font-weight:600;">
                                ${esc(a.name)}
                            </div>

                            ${
                                a.issuer
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        margin-top:2px;
                                    ">${esc(a.issuer)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            a.year
                                ? `<div style="
                                    flex:0 1 auto;
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    ${wrapStyle}
                                ">${esc(a.year)}</div>`
                                : ''
                        }
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // CERTIFICATIONS
        // ==========================================

        const renderCertifications = () => {
            const entries = safeArray(data.certifications)
                .filter(c => c && c.name);

            if (!entries.length) return '';

            let html = sectionHeading('Certifications');

            entries.forEach(c => {
                html += `
                    <div style="
                        margin-bottom:12px;
                        color:${textColor};
                        ${wrapStyle}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:3px 8px;
                            ${wrapStyle}
                        ">
                            <div style="
                                flex:1 1 150px;
                                font-size:${fontSize + 1}px;
                                font-weight:600;
                                ${wrapStyle}
                            ">
                                ${esc(c.name)}
                            </div>

                            ${
                                c.date
                                    ? `<div style="
                                        flex:0 1 auto;
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        ${wrapStyle}
                                    ">${esc(c.date)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            c.org
                                ? `<div style="
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    margin-top:3px;
                                    ${wrapStyle}
                                ">${esc(c.org)}</div>`
                                : ''
                        }
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // CUSTOM SECTIONS
        // ==========================================

        const renderCustom = () => {
            return safeArray(data.customSections)
                .map(sec => {
                    if (!sec) return '';

                    const items = safeArray(sec.entries)
                        .filter(e => e && String(e).trim());

                    if (!items.length) return '';

                    let html = sectionHeading(esc(sec.name));

                    html += `
                        <div style="
                            font-size:${fontSize + 1}px;
                            line-height:1.5;
                            color:${textColor};
                            ${wrapStyle}
                        ">
                    `;

                    items.forEach(item => {
                        html += `
                            <div style="
                                display:flex;
                                align-items:flex-start;
                                gap:8px;
                                margin-bottom:6px;
                                ${wrapStyle}
                            ">
                                <span style="
                                    color:${accent};
                                    flex-shrink:0;
                                ">•</span>

                                <span style="${wrapStyle}">
                                    ${esc(item)}
                                </span>
                            </div>
                        `;
                    });

                    html += `</div>`;
                    html += `<div style="height:14px;"></div>`;

                    return html;
                })
                .join('');
        };

        // ==========================================
        // SECTION RENDERER MAP
        // ==========================================

        const renderers = {
            'sec-work': renderWork,
            'sec-edu': renderEducation,
            'sec-cert': renderCertifications,
            'sec-awards': renderAwards,
            'sec-languages': renderLanguages,
            'sec-skills': renderSkills,
            'sec-custom': renderCustom
        };

        // ==========================================
        // BACKGROUNDS
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: 0,
            width: 260,
            html: `
                <div style="
                    width:260px;
                    min-min-height:1123px;
                    background:${sidebarBg};
                "></div>
            `
        });

        buildHtmlElement({
            left: 260,
            top: 0,
            width: 534,
            html: `
                <div style="
                    width:534px;
                    min-min-height:1123px;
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
                top: 42,
                width: 160,
                height: 160,
                borderRadius: '16px'
            });
        }

        // ==========================================
        // SIDEBAR FIXED CONTACT INFORMATION
        // ==========================================

        let side = `
            <div style="
                width:260px;
                box-sizing:border-box;
                padding:0 22px;
                color:${textColor};
                ${wrapStyle}
            ">
                <div style="
                    margin-top:224px;
                    margin-bottom:28px;
                    ${wrapStyle}
                ">
        `;

        const contacts = [
            { value: data.email, symbol: '@' },
            { value: data.phone, symbol: '•' },
            { value: data.location, symbol: '⌖' }
        ].filter(item => item.value);

        contacts.forEach(item => {
            side += `
                <div style="
                    display:flex;
                    align-items:flex-start;
                    gap:10px;
                    margin-bottom:15px;
                    ${wrapStyle}
                ">
                    <div style="
                        width:25px;
                        height:25px;
                        border:1.5px solid ${accent};
                        border-radius:50%;
                        flex:0 0 25px;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        color:${accent};
                        font-size:11px;
                        font-weight:bold;
                        box-sizing:border-box;
                    ">
                        ${item.symbol}
                    </div>

                    <div style="
                        flex:1;
                        min-width:0;
                        font-size:${fontSize}px;
                        line-height:1.45;
                        margin-top:3px;
                        color:${textColor};
                        ${wrapStyle}
                    ">
                        ${esc(item.value)}
                    </div>
                </div>
            `;
        });

        side += `
                </div>
        `;

        // ==========================================
        // MAIN FIXED HEADER
        // ==========================================

        let main = `
            <div style="
                width:534px;
                box-sizing:border-box;
                padding:0 36px;
                color:${textColor};
                ${wrapStyle}
            ">
                <div style="
                    margin-top:46px;
                    margin-bottom:24px;
                    ${wrapStyle}
                ">
                    <div style="
                        font-family:'Playfair Display',serif;
                        font-size:${fontSize * 2.15}px;
                        font-weight:700;
                        text-transform:uppercase;
                        line-height:1.18;
                        margin-bottom:7px;
                        color:${textColor};
                        ${wrapStyle}
                    ">
                        ${esc(data.name)}
                    </div>

                    ${
                        data.jobtitle
                            ? `<div style="
                                font-size:${fontSize + 3}px;
                                line-height:1.4;
                                color:${accent};
                                font-weight:600;
                                ${wrapStyle}
                            ">${esc(data.jobtitle)}</div>`
                            : ''
                    }
                </div>
        `;

        // ==========================================
        // FIXED SUMMARY
        // ==========================================

        if (data.summary) {
            main += sectionHeading('Profile');

            main += `
                <div style="
                    font-size:${fontSize + 1}px;
                    line-height:1.55;
                    color:${textColor};
                    margin-bottom:25px;
                    ${wrapStyle}
                ">
                    ${esc(data.summary)}
                </div>
            `;
        }

        // ==========================================
        // DISTRIBUTE MOVABLE SECTIONS
        // ==========================================

        const sidebarSections = [];
        const mainSections = [];

        orderedSections.forEach(id => {
            const renderer = renderers[id];

            if (!renderer) return;

            const html = renderer();

            if (!html) return;

            const spacing = `<div style="height:${sectionGap(id)}px;"></div>`;

            if (isSidebar(id)) {
                sidebarSections.push(html + spacing);
            } else {
                mainSections.push(html + spacing);
            }
        });

        // ==========================================
        // BUILD SIDEBAR
        // ==========================================

        side += sidebarSections.join('');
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
