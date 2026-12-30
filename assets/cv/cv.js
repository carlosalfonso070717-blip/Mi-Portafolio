// Genera el CV en PDF, en el momento de la descarga, con lo que muestra la página en ese idioma.
// Lee los textos de T (index.html) y las listas de Habilidades, Proyectos, Insignias, Certificados y Contacto.
// Para cambiar el CV basta con cambiar el portafolio. Lo que solo existe en el CV está en las claves 'cv.*' de T.
// Fuentes: Latin Modern (GUST Font License), recortadas y renombradas.
(function(){
const BASE = new URL('.', document.currentScript.src).href;
const SITE = 'https://carlosllanes.vercel.app/';
const FONTS = ['regular', 'bold', 'italic', 'caps'];
const ICONS = {
  LinkedIn: 'm20.45 20.45|l16.89 20.45|l16.89 14.88|c16.89 13.56 16.87 11.85 15.04 11.85|c13.19 11.85 12.91 13.29 12.91 14.79|l12.91 20.45|l9.35 20.45|l9.35 9|l12.77 9|l12.77 10.56|l12.81 10.56|c13.29 9.66 14.45 8.71 16.18 8.71|c19.78 8.71 20.45 11.08 20.45 14.17|l20.45 20.45|l20.45 20.45|h|m5.34 7.43|c4.19 7.43 3.27 6.51 3.27 5.37|c3.27 4.23 4.19 3.31 5.34 3.31|c6.48 3.31 7.4 4.23 7.4 5.37|c7.4 6.51 6.48 7.43 5.34 7.43|h|m7.12 20.45|l3.56 20.45|l3.56 9|l7.12 9|l7.12 20.45|h|m22.23 0|l1.77 0|c0.79 0 0 0.77 0 1.73|l0 22.27|c0 23.23 0.79 24 1.77 24|l22.22 24|c23.2 24 24 23.23 24 22.27|l24 1.73|c24 0.77 23.2 0 22.22 0|l22.23 0|h',
  GitHub: 'm12 0.3|c5.37 0.3 0 5.67 0 12.3|c0 17.6 3.44 22.1 8.21 23.68|c8.8 23.8 9.03 23.42 9.03 23.11|c9.03 22.82 9.02 22.07 9.01 21.07|c5.67 21.79 4.97 19.46 4.97 19.46|c4.42 18.07 3.63 17.7 3.63 17.7|c2.55 16.96 3.72 16.97 3.72 16.97|c4.92 17.05 5.55 18.21 5.55 18.21|c6.62 20.04 8.36 19.51 9.05 19.21|c9.16 18.43 9.47 17.9 9.81 17.6|c7.15 17.3 4.34 16.27 4.34 11.67|c4.34 10.36 4.81 9.29 5.58 8.45|c5.44 8.15 5.04 6.93 5.68 5.27|c5.68 5.27 6.69 4.95 8.98 6.5|c9.94 6.24 10.96 6.11 11.98 6.1|c13 6.11 14.02 6.24 14.98 6.5|c17.26 4.95 18.27 5.27 18.27 5.27|c18.91 6.93 18.51 8.15 18.39 8.45|c19.15 9.29 19.62 10.36 19.62 11.67|c19.62 16.28 16.81 17.3 14.14 17.59|c14.56 17.95 14.95 18.69 14.95 19.81|c14.95 21.42 14.94 22.71 14.94 23.1|c14.94 23.41 15.15 23.79 15.76 23.67|c20.57 22.09 24 17.59 24 12.3|c24 5.67 18.63 0.3 12 0.3',
  Email: 'm20 4|l4 4|c2.9 4 2 4.9 2 6|l2 18|c2 19.1 2.9 20 4 20|l20 20|c21.1 20 22 19.1 22 18|l22 6|c22 4.9 21.1 4 20 4|h|m20 8|l12 13|l4 8|l4 6|l12 11|l20 6|l20 8|h',
};

const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const all = (sel, root = document) => [...root.querySelectorAll(sel)];
// "**negrita**" → tramos de texto con estilo
const rich = s => s.split('**').map((t, i) => ({t, f: i % 2 ? 'bold' : 'regular'})).filter(r => r.t);
const link = (t, href, f = 'regular') => ({t, f, href: new URL(href, SITE).href});
const join = (items, sep = ', ') => items.flatMap((r, i) => i ? [{t: sep, f: 'regular'}, r] : [r]);

function readPage(){
  const t = T[lang];
  const contact = name => all('.co-list li').find(li => txt(li.querySelector('b')) === name).querySelector('a');
  const mail = contact('Email').getAttribute('href');
  const lead = t['about.p1'].replace(/^.*?<\/strong>,\s*(an?\s+)?/i, '');
  const plain = s => s.replace(/<[^>]+>/g, '');
  const place = t['gallery.item1.sub'].split(' · ');
  return {
    name: txt(document.querySelector('footer b')),
    contacts: [
      ['Email', mail.replace('mailto:', ''), mail],
      ['GitHub', txt(contact('GitHub')), contact('GitHub').href],
      ['LinkedIn', txt(contact('LinkedIn')), contact('LinkedIn').href],
    ],
    profile: [lead[0].toUpperCase() + plain(lead).slice(1), plain(t['about.p2']), t['hero.available'] + '.'].join(' '),
    education: [
      [txt(document.querySelector('.about-edu time')).replace('–', '-'), t['edu.degree'] + t['cv.at'] + '**' + txt(document.querySelector('.about-edu span')) + '**', t['cv.courses']],
      ['2024 - 2025', t['cv.school']],
    ],
    leadership: [
      [t['cert2.name'], t['cv.ieee']],
      [t['gallery.badge2'], t['gallery.item2.title'] + ': ' + t['gallery.item2.sub'] + '.'],
      [t['cv.soft'], all('.sk-soft li').map(txt).join(', ') + '.'],
    ],
    buildathon: {
      name: t['gallery.item1.title'] + ' "' + place[1] + '" — ' + t['gallery.badge'],
      side: t['cv.build.time'], desc: t['cv.build'],
    },
    projects: all('.fp-projects > li').map(li => {
      const a = li.querySelector('.fp-link');
      const state = txt(li.querySelector('.fp-state'));
      return {
        name: txt(li.querySelector('h4 > span') || li.querySelector('h4')), state,
        tech: txt(li.querySelector('.fp-tech')), desc: txt(li.querySelector('.fp-tech + p')),
        links: [link(a.href.includes('github.com') ? t['cv.source'] : txt(a).replace(/\s*→$/, ''), a.href)],
      };
    }).concat({
      name: t['cv.web'], state: '', tech: 'HTML · CSS · JS', desc: '',
      links: [link(t['cv.demo'], SITE), link(t['cv.source'], 'https://github.com/carlosalfonso070717-blip/Mi-Portafolio')],
    }),
    skills: all('.sk-groups > div').map(g => [txt(g.querySelector('h3')), all('li', g).map(txt).join(', ')]).concat([[t['cv.lang'], t['cv.langs']]]),
    credentials: [
      [t['certs.verified.title'], all('.fp-badges a').map(a => [txt(a.querySelector('h4')), a, txt(a.querySelector('.fp-tech'))])],
      [t['certs.title'], all('.fp-certs > li').filter(li => li.querySelector('.fp-link')).map(li =>
        [txt(li.querySelector('b')), li.querySelector('.fp-link'), li.querySelector('small').firstChild.data.replace(/\s*·\s*$/, '')])],
    ].map(([label, list]) => [label, list.flatMap(([n, a, by], i) => [link(n, a.getAttribute('href')), {t: ' (' + by + ')' + (i < list.length - 1 ? ', ' : '.'), f: 'regular'}])]),
    t,
  };
}

// Dibuja el CV a escala k; con draw=false solo mide. Devuelve la altura final.
function layout(doc, d, k, draw){
  // Al medir no hay cortes de página, para saber la altura real
  const X = 61.2, W = 489.6, X2 = 168.6, END = 756, LEAD = 13.55 * k, SIZE = 10.91 * k;
  let y = 64;
  const font = (f, size) => { doc.setFont('CV', f); doc.setFontSize(size); };
  const wide = (s, f, size) => { font(f, size); return doc.getTextWidth(s); };
  const put = (s, x, r, size) => {
    if(!draw) return;
    font(r.f, size);
    doc.setTextColor(...(r.href ? [42, 93, 176] : [0, 0, 0]));
    doc.text(s, x, y);
    if(r.href) doc.link(x, y - size * .75, doc.getTextWidth(s.trimEnd()), size, {url: r.href});
  };
  const room = h => { if(draw && y + h > END){ doc.addPage(); y = 64; } };
  // Párrafo con estilos y enlaces; reparte en líneas y, si se pide, justifica
  function para(runs, x, w, {size = SIZE, lead = LEAD, justify = false, first = lead} = {}){
    const words = [];
    let glue = true;
    for(const r of runs) for(const part of r.t.split(/(\s+)/)){
      if(!part) continue;
      if(/^\s+$/.test(part)){ glue = true; continue; }
      const piece = {s: part, r, w: wide(part, r.f, size)};
      if(glue || !words.length) words.push([piece]); else words[words.length - 1].push(piece);
      glue = false;
    }
    const space = wide(' ', 'regular', size), len = word => word.reduce((a, p) => a + p.w, 0);
    const lines = [[]];
    let used = 0;
    for(const word of words){
      const n = len(word);
      if(lines[lines.length - 1].length && used + space + n > w){ lines.push([]); used = 0; }
      used += (used ? space : 0) + n;
      lines[lines.length - 1].push(word);
    }
    lines.forEach((line, i) => {
      y += i ? lead : first;
      room(0);
      const gap = justify && i < lines.length - 1 && line.length > 1
        ? (w - line.reduce((a, q) => a + len(q), 0)) / (line.length - 1) : space;
      let px = x;
      line.forEach((word, j) => {
        word.forEach((p, m) => {
          const last = m === word.length - 1;
          put(p.s + (last && j < line.length - 1 ? ' ' : ''), px, p.r, size);
          px += p.w;
        });
        px += gap;
      });
    });
  }
  const right = (runs, size = SIZE) => {
    let px = X + W - runs.reduce((a, r) => a + wide(r.t, r.f, size), 0);
    const left = px;
    runs.forEach(r => { put(r.t, px, r, size); px += wide(r.t, r.f, size); });
    return left;
  };
  const section = title => {
    room(60 * k);
    y += 24 * k;
    put(title, X, {f: 'caps'}, 14.35 * k);
    if(draw){ doc.setLineWidth(.4); doc.setDrawColor(0); doc.line(X, y + 3 * k, X + W, y + 3 * k); }
    y += 4 * k;
  };
  const row = (label, runs, note) => {
    const top = y;
    para([{t: label, f: 'regular'}], X, X2 - X - 8);
    const low = y;
    y = top;
    para(runs, X2, X + W - X2);
    if(note) para([{t: note, f: 'italic'}], X2, X + W - X2, {size: 9.96 * k});
    y = Math.max(y, low) + 3.5 * k;
  };

  // Nombre y contacto
  const nameSize = 20.66;
  put(d.name, X + (W - wide(d.name, 'regular', nameSize)) / 2, {f: 'regular'}, nameSize);
  y += 19;
  const cs = 9.96, bar = 13.3, icon = 10;
  let cx = X + (W - d.contacts.reduce((a, c) => a + icon + 3.5 + wide(c[1], 'regular', cs), 0) - 4 * bar - 2 * wide('|', 'regular', cs)) / 2;
  d.contacts.forEach(([type, label, href], i) => {
    if(i){ cx += bar; put('|', cx, {f: 'regular'}, cs); cx += wide('|', 'regular', cs) + bar; }
    if(draw) glyph(doc, ICONS[type], cx, y - 8.2, icon);
    cx += icon + 3.5;
    put(label, cx, {f: 'regular', href}, cs);
    cx += wide(label, 'regular', cs);
  });
  y += 4;

  const t = d.t;
  section(t['cv.h.profile']);
  para(rich(d.profile), X, W, {justify: true});
  section(t['cv.h.edu']);
  d.education.forEach(([a, b, note]) => row(a, rich(b), note));
  section(t['cv.h.lead']);
  d.leadership.forEach(([a, b]) => row(a, rich(b)));

  section(t['cv.h.proj']);
  y += LEAD;
  put(d.buildathon.name, X, {f: 'bold'}, SIZE);
  right([{t: d.buildathon.side, f: 'italic'}]);
  para(rich(d.buildathon.desc), X, W, {justify: true});
  y += 3.5 * k;
  // El primer proyecto del portafolio va con descripción; los demás, en una línea
  d.projects.forEach((p, i) => {
    room(LEAD);
    y += LEAD;
    put(p.name, X, {f: 'bold'}, SIZE);
    put((i ? ' — ' + p.tech : '') + (p.state ? ' (' + p.state.toLowerCase() + ')' : ''), X + wide(p.name, 'bold', SIZE), {f: 'regular'}, SIZE);
    right(join(p.links, ' · '));
    if(!i){ para([{t: p.desc, f: 'regular'}], X, W, {justify: true}); y += 3.5 * k; }
    else y += 1 * k;
  });

  section(t['skills.title']);
  d.skills.forEach(([a, b]) => row(a, rich(b)));
  section(t['cv.h.cert']);
  d.credentials.forEach(([a, runs]) => row(a, runs));

  y += 18 * k;
  room(0);
  const day = new Date().toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', {day: 'numeric', month: 'long', year: 'numeric'});
  const foot = t['cv.made'] + day, fs = 9.96 * k;
  put(foot, X + (W - wide(foot, 'italic', fs)) / 2, {f: 'italic'}, fs);
  return y;
}

function glyph(doc, path, x, y, size){
  const k = size / 24, ops = path.split('|').map(s => {
    const n = s.slice(1).trim();
    return {op: s[0], c: n ? n.split(' ').map((v, i) => +v * k + (i % 2 ? y : x)) : []};
  });
  doc.setFillColor(0);
  doc.path(ops).fill();
}

let ready;
function load(){
  return ready = ready || Promise.all([
    window.jspdf || new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = BASE + 'jspdf.umd.min.js'; s.onload = ok; s.onerror = no;
      document.head.append(s);
    }),
    ...FONTS.map(async f => {
      const r = await fetch(BASE + 'cv-' + f + '.ttf');
      if(!r.ok) throw new Error('fuente ' + f + ': ' + r.status);
      return new Uint8Array(await r.arrayBuffer()).reduce((a, b) => a + String.fromCharCode(b), '');
    }),
  ]).then(([, ...fonts]) => fonts).catch(e => { ready = null; throw e; });
}

window.makeCV = async function(){
  const fonts = await load();
  const d = readPage();
  const doc = new window.jspdf.jsPDF({unit: 'pt', format: 'letter', compress: true});
  FONTS.forEach((f, i) => { doc.addFileToVFS(f + '.ttf', fonts[i]); doc.addFont(f + '.ttf', 'CV', f); });
  doc.setProperties({title: 'CV — ' + d.name, author: d.name, subject: d.t['hero.role']});
  doc.setLanguage(lang === 'es' ? 'es-MX' : 'en-US');
  // Una página: reduce la letra lo justo; si ni así cabe, sigue en otra hoja
  let k = 1;
  while(k > .8 && layout(doc, d, k, false) > 756) k -= .01;
  layout(doc, d, k, true);
  return doc;
};
window.makeCV.load = load;
})();
