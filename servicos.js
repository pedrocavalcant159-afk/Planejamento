// Página de divulgação em formato de loja (link para mandar em grupos e no Instagram).
// Cada estilo de cada produto vira um card. Ao tocar, abre o modelo funcionando (casal de exemplo de lib/demo.js).
// Os preços vêm de public/loja (os mesmos da loja, salvos em Configurações no painel). Sem eles, usa os de lib/catalog.js.
// As imagens dos cards ficam em img/servicos/<produto>-<modelo>.webp (prints das páginas de exemplo).
import { PRODUCTS, TEMPLATES, modelsFor, money, esc } from './lib/catalog.js';

// WhatsApp de atendimento: só números, com DDD (ex.: '27999998888').
const WHATSAPP = '27996588687';
const FIRESTORE_LOJA = 'https://firestore.googleapis.com/v1/projects/plancasa-d6785/databases/(default)/documents/public/loja';

const INFO = {
  conviteCasamento: {
    type: 'Convite de casamento · Interativo', name: 'Convite', msg: 'o convite de casamento',
    text: 'O convite do casamento para mandar por link. Cada modelo abre de um jeito: capa de revista, cartão com flores, monograma ou cartão de embarque. Dá para personalizar com o nome de cada convidado.',
    items: ['Abertura animada, diferente em cada modelo', 'Pais dos noivos, data, local com mapa e traje', 'Confirmação de presença que cai direto no organizador', 'Link com o nome do convidado: "Para Tia Ana"'],
  },
  convite: {
    type: 'Convite de chá de panela · Interativo', name: 'Convite', msg: 'o convite interativo',
    text: 'O convidado recebe um link, abre o envelope e encontra o convite com fotos, roteiro do dia e mapa. A confirmação de presença é feita ali mesmo e vocês acompanham quem vem.',
    items: ['Envelope que abre com animação', 'Confirmação de presença com número de pessoas', 'Contagem regressiva, mapa, roteiro e Pix'],
  },
  site: {
    type: 'Site de casamento · Com confirmação', name: 'Site', msg: 'o site de casamento',
    text: 'Uma página só de vocês para mandar aos convidados: contagem regressiva, nossa história, galeria de fotos, local da cerimônia e da festa e confirmação de presença.',
    items: ['Nossa história e galeria de fotos', 'Cerimônia e festa com mapa', 'Confirmação de presença que cai direto no organizador'],
  },
  lista: {
    type: 'Lista de presentes · Chá de panela', name: 'Lista', msg: 'a lista de presentes',
    text: 'O convidado escolhe o presente e ele sai da lista na hora, sem ninguém dar repetido. Também dá para presentear por Pix, com valores divertidos.',
    items: ['Lista pronta, editada com os itens de vocês', 'Presente escolhido some para os outros', 'Pix com valores divertidos'],
  },
  organizador: {
    type: 'Planejamento · Para o casal', name: 'Organizador de casamento', msg: 'o organizador de casamento',
    text: 'Um painel para planejar o casamento inteiro a dois, no celular ou no computador, com uma cerimonialista virtual que tira dúvidas e lembra dos prazos.',
    items: ['Convidados, mesas e confirmações', 'Financeiro com parcelas e orçamentos de fornecedores', 'Checklist por mês, cronograma e roteiro do dia', 'Lua de mel, inspirações e documentos'],
  },
  ebook: {
    type: 'PDF para imprimir · Chá de panela', name: 'Ebook do chá de panela', msg: 'o ebook do chá de panela',
    text: 'Brincadeiras, checklists e cartelas personalizadas com os nomes de vocês, prontas para imprimir e levar para o chá.',
    items: ['Brincadeiras e cartelas para imprimir', 'Checklist do chá', 'Personalizado com os nomes do casal'],
  },
};

// Ordem da vitrine: os 4 estilos de cada produto, depois os produtos sem estilo.
const ITEMS = [
  ...Object.keys(modelsFor('conviteCasamento')).map(model => ({ product: 'conviteCasamento', model: Number(model) })),
  ...['convite', 'site', 'lista'].flatMap(product => Object.keys(TEMPLATES).map(model => ({ product, model: Number(model) }))),
  { product: 'organizador' }, { product: 'ebook' },
];

const waUrl = text => (WHATSAPP ? `https://wa.me/55${WHATSAPP.replace(/\D/g, '').replace(/^55/, '')}?text=${encodeURIComponent(text)}` : '');
const demoUrl = (product, model) => `${PRODUCTS[product].page}?c=demo&m=${model}`;
const modelOf = (product, model) => modelsFor(product)[model];
const titleOf = ({ product, model }) => (model ? `${INFO[product].name} ${modelOf(product, model).name}` : INFO[product].name);
// Fundo do card: cor do estilo (o convite de casamento tem cores próprias).
const bgOf = ({ product, model }) => (model ? (product === 'conviteCasamento' ? `w${model}` : model) : product);
// Selo "Novo": convites de casamento e as variações de cor.
const isNew = ({ product, model }) => product === 'conviteCasamento' || Boolean(TEMPLATES[model]?.base);

let prices = {};
const priceOf = key => { const p = Number(prices[key]); return Number.isFinite(p) && p >= 1 && p <= 2000 ? p : PRODUCTS[key].price; };

// Arte do card: print do modelo dentro de um celular, ou um desenho para os produtos sem página pública.
function art(item, big = false) {
  if (item.model) return `<div class="sv-phone"><img src="img/servicos/${item.product}-${item.model}.webp" alt="" loading="lazy" /></div>`;
  if (item.product === 'organizador') return `<div class="sv-mock-planner${big ? ' is-big' : ''}">
    <b>Nosso casamento</b><small>faltam 210 dias</small>
    <div class="sv-mock-bar"><i></i></div>
    <span class="is-done">Buffet contratado</span><span class="is-done">Lista de convidados</span><span>Provar o vestido</span><span>Fechar a decoração</span>
  </div>`;
  return `<div class="sv-mock-book${big ? ' is-big' : ''}"><small>Ebook</small><b>Chá de<br><em>panela</em></b><span>Marina &amp; Rafael</span></div>`;
}

function card(item, index) {
  const { product, model } = item;
  return `<button type="button" class="sv-card" data-cat="${model ? product : 'extra'}" data-index="${index}">
    <div class="sv-card-art sv-bg-${bgOf(item)}">${art(item)}${model ? `<span class="sv-badge">${esc(modelOf(product, model).name)}</span>${isNew(item) ? '<span class="sv-badge sv-badge-new">Novo</span>' : ''}` : ''}</div>
    <span class="sv-card-type">${esc(INFO[product].type.split(' · ')[0])}</span>
    <h3>${esc(titleOf(item))}</h3>
    <span class="sv-card-price" data-price="${product}">${money(priceOf(product))}</span>
  </button>`;
}

const dialog = document.getElementById('sv-dialog');

function openItem(index) {
  const item = ITEMS[index], { product, model } = item, info = INFO[product];
  const want = `Oi! Vi seus serviços e quero ${info.msg}${model ? ` no estilo ${modelOf(product, model).name}` : ''}.`;
  const siblings = model ? ITEMS.map((it, i) => [it, i]).filter(([it]) => it.product === product) : [];
  dialog.innerHTML = `<div class="sv-d">
    <button type="button" class="sv-d-close" data-close aria-label="Fechar">×</button>
    <div class="sv-d-view sv-bg-${bgOf(item)}">
      ${model ? `<div class="sv-phone sv-phone-live"><iframe src="${demoUrl(product, model)}" title="Exemplo: ${esc(titleOf(item))}"></iframe></div>
        <a class="sv-d-open" href="${demoUrl(product, model)}" target="_blank" rel="noopener">Abrir em tela cheia ↗</a>` : art(item, true)}
    </div>
    <div class="sv-d-info">
      <span class="sv-card-type">${esc(info.type)}</span>
      <h2 id="sv-d-title">${esc(titleOf(item))}</h2>
      <p class="sv-d-price" data-price="${product}">${money(priceOf(product))}</p>
      ${model ? `<p class="sv-d-style">${esc(modelOf(product, model).description)}.</p>` : ''}
      <p>${esc(info.text)}</p>
      <ul>${info.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      ${siblings.length ? `<p class="sv-d-label">Outros estilos</p><div class="sv-d-styles">${siblings.map(([it, i]) => `<button type="button" class="sv-bg-${bgOf(it)}" data-go="${i}" aria-pressed="${it.model === model}">${esc(modelOf(it.product, it.model).name)}</button>`).join('')}</div>` : ''}
      <div class="sv-d-actions">
        <a class="sv-btn sv-btn-wa" data-wa="${esc(want)}" href="#contato"><span class="sv-wa-ic" aria-hidden="true"></span>Quero esse</a>
        <a class="sv-btn sv-btn-line" href="comprar.html?produto=${product}">Comprar pelo site</a>
      </div>
      <p class="sv-d-note">${model ? 'Casal de exemplo: no de vocês vão os seus nomes, fotos, cores e textos.' : 'Personalizado com os nomes e os dados de vocês.'}</p>
    </div>
  </div>`;
  wireWhatsApp(dialog);
  dialog.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => openItem(Number(b.dataset.go))));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  history.replaceState(null, '', `#${keyOf(item)}`);
  if (!dialog.open) dialog.showModal();
}

function wireWhatsApp(root = document) {
  root.querySelectorAll('[data-wa]').forEach(a => {
    const url = waUrl(a.dataset.wa);
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
}

async function loadPrices() {
  try {
    const res = await fetch(FIRESTORE_LOJA);
    if (!res.ok) return;
    const fields = (await res.json())?.fields?.prices?.mapValue?.fields || {};
    prices = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, Number(v.doubleValue ?? v.integerValue)]));
    document.querySelectorAll('[data-price]').forEach(el => { el.textContent = money(priceOf(el.dataset.price)); });
  } catch (e) { console.warn('Preços da loja indisponíveis, usando os padrões.', e); }
}

const grid = document.getElementById('sv-grid');
grid.innerHTML = ITEMS.map(card).join('');
grid.addEventListener('click', e => { const c = e.target.closest('.sv-card'); if (c) openItem(Number(c.dataset.index)); });

document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
  const f = btn.dataset.filter;
  grid.querySelectorAll('.sv-card').forEach(c => { c.hidden = f !== 'todos' && c.dataset.cat !== f; });
}));

// Fechar tocando fora e parar o exemplo ao fechar.
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => { dialog.innerHTML = ''; if (location.hash.length > 1 && hashIndex() >= 0) history.replaceState(null, '', location.pathname + location.search); });

// Link direto para um modelo: servicos.html#site-2 (produto-estilo) ou #organizador.
function hashIndex() {
  const [product, model] = location.hash.slice(1).split('-');
  return ITEMS.findIndex(it => it.product === product && (it.model || 0) === Number(model || 0));
}
const keyOf = ({ product, model }) => (model ? `${product}-${model}` : product);

wireWhatsApp();
loadPrices();
if (hashIndex() >= 0) openItem(hashIndex());
