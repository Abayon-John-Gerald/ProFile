
initResumeEditor({
    templateNum: 12,
    storageKey: 'profile_canvas_state_t12',

    renderFromFormData({ data, buildHtmlElement }) {
        const fontSize = Math.min(
            Math.max(parseFloat(data.fontSize) || 12, 9),
            15
        );

        // ==========================================
        // THEME
        // ==========================================

        const accent = data.accentDark || '#4A3B32';
        const accentSoft = '#9C826E';
        const accentPale = '#F3EFEB';

        const textColor = '#34302D';
        const mutedColor = '#81766F';
        const lineColor = '#DED7D1';

        const PAGE_WIDTH = 794;
        const CONTENT_LEFT = 50;
        const CONTENT_WIDTH = 694;

        const LINE_HEIGHT = 1.45;

        const esc = value => String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        const arr = value => Array.isArray(value) ? value : [];

        const wrap = `
            min-width:0;
            box-sizing:border-box;
            overflow-wrap:anywhere;
            word-wrap:break-word;
            word-break:break-word;
        `;

        // ==========================================
        // SECTION ORDER
        // ==========================================

        const defaultOrder = [
            'sec-skills',
            'sec-languages',
            'sec-work',
            'sec-edu',
            'sec-awards',
            'sec-cert',
            'sec-custom'
        ];

        const validSections = new Set(defaultOrder);

        const savedOrder = Array.isArray(data.sectionOrder)
            ? data.sectionOrder
            : [];

        const order = [
            ...new Set(
                savedOrder.filter(id => validSections.has(id))
            ),
            ...defaultOrder.filter(id => !savedOrder.includes(id))
        ];

        // ==========================================
        // DATA
        // ==========================================

        const skills = String(data.skills || '')
            .split(',')
            .map(skill => skill.trim())
            .filter(Boolean);

        const languages = arr(data.languages)
            .filter(entry => entry && entry.name);

        const work = arr(data.work)
            .filter(entry => entry && entry.title);

        const education = arr(data.edu)
            .filter(entry => entry && entry.school);

        const awards = arr(data.awards)
            .filter(entry => entry && entry.name);

        const certifications = arr(data.certifications)
            .filter(entry => entry && entry.name);

        const customSections = arr(data.customSections)
            .filter(section => section);

        // ==========================================
        // HEIGHT ESTIMATION HELPERS
        // ==========================================

        const charsFor = (width, size) =>
            Math.max(12, Math.floor(width / (size * 0.53)));

        const estimateLines = (value, width, size) => {
            const content = String(value || '');

            if (!content.trim()) return 0;

            return content.split('\n').reduce((total, line) => {
                return total + Math.max(
                    1,
                    Math.ceil(line.length / charsFor(width, size))
                );
            }, 0);
        };

        const estimateTextHeight = (
            value,
            width,
            size,
            lineHeight = LINE_HEIGHT
        ) => {
            return estimateLines(value, width, size) * size * lineHeight;
        };

        // ==========================================
        // REUSABLE DESIGN ELEMENTS
        // ==========================================

        const sectionHeading = title => `
            <div style="
                display:flex;
                align-items:center;
                gap:12px;
                margin-bottom:17px;
                ${wrap}
            ">
                <div style="
                    width:4px;
                    height:24px;
                    background:${accent};
                    flex-shrink:0;
                "></div>

                <div style="
                    font-family:'Playfair Display',serif;
                    font-size:${fontSize + 7}px;
                    font-weight:700;
                    color:${accent};
                    line-height:1.25;
                    ${wrap}
                ">
                    ${title}
                </div>

                <div style="
                    height:1px;
                    flex:1;
                    min-width:15px;
                    background:${lineColor};
                    margin-left:5px;
                "></div>
            </div>
        `;

        const divider = `
            <div style="
                width:100%;
                height:1px;
                background:${lineColor};
            "></div>
        `;

        // ==========================================
        // HEADER
        // ==========================================

        buildHtmlElement({
            left: 0,
            top: 0,
            width: PAGE_WIDTH,
            html: `
                <div style="
                    width:${PAGE_WIDTH}px;
                    height:9px;
                    background:${accent};
                "></div>
            `
        });

        buildHtmlElement({
            left: CONTENT_LEFT,
            top: 29,
            width: CONTENT_WIDTH,
            html: `
                <div style="
                    width:${CONTENT_WIDTH}px;
                    box-sizing:border-box;
                    ${wrap}
                ">
                    <div style="
                        font-family:'Playfair Display',serif;
                        font-size:${fontSize * 2.5}px;
                        font-weight:700;
                        line-height:1.12;
                        letter-spacing:0.4px;
                        color:${accent};
                        margin-bottom:8px;
                        ${wrap}
                    ">
                        ${esc(data.name)}
                    </div>

                    ${
                        data.jobtitle
                            ? `<div style="
                                font-size:${fontSize + 3}px;
                                font-weight:500;
                                letter-spacing:1.1px;
                                text-transform:uppercase;
                                color:${mutedColor};
                                line-height:1.4;
                                ${wrap}
                            ">${esc(data.jobtitle)}</div>`
                            : ''
                    }
                </div>
            `
        });

        // ==========================================
        // CONTACT STRIP
        // ==========================================

        const contactItems = [
            data.email,
            data.phone,
            data.location || data.address
        ].filter(value => value);

        const contactTop = 119;
        const contactHeight = contactItems.length > 3 ? 60 : 48;

        buildHtmlElement({
            left: 0,
            top: contactTop,
            width: PAGE_WIDTH,
            html: `
                <div style="
                    width:${PAGE_WIDTH}px;
                    min-height:${contactHeight}px;
                    background:${accentPale};
                    display:flex;
                    flex-wrap:wrap;
                    align-items:center;
                    justify-content:center;
                    gap:8px 30px;
                    padding:10px 35px;
                    box-sizing:border-box;
                    color:${textColor};
                    font-size:${fontSize}px;
                    line-height:1.5;
                ">
                    ${contactItems.map((item, index) => `
                        <div style="
                            display:flex;
                            align-items:center;
                            gap:8px;
                            ${wrap}
                        ">
                            <span style="
                                color:${accentSoft};
                                font-size:${fontSize + 2}px;
                                font-weight:bold;
                            ">${['✉', '☎', '⌖'][index] || '•'}</span>

                            <span style="${wrap}">
                                ${esc(item)}
                            </span>
                        </div>
                    `).join('')}
                </div>
            `
        });

        // ==========================================
        // SUMMARY
        // ==========================================

        let y = contactTop + contactHeight + 27;

        if (data.summary) {
            const summaryHeight = estimateTextHeight(
                data.summary,
                CONTENT_WIDTH - 38,
                fontSize + 1,
                1.55
            );

            buildHtmlElement({
                left: CONTENT_LEFT,
                top: y,
                width: CONTENT_WIDTH,
                html: `
                    <div style="
                        width:${CONTENT_WIDTH}px;
                        padding:16px 19px;
                        background:${accentPale};
                        border-left:3px solid ${accentSoft};
                        box-sizing:border-box;
                        color:${textColor};
                        font-size:${fontSize + 1}px;
                        line-height:1.55;
                        ${wrap}
                    ">
                        ${esc(data.summary)}
                    </div>
                `
            });

            y += Math.ceil(summaryHeight + 35) + 22;
        }

        // ==========================================
        // SKILLS
        // ==========================================

        const renderSkills = () => {
            if (!skills.length) return null;

            const gap = 9;
            const horizontalPadding = 22;
            const availableWidth = CONTENT_WIDTH - 38;

            let rows = 1;
            let currentWidth = 0;

            skills.forEach(skill => {
                const estimatedWidth =
                    Math.max(42, skill.length * (fontSize * 0.58)) +
                    horizontalPadding;

                if (
                    currentWidth > 0 &&
                    currentWidth + estimatedWidth > availableWidth
                ) {
                    rows++;
                    currentWidth = 0;
                }

                currentWidth += estimatedWidth + gap;
            });

            const height = 17 + 27 + rows * 34;

            const html = `
                ${sectionHeading('Skills')}

                <div style="
                    display:flex;
                    flex-wrap:wrap;
                    gap:9px;
                    ${wrap}
                ">
                    ${skills.map(skill => `
                        <div style="
                            padding:7px 13px;
                            background:${accentPale};
                            border:1px solid ${lineColor};
                            color:${accent};
                            font-size:${fontSize}px;
                            line-height:1.3;
                            border-radius:3px;
                            ${wrap}
                        ">
                            ${esc(skill)}
                        </div>
                    `).join('')}
                </div>
            `;

            return { html, height };
        };

        // ==========================================
        // LANGUAGES
        // ==========================================

        const renderLanguages = () => {
            if (!languages.length) return null;

            const html = `
                ${sectionHeading('Languages')}

                <div style="
                    display:grid;
                    grid-template-columns:repeat(2, minmax(0, 1fr));
                    column-gap:30px;
                    row-gap:11px;
                    ${wrap}
                ">
                    ${languages.map(language => `
                        <div style="
                            display:flex;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:8px;
                            border-bottom:1px solid ${lineColor};
                            padding-bottom:7px;
                            font-size:${fontSize + 1}px;
                            color:${textColor};
                            ${wrap}
                        ">
                            <span style="${wrap}">
                                ${esc(language.name)}
                            </span>

                            ${
                                language.level
                                    ? `<span style="
                                        color:${mutedColor};
                                        font-size:${fontSize - 1}px;
                                        text-align:right;
                                        ${wrap}
                                    ">${esc(language.level)}</span>`
                                    : ''
                            }
                        </div>
                    `).join('')}
                </div>
            `;

            const rows = Math.ceil(languages.length / 2);
            const height = 17 + 27 + rows * (fontSize + 19);

            return { html, height };
        };

        // ==========================================
        // WORK EXPERIENCE
        // ==========================================

        const renderWork = () => {
            if (!work.length) return null;

            let html = sectionHeading('Work Experience');

            let height = 45;

            work.forEach(entry => {
                const description = entry.desc || '';

                const titleHeight = estimateTextHeight(
                    entry.title,
                    450,
                    fontSize + 2
                );

                const companyHeight = estimateTextHeight(
                    entry.company,
                    CONTENT_WIDTH - 20,
                    fontSize
                );

                const descriptionHeight = estimateTextHeight(
                    description,
                    CONTENT_WIDTH - 25,
                    fontSize + 1,
                    1.5
                );

                html += `
                    <div style="
                        display:flex;
                        gap:15px;
                        margin-bottom:20px;
                        ${wrap}
                    ">
                        <div style="
                            width:3px;
                            background:${accentSoft};
                            flex-shrink:0;
                            margin:3px 0;
                        "></div>

                        <div style="
                            flex:1;
                            min-width:0;
                            ${wrap}
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                align-items:baseline;
                                gap:4px 15px;
                                margin-bottom:4px;
                                ${wrap}
                            ">
                                <div style="
                                    font-size:${fontSize + 2}px;
                                    font-weight:700;
                                    color:${textColor};
                                    line-height:1.4;
                                    flex:1 1 200px;
                                    ${wrap}
                                ">
                                    ${esc(entry.title)}
                                </div>

                                ${
                                    entry.duration
                                        ? `<div style="
                                            font-size:${fontSize}px;
                                            color:${mutedColor};
                                            white-space:nowrap;
                                            ${wrap}
                                        ">${esc(entry.duration)}</div>`
                                        : ''
                                }
                            </div>

                            ${
                                entry.company
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${accentSoft};
                                        font-weight:600;
                                        margin-bottom:7px;
                                        ${wrap}
                                    ">${esc(entry.company)}</div>`
                                    : ''
                            }

                            ${
                                description
                                    ? `<div style="
                                        font-size:${fontSize + 1}px;
                                        color:${textColor};
                                        line-height:1.5;
                                        white-space:pre-line;
                                        ${wrap}
                                    ">${esc(description)}</div>`
                                    : ''
                            }
                        </div>
                    </div>
                `;

                height += Math.max(
                    fontSize + 2,
                    titleHeight
                ) + companyHeight + descriptionHeight + 38;
            });

            return { html, height };
        };

        // ==========================================
        // EDUCATION
        // ==========================================

        const renderEducation = () => {
            if (!education.length) return null;

            let html = sectionHeading('Education');
            let height = 45;

            education.forEach(entry => {
                const schoolHeight = estimateTextHeight(
                    entry.school,
                    470,
                    fontSize + 2
                );

                const courseHeight = estimateTextHeight(
                    entry.course,
                    CONTENT_WIDTH - 20,
                    fontSize + 1
                );

                html += `
                    <div style="
                        margin-bottom:17px;
                        ${wrap}
                    ">
                        <div style="
                            display:flex;
                            flex-wrap:wrap;
                            justify-content:space-between;
                            align-items:baseline;
                            gap:4px 15px;
                            margin-bottom:4px;
                            ${wrap}
                        ">
                            <div style="
                                flex:1 1 250px;
                                font-size:${fontSize + 2}px;
                                font-weight:700;
                                color:${textColor};
                                line-height:1.4;
                                ${wrap}
                            ">
                                ${esc(entry.school)}
                            </div>

                            ${
                                entry.year
                                    ? `<div style="
                                        color:${mutedColor};
                                        font-size:${fontSize}px;
                                        white-space:nowrap;
                                        ${wrap}
                                    ">${esc(entry.year)}</div>`
                                    : ''
                            }
                        </div>

                        ${
                            entry.course
                                ? `<div style="
                                    font-size:${fontSize + 1}px;
                                    color:${mutedColor};
                                    line-height:1.45;
                                    ${wrap}
                                ">${esc(entry.course)}</div>`
                                : ''
                        }
                    </div>
                `;

                height += schoolHeight + courseHeight + 26;
            });

            return { html, height };
        };

        // ==========================================
        // AWARDS
        // ==========================================

        const renderAwards = () => {
            if (!awards.length) return null;

            let html = sectionHeading('Awards & Achievements');
            let height = 45;

            awards.forEach(entry => {
                const nameHeight = estimateTextHeight(
                    entry.name,
                    CONTENT_WIDTH - 20,
                    fontSize + 1
                );

                html += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:12px;
                        margin-bottom:13px;
                        ${wrap}
                    ">
                        <div style="
                            width:7px;
                            height:7px;
                            background:${accentSoft};
                            border-radius:50%;
                            margin-top:7px;
                            flex-shrink:0;
                        "></div>

                        <div style="
                            flex:1;
                            min-width:0;
                            ${wrap}
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                gap:4px 12px;
                                font-size:${fontSize + 1}px;
                                color:${textColor};
                                font-weight:700;
                                ${wrap}
                            ">
                                <span style="flex:1 1 220px;${wrap}">
                                    ${esc(entry.name)}
                                </span>

                                ${
                                    entry.year
                                        ? `<span style="
                                            font-size:${fontSize}px;
                                            color:${mutedColor};
                                            font-weight:400;
                                            ${wrap}
                                        ">${esc(entry.year)}</span>`
                                        : ''
                                }
                            </div>

                            ${
                                entry.issuer
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        margin-top:3px;
                                        ${wrap}
                                    ">${esc(entry.issuer)}</div>`
                                    : ''
                            }
                        </div>
                    </div>
                `;

                height += nameHeight +
                    (entry.issuer ? fontSize * LINE_HEIGHT : 0) +
                    24;
            });

            return { html, height };
        };

        // ==========================================
        // CERTIFICATIONS
        // ==========================================

        const renderCertifications = () => {
            if (!certifications.length) return null;

            let html = sectionHeading('Certifications');
            let height = 45;

            certifications.forEach(entry => {
                const nameHeight = estimateTextHeight(
                    entry.name,
                    CONTENT_WIDTH - 20,
                    fontSize + 1
                );

                html += `
                    <div style="
                        display:flex;
                        align-items:flex-start;
                        gap:12px;
                        margin-bottom:13px;
                        ${wrap}
                    ">
                        <div style="
                            width:7px;
                            height:7px;
                            background:${accentSoft};
                            border-radius:50%;
                            margin-top:7px;
                            flex-shrink:0;
                        "></div>

                        <div style="
                            flex:1;
                            min-width:0;
                            ${wrap}
                        ">
                            <div style="
                                display:flex;
                                flex-wrap:wrap;
                                justify-content:space-between;
                                gap:4px 12px;
                                font-size:${fontSize + 1}px;
                                color:${textColor};
                                ${wrap}
                            ">
                                <span style="
                                    flex:1 1 220px;
                                    font-weight:700;
                                    ${wrap}
                                ">
                                    ${esc(entry.name)}
                                </span>

                                ${
                                    entry.date
                                        ? `<span style="
                                            color:${mutedColor};
                                            font-size:${fontSize}px;
                                            ${wrap}
                                        ">${esc(entry.date)}</span>`
                                        : ''
                                }
                            </div>

                            ${
                                entry.org
                                    ? `<div style="
                                        font-size:${fontSize}px;
                                        color:${mutedColor};
                                        margin-top:3px;
                                        ${wrap}
                                    ">${esc(entry.org)}</div>`
                                    : ''
                            }
                        </div>
                    </div>
                `;

                height += nameHeight +
                    (entry.org ? fontSize * LINE_HEIGHT : 0) +
                    24;
            });

            return { html, height };
        };

        // ==========================================
        // CUSTOM SECTIONS
        // ==========================================

        const renderCustom = () => {
            const valid = customSections.filter(section =>
                section.name &&
                arr(section.entries).some(entry =>
                    entry && String(entry).trim()
                )
            );

            if (!valid.length) return null;

            let html = '';
            let height = 0;

            valid.forEach(section => {
                const entries = arr(section.entries)
                    .filter(entry => entry && String(entry).trim());

                html += sectionHeading(esc(section.name));

                height += 45;

                entries.forEach(entry => {
                    html += `
                        <div style="
                            display:flex;
                            align-items:flex-start;
                            gap:12px;
                            margin-bottom:9px;
                            font-size:${fontSize + 1}px;
                            line-height:1.5;
                            color:${textColor};
                            ${wrap}
                        ">
                            <span style="
                                color:${accentSoft};
                                flex-shrink:0;
                            ">•</span>

                            <span style="${wrap}">
                                ${esc(entry)}
                            </span>
                        </div>
                    `;

                    height += estimateTextHeight(
                        entry,
                        CONTENT_WIDTH - 25,
                        fontSize + 1,
                        1.5
                    ) + 12;
                });

                height += 12;
            });

            return { html, height };
        };

        // ==========================================
        // SECTION RENDERER MAP
        // ==========================================

        const renderers = {
            'sec-skills': renderSkills,
            'sec-languages': renderLanguages,
            'sec-work': renderWork,
            'sec-edu': renderEducation,
            'sec-awards': renderAwards,
            'sec-cert': renderCertifications,
            'sec-custom': renderCustom
        };

        // ==========================================
        // RENDER ORDERED SECTIONS
        // ==========================================

        order.forEach(id => {
            const renderer = renderers[id];

            if (!renderer) return;

            const result = renderer();

            if (!result || !result.html) return;

            buildHtmlElement({
                left: CONTENT_LEFT,
                top: y,
                width: CONTENT_WIDTH,
                html: `
                    <div style="
                        width:${CONTENT_WIDTH}px;
                        ${wrap}
                    ">
                        ${result.html}
                    </div>
                `
            });

            y += Math.ceil(result.height) + 20;
        });
    }
});
