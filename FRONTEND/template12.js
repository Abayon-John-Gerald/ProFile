initResumeEditor({
  templateNum: 12,
  storageKey: 'profile_canvas_state_t12',

  renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
    const W = 794;
    const H = 1123;

    const fontSize = Math.min(
      Math.max(parseFloat(data.fontSize) || 12, 9),
      15
    );

    const accent = data.accentDark || '#0B5D2A';
    const accentLight = data.accentLight || '#9C826E';

    const text = '#342F2B';
    const muted = '#776E68';
    const line = '#E5DED8';
    const pale = '#F7F4F1';
    const white = '#FFFFFF';

    const esc = value =>
      String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char]));

    const arr = value => Array.isArray(value) ? value : [];

    const safe = value => esc(value || '');

    const wrap = (content, extra = '') => `
      <div style="
        box-sizing:border-box;
        width:100%;
        font-family:Arial,sans-serif;
        color:${text};
        font-size:${fontSize}px;
        line-height:1.5;
        overflow-wrap:anywhere;
        word-break:normal;
        ${extra}
      ">
        ${content}
      </div>
    `;

    const estimateTextHeight = (value, width, size, lineHeight = 1.5) => {
      const str = String(value || '');
      if (!str.trim()) return size * lineHeight;

      // Better estimation: count characters and account for word wrapping
      const charsPerLine = Math.max(15, Math.floor(width / (size * 0.53)));
      const lines = str.split('\n').reduce((total, part) => {
        return total + Math.max(1, Math.ceil(part.length / charsPerLine));
      }, 0);

      return lines * size * lineHeight;
    };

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

    const order = (() => {
      const supplied = Array.isArray(data.sectionOrder) ?
        data.sectionOrder.filter(id => validSections.has(id)) : [];

      return [
        ...new Set([...supplied, ...defaultOrder])
      ];
    })();

    const elements = [];

    const add = (left, top, width, height, html) => {
      elements.push(
        buildHtmlElement({
          left,
          top,
          width,
          height,
          html
        })
      );
    };

    const CONTENT_X = 48;
    const CONTENT_W = 698;

    // --------------------------------------------------
    // HEADER — ORIGINAL FULL-WIDTH COLORED HEADER
    // --------------------------------------------------

    const headerHeight = 112;

    add(
      0, 0, W, headerHeight,
      `
      <div style="
        width:100%;
        height:100%;
        box-sizing:border-box;
        background:${accent};
        display:flex;
        flex-direction:column;
        justify-content:center;
        align-items:center;
        text-align:center;
        padding:15px 48px;
        color:white;
      ">
        <div style="
          font-family:Georgia,serif;
          font-size:${Math.min(fontSize * 2.7, 34)}px;
          font-weight:bold;
          line-height:1.2;
          color:white;
          overflow-wrap:anywhere;
        ">
          ${safe(data.name || 'Your Name')}
        </div>

        <div style="
          margin-top:8px;
          font-family:Arial,sans-serif;
          font-size:${fontSize + 1}px;
          letter-spacing:2px;
          text-transform:uppercase;
          color:#FFFFFF;
          opacity:.92;
        ">
          ${safe(data.jobtitle || '')}
        </div>
      </div>
      `
    );

    // --------------------------------------------------
    // PROFILE PHOTO
    // --------------------------------------------------
    if (data.photo) {
      buildImageElement({
        src: data.photo,
        left: 30,
        top: 16,
        width: 80,
        height: 80,
        borderRadius: '50%'
      });
    }

    // --------------------------------------------------
    // CONTACT STRIP
    // --------------------------------------------------

    const contacts = [
      { icon: '✉', value: data.email },
      { icon: '☎', value: data.phone },
      { icon: '⌖', value: data.location || data.address }
    ].filter(item => String(item.value || '').trim());

    const contactHtml = contacts.map(item => `
      <div style="
        display:flex;
        align-items:center;
        gap:8px;
        min-width:0;
        color:${text};
        font-size:${Math.max(9, fontSize - 1)}px;
      ">
        <span style="
          color:${accent};
          font-size:${fontSize + 1}px;
          font-weight:bold;
        ">${item.icon}</span>

        <span style="
          overflow-wrap:anywhere;
          word-break:break-word;
        ">${safe(item.value)}</span>
      </div>
    `).join('');

    const contactTop = headerHeight;
    const contactHeight = contacts.length ? 48 : 12;

    if (contacts.length) {
      add(
        CONTENT_X,
        contactTop + 10,
        CONTENT_W,
        contactHeight - 12,
        `
        <div style="
          width:100%;
          min-height:30px;
          box-sizing:border-box;
          padding:9px 15px;
          background:${pale};
          border-radius:5px;
          display:flex;
          flex-wrap:wrap;
          align-items:center;
          justify-content:center;
          gap:10px 28px;
        ">
          ${contactHtml}
        </div>
        `
      );
    }

    // --------------------------------------------------
    // SUMMARY — FIXED, NOT DRAGGABLE
    // --------------------------------------------------

    let cursor = contactTop + contactHeight + 12;

    if (String(data.summary || '').trim()) {
      const summaryHeight = estimateTextHeight(data.summary, CONTENT_W - 44, fontSize, 1.55) + 60;

      add(
        CONTENT_X,
        cursor,
        CONTENT_W,
        summaryHeight,
        `
        <div style="
          box-sizing:border-box;
          width:100%;
          padding:15px 19px;
          background:${pale};
          border-left:4px solid ${accent};
          border-radius:3px;
        ">
          <div style="
            color:${accent};
            font-family:Georgia,serif;
            font-size:${fontSize + 3}px;
            font-weight:bold;
            margin-bottom:7px;
          ">Profile</div>

          <div style="
            color:${text};
            font-size:${fontSize}px;
            line-height:1.55;
            white-space:pre-wrap;
            overflow-wrap:anywhere;
          ">${safe(data.summary)}</div>
        </div>
        `
      );

      cursor += summaryHeight + 18;
    }

    // --------------------------------------------------
    // SECTION HEADING
    // --------------------------------------------------

    const heading = title => `
      <div style="
        display:flex;
        align-items:center;
        gap:12px;
        margin-bottom:13px;
      ">
        <div style="
          color:${accent};
          font-family:Georgia,serif;
          font-size:${fontSize + 5}px;
          font-weight:bold;
          white-space:nowrap;
          text-transform:uppercase;
          letter-spacing:.7px;
        ">${title}</div>

        <div style="
          flex:1;
          height:1px;
          background:${line};
        "></div>
      </div>
    `;

    // --------------------------------------------------
    // SECTION RENDERERS
    // --------------------------------------------------

    const renderSkills = () => {
      const skills = String(data.skills || '')
        .split(',')
        .map(value => value.trim())
        .filter(Boolean);

      if (!skills.length) return '';

      return `
        ${heading('Skills')}

        <div style="
          display:flex;
          flex-wrap:wrap;
          gap:8px;
        ">
          ${skills.map(skill => `
            <span style="
              display:inline-block;
              background:${pale};
              color:${text};
              border:1px solid ${line};
              border-radius:4px;
              padding:6px 11px;
              font-size:${fontSize - .5}px;
            ">${safe(skill)}</span>
          `).join('')}
        </div>
      `;
    };

    const renderLanguages = () => {
      const languages = arr(data.languages).filter(item =>
        item && (item.name || item.level)
      );

      if (!languages.length) return '';

      return `
        ${heading('Languages')}

        <div style="
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:10px 24px;
        ">
          ${languages.map(item => `
            <div style="
              display:flex;
              justify-content:space-between;
              gap:10px;
              border-bottom:1px solid ${line};
              padding:5px 0 8px;
            ">
              <span style="font-weight:bold;">${safe(item.name)}</span>
              <span style="color:${muted};">${safe(item.level)}</span>
            </div>
          `).join('')}
        </div>
      `;
    };

    const renderWork = () => {
      const work = arr(data.work).filter(item =>
        item && (item.title || item.company || item.desc)
      );

      if (!work.length) return '';

      return `
        ${heading('Work Experience')}

        <div style="display:flex;flex-direction:column;gap:17px;">
          ${work.map(item => `
            <div style="
              position:relative;
              padding-left:15px;
              border-left:2px solid ${accentLight};
            ">
              <div style="
                display:flex;
                justify-content:space-between;
                align-items:flex-start;
                gap:12px;
                flex-wrap:wrap;
              ">
                <div style="
                  font-size:${fontSize + 1}px;
                  font-weight:bold;
                  color:${text};
                ">${safe(item.title)}</div>

                <div style="
                  font-size:${fontSize - 1}px;
                  color:${muted};
                  white-space:normal;
                ">${safe(item.duration)}</div>
              </div>

              ${item.company ? `
                <div style="
                  color:${accent};
                  font-weight:bold;
                  margin-top:3px;
                ">${safe(item.company)}</div>
              ` : ''}

              ${item.desc ? `
                <div style="
                  margin-top:6px;
                  color:${text};
                  line-height:1.55;
                  white-space:pre-wrap;
                ">${safe(item.desc)}</div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `;
    };

    const renderEducation = () => {
      const education = arr(data.edu || data.education).filter(item =>
        item && (item.school || item.course || item.year)
      );

      if (!education.length) return '';

      return `
        ${heading('Education')}

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${education.map(item => `
            <div>
              <div style="
                display:flex;
                justify-content:space-between;
                align-items:flex-start;
                gap:12px;
                flex-wrap:wrap;
              ">
                <div style="
                  font-size:${fontSize + 1}px;
                  font-weight:bold;
                  color:${text};
                ">${safe(item.school)}</div>

                <div style="
                  color:${muted};
                  font-size:${fontSize - 1}px;
                ">${safe(item.year)}</div>
              </div>

              ${item.course ? `
                <div style="
                  color:${accent};
                  margin-top:3px;
                ">${safe(item.course)}</div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `;
    };

    const renderAwards = () => {
      const awards = arr(data.awards).filter(item =>
        item && (item.name || item.issuer || item.year)
      );

      if (!awards.length) return '';

      return `
        ${heading('Awards & Achievements')}

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${awards.map(item => `
            <div style="
              display:flex;
              justify-content:space-between;
              align-items:flex-start;
              gap:12px;
              padding-bottom:8px;
              border-bottom:1px solid ${line};
            ">
              <div>
                <div style="font-weight:bold;">${safe(item.name)}</div>
                ${item.issuer ? `
                  <div style="color:${muted};margin-top:2px;">
                    ${safe(item.issuer)}
                  </div>
                ` : ''}
              </div>

              <div style="
                color:${muted};
                font-size:${fontSize - 1}px;
                white-space:nowrap;
              ">${safe(item.year)}</div>
            </div>
          `).join('')}
        </div>
      `;
    };

    const renderCertifications = () => {
      const certifications = arr(data.certifications).filter(item =>
        item && (item.name || item.org || item.date)
      );

      if (!certifications.length) return '';

      return `
        ${heading('Certifications')}

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${certifications.map(item => `
            <div style="
              display:flex;
              justify-content:space-between;
              align-items:flex-start;
              gap:12px;
              padding-bottom:8px;
              border-bottom:1px solid ${line};
            ">
              <div>
                <div style="font-weight:bold;">${safe(item.name)}</div>
                ${item.org ? `
                  <div style="color:${muted};margin-top:2px;">
                    ${safe(item.org)}
                  </div>
                ` : ''}
              </div>

              <div style="
                color:${muted};
                font-size:${fontSize - 1}px;
                white-space:nowrap;
              ">${safe(item.date)}</div>
            </div>
          `).join('')}
        </div>
      `;
    };

    const renderCustom = () => {
      const sections = arr(data.customSections).filter(section =>
        section && (
          section.title ||
          section.name ||
          section.content ||
          section.description
        )
      );

      if (!sections.length) return '';

      return sections.map(section => {
        const title = section.title || section.name || 'Additional Information';
        const content = section.content || section.description || '';

        return `
          ${heading(safe(title))}

          <div style="
            color:${text};
            line-height:1.55;
            white-space:pre-wrap;
          ">${safe(content)}</div>
        `;
      }).join('<div style="height:16px;"></div>');
    };

    const renderers = {
      'sec-skills': renderSkills,
      'sec-languages': renderLanguages,
      'sec-work': renderWork,
      'sec-edu': renderEducation,
      'sec-awards': renderAwards,
      'sec-cert': renderCertifications,
      'sec-custom': renderCustom
    };

    // --------------------------------------------------
    // MOVABLE CONTENT
    // --------------------------------------------------

    const renderedSections = order
      .map(id => {
        const renderer = renderers[id];
        return renderer ? renderer() : '';
      })
      .filter(Boolean);

    const bodyHtml = renderedSections.map(section => `
      <div style="margin-bottom:22px;">
        ${section}
      </div>
    `).join('');

    const bodyHeight = renderedSections.reduce((total, section) => {
      const plainText = section.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      return total + estimateTextHeight(plainText, CONTENT_W, fontSize, 1.55) + 45;
    }, 20);

    if (bodyHtml) {
      add(
        CONTENT_X,
        cursor,
        CONTENT_W,
        Math.max(bodyHeight, 50),
        wrap(bodyHtml, `
          padding-bottom:30px;
        `)
      );
    }

    return elements;
  }
});