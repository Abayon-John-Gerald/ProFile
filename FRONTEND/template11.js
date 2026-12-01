
initResumeEditor({
    templateNum: 11,
    storageKey: 'profile_canvas_state_t11',

    renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        const accent = data.accentDark || '#243424';
        const accentLight = data.accentLight || '#A9BBA9';

        const textColor = '#303630';
        const mutedColor = '#747B74';

        const esc = value => String(value == null ? '' : value)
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
            'sec-edu',
            'sec-work',
            'sec-awards',
            'sec-cert',
            'sec-languages',
            'sec-skills',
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
        // COLUMN COLORS
        // ==========================================

        const palette = id => {
            if (isSide(id)) {
                return {
                    text: '#FFFFFF',
                    muted: '#D5DED5',
                    heading: '#FFFFFF',
                    line: 'rgba(255,255,255,0.35)',
                    bullet: accentLight
                };
            }

            return {
                text: textColor,
                muted: mutedColor,
                heading: accent,
                line: '#D9E0D8',
                bullet: accent
            };
        };

        // ==========================================
        // SECTION HEADINGS
        // ==========================================

        const heading = (title, id) => {
            const p = palette(id);

            if (isSide(id)) {
                return `
                    <div style="
                        font-size:${fontSize + 4}px;
                        font-weight:700;
                        color:${p.heading};
                        text-transform:uppercase;
                        letter-spacing:1px;
                        line-height:1.3;
                        padding-bottom:8px;
                        margin-bottom:14px;
                        border-bottom:1px solid ${p.line};
                        ${wrap}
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
                    margin-bottom:17px;
                    ${wrap}
                ">
                    <div style="
                        width:5px;
                        height:24px;
                        background:${accent};
                        border-radius:3px;
                        flex-shrink:0;
                    "></div>

                    <div style="
                        font-size:${fontSize + 5}px;
                        font-weight:700;
                        color:${p.heading};
                        letter-spacing:0.2px;
                        line-height:1.25;
                        ${wrap}
                    ">
                        ${title}
                    </div>
                </div>
            `;
        };

        // ==========================================
        // EDUCATION
        // ==========================================

        const renderEducation = () => {
            const entries = arr(data.edu)
                .filter(entry => entry && entry.school);

            if (!entries.length) return '';

            const p = palette('sec-edu');

            let html = heading('Education', 'sec-edu');

            entries.forEach(entry => {
                html += `
                    <div style="
                        margin-bottom:16px;
                        color:${p.text};
                        ${wrap}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:3px 10px;
                            margin-bottom:4px;
                            ${wrap}
                        ">
                            <div style="
                                flex:1 1 150px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                line-height:1.4;
                                ${wrap}
                            ">
                                ${esc(entry.school)}
                            </div>

                            ${
                                entry.year
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${p.muted};
                                        ${wrap}
                                    ">${esc(entry.year)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            entry.course
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    color:${p.muted};
                                    line-height:1.45;
                                    ${wrap}
                                ">${esc(entry.course)}</div>`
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
                .filter(entry => entry && entry.title);

            if (!entries.length) return '';

            const p = palette('sec-work');

            let html = heading('Work Experience', 'sec-work');

            entries.forEach(entry => {
                html += `
                    <div style="
                        margin-bottom:19px;
                        color:${p.text};
                        ${wrap}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:3px 10px;
                            margin-bottom:4px;
                            ${wrap}
                        ">
                            <div style="
                                flex:1 1 160px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                line-height:1.4;
                                ${wrap}
                            ">
                                ${esc(entry.title)}
                            </div>

                            ${
                                entry.duration
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${p.muted};
                                        ${wrap}
                                    ">${esc(entry.duration)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            entry.company
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    font-weight:600;
                                    color:${isSide('sec-work') ? p.muted : accent};
                                    margin-bottom:6px;
                                    ${wrap}
                                ">${esc(entry.company)}</div>`
                                : ''
                        }

                        ${
                            entry.desc
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    line-height:1.5;
                                    color:${p.text};
                                    ${wrap}
                                ">
                                    ${
                                        String(entry.desc)
                                            .split('\n')
                                            .filter(line => line.trim())
                                            .map(line => `
                                                <div style="
                                                    display:flex;
                                                    align-items:flex-start;
                                                    gap:8px;
                                                    margin-bottom:4px;
                                                    ${wrap}
                                                ">
                                                    <span style="
                                                        color:${p.bullet};
                                                        flex-shrink:0;
                                                    ">•</span>
                                                    <span style="${wrap}">
                                                        ${esc(line)}
                                                    </span>
                                                </div>
                                            `).join('')
                                    }
                                </div>`
                                : ''
                        }
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // LANGUAGES
        // ==========================================

        const renderLanguages = () => {
            const entries = arr(data.languages)
                .filter(entry => entry && entry.name);

            if (!entries.length) return '';

            const p = palette('sec-languages');

            let html = heading('Languages', 'sec-languages');

            entries.forEach(entry => {
                html += `
                    <div style="
                        display:flex;
                        flex-wrap:wrap;
                        justify-content:space-between;
                        align-items:baseline;
                        gap:4px 8px;
                        margin-bottom:10px;
                        font-size:${fontSize + 1}px;
                        line-height:1.4;
                        color:${p.text};
                        ${wrap}
                    ">
                        <span style="flex:1 1 75px;${wrap}">
                            ${esc(entry.name)}
                        </span>

                        ${
                            entry.level
                                ? `<span style="
                                    font-size:${fontSize}px;
                                    color:${p.muted};
                                    ${wrap}
                                ">${esc(entry.level)}</span>`
                                : ''
                        }
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // SKILLS
        // ==========================================

        const renderSkills = () => {
            const skills = String(data.skills || '')
                .split(',')
                .map(skill => skill.trim())
                .filter(Boolean);

            if (!skills.length) return '';

            const p = palette('sec-skills');

            let html = heading('Skills', 'sec-skills');

            skills.forEach(skill => {
                html += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:8px;
                        margin-bottom:8px;
                        font-size:${fontSize + 1}px;
                        line-height:1.45;
                        color:${p.text};
                        ${wrap}
                    ">
                        <span style="
                            color:${p.bullet};
                            flex-shrink:0;
                            font-weight:bold;
                        ">•</span>

                        <span style="${wrap}">
                            ${esc(skill)}
                        </span>
                    </div>
                `;
            });

            return html;
        };

        // ==========================================
        // AWARDS
        // ==========================================

        const renderAwards = () => {
            const entries = arr(data.awards)
                .filter(entry => entry && entry.name);

            if (!entries.length) return '';

            const p = palette('sec-awards');

            let html = heading(
                'Awards and Achievements',
                'sec-awards'
            );

            entries.forEach(entry => {
                html += `
                    <div style="
                        display:flex;
                        flex-wrap:wrap;
                        justify-content:space-between;
                        align-items:flex-start;
                        gap:4px 12px;
                        margin-bottom:13px;
                        color:${p.text};
                        ${wrap}
                    ">
                        <div style="
                            flex:1 1 170px;
                            font-size:${fontSize + 1}px;
                            line-height:1.4;
                            ${wrap}
                        ">
                            <div style="font-weight:700;">
                                ${esc(entry.name)}
                            </div>

                            ${
                                entry.issuer
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${p.muted};
                                        margin-top:3px;
                                    ">${esc(entry.issuer)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            entry.year
                                ? `<div style="
                                    font-size:${fontSize}px;
                                    color:${p.muted};
                                    ${wrap}
                                ">${esc(entry.year)}</div>`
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
                .filter(entry => entry && entry.name);

            if (!entries.length) return '';

            const p = palette('sec-cert');

            let html = heading('Certifications', 'sec-cert');

            entries.forEach(entry => {
                html += `
                    <div style="
                        margin-bottom:13px;
                        color:${p.text};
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
                                flex:1 1 150px;
                                font-size:${fontSize + 1}px;
                                font-weight:700;
                                line-height:1.4;
                                ${wrap}
                            ">
                                ${esc(entry.name)}
                            </div>

                            ${
                                entry.date
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${p.muted};
                                        ${wrap}
                                    ">${esc(entry.date)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            entry.org
                                ? `<div style="
                                    font-size:${fontSize}px;
                                    color:${p.muted};
                                    margin-top:3px;
                                    ${wrap}
                                ">${esc(entry.org)}</div>`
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
            const p = palette('sec-custom');

            return arr(data.customSections)
                .map(section => {
                    if (!section) return '';

                    const entries = arr(section.entries)
                        .filter(entry => entry && String(entry).trim());

                    if (!entries.length) return '';

                    let html = heading(
                        esc(section.name),
                        'sec-custom'
                    );

                    entries.forEach(entry => {
                        html += `
                            <div style="
                                display:flex;
                                align-items:flex-start;
                                gap:8px;
                                margin-bottom:7px;
                                font-size:${fontSize + 1}px;
                                line-height:1.45;
                                color:${p.text};
                                ${wrap}
                            ">
                                <span style="
                                    color:${p.bullet};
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
            'sec-edu': renderEducation,
            'sec-work': renderWork,
            'sec-awards': renderAwards,
            'sec-cert': renderCertifications,
            'sec-languages': renderLanguages,
            'sec-skills': renderSkills,
            'sec-custom': renderCustom
        };

        // ==========================================
        // BACKGROUNDS
        // ==========================================

        // Solid sidebar: sharp rectangular edges.
        buildHtmlElement({
            left: 0,
            top: 0,
            width: 280,
            html: `
                <div style="
                    width:280px;
                    min-min-height:1123px;
                    background:${accent};
                "></div>
            `
        });

        // White main column.
        buildHtmlElement({
            left: 280,
            top: 0,
            width: 514,
            html: `
                <div style="
                    width:514px;
                    min-min-height:1123px;
                    background:#FFFFFF;
                "></div>
            `
        });

        // ==========================================
        // TIMELINE DIVIDER
        // ==========================================

        // The line sits directly on the boundary between
        // the sidebar and the main column.
        buildHtmlElement({
            left: 270,
            top: 255,
            width: 20,
            html: `
                <div style="
                    position:relative;
                    width:20px;
                    height:820px;
                    overflow:visible;
                ">
                    <div style="
                        position:absolute;
                        left:9px;
                        top:0;
                        width:2px;
                        height:100%;
                        background:${accentLight};
                    "></div>

                    <div style="
                        position:absolute;
                        left:5px;
                        top:0;
                        width:10px;
                        height:100%;
                        background:linear-gradient(
                            to bottom,
                            rgba(255,255,255,0),
                            rgba(255,255,255,0.08) 12%,
                            rgba(255,255,255,0.08) 88%,
                            rgba(255,255,255,0)
                        );
                    "></div>

                    ${[35, 205, 405, 605, 790].map(position => `
                        <div style="
                            position:absolute;
                            left:3px;
                            top:${position}px;
                            width:14px;
                            height:14px;
                            border-radius:50%;
                            background:${accent};
                            border:3px solid ${accentLight};
                            box-sizing:border-box;
                            box-shadow:0 0 0 3px #FFFFFF;
                        "></div>
                    `).join('')}
                </div>
            `
        });

        // ==========================================
        // PROFILE PHOTO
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

            // Thin photo frame.
            buildHtmlElement({
                left: 36,
                top: 36,
                width: 208,
                html: `
                    <div style="
                        width:208px;
                        height:208px;
                        border:2px solid rgba(255,255,255,0.65);
                        border-radius:50%;
                        box-sizing:border-box;
                    "></div>
                `
            });
        }

        // ==========================================
        // FIXED NAME AND JOB TITLE
        // ==========================================

        const header = `
            <div style="
                width:514px;
                box-sizing:border-box;
                padding:0 36px 0 24px;
                margin-top:35px;
                text-align:right;
                color:${textColor};
                ${wrap}
            ">
                <div style="
                    font-family:'Playfair Display',serif;
                    font-size:${fontSize * 2.2}px;
                    font-weight:700;
                    text-transform:uppercase;
                    letter-spacing:1.2px;
                    line-height:1.18;
                    margin-bottom:8px;
                    color:${accent};
                    ${wrap}
                ">
                    ${esc(data.name)}
                </div>

                ${
                    data.jobtitle
                        ? `<div style="
                            font-size:${fontSize + 3}px;
                            color:${mutedColor};
                            letter-spacing:0.5px;
                            line-height:1.4;
                            ${wrap}
                        ">${esc(data.jobtitle)}</div>`
                        : ''
                }
            </div>
        `;

        buildHtmlElement({
            left: 280,
            top: 0,
            width: 514,
            html: header
        });

        // ==========================================
        // FIXED CONTACT INFORMATION
        // ==========================================

        const contactItems = [
            { value: data.email, symbol: '@' },
            { value: data.phone, symbol: '•' },
            { value: data.location || data.address, symbol: '⌖' }
        ].filter(item => item.value);

        let side = `
            <div style="
                width:280px;
                padding:0 26px;
                box-sizing:border-box;
                color:#FFFFFF;
                ${wrap}
            ">
                <div style="
                    margin-top:262px;
                    margin-bottom:29px;
                    ${wrap}
                ">
        `;

        contactItems.forEach(item => {
            side += `
                <div style="
                    display:flex;
                    align-items:flex-start;
                    gap:10px;
                    margin-bottom:14px;
                    ${wrap}
                ">
                    <div style="
                        width:29px;
                        height:29px;
                        border:1px solid rgba(255,255,255,0.65);
                        border-radius:50%;
                        flex:0 0 29px;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        color:#FFFFFF;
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
                        color:#FFFFFF;
                        margin-top:5px;
                        ${wrap}
                    ">
                        ${esc(item.value)}
                    </div>
                </div>
            `;
        });

        side += `</div>`;

        // ==========================================
        // DISTRIBUTE MOVABLE SECTIONS
        // ==========================================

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

        // ==========================================
        // SIDEBAR CONTENT
        // ==========================================

        side += sidebarSections.map((html, index) => `
            <div style="
                margin-bottom:${index === sidebarSections.length - 1 ? 0 : 25}px;
                ${wrap}
            ">
                ${html}
            </div>
        `).join('');

        side += `</div>`;

        buildHtmlElement({
            left: 0,
            top: 0,
            width: 280,
            html: side
        });

        // ==========================================
        // MAIN BODY
        // ==========================================

        let main = `
            <div style="
                width:514px;
                padding:0 34px 28px 30px;
                box-sizing:border-box;
                color:${textColor};
                ${wrap}
            ">
                <div style="
                    margin-top:23px;
                    ${wrap}
                ">
        `;

        // Summary remains fixed and non-draggable.
        if (data.summary) {
            main += `
                <div style="
                    font-size:${fontSize + 1}px;
                    line-height:1.55;
                    color:#505850;
                    margin-bottom:23px;
                    ${wrap}
                ">
                    ${esc(data.summary)}
                </div>

                <div style="
                    height:1px;
                    background:#D9E0D8;
                    margin-bottom:22px;
                "></div>
            `;
        }

        main += mainSections.map((html, index) => `
            <div style="
                margin-bottom:${index === mainSections.length - 1 ? 0 : 25}px;
                ${wrap}
            ">
                ${html}
            </div>
        `).join('');

        main += `
                </div>
            </div>
        `;

        buildHtmlElement({
            left: 280,
            top: 214,
            width: 514,
            html: main
        });
    }
});
