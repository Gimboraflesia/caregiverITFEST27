/* Local SVG equivalents for the solid icons used by the interface. */
(function () {
  const paths = {
    'heart-pulse':'M2 12h5l2-7 4 14 3-7h6 M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-3 3-2 7 1 10l7 7 7-7c3-3 4-7 1-10Z',
    'house':'M3 11 12 3l9 8 M5 10v11h5v-7h4v7h5V10',
    'magnifying-glass':'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    'chevron-down':'m6 9 6 6 6-6',
    'user-plus':'M15 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M19 8v8 M15 12h8',
    'user-check':'M15 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M16 12l3 3 4-6',
    'calendar-check':'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 m-13 5 3 3 5-5',
    'calendar-days':'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h2 M12 14h2 M17 14h1 M7 18h2 M12 18h2',
    'clipboard-list':'M8 5H4v16h16V5h-4 M8 3h8v4H8z M8 11h8 M8 15h8 M8 18h5',
    'id-card':'M2 5h20v14H2z M10 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z M5 16c0-3 6-3 6 0 M14 10h5 M14 14h5',
    'inbox':'M3 4h18l1 16H2z M3 13h5l2 3h4l2-3h5',
    'ellipsis':'M4 12h1 M11 12h1 M18 12h1',
    'circle':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
    'gauge-high':'M3 19a10 10 0 1 1 18 0 M12 14l5-6 M9 19h6',
    'users':'M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M17 4a4 4 0 0 1 0 8 M18 15a5 5 0 0 1 4 5',
    'route':'M6 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z M22 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z M6 6h10a4 4 0 0 1 0 8H8a2 2 0 0 0 0 4h10',
    'wand-magic-sparkles':'m3 21 13-13 4 4L7 25 M13 11l4 4 M5 3v6 M2 6h6 M19 2v5 M17 4h5',
    'play':'m7 4 14 8-14 8z',
    'right-from-bracket':'M10 4H4v16h6 M8 12h14 m-5-5 5 5-5 5',
    'building-columns':'m2 8 10-6 10 6z M5 10v9 M10 10v9 M14 10v9 M19 10v9 M2 21h20',
    'circle-check':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M7 12l3 3 7-7',
    'clock':'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 6v6l4 3',
    'clock-rotate-left':'M3 12a9 9 0 1 1 3 7 M3 5v7h7 M12 7v5l4 3',
    'notes-medical':'M5 3h14v18H5z M9 8h6 M12 5v6 M8 15h8 M8 18h6',
    'right-left':'M3 8h18 m-4-4 4 4-4 4 M21 16H3 m4-4-4 4 4 4',
    'lock':'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
    'mobile-screen-button':'M7 2h10v20H7z M11 18h2',
    'money-bill-wave':'M2 6h20v12H2z M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
    'wallet':'M3 6h17v14H3z M3 6l14-4v4 M15 11h6v5h-6z'
  };
  const original = window.CC.icons;
  window.CC.icons = () => {
    document.querySelectorAll('i.fa-solid').forEach((el) => {
      const name = [...el.classList].find((c) => c.startsWith('fa-') && c !== 'fa-solid')?.slice(3);
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', el.className + ' solid-icon');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', paths[name] || paths.circle);
      svg.append(path);
      el.replaceWith(svg);
    });
    original();
  };
})();
