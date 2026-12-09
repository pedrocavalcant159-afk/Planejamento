// Convite de casamento (casamento.html?c=<link>). 4 modelos com layout próprio via <html data-model>:
// 1 Editorial (capa de revista), 2 Floral (aquarela), 3 Minimalista (monograma) e 4 Passagem (cartão de embarque).
// Usa a data e o local do casamento, os textos de "Convite de casamento" e, do site, o versículo, as informações e o Pix.
// &para=Nome no link personaliza a abertura para um convidado.
import { loadProductPage, eventInfo, submitRsvp, mapsUrl, mapsEmbedUrl, calendarUrl, countdownParts, renderUnavailable, esc } from './lib/site.js';
import { custom, customList } from './lib/content.js';
import { splitCouple, initialsOf } from './lib/decor.js';
import { confetti, reducedMotion } from './lib/fx.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const app = $('#app');

const THEME = { 1: '#111111', 2: '#fbf6f1', 3: '#ffffff', 4: '#14213d' };
const CONFETTI = {
  1: ['#111111', '#b3261e', '#e8e1d6', '#ffffff'],
  2: ['#e9b9b5', '#f3d7cf', '#9db29a', '#c98b86', '#fff6ef'],
  3: ['#1a1a1a', '#bdbdbd', '#e6e6e6', '#ffffff'],
  4: ['#14213d', '#f28c28', '#8ecae6', '#ffffff'],
};

/* Datas ----------------------------------------------------------------------- */
function dateParts(iso, time) {
  if (!iso) return null;
  const d = new Date(`${iso}T12:00:00`);
  const month = d.toLocaleDateString('pt-BR', { month: 'long' });
  return {
    day: String(d.getDate()).padStart(2, '0'), month, monthShort: month.slice(0, 3).toUpperCase(), monthNum: String(d.getMonth() + 1).padStart(2, '0'),
    year: d.getFullYear(), weekday: d.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0],
    time: time ? time.replace(':', 'h').replace(/h00$/, 'h') : '',
  };
}
// Horário 30 minutos antes (embarque, no modelo Passagem).
function minus30(time) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number), t = (h * 60 + m - 30 + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/* Aquarela (modelo Floral): flores e folhas em SVG com filtro de borda molhada --------- */
const WC_DEFS = `<svg class="wc-defs" aria-hidden="true" width="0" height="0"><defs>
  <filter id="wc" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".5"/></filter>
  <radialGradient id="wc-rose" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#c9707a"/><stop offset=".45" stop-color="#e3a3a5"/><stop offset="1" stop-color="#f6d9d3" stop-opacity=".5"/></radialGradient>
  <radialGradient id="wc-peach" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#e08f6f"/><stop offset=".5" stop-color="#f2c1a4"/><stop offset="1" stop-color="#fbe5d6" stop-opacity=".5"/></radialGradient>
  <radialGradient id="wc-cream" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#e6c98f"/><stop offset=".5" stop-color="#f6e7c8"/><stop offset="1" stop-color="#fffaf0" stop-opacity=".6"/></radialGradient>
  <linearGradient id="wc-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f9a7c"/><stop offset="1" stop-color="#c3d1bd"/></linearGradient>
  <linearGradient id="wc-leaf2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9db29a"/><stop offset="1" stop-color="#dfe7d9"/></linearGradient>
</defs></svg>`;
function bloom(x, y, r, fill, petals = 6, rot = 0) {
  const parts = [];
  for (let i = 0; i < petals; i++) {
    const a = rot + i * 360 / petals;
    parts.push(`<ellipse cx="${x}" cy="${y - r * .52}" rx="${r * .42}" ry="${r * .58}" transform="rotate(${a} ${x} ${y})" fill="url(#${fill})" opacity=".78"/>`);
  }
  for (let i = 0; i < petals - 1; i++) {
    const a = rot + 30 + i * 360 / (petals - 1);
    parts.push(`<ellipse cx="${x}" cy="${y - r * .3}" rx="${r * .3}" ry="${r * .38}" transform="rotate(${a} ${x} ${y})" fill="url(#${fill})" opacity=".9"/>`);
  }
  parts.push(`<circle cx="${x}" cy="${y}" r="${r * .16}" fill="#b9725f" opacity=".55"/>`);
  return `<g class="wc-bloom">${parts.join('')}</g>`;
}
const leaf = (x, y, len, angle, fill = 'wc-leaf') => `<path class="wc-leaf" d="M0 0 C ${len * .35} ${-len * .28}, ${len * .75} ${-len * .2}, ${len} 0 C ${len * .75} ${len * .2}, ${len * .35} ${len * .28}, 0 0 Z" transform="translate(${x} ${y}) rotate(${angle})" fill="url(#${fill})" opacity=".85"/>`;
const stem = (d) => `<path d="${d}" fill="none" stroke="#8fa58b" stroke-width="1.4" opacity=".7"/>`;
function bouquet(cls = '') {
  return `<svg class="bouquet ${cls}" viewBox="0 0 260 220" aria-hidden="true"><g filter="url(#wc)">
    ${stem('M20 30 C 70 60, 120 70, 180 60')}${stem('M30 20 C 50 80, 60 130, 50 190')}
    ${leaf(60, 52, 58, -20)}${leaf(95, 64, 52, 25, 'wc-leaf2')}${leaf(140, 66, 60, -8)}${leaf(42, 88, 54, 70, 'wc-leaf2')}${leaf(52, 135, 50, 100)}${leaf(176, 58, 44, 18, 'wc-leaf2')}${leaf(30, 60, 40, 140)}
    ${bloom(44, 42, 40, 'wc-rose', 6, 10)}${bloom(108, 40, 27, 'wc-peach', 5, 40)}${bloom(40, 112, 26, 'wc-cream', 6, 0)}${bloom(150, 46, 17, 'wc-rose', 5, 20)}${bloom(74, 84, 15, 'wc-cream', 5, 15)}
  </g></svg>`;
}
const wreath = () => `<svg class="wreath" viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#wc)">
  ${Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * Math.PI / 180, x = 100 + Math.cos(a) * 78, y = 100 + Math.sin(a) * 78; return leaf(x, y, 30, i * 22.5 + 100, i % 2 ? 'wc-leaf' : 'wc-leaf2'); }).join('')}
  ${bloom(100, 22, 20, 'wc-rose', 6, 0)}${bloom(32, 140, 15, 'wc-peach', 5, 20)}${bloom(168, 140, 15, 'wc-cream', 6, 10)}
</g></svg>`;

/* Ícones simples --------------------------------------------------------------- */
const plane = (cls = '') => `<svg class="plane ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z"/></svg>`;
const barcode = (seed = 'MR') => {
  let n = [...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 7);
  return `<div class="barcode" aria-hidden="true">${Array.from({ length: 46 }, () => { n = (n * 9301 + 49297) % 233280; return `<i style="width:${1 + (n % 3)}px"></i>`; }).join('')}</div>`;
};

/* Blocos comuns ------------------------------------------------------------------ */
function parentsHtml(ctx) {
  if (!ctx.parents.length) return '';
  return `<div class="parents">${ctx.parents.map(p => `<div><small>${esc(p.side || '')}</small><span>${esc(p.names || '')}</span></div>`).join('')}</div>`;
}

function countdownHtml(ctx) {
  if (!countdownParts(ctx.ev.date, ctx.ev.time)) return '';
  const label = { 1: 'Contagem regressiva', 2: 'Faltam', 3: 'Faltam', 4: 'Decolagem em' }[ctx.model];
  return `<section class="block countdown reveal" aria-label="Contagem regressiva">
    <p class="kicker">${label}</p>
    <div class="cd" data-countdown>${['dias', 'horas', 'min', 'seg'].map(u => `<div><b data-cd="${u}">00</b><small>${u}</small></div>`).join('')}</div>
  </section>`;
}

function placeHtml(ctx) {
  const { ev, model } = ctx;
  if (!ev.venue && !ev.address) return '';
  const embed = mapsEmbedUrl(ev);
  const title = { 1: 'Serviço', 2: 'Onde vai ser', 3: 'Local', 4: 'Destino' }[model];
  const cal = calendarUrl({ title: `Casamento de ${ctx.couple}`, ...ev });
  return `<section class="block place reveal" id="local">
    <p class="kicker">${title}</p>
    <h2 class="h2">${esc(ev.venue || 'Local da cerimônia')}</h2>
    ${ev.address ? `<p class="place-address">${esc(ev.address)}</p>` : ''}
    ${embed ? `<div class="map"><iframe src="${esc(embed)}" title="Mapa: ${esc(ev.venue || ev.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ''}
    <div class="actions">
      <a class="btn" href="${esc(mapsUrl(ev))}" target="_blank" rel="noopener">${model === 4 ? 'Traçar rota' : 'Como chegar'}</a>
      ${cal ? `<a class="btn btn-line" href="${esc(cal)}" target="_blank" rel="noopener">Salvar na agenda</a>` : ''}
    </div>
  </section>`;
}

function infosHtml(ctx) {
  if (!ctx.infos.length) return '';
  const title = { 1: 'Guia do convidado', 2: 'Informações importantes', 3: 'Informações', 4: 'Bagagem de mão' }[ctx.model];
  return `<section class="block infos reveal">
    <p class="kicker">${title}</p>
    <div class="info-grid">${ctx.infos.map((i, n) => `<article class="info"><span class="info-n">${String(n + 1).padStart(2, '0')}</span><h3>${esc(i.title || '')}</h3><p>${esc(i.text || '')}</p></article>`).join('')}</div>
  </section>`;
}

function giftsHtml(ctx) {
  const { pix, site, slug, model } = ctx;
  const siteLink = site.products?.site ? `site.html?c=${encodeURIComponent(slug)}` : '';
  if (!pix.key && !siteLink) return '';
  const title = { 1: 'Presentes', 2: 'Presentes', 3: 'Presentes', 4: 'Duty free' }[model];
  return `<section class="block gifts reveal">
    <p class="kicker">${title}</p>
    <h2 class="h2">${esc(pix.title)}</h2>
    ${pix.gifts.length ? `<div class="pix-values">${pix.gifts.map(g => `<div><b>${esc(g.amount)}</b><span>${esc(g.caption)}</span></div>`).join('')}</div>` : ''}
    ${pix.key ? `<div class="pix-key"><small>Chave Pix</small><strong>${esc(pix.key)}</strong>${pix.holder ? `<span>${esc(pix.holder)}</span>` : ''}<button type="button" class="btn btn-line" data-copy="${esc(pix.key)}">Copiar chave</button></div>` : ''}
    ${siteLink ? `<a class="btn" href="${siteLink}">Ver o site do casal</a>` : ''}
  </section>`;
}

function rsvpHtml(ctx) {
  const m = ctx.model;
  const title = { 1: 'Responda à redação', 2: 'Confirme sua presença', 3: 'R.S.V.P.', 4: 'Confirmar embarque' }[m];
  const yes = m === 4 ? 'Vou embarcar' : 'Vou, com certeza', no = m === 4 ? 'Não vou poder' : 'Não poderei ir';
  return `<section class="block rsvp reveal" id="rsvp">
    <p class="kicker">${m === 4 ? 'Check-in' : 'Presença'}</p>
    <h2 class="h2">${title}</h2>
    ${ctx.rsvpBy ? `<p class="rsvp-by">Por favor, responda ${esc(ctx.rsvpBy)}.</p>` : ''}
    <form class="rsvp-form" id="rsvp-form" novalidate>
      <label class="field"><span>${m === 4 ? 'Nome do passageiro' : 'Seu nome'}</span><input name="name" autocomplete="name" maxlength="80" value="${esc(ctx.guest)}" required /></label>
      <div class="choices" role="radiogroup" aria-label="Você vai?">
        <label class="choice"><input type="radio" name="attending" value="sim" checked /><span>${yes}</span></label>
        <label class="choice"><input type="radio" name="attending" value="nao" /><span>${no}</span></label>
      </div>
      <label class="field" id="people-field"><span>${m === 4 ? 'Quantos passageiros, com você' : 'Quantas pessoas, com você'}</span>
        <select name="people">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}">${n}</option>`).join('')}</select></label>
      <label class="field"><span>Recado para os noivos <em>(opcional)</em></span><textarea name="message" maxlength="500" rows="3"></textarea></label>
      <p class="form-error" id="form-error" role="alert"></p>
      <button class="btn btn-big" type="submit">${m === 4 ? 'Confirmar check-in' : 'Enviar confirmação'}</button>
    </form>
    <div class="rsvp-done" id="rsvp-done" hidden tabindex="-1">
      <span class="done-mark" aria-hidden="true">${m === 4 ? plane() : '✓'}</span>
      <h3 id="done-title"></h3><p id="done-text"></p>
      <button type="button" class="link" id="rsvp-again">Mudar resposta</button>
    </div>
  </section>`;
}

function closingHtml(ctx) {
  return `<footer class="closing reveal">
    ${ctx.model === 2 ? bouquet('bq-foot') : ''}
    <p class="closing-text">${esc(ctx.t('inviteClosing'))}</p>
    <p class="closing-names">${esc(ctx.n1)} <span>&amp;</span> ${esc(ctx.n2)}</p>
  </footer>`;
}

/* Texto do convite (pais, nomes, data e local), com o jeito de cada modelo ------------ */
function inviteHtml(ctx) {
  const { d, ev, model, n1, n2, t } = ctx;
  const blessing = `<p class="blessing">${esc(t('inviteBlessing'))}</p>`;
  const verse = ctx.verse ? `<blockquote class="verse">${esc(ctx.verse)}</blockquote>` : '';
  if (model === 1) {
    return `<section class="block article reveal">
      <p class="kicker">Capa · A notícia do ano</p>
      <h2 class="headline">Eles vão <em>casar</em>.</h2>
      <p class="standfirst">${blessing.replace(/<\/?p[^>]*>/g, '')}, ${esc(n1)} e ${esc(n2)} ${esc(t('inviteText'))}.</p>
      ${parentsHtml(ctx)}
      ${verse ? `<div class="pull">${verse}</div>` : ''}
      ${d ? `<div class="agenda"><div class="agenda-day">${d.day}</div><div><b>${esc(d.weekday)}</b><span>${esc(d.month)} de ${d.year}</span>${d.time ? `<span>às ${esc(d.time)}</span>` : ''}${ev.venue ? `<span>${esc(ev.venue)}</span>` : ''}</div></div>` : ''}
    </section>`;
  }
  if (model === 2) {
    return `<section class="block card-sheet reveal">
      ${bouquet('bq-tl')}${bouquet('bq-br')}
      ${blessing}
      ${parentsHtml(ctx)}
      <h2 class="names"><span>${esc(n1)}</span><i>&amp;</i><span>${esc(n2)}</span></h2>
      <p class="invite-text">${esc(t('inviteText'))}</p>
      ${d ? `<div class="date-row"><span>${esc(d.weekday)}</span><b>${d.day}</b><span>${esc(d.month)}</span></div><p class="date-year">${d.year}${d.time ? ` · às ${esc(d.time)}` : ''}</p>` : ''}
      ${ev.venue ? `<p class="venue">${esc(ev.venue)}</p>` : ''}
      ${verse}
    </section>`;
  }
  if (model === 3) {
    return `<section class="block invite-min reveal">
      <p class="label">01 — Convite</p>
      ${blessing}
      ${parentsHtml(ctx)}
      <h2 class="names">${esc(n1)}<span class="amp">&amp;</span>${esc(n2)}</h2>
      <p class="invite-text">${esc(t('inviteText'))}</p>
      ${d ? `<p class="date-min">${d.day}.${d.monthNum}.${d.year}</p><p class="date-sub">${esc(d.weekday)}${d.time ? ` · ${esc(d.time)}` : ''}</p>` : ''}
      ${verse}
    </section>`;
  }
  // 4 Passagem: itinerário do dia
  const boarding = minus30(ev.time);
  return `<section class="block itinerary reveal">
    <p class="kicker">Itinerário</p>
    <h2 class="h2">${esc(n1)} &amp; ${esc(n2)}</h2>
    <p class="invite-text">${esc(t('inviteBlessing'))}, ${esc(t('inviteText'))}.</p>
    ${parentsHtml(ctx)}
    <ol class="legs">
      ${boarding ? `<li><time>${boarding.replace(':', 'h')}</time><div><b>Embarque</b><span>Chegada dos convidados</span></div></li>` : ''}
      <li><time>${esc(d?.time || '--')}</time><div><b>Decolagem</b><span>Cerimônia${ev.venue ? ` · ${esc(ev.venue)}` : ''}</span></div></li>
      <li><time>${plane('leg-plane')}</time><div><b>Destino: festa</b><span>Recepção logo em seguida</span></div></li>
    </ol>
    ${verse}
  </section>`;
}

/* Abertura de cada modelo -------------------------------------------------------- */
function openingHtml(ctx) {
  const { model, d, n1, n2, couple, photos, guest, ev } = ctx;
  const to = guest ? `<p class="op-to">Para <b>${esc(guest)}</b></p>` : '';
  if (model === 1) {
    const photo = photos.capa?.data;
    return `<div class="opening op-editorial" id="opening">
      <div class="cover"${photo ? '' : ' data-nophoto'}>
        ${photo ? `<img class="cover-photo" src="${esc(photo)}" alt="" />` : ''}
        <div class="cover-shade"></div>
        <header class="masthead"><span class="mast">SIM</span><small>Edição especial · Nº 1${d ? ` · ${esc(d.month)} ${d.year}` : ''}</small></header>
        <div class="coverlines">
          <p><b>Exclusivo</b>${esc(n1)} e ${esc(n2)} contam tudo sobre o grande dia</p>
          <p><b>Agenda</b>${d ? `${d.day}.${d.monthNum}.${d.year}` : 'Data em breve'}: anote, avise o chefe e separe a roupa</p>
          <p><b>Guia</b>Onde vai ser, o que vestir e como confirmar</p>
        </div>
        <h1 class="cover-names"><span>${esc(n1)}</span><em>&amp;</em><span>${esc(n2)}</span></h1>
        <p class="cover-kicker">O sim mais esperado do ano</p>
        ${to}
        <div class="cover-foot">${barcode(couple)}<button type="button" class="open-btn" data-open>Abrir a edição <span aria-hidden="true">→</span></button></div>
      </div>
    </div>`;
  }
  if (model === 2) {
    return `<div class="opening op-floral" id="opening">
      <div class="fl-card">
        ${bouquet('bq-tl')}${bouquet('bq-br')}
        <p class="op-kicker">Você recebeu um convite</p>
        <div class="fl-mono">${wreath()}<span>${esc(initialsOf(couple).split('').join(' & '))}</span></div>
        <h1 class="fl-names">${esc(n1)} <i>&amp;</i> ${esc(n2)}</h1>
        ${d ? `<p class="fl-date">${d.day} · ${esc(d.month)} · ${d.year}</p>` : ''}
        ${to}
        <button type="button" class="open-btn" data-open>Abrir o convite</button>
      </div>
    </div>`;
  }
  if (model === 3) {
    const [a, b] = initialsOf(couple).split('');
    return `<div class="opening op-minimal" id="opening">
      <div class="mn-mono">
        <svg class="mn-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/></svg>
        <span class="mn-a">${esc(a || '')}</span><span class="mn-line"></span><span class="mn-b">${esc(b || '')}</span>
      </div>
      <p class="mn-names">${esc(n1)} &amp; ${esc(n2)}</p>
      ${d ? `<p class="mn-date">${d.day}.${d.monthNum}.${d.year}</p>` : ''}
      ${to}
      <button type="button" class="open-btn" data-open>Abrir</button>
    </div>`;
  }
  const boarding = minus30(ev.time);
  const code = initialsOf(couple) || 'MR';
  return `<div class="opening op-pass" id="opening">
    <p class="op-kicker">Cartão de embarque</p>
    <div class="pass">
      <div class="pass-main">
        <header class="pass-head"><span>${plane('head-plane')} Voo do Amor</span><small>Classe: convidado especial</small></header>
        <div class="route">
          <div><b>SOL</b><small>Solteiros</small></div>
          <div class="route-line">${plane('route-plane')}</div>
          <div><b>CAS</b><small>Casados</small></div>
        </div>
        <dl class="pass-grid">
          <div><dt>Passageiro</dt><dd>${esc(guest || 'Convidado especial')}</dd></div>
          <div><dt>Voo</dt><dd>${esc(code)} ${d ? d.day + d.monthNum : '0000'}</dd></div>
          <div><dt>Data</dt><dd>${d ? `${d.day} ${d.monthShort} ${d.year}` : 'Em breve'}</dd></div>
          <div><dt>Embarque</dt><dd>${esc(boarding || '--:--')}</dd></div>
          <div><dt>Portão</dt><dd>${esc(ev.venue || 'A definir')}</dd></div>
          <div><dt>Assento</dt><dd>Perto da pista</dd></div>
        </dl>
        <p class="pass-couple">${esc(n1)} &amp; ${esc(n2)}</p>
      </div>
      <div class="pass-stub">
        <small>Destino</small><b>Nosso casamento</b>
        ${barcode(couple)}
      </div>
    </div>
    <button type="button" class="open-btn" data-open>Fazer check-in</button>
  </div>`;
}

/* Corpo do convite (depois de abrir) ------------------------------------------- */
function heroHtml(ctx) {
  const { model, n1, n2, d, photos } = ctx;
  if (model === 1) return '';
  if (model === 2) return '';
  if (model === 3) return photos.capa?.data ? `<figure class="min-photo reveal"><img src="${esc(photos.capa.data)}" alt="Foto de ${esc(ctx.couple)}" /></figure>` : '';
  return `<header class="pass-hero reveal">${plane('hero-plane')}<p>Prepare-se para decolar com</p><h1>${esc(n1)} <span>&amp;</span> ${esc(n2)}</h1>${d ? `<p class="pass-hero-date">${d.day} ${esc(d.month)} ${d.year}</p>` : ''}</header>`;
}

function bodyHtml(ctx) {
  return `<main class="invite" id="invite">
    ${heroHtml(ctx)}
    ${inviteHtml(ctx)}
    ${countdownHtml(ctx)}
    ${placeHtml(ctx)}
    ${infosHtml(ctx)}
    ${giftsHtml(ctx)}
    ${rsvpHtml(ctx)}
    ${closingHtml(ctx)}
  </main>`;
}

/* Comportamento -------------------------------------------------------------------- */
let toastTimer;
function toast(text) {
  const el = $('#toast'); el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function startCountdown(ev) {
  const box = $('[data-countdown]');
  if (!box) return;
  const tick = () => {
    const p = countdownParts(ev.date, ev.time);
    if (!p) { box.closest('.countdown').hidden = true; return; }
    const v = { dias: p.days, horas: p.hours, min: p.minutes, seg: p.seconds };
    Object.entries(v).forEach(([k, n]) => { box.querySelector(`[data-cd="${k}"]`).textContent = String(n).padStart(2, '0'); });
  };
  tick(); setInterval(tick, 1000);
}

function setupReveal() {
  const items = $$('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  items.forEach(el => io.observe(el));
}

function setupOpening(ctx) {
  const opening = $('#opening'), button = $('[data-open]', opening);
  const finish = () => {
    opening.remove();
    document.body.classList.remove('is-locked');
    $('#invite').classList.add('is-open');
    setupReveal();
  };
  // Link com #local, #rsvp ou #convite pula a abertura e vai direto para a parte.
  if (location.hash.length > 1) {
    finish();
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    return;
  }
  button.addEventListener('click', () => {
    if (opening.classList.contains('is-opening')) return;
    opening.classList.add('is-opening');
    if (ctx.model === 4 && !reducedMotion) confetti(button, CONFETTI[4], { amount: 60, spread: .6 });
    setTimeout(finish, reducedMotion ? 0 : { 1: 1100, 2: 1300, 3: 1200, 4: 1500 }[ctx.model]);
  }, { once: false });
}

function setupRsvp(ctx) {
  const form = $('#rsvp-form'), done = $('#rsvp-done'), error = $('#form-error'), peopleField = $('#people-field');
  const key = `casamento-rsvp-${ctx.slug}`;
  const showDone = ({ name, attending, people }) => {
    const first = String(name).trim().split(/\s+/)[0];
    $('#done-title').textContent = attending ? (ctx.model === 4 ? 'Embarque confirmado!' : 'Presença confirmada!') : 'Resposta enviada';
    $('#done-text').textContent = attending
      ? `Obrigado, ${first}!${people > 1 ? ` Reservamos lugar para ${people} pessoas.` : ''} Mal podemos esperar para celebrar com você.`
      : `Obrigado por avisar com carinho, ${first}. Você vai fazer falta!`;
    form.hidden = true; done.hidden = false;
  };
  try { const saved = JSON.parse(localStorage.getItem(key)); if (saved?.name) showDone(saved); } catch {}
  $('#rsvp-again').addEventListener('click', () => { done.hidden = true; form.hidden = false; });
  form.querySelectorAll('input[name="attending"]').forEach(input => input.addEventListener('change', () => { peopleField.hidden = form.elements.attending.value !== 'sim'; }));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const name = form.elements.name.value.trim(), attending = form.elements.attending.value === 'sim';
    const people = attending ? Number(form.elements.people.value) : 0;
    error.textContent = '';
    if (name.length < 2) { error.textContent = 'Por favor, escreva o seu nome.'; form.elements.name.focus(); return; }
    const button = form.querySelector('button[type="submit"]'), label = button.textContent;
    button.disabled = true; button.textContent = 'Enviando...';
    try {
      await submitRsvp(ctx.slug, { name, attending, people, message: form.elements.message.value, product: 'conviteCasamento' });
      try { localStorage.setItem(key, JSON.stringify({ name, attending, people })); } catch {}
      showDone({ name, attending, people });
      done.focus({ preventScroll: true });
      if (attending) confetti(done.querySelector('.done-mark'), CONFETTI[ctx.model], { amount: 150 });
    } catch (err) {
      console.error('Falha ao enviar confirmação:', err);
      error.textContent = 'Não foi possível enviar agora. Verifique sua conexão e tente novamente.';
    } finally { button.disabled = false; button.textContent = label; }
  });
}

function bindCopy() {
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast('Chave Pix copiada.'); }
    catch { prompt('Copie a chave Pix:', b.dataset.copy); }
  }));
}

/* Início ----------------------------------------------------------------------------- */
async function main() {
  const { slug, site, model, photos, error } = await loadProductPage('conviteCasamento');
  app.classList.remove('loading'); app.removeAttribute('aria-busy');
  if (!site) { document.body.classList.remove('is-locked'); renderUnavailable(app, error); return; }
  const couple = site.couple || 'Os noivos';
  const [n1, n2] = splitCouple(couple);
  const ev = eventInfo(site, 'conviteCasamento');
  const guest = (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 60);
  const t = key => custom(site, key);
  const ctx = {
    site, slug, model, photos, couple, n1, n2, ev, t, guest,
    d: dateParts(ev.date, ev.time),
    parents: customList(site, 'parents'),
    infos: customList(site, 'infos'),
    verse: t('verse'),
    rsvpBy: t('rsvpBy'),
    pix: { key: t('pixKey'), holder: t('pixHolder'), title: t('pixTitle'), gifts: customList(site, 'sitePixGifts') },
  };
  document.title = `${couple} · Convite de casamento`;
  $('meta[name="theme-color"]').content = THEME[model];
  app.innerHTML = `${model === 2 ? WC_DEFS : ''}${openingHtml(ctx)}${bodyHtml(ctx)}`;
  bindCopy();
  startCountdown(ev);
  setupRsvp(ctx);
  setupOpening(ctx);
}

main().catch(err => {
  console.error(err);
  app.classList.remove('loading');
  document.body.classList.remove('is-locked');
  renderUnavailable(app, err);
});
