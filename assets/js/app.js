const state = { products: [], filtered: [] };
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const els = {
  grid: document.getElementById('productGrid'),
  resultCount: document.getElementById('resultCount'),
  search: document.getElementById('searchInput'),
  category: document.getElementById('categoryFilter'),
  metal: document.getElementById('metalFilter'),
  gemstone: document.getElementById('gemstoneFilter'),
  occasion: document.getElementById('occasionFilter'),
  collection: document.getElementById('collectionFilter'),
  minPrice: document.getElementById('minPrice'),
  maxPrice: document.getElementById('maxPrice'),
  reset: document.getElementById('resetFilters'),
  downloadFiltered: document.getElementById('downloadFiltered'),
  downloadFull: document.getElementById('downloadFull')
};

document.getElementById('year').textContent = new Date().getFullYear();

async function init() {
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error('Could not load data/products.json');
    state.products = await response.json();
    document.getElementById('statProducts').textContent = state.products.length;
    hydrateFilters();
    bindEvents();
    applyFilters();
  } catch (error) {
    els.grid.innerHTML = `<div class="empty">Catalogue could not be loaded. Run through a local server, not direct file opening. Error: ${error.message}</div>`;
  }
}

function unique(key) {
  return [...new Set(state.products.map(item => item[key]).filter(Boolean))].sort();
}

function fillSelect(select, values) {
  values.forEach(value => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

function hydrateFilters() {
  fillSelect(els.category, unique('category'));
  fillSelect(els.metal, unique('metal'));
  fillSelect(els.gemstone, unique('gemstone'));
  fillSelect(els.occasion, unique('occasion'));
  fillSelect(els.collection, unique('collection'));
}

function bindEvents() {
  [els.search, els.category, els.metal, els.gemstone, els.occasion, els.collection, els.minPrice, els.maxPrice]
    .forEach(el => el.addEventListener('input', applyFilters));
  els.reset.addEventListener('click', resetFilters);
  els.downloadFiltered.addEventListener('click', () => downloadCatalogue(state.filtered, 'ornativa-filtered-catalogue.pdf'));
  els.downloadFull.addEventListener('click', () => downloadCatalogue(state.products, 'ornativa-full-catalogue.pdf'));
}

function applyFilters() {
  const q = els.search.value.trim().toLowerCase();
  const min = Number(els.minPrice.value || 0);
  const max = Number(els.maxPrice.value || Number.MAX_SAFE_INTEGER);
  state.filtered = state.products.filter(product => {
    const text = [product.id, product.name, product.category, product.material, product.gemstone, product.collection, product.occasion].join(' ').toLowerCase();
    return (!q || text.includes(q))
      && (!els.category.value || product.category === els.category.value)
      && (!els.metal.value || product.metal === els.metal.value)
      && (!els.gemstone.value || product.gemstone === els.gemstone.value)
      && (!els.occasion.value || product.occasion === els.occasion.value)
      && (!els.collection.value || product.collection === els.collection.value)
      && product.price >= min
      && product.price <= max;
  });
  renderProducts(state.filtered);
}

function renderProducts(products) {
  els.resultCount.textContent = `${products.length} product${products.length === 1 ? '' : 's'} shown`;
  if (!products.length) {
    els.grid.innerHTML = '<div class="empty">No products match these filters.</div>';
    return;
  }
  els.grid.innerHTML = products.map(product => `
    <article class="product-card" itemscope itemtype="https://schema.org/Product">
      <figure>
        <img src="${product.image}" alt="${product.name}" loading="lazy" itemprop="image" />
        <span class="badge ${product.stock !== 'Available' ? 'out' : ''}">${product.stock}</span>
      </figure>
      <div class="card-body">
        <span class="product-id">SKU ${product.id}</span>
        <h3 itemprop="name">${product.name}</h3>
        <p itemprop="description">${product.description}</p>
        <div class="meta">
          <span>${product.category}</span><span>${product.material}</span><span>${product.weight}</span><span>${product.occasion}</span>
        </div>
        <div class="price" itemprop="offers" itemscope itemtype="https://schema.org/Offer">
          <meta itemprop="priceCurrency" content="INR" />
          <meta itemprop="price" content="${product.price}" />
          ${product.price ? product.priceDisplay : 'Price on request'} <small> / Price on request for bespoke orders</small>
        </div>
      </div>
    </article>
  `).join('');
}

function resetFilters() {
  [els.search, els.category, els.metal, els.gemstone, els.occasion, els.collection, els.minPrice, els.maxPrice]
    .forEach(el => el.value = '');
  applyFilters();
}

function downloadCatalogue(products, filename) {
  if (!products.length) {
    alert('No products to download for the selected filters.');
    return;
  }
  if (!window.jspdf) {
    window.print();
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  let y = 58;
  doc.setFont('times', 'bold');
  doc.setFontSize(28);
  doc.text('Ornativa', margin, y);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  y += 22;
  doc.text('Modern Maharani Fine Indian Jewellery', margin, y);
  y += 28;
  doc.setDrawColor(184, 134, 46);
  doc.line(margin, y, 550, y);
  y += 26;
  products.forEach((product, index) => {
    if (y > 720) { doc.addPage(); y = 58; }
    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    doc.text(`${index + 1}. ${product.name} (${product.id})`, margin, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lines = [
      `Category: ${product.category} | Collection: ${product.collection}`,
      `Material: ${product.material} | Gemstone: ${product.gemstone} | Weight: ${product.weight}`,
      `Occasion: ${product.occasion} | Stock: ${product.stock}`,
      `Price: ${product.price ? currency.format(product.price) : 'Price on request'}`,
      product.description
    ];
    lines.forEach(line => {
      const wrapped = doc.splitTextToSize(line, 500);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 13;
    });
    y += 12;
  });
  doc.save(filename);
}

init();
