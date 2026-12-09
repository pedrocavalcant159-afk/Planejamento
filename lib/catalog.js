// Catálogo de produtos e modelos vendidos na plataforma.
// Modelos do ebook e do organizador.
export const MODELS = {
  1: { name: 'Jardim', description: 'Verde oliva, folhagens e serifa elegante' },
  2: { name: 'Rosé', description: 'Rosa antigo, flores e letra cursiva' },
  3: { name: 'Gala', description: 'Noite escura, dourado e brilho' },
};
// Modelos das páginas públicas (convite, lista de presentes e site de casamento).
// 1 a 4 têm layout próprio. Os demais reaproveitam o layout de `base` com outras cores e letras
// (lib/variants.css): ink = cor dos desenhos de fundo, particles = cores das partículas, theme = cor da barra do celular.
export const TEMPLATES = {
  1: { name: 'Terracota', description: 'Caramelo e rosado, papel rasgado, fotos em preto e branco e desenhos de cozinha' },
  2: { name: 'Figurinha', description: 'Verde folha, rostos recortados, polaroids e botões estilo app' },
  3: { name: 'Elegante', description: 'Verde-musgo, selo de cera dourado, foto grande e ramos' },
  4: { name: 'Oliva', description: 'Creme e oliva, traço à mão, tábua com a data e Pix divertido' },
  5: { name: 'Bordô', base: 3, description: 'Vinho profundo, dourado e letras clássicas, com selo de cera', ink: '#7a2533', theme: '#fbf7f3', particles: ['#7a2533', '#a8474f', '#c9a24f', '#e6d39a', '#d9b8b8'] },
  6: { name: 'Clássico', base: 3, description: 'Preto, marfim e dourado, com envelope claro sobre fundo escuro', ink: '#1f1d1a', theme: '#faf8f2', particles: ['#1f1d1a', '#c9a24f', '#e6d39a', '#d8d2c4', '#8f897e'] },
  7: { name: 'Noite', base: 3, description: 'Azul-marinho e dourado, como uma festa sob as estrelas', ink: '#1f2d5c', theme: '#f7f8fb', particles: ['#1f2d5c', '#3d5297', '#c9a24f', '#e6d39a', '#aab4d4'] },
  8: { name: 'Azul Vintage', base: 4, description: 'Azul porcelana e branco, traço à mão e jeitinho de louça antiga', ink: '#2c4878', theme: '#f6f8fb', particles: ['#5677b3', '#8ea6d4', '#c9d5ea', '#2c4878', '#b8c6e2'] },
  9: { name: 'Lavanda', base: 4, description: 'Lilás suave e creme, traço à mão e clima de jardim', ink: '#6c5791', theme: '#faf8fc', particles: ['#8a72b0', '#b5a3d4', '#ddd2ec', '#6c5791', '#c9bce0'] },
  10: { name: 'Rosé', base: 1, description: 'Rosa antigo, papel rasgado, letra cursiva e fotos coloridas', ink: '#9c4f61', theme: '#d08a98', particles: ['#d08a98', '#e8b4bf', '#f6dfe3', '#f0c9cf', '#b05c6f'] },
};
// Modelos do convite de casamento (casamento.html): cada um tem layout próprio, sem desenhos de rosto.
export const WEDDING_MODELS = {
  1: { name: 'Editorial', description: 'Capa de revista com a foto do casal, nomes enormes e manchetes divertidas' },
  2: { name: 'Floral', description: 'Flores em aquarela, letra cursiva e tons suaves' },
  3: { name: 'Minimalista', description: 'Branco, monograma com as iniciais e linhas finas' },
  4: { name: 'Passagem', description: 'Cartão de embarque para o casamento, com portão, assento e check-in' },
};
// Layout usado por um modelo (as variações de cor usam o layout do modelo base).
export const layoutOf = model => Number(TEMPLATES[model]?.base || model);

// event: qual conjunto de data/local o produto usa ('cha' = chá de panela, 'casamento').
// templates: true quando o produto tem página pública com fotos e textos do casal (usa TEMPLATES, ou os próprios models).
export const PRODUCTS = {
  convite: { name: 'Convite virtual interativo', short: 'Convite', event: 'cha', page: 'convite.html', price: 39.9, templates: true },
  lista: { name: 'Lista de presentes', short: 'Lista de presentes', event: 'cha', page: 'lista.html', price: 29.9, templates: true },
  conviteCasamento: { name: 'Convite de casamento', short: 'Convite do casamento', event: 'casamento', page: 'casamento.html', price: 39.9, templates: true, models: WEDDING_MODELS },
  ebook: { name: 'Ebook PDF chá de panela', short: 'Ebook', event: 'cha', page: null, price: 19.9 },
  site: { name: 'Site de casamento', short: 'Site', event: 'casamento', page: 'site.html', price: 59.9, templates: true },
  organizador: { name: 'Organizador de casamento', short: 'Organizador', event: 'casamento', page: 'index.html', price: 49.9 },
};
export const PRODUCT_KEYS = Object.keys(PRODUCTS);
export const modelsFor = product => PRODUCTS[product]?.models || (PRODUCTS[product]?.templates ? TEMPLATES : MODELS);
export const modelName = (product, model) => modelsFor(product)[model]?.name || '';

export const STATUS = {
  aguardando: { label: 'Aguardando pagamento', tone: 'amber' },
  pago: { label: 'Pago', tone: 'green' },
  cancelado: { label: 'Cancelado', tone: 'red' },
};

export const slugify = value => String(value || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export const money = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function dateLong(iso, withWeekday = false) {
  if (!iso) return 'Data a definir';
  return new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { ...(withWeekday ? { weekday: 'long' } : {}), day: 'numeric', month: 'long', year: 'numeric' });
}

export const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Link público de um produto para um cliente, relativo à pasta atual do site.
export function productLink(product, slug) {
  const page = PRODUCTS[product]?.page;
  if (!page) return '';
  const base = new URL('.', location.href);
  return new URL(product === 'organizador' ? page : `${page}?c=${encodeURIComponent(slug)}`, base).href;
}
