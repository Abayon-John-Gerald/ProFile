
initResumeEditor({
    templateNum: 10,
    storageKey: 'profile_canvas_state_t10',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        const accent = data.accentDark || '#1C291C';
        const accentSoft = '#E9EDE8';
        const sidebarBg = '#F1F3F0';
        const textColor = '#303630';
        const mutedColor = '#747B74';

        const esc = v => String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        const arr = value => Array.isArray(value) ? value : [];

        const wrap = `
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
            'sec-languages',
            'sec-edu',
            'sec-work',
            'sec-awards',
            'sec-skills',
            'sec-cert',
            'sec-custom'
        ];

        const validSections = new Set(defaultOrder);

        const savedOrder = Array.isArray(data.sectionOrder)
            ? data.sectionOrder
            : [];

        const order = [
            ...new Set(savedOrder.filter(id => validSections.has(id))),
            ...defaultOrder.filter(id => !savedOrder.includes(id))
        ];

        // ==========================================
        // SECTION COLUMNS
        // ==========================================

        const defaultColumns = {
            'sec-languages': 'side',
            'sec-skills': 'side',
            'sec-edu': 'main',
            'sec-work': 'main',
            'sec-awards': 'main',
            'sec-cert': 'main',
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

        const isSide = id => columns[id] === 'side';

        // ==========================================
        // SECTION HEADING
        // ==========================================

        const heading = title => `
            <div style="
                display:flex;
                align-items:center;
                gap:9px;
                margin-bottom:12px;
                ${wrap}
            ">
                <div style="
                    width:4px;
                    height:21px;
                    background:${accent};
                    border-radius:3px;
                    flex-shrink:0;
                "></div>

                <div style="
                    color:${accent};
                    font-size:${fontSize + 3}px;
                    font-weight:700;
                    letter-spacing:0.7px;
                    text-transform:uppercase;
                    line-height:1.3;
                    ${wrap}
                ">
                    ${title}
                </div>
            </div>
        `;

        // ==========================================
        // SECTION DIVIDER
        // ==========================================

        const sectionDivider = `
            <div style="
                height:1px;
                background:#DDE1DC;
                margin:19px 0;
                width:100%;
            "></div>
        `;

        // ==========================================
        // SKILLS
        // ==========================================

        const renderSkills = () => {
            const skills = String(data.skills || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);

            if (!skills.length) return '';

            let html = heading('Skills');

            html += `
                <div style="
                    display:grid;
                    grid-template-columns:1fr;
                    gap:7px;
                    font-size:${fontSize + 1}px;
                    line-height:1.4;
                    color:${textColor};
                    ${wrap}
                ">
            `;

            skills.forEach(skill => {
                html += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:8px;
                        ${wrap}
                    ">
                        <span style="
                            color:${accent};
                            font-weight:bold;
                            flex-shrink:0;
                        ">•</span>

                        <span style="${wrap}">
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
            const languages = arr(data.languages)
                .filter(l => l && l.name);

            if (!languages.length) return '';

            let html = heading('Languages');

            languages.forEach(l => {
                html += `
                    <div style="
                        display:flex;
                        flex-wrap:wrap;
                        align-items:baseline;
                        justify-content:space-between;
                        gap:3px 8px;
                        margin-bottom:10px;
                        font-size:${fontSize + 1}px;
                        line-height:1.4;
                        color:${textColor};
                        ${wrap}
                    ">
                        <span style="
                            flex:1 1 75px;
                            ${wrap}
                        ">
                            ${esc(l.name)}
                        </span>

                        ${
                            l.level
                                ? `<span style="
                                    color:${mutedColor};
                                    font-size:${fontSize}px;
                                    ${wrap}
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
            const entries = arr(data.edu)
                .filter(e => e && e.school);

            if (!entries.length) return '';

            let html = heading('Education');

            entries.forEach(e => {
                html += `
                    <div style="
                        margin-bottom:16px;
                        color:${textColor};
                        ${wrap}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:4px 12px;
                            margin-bottom:4px;
                            ${wrap}
                        ">
                            <div style="
                                flex:1 1 170px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                line-height:1.35;
                                ${wrap}
                            ">
                                ${esc(e.school)}
                            </div>

                            ${
                                e.year
                                    ? `<div style="
                                        color:${mutedColor};
                                        font-size:${fontSize}px;
                                        ${wrap}
                                    ">${esc(e.year)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            e.course
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    line-height:1.45;
                                    color:#555D55;
                                    ${wrap}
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
            const entries = arr(data.work)
                .filter(w => w && w.title);

            if (!entries.length) return '';

            let html = heading('Experience');

            entries.forEach(w => {
                html += `
                    <div style="
                        margin-bottom:18px;
                        color:${textColor};
                        ${wrap}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:4px 12px;
                            margin-bottom:4px;
                            ${wrap}
                        ">
                            <div style="
                                flex:1 1 180px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                line-height:1.35;
                                ${wrap}
                            ">
                                ${esc(w.title)}
                            </div>

                            ${
                                w.duration
                                    ? `<div style="
                                        color:${mutedColor};
                                        font-size:${fontSize}px;
                                        ${wrap}
                                    ">${esc(w.duration)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            w.company
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    font-weight:600;
                                    color:${accent};
                                    margin-bottom:7px;
                                    ${wrap}
                                ">${esc(w.company)}</div>`
                                : ''
                        }
                `;

                if (w.desc) {
                    html += `
                        <div style="
                            font-size:${fontSize + 1}px;
                            line-height:1.5;
                            color:#505850;
                            ${wrap}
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
                                    ${wrap}
                                ">
                                    <span style="
                                        color:${accent};
                                        flex-shrink:0;
                                    ">•</span>

                                    <span style="${wrap}">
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
            const entries = arr(data.awards)
                .filter(a => a && a.name);

            if (!entries.length) return '';

            let html = heading('Achievements');

            entries.forEach(a => {
                html += `
                    <div style="
                        display:flex;
                        flex-wrap:wrap;
                        justify-content:space-between;
                        align-items:flex-start;
                        gap:4px 12px;
                        margin-bottom:12px;
                        color:${textColor};
                        ${wrap}
                    ">
                        <div style="
                            flex:1 1 180px;
                            font-size:${fontSize + 1}px;
                            line-height:1.4;
                            ${wrap}
                        ">
                            <div style="font-weight:700;">
                                ${esc(a.name)}
                            </div>

                            ${
                                a.issuer
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        margin-top:3px;
                                    ">${esc(a.issuer)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            a.year
                                ? `<div style="
                                    font-size:${fontSize}px;
                                    color:${mutedColor};
                                    ${wrap}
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
            const entries = arr(data.certifications)
                .filter(c => c && c.name);

            if (!entries.length) return '';

            let html = heading('Certifications');

            entries.forEach(c => {
                html += `
                    <div style="
                        margin-bottom:13px;
                        color:${textColor};
                        ${wrap}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:4px 10px;
                            ${wrap}
                        ">
                            <div style="
                                flex:1 1 160px;
                                font-size:${fontSize + 1}px;
                                font-weight:700;
                                line-height:1.4;
                                ${wrap}
                            ">
                                ${esc(c.name)}
                            </div>

                            ${
                                c.date
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        ${wrap}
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
                                    ${wrap}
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
            return arr(data.customSections)
                .map(sec => {
                    if (!sec) return '';

                    const entries = arr(sec.entries)
                        .filter(e => e && String(e).trim());

                    if (!entries.length) return '';

                    let html = heading(esc(sec.name));

                    entries.forEach(entry => {
                        html += `
                            <div style="
                                display:flex;
                                align-items:flex-start;
                                gap:8px;
                                font-size:${fontSize + 1}px;
                                line-height:1.5;
                                color:${textColor};
                                margin-bottom:6px;
                                ${wrap}
                            ">
                                <span style="
                                    color:${accent};
                                    flex-shrink:0;
                                ">•</span>

                                <span style="${wrap}">
                                    ${esc(entry)}
                                </span>
                            </div>
                        `;
                    });

                    return html;
                })
                .join('');
        };

        // ==========================================
        // SECTION RENDERER MAP
        // ==========================================

        const renderers = {
            'sec-languages': renderLanguages,
            'sec-edu': renderEducation,
            'sec-work': renderWork,
            'sec-awards': renderAwards,
            'sec-skills': renderSkills,
            'sec-cert': renderCertifications,
            'sec-custom': renderCustom
        };

        // ==========================================
        // HEADER BACKGROUND
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: 0,
            width: 794,
            html: `
                <div style="
                    width:794px;
                    height:132px;
                    background:${accent};
                "></div>
            `
        });

        // ==========================================
        // PHOTO
        // ==========================================

        if (data.photo) {
            buildImageElement({
                src: data.photo,
                left: 38,
                top: 20,
                width: 92,
                height: 92,
                borderRadius: '50%'
            });
        }

        // ==========================================
        // HEADER TEXT
        // ==========================================

        let header = `
            <div style="
                padding:0 38px 0 0;
                margin-top:29px;
                text-align:right;
                box-sizing:border-box;
                color:#FFFFFF;
                ${wrap}
            ">
                <div style="
                    font-family:'Playfair Display',serif;
                    font-size:${fontSize * 2.15}px;
                    font-weight:700;
                    text-transform:uppercase;
                    letter-spacing:1.5px;
                    line-height:1.2;
                    margin-bottom:6px;
                    color:#FFFFFF;
                    ${wrap}
                ">
                    ${esc(data.name)}
                </div>

                ${
                    data.jobtitle
                        ? `<div style="
                            font-size:${fontSize + 3}px;
                            color:#DCE3DA;
                            letter-spacing:0.4px;
                            ${wrap}
                        ">${esc(data.jobtitle)}</div>`
                        : ''
                }
            </div>
        `;

        buildHtmlElement({
            left: 150,
            top: 0,
            width: 644,
            html: header
        });

        // ==========================================
        // CONTACT STRIP
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: 132,
            width: 794,
            html: `
                <div style="
                    width:794px;
                    height:48px;
                    background:${accentSoft};
                "></div>
            `
        });

        const contacts = [
            data.email,
            data.phone,
            data.location
        ].filter(Boolean);

        let contactHTML = `
            <div style="
                display:flex;
                align-items:center;
                justify-content:center;
                flex-wrap:wrap;
                gap:8px 28px;
                min-height:48px;
                padding:8px 22px;
                box-sizing:border-box;
                font-size:${fontSize}px;
                line-height:1.4;
                color:${textColor};
                ${wrap}
            ">
        `;

        contacts.forEach((contact, index) => {
            contactHTML += `
                <div style="
                    display:flex;
                    align-items:flex-start;
                    gap:7px;
                    min-width:0;
                    max-width:100%;
                    ${wrap}
                ">
                    <span style="
                        color:${accent};
                        font-weight:bold;
                        flex-shrink:0;
                    ">
                        ${['@', '•', '⌖'][index] || '•'}
                    </span>

                    <span style="${wrap}">
                        ${esc(contact)}
                    </span>
                </div>
            `;
        });

        contactHTML += `</div>`;

        buildHtmlElement({
            left: 0,
            top: 132,
            width: 794,
            html: contactHTML
        });

        // ==========================================
        // BODY BACKGROUNDS
        // ==========================================

        const bodyTop = 180;

        buildHtmlElement({
            left: 0,
            top: bodyTop,
            width: 260,
            html: `
                <div style="
                    width:260px;
                    min-height:calc(1123px - ${bodyTop}px);
                    background:${sidebarBg};
                "></div>
            `
        });

        buildHtmlElement({
            left: 260,
            top: bodyTop,
            width: 534,
            html: `
                <div style="
                    width:534px;
                    min-height:calc(1123px - ${bodyTop}px);
                    background:#FFFFFF;
                "></div>
            `
        });

        // ==========================================
        // BODY DIVIDER
        // ==========================================

        buildHtmlElement({
            left: 259,
            top: bodyTop,
            width: 1,
            html: `
                <div style="
                    width:1px;
                    min-height:calc(1123px - ${bodyTop}px);
                    background:#D9DED8;
                "></div>
            `
        });

        // ==========================================
        // FIXED SUMMARY
        // ==========================================

        let mainHTML = `
            <div style="
                width:534px;
                padding:24px 34px 0;
                box-sizing:border-box;
                color:${textColor};
                ${wrap}
            ">
        `;

        if (data.summary) {
            mainHTML += heading('Profile');

            mainHTML += `
                <div style="
                    font-size:${fontSize + 1}px;
                    line-height:1.55;
                    color:#505850;
                    text-align:justify;
                    margin-bottom:24px;
                    ${wrap}
                ">
                    ${esc(data.summary)}
                </div>
            `;

            mainHTML += sectionDivider;
        }

        // ==========================================
        // BUILD SECTION COLUMNS
        // ==========================================

        let sidebarHTML = `
            <div style="
                width:260px;
                padding:25px 22px 28px;
                box-sizing:border-box;
                color:${textColor};
                ${wrap}
            ">
        `;

        const sidebarSections = [];
        const mainSections = [];

        order.forEach(id => {
            const renderer = renderers[id];

            if (!renderer) return;

            const html = renderer();

            if (!html) return;

            if (isSide(id)) {
                sidebarSections.push(html);
            } else {
                mainSections.push(html);
            }
        });

        sidebarHTML += sidebarSections.join(sectionDivider);
        sidebarHTML += `</div>`;

        mainHTML += mainSections.join(sectionDivider);
        mainHTML += `</div>`;

        // ==========================================
        // BUILD FINAL COLUMNS
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: bodyTop,
            width: 260,
            html: sidebarHTML
        });

        buildHtmlElement({
            left: 260,
            top: bodyTop,
            width: 534,
            html: mainHTML
        });
    }
});
