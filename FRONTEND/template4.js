initResumeEditor({
  templateNum: 4,
  storageKey: 'profile_canvas_state_t4',

  renderFromFormData({ data, buildHtmlElement }) {
    const fontSize = parseFloat(data.fontSize) || 12;
    const K = +(1.4 * fontSize / 12).toFixed(3);
    const fs = n => +(n * K).toFixed(2);   // every small font goes through here so it follows the Size slider
    const Z = ``;;

    const accentDark = data.accentDark || localStorage.getItem('profile_accent_dark') || '#EDEAE3';
    const accentLight = data.accentLight || localStorage.getItem('profile_accent_light') || '#8FB89A';

    const isLight = accentDark === '#EDEAE3' || accentDark === '#F0EDE5';

    const cText = isLight ? '#7A776E' : '#ccc';
    const cLabel = isLight ? '#2B3A2E' : '#fff';
    const cStrong = isLight ? '#1A1A18' : '#fff';
    const cBorder = isLight ? '#D4CFC4' : '#555';

    const esc = v => String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // SECTION ORDER AND COLUMN ASSIGNMENTS

    const orderDefaults = [
      'sec-personal',
      'sec-work',
      'sec-edu',
      'sec-cert',
      'sec-awards',
      'sec-languages',
      'sec-skills',
      'sec-summary',
      'sec-custom'
    ];

    const defaultColumns = {
      'sec-personal': 'side',
      'sec-work': 'main',
      'sec-edu': 'side',
      'sec-cert': 'side',
      'sec-awards': 'main',
      'sec-languages': 'side',
      'sec-skills': 'side',
      'sec-custom': 'main'
    };

    const columns = {
      ...defaultColumns,
      ...(data.sectionColumns || {})
    };

    // Get colors based on the section's CURRENT column.
    const getSectionColors = id => {
      const isSide = columns[id] === 'side';

      return {
        text: isSide ? cText : '#555',
        label: isSide ? cLabel : '#2B3A2E',
        strong: isSide ? cStrong : '#1A1A18',
        border: isSide ? cBorder : '#D4CFC4'
      };
    };

    const sideHead = (t, top = true, colors = null) => {
      const palette = colors || {
        label: cLabel,
        border: cBorder
      };

      return `
        <div style="
          font-size:${fs(7)}px;
          font-weight:700;
          color:${palette.label};
          letter-spacing:0.12em;
          text-transform:uppercase;
          border-bottom:1px solid ${palette.border};
          padding-bottom:2px;
          margin-bottom:6px;
          ${top ? 'margin-top:8px;' : ''}
        ">
          ${t}
        </div>`;
    };

    const mainHead = t => `
      <div style="
        font-size:${fs(8)}px;
        font-weight:700;
        letter-spacing:0.1em;
        text-transform:uppercase;
        color:#2B3A2E;
        border-bottom:1.5px solid ${accentLight};
        padding-bottom:2px;
        margin-bottom:6px;
        margin-top:10px;
      ">
        ${t}
      </div>`;

    const sectionHtml = {};

    // ==========================================
    // CONTACT
    // ==========================================

    const contactColors = getSectionColors('sec-personal');
    const contact = [];

    if (data.email) {
      contact.push(`<div style="margin-bottom:3px;">📧 ${esc(data.email)}</div>`);
    }

    if (data.phone) {
      contact.push(`<div style="margin-bottom:3px;">📞 ${esc(data.phone)}</div>`);
    }

    if (data.location) {
      contact.push(`<div style="margin-bottom:3px;">📍 ${esc(data.location)}</div>`);
    }

    if (contact.length) {
      sectionHtml['sec-personal'] = `
        <div style="${Z}">
          ${sideHead('Contact', true, contactColors)}
          <div style="
            font-size:${fs(8)}px;
            color:${contactColors.text};
            line-height:1.7;
            overflow-wrap:anywhere;
            word-break:break-word;
          ">
            ${contact.join('')}
          </div>
        </div>`;
    }

    // ==========================================
    // EDUCATION
    // ==========================================

    const eduColors = getSectionColors('sec-edu');
    const eduList = (data.edu || []).filter(e => e.school || e.course);

    if (eduList.length) {
      const items = eduList.map(e => `
        ${e.year ? `
          <div style="font-size:${fs(7)}px;color:${eduColors.text};margin-bottom:1px;">
            ${esc(e.year)}
          </div>` : ''}

        ${e.course ? `
          <div style="font-weight:600;color:${eduColors.strong};">
            ${esc(e.course)}
          </div>` : ''}

        ${e.school ? `
          <div style="font-style:italic;color:${eduColors.text};">
            ${esc(e.school)}
          </div>` : ''}

        <div style="margin-bottom:6px;"></div>
      `).join('');

      sectionHtml['sec-edu'] = `
        <div style="${Z}">
          ${sideHead('Education', false, eduColors)}
          <div style="
            font-size:${fs(8)}px;
            color:${eduColors.text};
            margin-bottom:8px;
          ">
            ${items}
          </div>
        </div>`;
    }

    // ==========================================
    // SKILLS
    // ==========================================

    const skillColors = getSectionColors('sec-skills');

    const skillList = (data.skills || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    if (skillList.length) {
      const items = skillList.map(s => `
        <div style="
          display:flex;
          align-items:center;
          gap:4px;
          margin-bottom:3px;
        ">
          <span style="color:${accentLight};">•</span>
          <span style="color:${skillColors.text};">${esc(s)}</span>
        </div>
      `).join('');

      sectionHtml['sec-skills'] = `
        <div style="${Z}">
          ${sideHead('Skills', true, skillColors)}
          <div style="
            font-size:${fs(8)}px;
            color:${skillColors.text};
            line-height:1.6;
          ">
            ${items}
          </div>
        </div>`;
    }

    // ==========================================
    // LANGUAGES
    // ==========================================

    const langColors = getSectionColors('sec-languages');

    const langList = (data.languages || []).filter(l => l.name);

    if (langList.length) {
      const items = langList.map(l => `
        <div style="margin-bottom:3px;">
          <span style="
            color:${langColors.strong};
            font-weight:600;
          ">
            ${esc(l.name)}
          </span>

          ${l.level ? `
            <span style="font-size:${fs(7)}px;color:${langColors.text};">
              (${esc(l.level)})
            </span>` : ''}
        </div>
      `).join('');

      sectionHtml['sec-languages'] = `
        <div style="${Z}">
          ${sideHead('Languages', true, langColors)}
          <div style="
            font-size:${fs(8)}px;
            color:${langColors.text};
          ">
            ${items}
          </div>
        </div>`;
    }

    // ==========================================
    // CERTIFICATIONS
    // ==========================================

    const certColors = getSectionColors('sec-cert');

    const certList = (data.certifications || [])
      .filter(c => c.name || c.org);

    if (certList.length) {
      const items = certList.map(c => `
        <div style="margin-bottom:5px;">
          ${c.name ? `
            <div style="
              font-weight:600;
              color:${certColors.strong};
            ">
              ${esc(c.name)}
            </div>` : ''}

          ${c.org ? `
            <div style="
              font-style:italic;
              color:${certColors.text};
            ">
              ${esc(c.org)}
            </div>` : ''}

          ${c.date ? `
            <div style="
              font-size:${fs(7)}px;
              color:${certColors.text};
            ">
              ${esc(c.date)}
            </div>` : ''}
        </div>
      `).join('');

      sectionHtml['sec-cert'] = `
        <div style="${Z}">
          ${sideHead('Certifications', true, certColors)}
          <div style="
            font-size:${fs(8)}px;
            color:${certColors.text};
          ">
            ${items}
          </div>
        </div>`;
    }

    // ==========================================
    // WORK EXPERIENCE
    // ==========================================

    const jobs = (data.work || []).filter(j => j.title || j.company);

    if (jobs.length) {
      const items = jobs.map(j => `
        <div style="
          display:flex;
          gap:6px;
          margin-bottom:8px;
          align-items:flex-start;
        ">
          <div style="
            flex-shrink:0;
            width:7px;
            height:7px;
            border-radius:50%;
            background:#2B3A2E;
            border:1.5px solid ${accentLight};
            margin-top:3px;
          "></div>

          <div style="flex:1;">
            <div style="
              display:flex;
              justify-content:space-between;
              align-items:baseline;
            ">
              <b style="font-size:${fs(9)}px;color:#1A1A18;">
                ${esc(j.title)}
              </b>

              ${j.duration ? `
                <span style="
                  font-size:${fs(7)}px;
                  color:#7A776E;
                  white-space:nowrap;
                ">
                  ${esc(j.duration)}
                </span>` : ''}
            </div>

            ${j.company ? `
              <div style="
                font-size:${fs(8)}px;
                color:#555;
                font-style:italic;
                margin-bottom:1px;
              ">
                ${esc(j.company)}
              </div>` : ''}

            ${j.desc ? `
              <div style="
                font-size:${fs(8)}px;
                color:#444;
                line-height:1.4;
              ">
                ${esc(j.desc)}
              </div>` : ''}
          </div>
        </div>
      `).join('');

      sectionHtml['sec-work'] = `
        <div style="${Z}">
          ${mainHead('Work Experience')}
          <div style="font-size:${fs(9)}px;color:#1A1A18;">
            ${items}
          </div>
        </div>`;
    }

    // ==========================================
    // AWARDS AND ACHIEVEMENTS
    // ==========================================

    const awards = (data.awards || []).filter(a => a.name || a.issuer);

    if (awards.length) {
      const items = awards.map(a => `
        <div style="
          background:#F7F5F0;
          padding:6px 8px;
          border-left:2.5px solid ${accentLight};
        ">
          ${a.year ? `
            <div style="font-size:${fs(7)}px;color:#7A776E;">
              ${esc(a.year)}
            </div>` : ''}

          <div style="
            font-weight:600;
            font-size:${fs(8)}px;
            color:#1A1A18;
          ">
            ${esc(a.name)}
          </div>

          ${a.issuer ? `
            <div style="font-size:${fs(7)}px;color:#555;">
              ${esc(a.issuer)}
            </div>` : ''}
        </div>
      `).join('');

      sectionHtml['sec-awards'] = `
        <div style="${Z}">
          ${mainHead('Awards &amp; Achievements')}
          <div style="
            font-size:${fs(9)}px;
            color:#1A1A18;
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:6px;
          ">
            ${items}
          </div>
        </div>`;
    }

    // ==========================================
    // CUSTOM SECTIONS
    // ==========================================

    const customs = (data.customSections || []).map(sec => {
      const items = (sec.entries || [])
        .filter(e => e && String(e).trim());

      if (!items.length) return '';

      return `
        <div style="margin-top:10px;">
          <div style="
            font-size:${fs(8)}px;
            font-weight:600;
            color:#2B3A2E;
            letter-spacing:0.12em;
            text-transform:uppercase;
            border-bottom:1px solid #D4CFC4;
            padding-bottom:2px;
            margin-bottom:6px;
          ">
            ${esc(sec.name)}
          </div>

          ${items.map(i => `
            <div style="
              font-size:${fs(8)}px;
              color:#555;
              margin-bottom:3px;
              line-height:1.5;
            ">
              • ${esc(i)}
            </div>
          `).join('')}
        </div>`;
    }).join('');

    if (customs) {
      sectionHtml['sec-custom'] = `
        <div style="margin-top:8px;font-size:${fs(9)}px;color:#1A1A18;${Z}">
          ${customs}
        </div>`;
    }

    // ==========================================
    // APPLY SECTION ORDER
    // ==========================================

    const order = Array.isArray(data.sectionOrder)
      ? [
          ...new Set([
            ...data.sectionOrder.filter(id => orderDefaults.includes(id)),
            ...orderDefaults
          ])
        ]
      : orderDefaults;

    const sideSections = order
      .filter(id =>
        id !== 'sec-summary' &&
        columns[id] === 'side' &&
        sectionHtml[id]
      )
      .map(id => sectionHtml[id])
      .join('');

    const mainSections = order
      .filter(id =>
        id !== 'sec-summary' &&
        columns[id] !== 'side' &&
        sectionHtml[id]
      )
      .map(id => sectionHtml[id])
      .join('');

    // ==========================================
    // SIDEBAR
    // ==========================================

    let side = `
      <div style="
        width:260px;
        min-height:1123px;
        overflow:hidden;
        background:${accentDark};
        font-family:'DM Sans',sans-serif;
        box-sizing:border-box;
      ">
    `;

    if (data.photo) {
      side += `
        <div style="
          width:100%;
          padding:14px 0 10px;
          text-align:center;
        ">
          <img src="${data.photo}" style="
            width:120px;
            height:120px;
            object-fit:cover;
            border-radius:4px;
            display:inline-block;
          ">
        </div>`;
    } else {
      side += `
        <div style="
          width:100%;
          height:130px;
          background:#D4CFC4;
        "></div>`;
    }

    side += `
      <div style="padding:8px 14px 16px;">
        ${sideSections}
      </div>
    </div>`;

    buildHtmlElement({
      left: 0,
      top: 0,
      width: 260,
      html: side
    });

    // ==========================================
    // MAIN COLUMN
    // ==========================================

    let main = `
      <div style="
        width:534px;
        min-height:1123px;
        overflow:hidden;
        background:#FFFFFF;
        font-family:'DM Sans',sans-serif;
        box-sizing:border-box;
      ">
        <div style="padding:22px 16px 16px;">
    `;

    main += `
      <div style="
        font-family:'DM Serif Display',serif;
        font-size:${fontSize * 2}px;
        color:#1A1A18;
        letter-spacing:0.01em;
        line-height:1.2;
        margin-bottom:4px;
      ">
        ${esc((data.name || 'YOUR NAME').toUpperCase())}
      </div>

      <div style="
        font-size:${fontSize + 2}px;
        color:${accentLight};
        margin-bottom:10px;
      ">
        ${esc(data.jobtitle || 'Job Title')}
      </div>

      <div style="
        width:100%;
        height:1px;
        background:#D4CFC4;
        margin-bottom:8px;
      "></div>
    `;

    // SUMMARY REMAINS FIXED IN MAIN COLUMN.
    if (data.summary && data.summary.trim()) {
      main += `
        <div style="${Z}">
          ${mainHead('Profile')}
          <div style="
            font-size:${fs(9)}px;
            color:#555;
            line-height:1.55;
            margin-bottom:8px;
          ">
            ${esc(data.summary)}
          </div>
        </div>`;
    }

    main += mainSections;
    main += `</div></div>`;

    buildHtmlElement({
      left: 260,
      top: 0,
      width: 534,
      classes: ['main-body'],
      html: main
    });
  }
});