
initResumeEditor({
  templateNum: 6,
  storageKey: 'profile_canvas_state_t6',

  renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
    const fontSize = Math.min(
      Math.max(parseFloat(data.fontSize) || 12, 9),
      15
    );

    const accent = data.accentDark || '#0B132B';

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

    // Preserve the user's order while removing invalid IDs
    // and duplicates. Append any missing sections.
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

    // ==========================================
    // SECTION HEADING
    // ==========================================

    const secHead = title => `
      <div style="
        border-bottom:2px solid #ddd;
        padding-bottom:3px;
        margin-bottom:10px;
      ">
        <div style="
          font-size:${fontSize + 6}px;
          font-weight:bold;
        ">${title}</div>
      </div>
    `;

    // ==========================================
    // SECTION RENDERERS
    // ==========================================

    const renderers = {
      // ------------------------------------------
      // LANGUAGES
      // ------------------------------------------

      'sec-languages': () => {
        const languages = (data.languages || [])
          .filter(l => l && l.name);

        if (!languages.length) return '';

        let html = secHead('Language’s');

        languages.forEach(l => {
          html += `
            <div style="
              display:flex;
              justify-content:space-between;
              align-items:baseline;
              gap:6px;
              font-size:${fontSize + 1}px;
              margin-bottom:6px;
            ">
              <span>${esc(l.name)}</span>
              ${
                l.level
                  ? `<span style="font-size:${fontSize - 1}px;opacity:0.8;">
                      (${esc(l.level)})
                    </span>`
                  : ''
              }
            </div>
          `;
        });

        return html + `<div style="height:16px;"></div>`;
      },

      // ------------------------------------------
      // SKILLS
      // ------------------------------------------

      'sec-skills': () => {
        const skills = (data.skills || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);

        if (!skills.length) return '';

        let html = secHead('Skills');

        html += `
          <div style="
            font-size:${fontSize + 1}px;
            line-height:1.5;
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

        html += `</div><div style="height:16px;"></div>`;

        return html;
      },

      // ------------------------------------------
      // EDUCATION
      // ------------------------------------------

      'sec-edu': () => {
        if (!data.edu || !data.edu.length) return '';

        let html = secHead('Education');

        data.edu.forEach(e => {
          if (!e.school) return;

          html += `
            <div style="margin-bottom:10px;">
              <div style="
                display:flex;
                flex-wrap:wrap;
                gap:4px 14px;
                font-size:${fontSize + 2}px;
                margin-bottom:2px;
              ">
                <span>${esc(e.school)}</span>
                <span style="opacity:0.8;">${esc(e.year)}</span>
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

      // ------------------------------------------
      // WORK EXPERIENCE
      // ------------------------------------------

      'sec-work': () => {
        if (!data.work || !data.work.length) return '';

        let html = secHead('Work Experience');

        data.work.forEach(w => {
          if (!w.title) return;

          html += `
            <div style="margin-bottom:12px;">
              <div style="
                display:flex;
                flex-wrap:wrap;
                gap:4px 14px;
                font-size:${fontSize + 2}px;
                margin-bottom:4px;
              ">
                <span>
                  ${esc(w.title)}
                  ${w.company ? ' | ' + esc(w.company) : ''}
                </span>

                <span style="opacity:0.8;">
                  ${esc(w.duration)}
                </span>
              </div>
          `;

          if (w.desc) {
            html += `
              <div style="
                font-size:${fontSize + 1}px;
                line-height:1.35;
              ">
            `;

            w.desc.split('\n').filter(Boolean).forEach(line => {
              html += `
                <div style="
                  display:flex;
                  gap:8px;
                  margin-bottom:2px;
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

      // ------------------------------------------
      // AWARDS
      // ------------------------------------------

      'sec-awards': () => {
        if (!data.awards || !data.awards.length) return '';

        let html = secHead('Awards and Achievement');

        data.awards.forEach(a => {
          if (!a.name) return;

          html += `
            <div style="
              display:flex;
              flex-wrap:wrap;
              gap:4px 14px;
              font-size:${fontSize + 2}px;
              margin-bottom:8px;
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

              <span style="opacity:0.8;">
                ${esc(a.year)}
              </span>
            </div>
          `;
        });

        return html;
      },

      // ------------------------------------------
      // CERTIFICATIONS
      // ------------------------------------------

      'sec-cert': () => {
        if (!data.certifications || !data.certifications.length) {
          return '';
        }

        let html = secHead('Certification');

        data.certifications.forEach(c => {
          if (!c.name) return;

          html += `
            <div style="margin-bottom:8px;">
              <div style="
                font-size:${fontSize + 2}px;
                font-weight:bold;
              ">
                ${esc(c.name)}
              </div>

              ${
                c.org
                  ? `<div style="font-size:${fontSize + 1}px;">
                      ${esc(c.org)}
                    </div>`
                  : ''
              }

              ${
                c.date
                  ? `<div style="font-size:${fontSize + 1}px;">
                      ${esc(c.date)}
                    </div>`
                  : ''
              }
            </div>
          `;
        });

        return html;
      },

      // ------------------------------------------
      // CUSTOM SECTIONS
      // ------------------------------------------

      'sec-custom': () => {
        return (data.customSections || []).map(sec => {
          const items = (sec.entries || [])
            .filter(e => e && String(e).trim());

          if (!items.length) return '';

          return secHead(esc(sec.name)) +
            items.map(i => `
              <div style="
                display:flex;
                gap:8px;
                margin-bottom:3px;
                font-size:${fontSize + 1}px;
                line-height:1.35;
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
          min-min-height:1123px;
          background:${accent};
        "></div>
      `
    });

    // ==========================================
    // FIXED PHOTO
    // ==========================================

    if (data.photo) {
      buildImageElement({
        src: data.photo,
        left: 40,
        top: 60,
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
        padding:0 28px;
        color:white;
        box-sizing:border-box;
      ">
        <div style="
          margin-top:300px;
          margin-bottom:24px;
        ">
    `;

    [data.email, data.phone, data.location]
      .filter(Boolean)
      .forEach(c => {
        side += `
          <div style="
            display:flex;
            align-items:center;
            gap:10px;
            margin-bottom:14px;
          ">
            <div style="
              width:22px;
              height:22px;
              background:#ddd;
              border-radius:50%;
              flex-shrink:0;
            "></div>

            <div style="
              font-size:${fontSize}px;
              line-height:1.3;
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
    // FIXED NAME, JOB TITLE, AND SUMMARY
    // ==========================================

    let main = `
      <div style="
        padding:0 36px 0 30px;
        box-sizing:border-box;
      ">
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

    if (data.summary) {
      main += `
        <div style="
          font-size:${fontSize + 2}px;
          line-height:1.4;
          margin-bottom:20px;
        ">
          ${esc(data.summary)}
        </div>
      `;
    }

    // ==========================================
    // RENDER AND DISTRIBUTE SECTIONS
    // ==========================================

    const leftSections = [];
    const rightSections = [];

    orderedSections.forEach(id => {
      const renderer = renderers[id];

      if (!renderer) return;

      const html = renderer();

      if (!html) return;

      if (columns[id] === 'side') {
        leftSections.push(html);
      } else {
        rightSections.push(html);
      }
    });

    // ==========================================
    // BUILD SIDEBAR
    // ==========================================

    side += leftSections.join('');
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

    main += rightSections.join('');
    main += `</div>`;

    buildHtmlElement({
      left: 280,
      top: 0,
      width: 514,
      html: main
    });
  }
});
