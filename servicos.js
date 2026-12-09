// Página de divulgação (link para mandar em grupos e no Instagram): quem faz, serviços, estilos ao vivo e WhatsApp.
// Os preços vêm de public/loja (os mesmos da loja, salvos em Configurações no painel). Sem eles, usa os de lib/catalog.js.
import { PRODUCTS, TEMPLATES, money, esc } from './lib/catalog.js';

// WhatsApp de atendimento: só números, com DDD (ex.: '27999998888').
const WHATSAPP = '27996588687';
const FIRESTORE_LOJA = 'https://firestore.googleapis.com/v1/projects/plancasa-d6785/databases/(default)/documents/public/loja';

const INFO = {
  convite: {
    title: 'Convite virtual interativo',
    tag: 'Chá de panela',
    text: 'O convidado recebe um link, abre o convite com animação e confirma a presença ali mesmo. Vocês acompanham quem vem em tempo real.',
    items: ['Abertura animada, fotos e textos de vocês', 'Confirmação de presença com número de pessoas', 'Endereço com mapa, roteiro do dia e Pix'],
    preview: 'convite',
  },
  site: {
    title: 'Site de casamento',
    tag: 'Casamento',
    text: 'Uma página só de vocês para mandar aos convidados: contagem regressiva, nossa história, local, galeria de fotos e confirmação de presença.',
    items: ['Contagem regressiva e nossa história', 'Cerimônia e festa com mapa', 'Confirmação de presença que cai direto no organizador'],
    preview: 'site',
  },
  lista: {
    title: 'Lista de presentes',
    tag: 'Chá de panela',
    text: 'O convidado escolhe o presente e ele sai da lista na hora, sem ninguém dar repetido. Dá para presentear também por Pix.',
    items: ['Lista pronta para editar', 'Presente escolhido some para os outros', 'Pix com valores divertidos'],
    preview: 'lista',
  },
  organizador: {
    title: 'Organizador de casamento',
    tag: 'Planejamento',
    text: 'Um painel para planejar o casamento inteiro com o noivo(a), no celular ou no computador, com uma cerimonialista virtual que tira dúvidas.',
    items: ['Convidados, mesas e confirmações', 'Financeiro com parcelas e orçamentos de fornecedores', 'Checklist por mês, cronograma e roteiro do dia', 'Lua de mel, inspirações e documentos'],
  },
  ebook: {
    title: 'Ebook do chá de panela',
    tag: 'PDF',
    text: 'Brincadeiras, checklists e cartelas personalizadas com os nomes de vocês, prontas para imprimir.',
    items: ['Brincadeiras e cartelas para imprimir', 'Checklist do chá', 'Personalizado com os nomes do casal'],
  },
};
const ORDER = ['convite', 'site', 'lista', 'organizador', 'ebook'];

const waUrl = text => (WHATSAPP ? `https://wa.me/55${WHATSAPP.replace(/\D/g, '').replace(/^55/, '')}?text=${encodeURIComponent(text)}` : '');
const previewUrl = (page, model) => `${page}.html?c=demo&m=${model}`;

let prices = {};
const priceOf = key => { const p = Number(prices[key]); return Number.isFinite(p) && p >= 1 && p <= 2000 ? p : PRODUCTS[key].price; };

function card(key) {
  const p = PRODUCTS[key], info = INFO[key];
  const ask = `Oi! Vi seus serviços e quero o ${info.title.toLowerCase()}.`;
  const preview = info.preview ? `
    <div class="sv-preview">
      <div class="sv-styles" role="tablist" aria-label="Estilos do ${esc(info.title.toLowerCase())}">
        ${Object.entries(TEMPLATES).map(([n, t]) => `<button type="button" role="tab" class="sv-style sv-style-${n}" data-page="${info.preview}" data-model="${n}" aria-selected="${n === '1'}"><i aria-hidden="true"></i>${esc(t.name)}</button>`).join('')}
      </div>
      <p class="sv-style-desc" data-desc>${esc(TEMPLATES[1].description)}</p>
      <div class="sv-phone"><iframe loading="lazy" src="${previewUrl(info.preview, 1)}" title="Exemplo: ${esc(info.title)}, estilo ${esc(TEMPLATES[1].name)}"></iframe></div>
      <a class="sv-link" data-open href="${previewUrl(info.preview, 1)}" target="_blank" rel="noopener">Abrir o exemplo em tela cheia</a>
    </div>` : '';
  return `<article class="sv-product${info.preview ? ' has-preview' : ''}" id="${key}">
    <div class="sv-product-body">
      <span class="sv-tag">${esc(info.tag)}</span>
      <h3>${esc(info.title)}</h3>
      <p class="sv-price"><small>a partir de</small> <b data-price="${key}">${money(priceOf(key))}</b></p>
      <p>${esc(info.text)}</p>
      <ul>${info.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <div class="sv-product-actions">
        <a class="sv-btn sv-btn-wa" data-wa="${esc(ask)}" data-wa-base="${esc(ask)}" href="#contato"><span class="sv-wa-ic" aria-hidden="true"></span>Quero esse</a>
        <a class="sv-btn sv-btn-ghost" href="comprar.html?produto=${key}">Comprar pelo site</a>
      </div>
    </div>${preview}
  </article>`;
}

function wireWhatsApp(root = document) {
  root.querySelectorAll('[data-wa]').forEach(a => {
    const url = waUrl(a.dataset.wa);
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
}

function wirePreviews(root) {
  root.querySelectorAll('.sv-style').forEach(btn => btn.addEventListener('click', () => {
    const box = btn.closest('.sv-preview'), product = btn.closest('.sv-product');
    const { page, model } = btn.dataset, url = previewUrl(page, model), name = TEMPLATES[model].name;
    box.querySelectorAll('.sv-style').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    box.querySelector('[data-desc]').textContent = TEMPLATES[model].description;
    const frame = box.querySelector('iframe');
    frame.src = url; frame.title = `Exemplo: estilo ${name}`;
    box.querySelector('[data-open]').href = url;
    // "Quero esse" já leva o estilo escolhido na mensagem.
    const wa = product.querySelector('[data-wa-base]');
    wa.dataset.wa = `${wa.dataset.waBase.replace(/\.$/, '')}, no estilo ${name}.`;
    wireWhatsApp(product);
  }));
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

const list = document.getElementById('sv-products');
list.innerHTML = ORDER.map(card).join('');
wirePreviews(list);
wireWhatsApp();
loadPrices();
