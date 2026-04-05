/* ══════════════════════════════════════════════════
   LEITURA — app.js (inline)
══════════════════════════════════════════════════ */

const MONTHS = ['','Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

let books = JSON.parse(localStorage.getItem('leitura_books_ns') || '[]');
let spineColor = '#2e2a58';
let spineTextColor = '#f0eeff';
let selectedRating = 0;
let coverDataUrl = null;


// ════ STATUS PILLS ════
let selectedStatus = 'lido';
document.querySelectorAll('.status-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.status-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    selectedStatus = pill.dataset.status;
    document.getElementById('bookStatus').value = selectedStatus;
  });
});

// ════ SEARCH ════
function injectSearch() {
  const lc = document.querySelector('.list-container');
  if (!lc || document.getElementById('searchInput')) return;
  const wrap = document.createElement('div');
  wrap.className = 'search-bar-wrap';
  wrap.innerHTML = '<input type="text" id="searchInput" placeholder="Buscar por título ou autor…"/>';
  const yearTabs = document.getElementById('yearTabs');
  lc.insertBefore(wrap, yearTabs);
  document.getElementById('searchInput').addEventListener('input', () => renderList());
}

// ════ MOON PHASE ════
function updateMoon() {
  const moon = document.getElementById('moonEl');
  if (!moon) return;
  const h = new Date().getHours();
  // day: smaller/dimmer, night: full glow
  const isNight = h >= 19 || h < 7;
  const phase = ((new Date().getDate() % 30) / 30);
  if (isNight) {
    moon.style.opacity = '1';
    moon.style.width = moon.style.height = '48px';
    moon.style.boxShadow = `0 0 ${20 + phase*20}px rgba(242,201,76,${0.4+phase*0.3}), 0 0 60px rgba(242,201,76,0.15)`;
  } else {
    moon.style.opacity = '0.3';
    moon.style.width = moon.style.height = '36px';
    moon.style.boxShadow = '0 0 10px rgba(242,201,76,0.2)';
  }
}
updateMoon();
setInterval(updateMoon, 60000);

// ════ EXPORT / IMPORT ════
document.getElementById('exportBtn').addEventListener('click', () => {
  const data = JSON.stringify(books, null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'leitura-backup-' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  showToast('✦ Backup exportado com sucesso!');
});

document.getElementById('importFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const imported = JSON.parse(ev.target.result);
      if (!Array.isArray(imported)) throw new Error();
      if (confirm(`Importar ${imported.length} livro(s)? Isso vai mesclar com sua biblioteca atual.`)) {
        const existingIds = new Set(books.map(b => b.id));
        const newBooks = imported.filter(b => !existingIds.has(b.id));
        books = [...books, ...newBooks];
        saveBooks(); updateCount(); renderShelf();
        showToast(`✦ ${newBooks.length} livro(s) importado(s)!`);
      }
    } catch { showToast('Arquivo inválido — use um backup exportado pelo LEITURA.'); }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// ════ STATS PAGE ════
function renderStats() {
  const container = document.getElementById('statsContent');
  if (!container) return;
  if (books.length === 0) {
    container.innerHTML = '<div class="empty-list"><span>📊</span><p>Adicione livros para ver suas estatísticas.</p></div>';
    return;
  }

  const total = books.length;
  const rated = books.filter(b => b.rating > 0);
  const avgRating = rated.length ? (rated.reduce((s,b) => s+b.rating, 0)/rated.length).toFixed(1) : '—';
  const lidos   = books.filter(b => !b.status || b.status === 'lido').length;
  const lendo   = books.filter(b => b.status === 'lendo').length;
  const quero   = books.filter(b => b.status === 'quero').length;

  // month with most books
  const byMonth = {};
  books.forEach(b => { if(b.month && b.year) { const k=`${MONTHS[b.month]} ${b.year}`; byMonth[k]=(byMonth[k]||0)+1; } });
  const topMonth = Object.entries(byMonth).sort((a,b)=>b[1]-a[1])[0];

  // books per year for chart
  const byYear = {};
  books.forEach(b => { const y=b.year||'Sem ano'; byYear[y]=(byYear[y]||0)+1; });
  const maxYear = Math.max(...Object.values(byYear));
  const sortedYears = Object.entries(byYear).sort((a,b)=>b[0]-a[0]).slice(0,6);

  // genres
  const byGenre = {};
  books.forEach(b => { if(b.genre) { byGenre[b.genre]=(byGenre[b.genre]||0)+1; } });
  const sortedGenres = Object.entries(byGenre).sort((a,b)=>b[1]-a[1]);

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total de Livros</div>
        <div class="stat-value">${total}</div>
        <div class="stat-sub">na biblioteca</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Avaliação Média</div>
        <div class="stat-value">${avgRating}</div>
        <div class="stat-sub">de 5 estrelas</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Mês Mais Produtivo</div>
        <div class="stat-value" style="font-size:1.1rem;padding-top:4px">${topMonth ? topMonth[0] : '—'}</div>
        <div class="stat-sub">${topMonth ? topMonth[1]+' livro(s)' : 'sem dados'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Gêneros Distintos</div>
        <div class="stat-value">${sortedGenres.length}</div>
        <div class="stat-sub">categorias</div>
      </div>
    </div>

    <div class="stats-section">
      <div class="stats-section-title">STATUS DE LEITURA</div>
      <div class="status-row">
        <div class="status-stat"><div class="dot" style="background:#4caf80"></div>${lidos} lido${lidos!==1?'s':''}</div>
        <div class="status-stat"><div class="dot" style="background:#4caaff"></div>${lendo} lendo</div>
        <div class="status-stat"><div class="dot" style="background:var(--gold)"></div>${quero} quero ler</div>
      </div>
    </div>

    ${sortedYears.length ? `
    <div class="stats-section">
      <div class="stats-section-title">LIVROS POR ANO</div>
      <div class="chart-bar-wrap">
        ${sortedYears.map(([y,n]) => `
          <div class="chart-bar-row">
            <div class="chart-bar-label">${y}</div>
            <div class="chart-bar-track">
              <div class="chart-bar-fill" style="width:${Math.round(n/maxYear*100)}%">
                <span>${n}</span>
              </div>
            </div>
          </div>`).join('')}
      </div>
    </div>` : ''}

    ${sortedGenres.length ? `
    <div class="stats-section">
      <div class="stats-section-title">GÊNEROS</div>
      <div class="genre-chips">
        ${sortedGenres.map(([g,n]) => `<div class="genre-chip">${g}<span>${n}</span></div>`).join('')}
      </div>
    </div>` : ''}
  `;
}

// ── NAV ──
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = link.dataset.page;
    const currentPage = document.querySelector('.page.active');
    if (currentPage && currentPage.id === `page-${page}`) return;

    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    if (currentPage) {
      currentPage.classList.add('leaving');
      currentPage.addEventListener('animationend', () => {
        currentPage.classList.remove('active', 'leaving');
      }, { once: true });
    }

    setTimeout(() => {
      const next = document.getElementById(`page-${page}`);
      if (next) {
        next.classList.add('active');
        if (page === 'shelf') renderShelf();
        if (page === 'list') { activeYear = 'all'; renderList(); injectSearch(); }
        if (page === 'stats') renderStats();
      }
    }, 180);
  });
});

// ── STARS ──
document.querySelectorAll('.star').forEach(star => {
  star.addEventListener('click', () => {
    selectedRating = parseInt(star.dataset.val);
    document.getElementById('bookRating').value = selectedRating;
    updateStars();
  });
  star.addEventListener('mouseover', () => highlightStars(parseInt(star.dataset.val)));
  star.addEventListener('mouseout', updateStars);
});
function updateStars() {
  document.querySelectorAll('.star').forEach((s,i) => s.classList.toggle('active', i < selectedRating));
}
function highlightStars(n) {
  document.querySelectorAll('.star').forEach((s,i) => s.classList.toggle('active', i < n));
}

// ── COVER UPLOAD ──
const coverUpload = document.getElementById('coverUploadArea');
const coverInput  = document.getElementById('coverInput');
const coverPreview = document.getElementById('coverPreview');
const coverPlaceholder = document.getElementById('coverPlaceholder');
coverUpload.addEventListener('click', () => coverInput.click());
coverInput.addEventListener('change', e => {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    coverDataUrl = ev.target.result;
    coverPreview.src = coverDataUrl;
    coverPreview.style.display = 'block';
    coverPlaceholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
});

// ── SPINE PREVIEW ──
const spinePreview = document.getElementById('spinePreview');
const spineTextEl  = document.getElementById('spineText');
document.getElementById('bookTitle').addEventListener('input', e => {
  spineTextEl.textContent = e.target.value || 'Título do Livro';
});

document.querySelectorAll('.color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
    sw.classList.add('selected');
    spineColor = sw.dataset.color;
    document.getElementById('customColor').value = spineColor;
    spinePreview.style.background = spineColor;
  });
});
document.getElementById('customColor').addEventListener('input', e => {
  spineColor = e.target.value;
  spinePreview.style.background = spineColor;
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
});

document.getElementById('spineWidth').addEventListener('input', e => {
  document.getElementById('spineWidthVal').textContent = e.target.value + 'px';
  spinePreview.style.width = e.target.value + 'px';
});


document.querySelectorAll('.tc-swatch').forEach(tc => {
  tc.addEventListener('click', () => {
    document.querySelectorAll('.tc-swatch').forEach(t => t.classList.remove('selected'));
    tc.classList.add('selected');
    spineTextColor = tc.dataset.tc;
    spineTextEl.style.color = spineTextColor;
  });
});

// ── SAVE BOOK ──
document.getElementById('saveBook').addEventListener('click', () => {
  const title  = document.getElementById('bookTitle').value.trim();
  const author = document.getElementById('bookAuthor').value.trim();
  const month  = parseInt(document.getElementById('bookMonth').value) || null;
  const year   = parseInt(document.getElementById('bookYear').value)  || null;
  const rating = parseInt(document.getElementById('bookRating').value) || 0;
  const status = document.getElementById('bookStatus').value || 'lido';
  const genre  = document.getElementById('bookGenre').value || '';
  const notes  = document.getElementById('bookNotes').value.trim();
  const width  = parseInt(document.getElementById('spineWidth').value);
  const height = 180;

  if (!title || !author) { showMsg('Preencha o título e o autor.','error'); return; }

  books.push({ id:Date.now(), title, author, month, year, rating, status, genre, notes,
    cover: coverDataUrl || null,
    spine: { color:spineColor, width, height, textColor:spineTextColor }
  });
  saveBooks(); resetForm();
  showMsg('Livro adicionado à estante! ✦', 'success');
  updateCount();
});

function resetForm() {
  ['bookTitle','bookAuthor','bookYear'].forEach(id => document.getElementById(id).value='');
  document.getElementById('bookNotes').value='';
  document.getElementById('bookGenre').value='';
  selectedStatus='lido';
  document.getElementById('bookStatus').value='lido';
  document.querySelectorAll('.status-pill').forEach(p=>{p.classList.remove('active');if(p.dataset.status==='lido')p.classList.add('active');});
  document.getElementById('bookMonth').value = '';
  document.getElementById('bookRating').value = 0;
  selectedRating = 0; updateStars();
  coverDataUrl = null;
  coverPreview.style.display='none'; coverPreview.src='';
  coverPlaceholder.style.display='flex'; coverInput.value='';
  spineTextEl.textContent = 'Título do Livro';
}
function showMsg(text, type) {
  const el = document.getElementById('formMsg');
  el.textContent = text; el.className = 'form-msg ' + type;
  setTimeout(() => { el.textContent=''; el.className='form-msg'; }, 3500);
}
function saveBooks()  { localStorage.setItem('leitura_books_nf', JSON.stringify(books)); }
function updateCount(){ document.getElementById('totalBooks').textContent = books.length; }

// ── RENDER SHELF ──
const ROWS = [
  'arch1Row1','arch1Row2','arch1Row3',
  'arch2Row1','arch2Row2','arch2Row3',
  'arch3Row1','arch3Row2','arch3Row3',
];

function renderShelf() {
  ROWS.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
  const emptyMsg = document.getElementById('emptyShelf');
  if (books.length === 0) {
    emptyMsg.style.display = 'flex';
    document.querySelector('.bookcase').appendChild(emptyMsg);
    return;
  }
  emptyMsg.style.display = 'none';

  // Place books one by one, measuring actual fit in each row
  let bookIndex = 0;
  for (const rowId of ROWS) {
    if (bookIndex >= books.length) break;
    const row = document.getElementById(rowId);
    if (!row) continue;

    while (bookIndex < books.length) {
      const book = books[bookIndex];
      const spine = createSpineEl(book, bookIndex);
      spine.style.animationDelay = (bookIndex * 30) + 'ms';
      spine.classList.add('spine-appear');
      spine.style.flexShrink = '0'; // never shrink
      row.appendChild(spine);

      // Check if it overflows the row
      const rowRight = row.getBoundingClientRect().right;
      const spineRight = spine.getBoundingClientRect().right;
      if (spineRight > rowRight - 4) {
        // Doesn't fit — remove and move to next row
        row.removeChild(spine);
        break;
      }
      bookIndex++;
    }
  }
  initDragDrop();
}

function createSpineEl(book, idx) {
  const el = document.createElement('div');
  el.className = 'book-spine';
  el.style.background = book.spine.color;
  el.style.width  = book.spine.width  + 'px';
  el.style.height = book.spine.height + 'px';
  el.dataset.id = book.id;
  el.draggable = true;
  const label = document.createElement('span');
  label.className = 'spine-label';
  label.textContent = book.title;
  label.style.color = book.spine.textColor;
  el.appendChild(label);
  let dragStarted = false;
  // Status dot
  const dot = document.createElement('div');
  dot.className = 'status-dot ' + (book.status || 'lido');
  el.appendChild(dot);
  el.addEventListener('dragstart', () => { dragStarted = true; });
  el.addEventListener('click', () => {
    if (dragStarted) { dragStarted = false; return; }
    el.classList.add('opening');
    el.addEventListener('animationend', () => { el.classList.remove('opening'); openModal(book); }, {once:true});
  });
  return el;
}

// ── DRAG & DROP ──
let dragSrc = null;

function rowOverflows(row) {
  const spines = row.querySelectorAll('.book-spine');
  if (spines.length === 0) return false;
  const rowRight = row.getBoundingClientRect().right;
  const lastSpine = spines[spines.length - 1];
  return lastSpine.getBoundingClientRect().right > rowRight - 4;
}

function showToast(msg) {
  let toast = document.getElementById('shelfToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'shelfToast';
    toast.style.cssText = `
      position:fixed; bottom:2rem; left:50%; transform:translateX(-50%);
      background:rgba(30,28,56,0.96); border:1px solid rgba(155,136,255,0.4);
      color:#e8e4f0; font-family:var(--font-body); font-size:0.88rem;
      padding:12px 24px; border-radius:30px; z-index:10002;
      box-shadow:0 4px 20px rgba(0,0,0,0.5), 0 0 20px rgba(123,104,238,0.2);
      pointer-events:none; opacity:0; transition:opacity 0.25s;
      white-space:nowrap;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}

function initDragDrop() {
  let originRow = null;
  let originNext = null;

  document.querySelectorAll('.book-spine').forEach(spine => {
    spine.addEventListener('dragstart', e => {
      dragSrc = spine;
      originRow = spine.parentNode;
      originNext = spine.nextSibling;
      spine.style.opacity = '0.35';
      e.dataTransfer.effectAllowed = 'move';
    });

    spine.addEventListener('dragend', () => {
      if (dragSrc) dragSrc.style.opacity = '';

      // Check if the destination row overflows after drop
      const destRow = dragSrc ? dragSrc.parentNode : null;
      if (destRow && rowOverflows(destRow)) {
        // Revert to origin
        if (originNext && originNext.parentNode === originRow) {
          originRow.insertBefore(dragSrc, originNext);
        } else {
          originRow.appendChild(dragSrc);
        }
        dragSrc.style.opacity = '';
        showToast('✦ Prateleira cheia — não há espaço aqui');
      } else {
        syncBooksFromDOM();
      }

      dragSrc = null;
      originRow = null;
      originNext = null;
      document.querySelectorAll('.shelf-row').forEach(r => r.classList.remove('drag-over'));
    });

    spine.addEventListener('dragover', e => {
      e.preventDefault();
      if (!dragSrc || dragSrc === spine) return;
      e.dataTransfer.dropEffect = 'move';
      const rect = spine.getBoundingClientRect();
      const before = e.clientX < rect.left + rect.width / 2;
      const parent = spine.parentNode;
      if (before) parent.insertBefore(dragSrc, spine);
      else if (spine.nextSibling) parent.insertBefore(dragSrc, spine.nextSibling);
      else parent.appendChild(dragSrc);
    });
  });

  document.querySelectorAll('.shelf-row').forEach(row => {
    row.addEventListener('dragover', e => {
      e.preventDefault();
      row.classList.add('drag-over');
    });
    row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
    row.addEventListener('drop', e => {
      e.preventDefault();
      row.classList.remove('drag-over');
      if (!dragSrc) return;
      if (e.target === row) row.appendChild(dragSrc);
    });
  });
}

function syncBooksFromDOM() {
  const domOrder = [];
  document.querySelectorAll('.book-spine').forEach(el => {
    const id = parseInt(el.dataset.id);
    const book = books.find(b => b.id === id);
    if (book) domOrder.push(book);
  });
  if (domOrder.length === books.length) {
    books = domOrder;
    saveBooks();
  }
}

// ── RENDER LIST ──
let activeYear = 'all';

function buildYearTabs() {
  const tabs = document.getElementById('yearTabs');
  if (!tabs) return;
  // Collect unique years
  const years = [...new Set(books.map(b => b.year).filter(Boolean))].sort((a,b) => b-a);
  tabs.innerHTML = `<button class="year-tab ${activeYear==='all'?'active':''}" data-year="all">Todos</button>`;
  years.forEach(y => {
    const btn = document.createElement('button');
    btn.className = 'year-tab' + (activeYear == y ? ' active' : '');
    btn.dataset.year = y;
    btn.textContent = y;
    tabs.appendChild(btn);
  });
  tabs.querySelectorAll('.year-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeYear = btn.dataset.year === 'all' ? 'all' : parseInt(btn.dataset.year);
      tabs.querySelectorAll('.year-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderList();
    });
  });
}

function renderList() {
  const container = document.getElementById('listContent');
  buildYearTabs();
  container.innerHTML = '';

  if (books.length === 0) {
    container.innerHTML = `<div class="empty-list"><span>📖</span><p>Nenhum livro catalogado ainda.</p></div>`;
    return;
  }

  // Filter by year if needed
  const query = (document.getElementById('searchInput')?.value||'').toLowerCase().trim();
  let filtered = activeYear === 'all' ? books : books.filter(b => b.year == activeYear);
  if (query) filtered = filtered.filter(b =>
    b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-list"><span>📖</span><p>Nenhum livro encontrado.</p></div>`;
    return;
  }

  if (activeYear === 'all') {
    // Group by year, show year headers
    const byYear = {};
    filtered.forEach(b => {
      const y = b.year || 'Sem ano';
      if (!byYear[y]) byYear[y] = [];
      byYear[y].push(b);
    });
    const sortedYears = Object.keys(byYear).sort((a,b) => {
      if (a === 'Sem ano') return 1;
      if (b === 'Sem ano') return -1;
      return b - a;
    });
    sortedYears.forEach(year => {
      const title = document.createElement('div');
      title.className = 'year-section-title';
      title.textContent = year;
      container.appendChild(title);
      const grid = document.createElement('div');
      grid.className = 'book-grid';
      byYear[year].forEach(book => grid.appendChild(createBookCard(book)));
      container.appendChild(grid);
    });
  } else {
    const grid = document.createElement('div');
    grid.className = 'book-grid';
    filtered.forEach(book => grid.appendChild(createBookCard(book)));
    container.appendChild(grid);
  }
}

function createBookCard(book) {
  const card = document.createElement('div');
  card.className = 'book-card';
  const monthStr = book.month ? MONTHS[book.month] : '';
  const dateStr = [monthStr, book.year].filter(Boolean).join(' ') || '';
  card.innerHTML = `
    <div class="book-card-cover">
      ${book.cover
        ? `<img src="${book.cover}" alt="${book.title}"/>`
        : `<div class="spine-cover" style="background:${book.spine.color};color:${book.spine.textColor}">${book.title}</div>`
      }
    </div>
    <div class="book-card-info">
      <div class="book-card-title">${book.title}</div>
      <div class="book-card-author">${book.author}</div>
      <div class="book-card-meta">
        <span class="book-card-date">${dateStr}</span>
        <span class="book-card-stars">${starsHTML(book.rating)}</span>
      </div>
    </div>`;
  card.addEventListener('click', () => openModal(book));
  return card;
}

function starsHTML(r) {
  return [1,2,3,4,5].map(i=>`<span style="color:${i<=r?'#f2c94c':'rgba(255,255,255,0.1)'}">★</span>`).join('');
}

// ── MODAL ──
function openModal(book) {
  const content = document.getElementById('modalContent');
  const dateStr = [book.month?MONTHS[book.month]:'', book.year||''].filter(Boolean).join(' ') || 'Sem data registrada';
  const statusLabels = {lido:'✓ Lido', lendo:'▶ Lendo', quero:'♡ Quero ler'};
  const statusColors = {lido:'#4caf80', lendo:'#4caaff', quero:'#f2c94c'};
  const st = book.status || 'lido';
  content.innerHTML = `
    ${book.cover
      ? `<div class="modal-cover-wrap" id="modalCoverWrap">
           <div class="modal-cover-inner" id="modalCoverInner">
             <img class="modal-book-cover" src="${book.cover}" alt="${book.title}"/>
           </div>
         </div>`
      : `<div class="modal-book-spine" style="background:${book.spine.color}">
           <span style="writing-mode:vertical-rl;transform:rotate(180deg);font-family:'Playfair Display',serif;font-size:11px;color:${book.spine.textColor};padding:8px 0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-height:100%">${book.title}</span>
         </div>`}
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;flex-wrap:wrap;">
      <div class="modal-title" style="margin:0">${book.title}</div>
      <span style="font-size:0.72rem;padding:3px 12px;border-radius:20px;background:rgba(0,0,0,0.3);color:${statusColors[st]};border:1px solid ${statusColors[st]}">${statusLabels[st]}</span>
    </div>
    <div class="modal-author">${book.author}</div>
    ${book.genre ? `<div style="font-size:0.75rem;color:var(--accent2);margin-bottom:4px">${book.genre}</div>` : ''}
    <div class="modal-date" style="color:var(--gold-dim)">● ${dateStr}</div>
    <div class="modal-stars">${starsHTML(book.rating)}</div>
    ${book.notes ? `<div style="margin:10px 0 14px;padding:12px;background:rgba(123,104,238,0.08);border-left:2px solid var(--accent);border-radius:0 4px 4px 0;font-style:italic;font-size:0.88rem;color:var(--cream2);line-height:1.6">${book.notes}</div>` : ''}
    <button class="modal-delete" data-id="${book.id}">Remover da Estante</button>`;
  document.getElementById('modalOverlay').classList.add('open');

  // Parallax effect on cover
  setTimeout(() => {
    const wrap = document.getElementById('modalCoverWrap');
    const inner = document.getElementById('modalCoverInner');
    if (!wrap || !inner) return;
    wrap.addEventListener('mousemove', e => {
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotY =  dx * 18;
      const rotX = -dy * 12;
      inner.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.04)`;
      inner.style.boxShadow = `${-dx*12}px ${-dy*8}px 30px rgba(0,0,0,0.7), 4px 4px 16px rgba(0,0,0,0.4)`;
    });
    wrap.addEventListener('mouseleave', () => {
      inner.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
      inner.style.boxShadow = '4px 4px 16px rgba(0,0,0,0.6)';
    });
  }, 50);
  content.querySelector('.modal-delete').addEventListener('click', () => {
    if (confirm('Remover este livro?')) {
      books = books.filter(b => b.id !== book.id);
      saveBooks(); updateCount(); closeModal(); renderShelf(); renderList();
    }
  });
}
function closeModal(){ document.getElementById('modalOverlay').classList.remove('open'); }
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', e => { if(e.target===document.getElementById('modalOverlay')) closeModal(); });
document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });

// ── INIT ──
updateCount();
renderShelf();