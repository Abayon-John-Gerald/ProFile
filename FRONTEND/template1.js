
initResumeEditor({
  templateNum: 1,
  storageKey: 'profile_canvas_state',

  renderFromFormData({ data, buildHtmlElement }) {
    /* =========================================================
       SETTINGS
       ========================================================= */

    const fontSize = Math.min(
      Math.max(parseFloat(data.fontSize) || 12, 9),
      15
    );

    const K = +(1.4 * fontSize / 12).toFixed(3);
    const Z = `zoom:${K};`;

    const safeColor = (value, fallback) => {
      const color = String(value || '').trim();
      return /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : fallback;
    };

    const accentDark = safeColor(
      data.accentDark || localStorage.getItem('profile_accent_dark'),
      '#2C2C2C'
    );

    const accentLight = safeColor(
      data.accentLight || localStorage.getItem('profile_accent_light'),
      '#8FB89A'
    );

    const esc = value =>
      String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const sideHead = text => `
      <div style="
        font-size:8px;
        font-weight:600;
        color:${accentLight};
        letter-spacing:0.12em;
        text-transform:uppercase;
        margin-bottom:6px;
      ">
        ${esc(text)}
      </div>
    `;

    const mainHead = (text, extra = '') => `
      <div style="
        font-size:8px;
        font-weight:700;
        letter-spacing:0.1em;
        text-transform:uppercase;
        color:#2C2C2C;
        border-bottom:1.5px solid #2C2C2C;
        padding-bottom:2px;
        margin-bottom:6px;
        ${extra}
      ">
        ${esc(text)}
      </div>
    `;

    const sectionWrap = (content, extra = '') => `
      <div style="${Z}margin-bottom:12px;${extra}">
        ${content}
      </div>
    `;

    /* =========================================================
       NORMALIZE DATA
       ========================================================= */

    const eduList = (
      Array.isArray(data.edu)
        ? data.edu
        : Array.isArray(data.education)
          ? data.education
          : []
    ).filter(e => e && (e.school || e.course || e.year));

    const skillList = String(data.skills || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const langList = (
      Array.isArray(data.languages) ? data.languages : []
    ).filter(l => l && (l.name || l.level));

    const jobs = (
      Array.isArray(data.work) ? data.work : []
    ).filter(j =>
      j && (j.title || j.company || j.desc || j.duration)
    );

    const certs = (
      Array.isArray(data.certifications)
        ? data.certifications
        : []
    ).filter(c =>
      c && (c.name || c.org || c.date)
    );

    const awards = (
      Array.isArray(data.awards) ? data.awards : []
    ).filter(a =>
      a && (a.name || a.issuer || a.year)
    );

    const customSections = (
      Array.isArray(data.customSections)
        ? data.customSections
        : []
    ).filter(sec =>
      sec &&
      Array.isArray(sec.entries) &&
      sec.entries.some(e => e && String(e).trim())
    );

    /* =========================================================
       CONTACT RENDERER
       Contact belongs to Personal Info, so it follows that
       section's column assignment.
       ========================================================= */

    const contactItems = [
      data.email
        ? `<div style="margin-bottom:3px;">📧 ${esc(data.email)}</div>`
        : '',
      data.phone
        ? `<div style="margin-bottom:3px;">📞 ${esc(data.phone)}</div>`
        : '',
      data.location
        ? `<div style="margin-bottom:3px;">📍 ${esc(data.location)}</div>`
        : ''
    ].filter(Boolean);

    /* =========================================================
       SECTION RENDERERS
       Each section can render in either column.
       ========================================================= */

    const renderers = {

      /* PERSONAL INFO */
      'sec-personal': {
        side: () => {
          if (!contactItems.length) return '';

          return sectionWrap(`
            ${sideHead('Contact')}

            <div style="
              font-size:8px;
              color:#ccc;
              line-height:1.7;
              overflow-wrap:anywhere;
              word-break:break-word;
            ">
              ${contactItems.join('')}
            </div>

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!contactItems.length) return '';

          return sectionWrap(`
            ${mainHead('Contact')}

            <div style="
              font-size:8px;
              color:#555;
              line-height:1.7;
              overflow-wrap:anywhere;
            ">
              ${contactItems.join('')}
            </div>
          `);
        }
      },

      /* EDUCATION */
      'sec-edu': {
        side: () => {
          if (!eduList.length) return '';

          return sectionWrap(`
            ${sideHead('Education')}

            ${eduList.map(e => `
              <div style="margin-bottom:8px;overflow-wrap:anywhere;">
                ${e.year ? `
                  <div style="
                    font-size:7px;
                    color:#999;
                    margin-bottom:1px;
                  ">${esc(e.year)}</div>
                ` : ''}

                ${e.course ? `
                  <div style="
                    font-size:8px;
                    font-weight:600;
                    color:#fff;
                    text-transform:uppercase;
                    line-height:1.3;
                  ">${esc(e.course)}</div>
                ` : ''}

                ${e.school ? `
                  <div style="
                    font-size:8px;
                    color:#ccc;
                    font-style:italic;
                  ">${esc(e.school)}</div>
                ` : ''}
              </div>
            `).join('')}

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!eduList.length) return '';

          return sectionWrap(`
            ${mainHead('Education')}

            ${eduList.map(e => `
              <div style="margin-bottom:8px;overflow-wrap:anywhere;">
                ${e.year ? `
                  <div style="
                    font-size:7px;
                    color:#7A776E;
                  ">${esc(e.year)}</div>
                ` : ''}

                ${e.course ? `
                  <div style="
                    font-size:9px;
                    font-weight:600;
                    color:#1A1A18;
                  ">${esc(e.course)}</div>
                ` : ''}

                ${e.school ? `
                  <div style="
                    font-size:8px;
                    color:#555;
                    font-style:italic;
                  ">${esc(e.school)}</div>
                ` : ''}
              </div>
            `).join('')}
          `);
        }
      },

      /* SKILLS */
      'sec-skills': {
        side: () => {
          if (!skillList.length) return '';

          return sectionWrap(`
            ${sideHead('Skills')}

            ${skillList.map(s => `
              <div style="
                font-size:8px;
                color:#ccc;
                margin-bottom:3px;
                display:flex;
                align-items:flex-start;
                gap:5px;
                overflow-wrap:anywhere;
              ">
                <span style="color:${accentLight};">•</span>
                <span style="flex:1;">${esc(s)}</span>
              </div>
            `).join('')}

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!skillList.length) return '';

          return sectionWrap(`
            ${mainHead('Skills')}

            <div style="
              display:flex;
              flex-wrap:wrap;
              gap:5px;
            ">
              ${skillList.map(s => `
                <span style="
                  font-size:8px;
                  color:#444;
                  background:#F1F0EC;
                  padding:4px 7px;
                  border-radius:2px;
                  overflow-wrap:anywhere;
                ">${esc(s)}</span>
              `).join('')}
            </div>
          `);
        }
      },

      /* LANGUAGES */
      'sec-languages': {
        side: () => {
          if (!langList.length) return '';

          return sectionWrap(`
            ${sideHead('Languages')}

            ${langList.map(l => `
              <div style="
                font-size:8px;
                color:#ccc;
                margin-bottom:3px;
                overflow-wrap:anywhere;
              ">
                <span style="color:#fff;font-weight:500;">
                  ${esc(l.name)}
                </span>

                ${l.level ? `
                  <span style="color:#999;font-size:7px;">
                    (${esc(l.level)})
                  </span>
                ` : ''}
              </div>
            `).join('')}

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!langList.length) return '';

          return sectionWrap(`
            ${mainHead('Languages')}

            ${langList.map(l => `
              <div style="
                font-size:8px;
                color:#444;
                margin-bottom:3px;
              ">
                <b>${esc(l.name)}</b>

                ${l.level ? `
                  <span style="font-size:7px;color:#777;">
                    (${esc(l.level)})
                  </span>
                ` : ''}
              </div>
            `).join('')}
          `);
        }
      },

      /* WORK EXPERIENCE */
      'sec-work': {
        side: () => {
          if (!jobs.length) return '';

          return sectionWrap(`
            ${sideHead('Experience')}

            ${jobs.map(j => `
              <div style="
                margin-bottom:8px;
                overflow-wrap:anywhere;
                word-break:break-word;
              ">
                ${j.title ? `
                  <div style="
                    font-size:8px;
                    font-weight:600;
                    color:#fff;
                  ">${esc(j.title)}</div>
                ` : ''}

                ${j.company ? `
                  <div style="
                    font-size:8px;
                    color:#ccc;
                    font-style:italic;
                  ">${esc(j.company)}</div>
                ` : ''}

                ${j.duration ? `
                  <div style="
                    font-size:7px;
                    color:#999;
                  ">${esc(j.duration)}</div>
                ` : ''}

                ${j.desc ? `
                  <div style="
                    font-size:7px;
                    color:#ccc;
                    line-height:1.4;
                    margin-top:2px;
                    white-space:pre-wrap;
                  ">${esc(j.desc)}</div>
                ` : ''}
              </div>
            `).join('')}

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!jobs.length) return '';

          return sectionWrap(`
            ${mainHead('Experience')}

            <div style="font-size:9px;color:#1A1A18;">
              ${jobs.map(j => `
                <div style="
                  display:flex;
                  gap:8px;
                  margin-bottom:8px;
                  align-items:flex-start;
                  overflow-wrap:anywhere;
                  min-width:0;
                ">
                  <div style="
                    flex-shrink:0;
                    width:8px;
                    height:8px;
                    border-radius:50%;
                    background:#2C2C2C;
                    border:2px solid ${accentLight};
                    margin-top:3px;
                    box-sizing:border-box;
                  "></div>

                  <div style="flex:1;min-width:0;">
                    <div style="
                      display:flex;
                      justify-content:space-between;
                      align-items:baseline;
                      gap:5px;
                      flex-wrap:wrap;
                    ">
                      <b style="
                        font-size:9px;
                        color:#1A1A18;
                        overflow-wrap:anywhere;
                      ">${esc(j.title)}</b>

                      ${j.duration ? `
                        <span style="
                          font-size:7px;
                          color:#7A776E;
                          white-space:normal;
                        ">${esc(j.duration)}</span>
                      ` : ''}
                    </div>

                    ${j.company ? `
                      <div style="
                        font-size:8px;
                        color:#555;
                        font-style:italic;
                        margin-bottom:1px;
                      ">${esc(j.company)}</div>
                    ` : ''}

                    ${j.desc ? `
                      <div style="
                        font-size:8px;
                        color:#444;
                        line-height:1.4;
                        white-space:pre-wrap;
                      ">${esc(j.desc)}</div>
                    ` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          `);
        }
      },

      /* CERTIFICATIONS */
      'sec-cert': {
        side: () => {
          if (!certs.length) return '';

          return sectionWrap(`
            ${sideHead('Certifications')}

            ${certs.map(c => `
              <div style="
                margin-bottom:6px;
                overflow-wrap:anywhere;
              ">
                ${c.name ? `
                  <div style="
                    font-size:8px;
                    font-weight:600;
                    color:#fff;
                  ">${esc(c.name)}</div>
                ` : ''}

                ${c.org ? `
                  <div style="
                    font-size:7px;
                    color:#ccc;
                  ">${esc(c.org)}</div>
                ` : ''}

                ${c.date ? `
                  <div style="
                    font-size:7px;
                    color:#999;
                  ">${esc(c.date)}</div>
                ` : ''}
              </div>
            `).join('')}

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!certs.length) return '';

          return sectionWrap(`
            ${mainHead('Certifications', 'margin-top:8px;')}

            ${certs.map(c => `
              <div style="
                margin-bottom:5px;
                overflow-wrap:anywhere;
              ">
                ${c.name ? `
                  <div style="
                    font-weight:600;
                    font-size:9px;
                    color:#1A1A18;
                  ">${esc(c.name)}</div>
                ` : ''}

                ${c.org ? `
                  <div style="
                    font-size:8px;
                    color:#555;
                  ">${esc(c.org)}</div>
                ` : ''}

                ${c.date ? `
                  <div style="
                    font-size:7px;
                    color:#7A776E;
                  ">${esc(c.date)}</div>
                ` : ''}
              </div>
            `).join('')}
          `);
        }
      },

      /* AWARDS */
      'sec-awards': {
        side: () => {
          if (!awards.length) return '';

          return sectionWrap(`
            ${sideHead('Achievements')}

            ${awards.map(a => `
              <div style="
                margin-bottom:6px;
                overflow-wrap:anywhere;
              ">
                ${a.year ? `
                  <div style="
                    font-size:7px;
                    color:#999;
                  ">${esc(a.year)}</div>
                ` : ''}

                ${a.name ? `
                  <div style="
                    font-size:8px;
                    font-weight:600;
                    color:#fff;
                  ">${esc(a.name)}</div>
                ` : ''}

                ${a.issuer ? `
                  <div style="
                    font-size:7px;
                    color:#ccc;
                  ">${esc(a.issuer)}</div>
                ` : ''}
              </div>
            `).join('')}

            <div style="
              height:1px;
              background:#444;
              margin:12px 0;
            "></div>
          `);
        },

        main: () => {
          if (!awards.length) return '';

          return sectionWrap(`
            ${mainHead('Achievement', 'margin-top:8px;')}

            <div style="
              font-size:9px;
              color:#1A1A18;
              display:grid;
              grid-template-columns:1fr 1fr;
              gap:6px;
            ">
              ${awards.map(a => `
                <div style="
                  background:#F7F5F0;
                  padding:6px 8px;
                  border-left:2.5px solid ${accentLight};
                  overflow-wrap:anywhere;
                  min-width:0;
                ">
                  ${a.year ? `
                    <div style="
                      font-size:7px;
                      color:#7A776E;
                    ">${esc(a.year)}</div>
                  ` : ''}

                  ${a.name ? `
                    <div style="
                      font-weight:600;
                      font-size:8px;
                    ">${esc(a.name)}</div>
                  ` : ''}

                  ${a.issuer ? `
                    <div style="
                      font-size:7px;
                      color:#555;
                    ">${esc(a.issuer)}</div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          `);
        }
      },

      /* CUSTOM SECTIONS */
      'sec-custom': {
        side: () => {
          return customSections.map(sec => {
            const entries = sec.entries.filter(
              e => e && String(e).trim()
            );

            return `
              <div style="${Z}margin-bottom:12px;">
                ${sideHead(sec.name || 'Additional Information')}

                ${entries.map(e => `
                  <div style="
                    font-size:8px;
                    color:#ccc;
                    margin-bottom:3px;
                    line-height:1.5;
                    overflow-wrap:anywhere;
                    word-break:break-word;
                  ">• ${esc(e)}</div>
                `).join('')}

                <div style="
                  height:1px;
                  background:#444;
                  margin:12px 0;
                "></div>
              </div>
            `;
          }).join('');
        },

        main: () => {
          return customSections.map(sec => {
            const entries = sec.entries.filter(
              e => e && String(e).trim()
            );

            return `
              <div style="${Z}margin-bottom:12px;">
                <div style="
                  font-size:8px;
                  font-weight:600;
                  color:#2B3A2E;
                  letter-spacing:0.12em;
                  text-transform:uppercase;
                  border-bottom:1px solid #D4CFC4;
                  padding-bottom:2px;
                  margin-bottom:6px;
                ">${esc(sec.name || 'Additional Information')}</div>

                ${entries.map(e => `
                  <div style="
                    font-size:8px;
                    color:#555;
                    margin-bottom:3px;
                    line-height:1.5;
                    overflow-wrap:anywhere;
                    word-break:break-word;
                  ">• ${esc(e)}</div>
                `).join('')}
              </div>
            `;
          }).join('');
        }
      }
    };

    /* =========================================================
       SECTION ORDER + COLUMN ASSIGNMENTS

       The form controls the drag-and-drop interaction.
       This renderer reads the saved order and column values.
       ========================================================= */

    const defaultOrder = [
      'sec-personal',
      'sec-work',
      'sec-edu',
      'sec-cert',
      'sec-awards',
      'sec-languages',
      'sec-skills',
      'sec-custom'
    ];

    const defaultColumns = {
      'sec-personal': 'side',
      'sec-work': 'main',
      'sec-edu': 'side',
      'sec-cert': 'main',
      'sec-awards': 'main',
      'sec-languages': 'side',
      'sec-skills': 'side',
      'sec-custom': 'main'
    };

    const allowedIds = new Set(defaultOrder);

    const suppliedOrder = Array.isArray(data.sectionOrder)
      ? data.sectionOrder
      : [];

    // Keep only valid IDs, remove duplicates, then append
    // any sections missing from the saved order.
    const order = [
      ...new Set(
        suppliedOrder.filter(id => allowedIds.has(id))
      )
    ];

    defaultOrder.forEach(id => {
      if (!order.includes(id)) order.push(id);
    });

    const suppliedColumns =
      data.sectionColumns &&
      typeof data.sectionColumns === 'object'
        ? data.sectionColumns
        : {};

    const columns = { ...defaultColumns };

    defaultOrder.forEach(id => {
      const value = suppliedColumns[id];

      if (value === 'side' || value === 'main') {
        columns[id] = value;
      }
    });

    /* =========================================================
       SIDEBAR

       The photo area remains at the top.
       Sections are rendered below it in the selected order.
       ========================================================= */

    let side = `
      <div style="
        width:220px;
        min-min-height:1123px;
        overflow:hidden;
        background:${accentDark};
        font-family:'DM Sans',sans-serif;
        box-sizing:border-box;
      ">

        <div style="
          width:220px;
          height:200px;
          display:flex;
          align-items:center;
          justify-content:center;
          flex-shrink:0;
          box-sizing:border-box;
          ${data.photo ? '' : 'background:#3A3A3A;'}
        ">
          ${data.photo ? `
            <img
              src="${esc(data.photo)}"
              style="
                width:180px;
                height:180px;
                object-fit:cover;
                border-radius:2px;
                display:block;
              "
            >
          ` : ''}
        </div>

        <div style="
          padding:16px 14px;
          box-sizing:border-box;
          overflow-wrap:anywhere;
          word-break:break-word;
        ">
    `;

    order.forEach(id => {
      if (columns[id] === 'side' && renderers[id]) {
        side += renderers[id].side();
      }
    });

    side += `
        </div>
      </div>
    `;

    buildHtmlElement({
      left: 0,
      top: 0,
      width: 220,
      html: side
    });

    /* =========================================================
       MAIN CONTENT

       Name, job title, and summary stay fixed.
       Other sections follow the selected order.
       ========================================================= */

        let main = `
      <div style="
        font-family:'DM Sans',sans-serif;
        box-sizing:border-box;
        width:518px;
        overflow-wrap:anywhere;
        word-break:break-word;
      ">
    `;

    main += `
      <div style="
        font-family:'DM Serif Display',serif;
        font-size:${fontSize * 2}px;
        color:#1A1A18;
        line-height:1.2;
        margin-bottom:4px;
        overflow-wrap:anywhere;
      ">
        ${esc((data.name || 'YOUR NAME').toUpperCase())}
      </div>

      <div style="
        font-size:${fontSize + 2}px;
        color:#7A776E;
        margin-bottom:8px;
        overflow-wrap:anywhere;
      ">
        ${esc(data.jobtitle || 'Job Title')}
      </div>

      <div style="
        height:1px;
        background:#D4CFC4;
        margin-bottom:10px;
      "></div>
    `;

    // Summary is intentionally fixed in the main column.
    if (data.summary && String(data.summary).trim()) {
      main += `
        <div style="margin-bottom:12px;"> <!-- REMOVED ${Z} HERE -->
          ${mainHead('Profile Info')}

          <div style="
            font-size:9px;
            color:#333;
            line-height:1.6;
            white-space:pre-wrap;
            overflow-wrap:anywhere;
            word-break:break-word;
          ">
            ${esc(data.summary)}
          </div>
        </div>
      `;
    }

    // Render main-column sections using the saved order.
    order.forEach(id => {
      if (columns[id] === 'main' && renderers[id]) {
        main += renderers[id].main();
      }
    });

    main += '</div>';

    buildHtmlElement({
      left: 258,
      top: 28,
      width: 518,
      classes: ['main-body'],
      html: main
    });
  }
});
