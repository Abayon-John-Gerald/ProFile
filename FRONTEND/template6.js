initResumeEditor({
  templateNum: 6,
  storageKey: 'profile_canvas_state_t6',

  renderFromFormData({ data, buildHtmlElement, buildImageElement }) {
    const fontSize = Math.min(Math.max(parseFloat(data.fontSize) || 12, 9), 15);
    const accent = data.accentDark || '#0B132B';

    const esc = v => String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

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

    const order = Array.isArray(data.sectionOrder)
      ? data.sectionOrder
      : defaultOrder;

    const columns = {
      'sec-languages': 'left',
      'sec-skills': 'left',
      'sec-work': 'right',
      'sec-edu': 'right',
      'sec-awards': 'right',
      'sec-cert': 'right',
      'sec-custom': 'right',
      ...(data.sectionColumns || {})
    };

    const leftSections = [];
    const rightSections = [];

    // Fixed sidebar background
    buildHtmlElement({
      left: 0,
      top: 0,
      width: 280,
      html: `<div style="width:280px;height:1123px;background:${accent};"></div>`
    });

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

    const secHead = title => `
      <div style="border-bottom:2px solid #ddd;padding-bottom:3px;margin-bottom:10px;">
        <div style="font-size:${fontSize + 6}px;font-weight:bold;">${title}</div>
      </div>`;

    // Build individual section HTML here.
    // Each section gets its own renderer and is pushed into
    // leftSections or rightSections according to columns[sectionId].

    // Contact remains fixed in sidebar.
    let side = `<div style="padding:0 28px;color:white;box-sizing:border-box;">`;

    side += `<div style="margin-top:300px;margin-bottom:24px;">`;

    [data.email, data.phone, data.location].filter(Boolean).forEach(c => {
      side += `<div style="font-size:${fontSize}px;margin-bottom:14px;word-break:break-word;">
        ${esc(c)}
      </div>`;
    });

    side += `</div>`;

    // Append ordered sidebar sections here.
    side += leftSections.join('');

    side += `</div>`;

    buildHtmlElement({
      left: 0,
      top: 0,
      width: 280,
      html: side
    });

    // Fixed main header and summary.
    let main = `<div style="padding:0 36px 0 30px;box-sizing:border-box;">`;

    main += `<div style="text-align:right;margin-top:36px;margin-bottom:22px;">
      <div style="font-family:'Playfair Display',serif;font-size:${fontSize * 2.2}px;font-weight:700;text-transform:uppercase;">
        ${esc(data.name)}
      </div>
      <div style="font-size:${fontSize + 4}px;">${esc(data.jobtitle)}</div>
    </div>`;

    if (data.summary) {
      main += `<div style="font-size:${fontSize + 2}px;line-height:1.4;margin-bottom:20px;">
        ${esc(data.summary)}
      </div>`;
    }

    // Append ordered main-column sections here.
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