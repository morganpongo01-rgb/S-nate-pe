const ECOBOX_POINTS = [
  {
    id: 'ECO 01',
    name: 'ECOBOX · Plaza Olavide',
    address: 'Plaza de Olavide, 8 · Madrid',
    distance: '350 m · 4 min a pie',
    hours: 'Abierto · 07:00–23:00',
    accessLabel: '07:00–23:00',
    statusText: '8 disponibles',
    statusType: 'mint',
    pointStatus: 'Punto operativo',
    supportsPickup: true,
    supportsReturn: true,
    sizes: ['S', 'M', 'L'],
    pinStyle: { left: '57%', top: '59%' },
    compartments: [
      { id: '12', label: 'Compartimento 12', status: 'Normal · Disponible', state: 'normal', size: 'M' },
      { id: '13', label: 'Compartimento 13', status: 'Ocupado', state: 'occupied', size: 'M' },
      { id: '20', label: 'Compartimento 20', status: 'Posible avería', state: 'fault', size: 'L' }
    ]
  },
  {
    id: 'ECO 02',
    name: 'ECOBOX · Mercado Chamberí',
    address: 'Calle de Alonso Cano, 10',
    distance: '650 m · 8 min a pie',
    hours: 'Abierto · 09:00–21:00',
    accessLabel: '09:00–21:00',
    statusText: '3 disponibles',
    statusType: 'mint',
    pointStatus: 'Punto operativo',
    supportsPickup: true,
    supportsReturn: true,
    sizes: ['S', 'M'],
    pinStyle: { left: '47%', top: '71%' },
    compartments: [
      { id: '04', label: 'Compartimento 04', status: 'Normal · Disponible', state: 'normal', size: 'S' },
      { id: '09', label: 'Compartimento 09', status: 'Normal · Disponible', state: 'normal', size: 'M' },
      { id: '14', label: 'Compartimento 14', status: 'Ocupado', state: 'occupied', size: 'M' }
    ]
  },
  {
    id: 'ECO 03',
    name: 'ECOBOX · Fuencarral',
    address: 'Calle de Fuencarral, 118',
    distance: '900 m · 12 min a pie',
    hours: 'Acceso 24 horas',
    accessLabel: '24 horas',
    statusText: 'Sin tamaño M',
    statusType: 'warn',
    pointStatus: 'Punto operativo',
    supportsPickup: false,
    supportsReturn: true,
    sizes: ['S', 'L'],
    pinStyle: { left: '72%', top: '67%' },
    compartments: [
      { id: '02', label: 'Compartimento 02', status: 'Normal · Disponible', state: 'normal', size: 'L' },
      { id: '07', label: 'Compartimento 07', status: 'Posible avería', state: 'fault', size: 'S' }
    ]
  }
];

const SIZE_DIMS = {
  S: 'S · Hasta 25 × 30 × 40 cm',
  M: 'M · Hasta 40 × 40 × 60 cm',
  L: 'L · Hasta 60 × 50 × 80 cm'
};

const FAQS = [
  {
    q: '¿Cómo recojo mi paquete?',
    a: 'Localiza tu punto ECOBOX, confirma el compartimento e introduce tu código en la pantalla del locker. Retira el paquete y cierra la puerta hasta ver la confirmación.',
    cat: 'Recogidas'
  },
  {
    q: '¿Cómo devuelvo un paquete?',
    a: 'Selecciona la opción «Devolver» en el detalle del punto, elige un compartimento disponible, genera tu código y deposita el paquete cerrado en el locker.',
    cat: 'Devoluciones'
  },
  {
    q: '¿Dónde encuentro mi código?',
    a: 'Tu código de 6 dígitos aparece al confirmar el compartimento en la pantalla «Generación de código» y también puedes reenviarlo desde «Abrir compartimento».',
    cat: 'Recogidas'
  },
  {
    q: '¿Qué hago si el código no funciona?',
    a: 'Pulsa «Reenviar código» en la pantalla de apertura para refrescar tu clave de acceso o revisa que estés frente al número de compartimento asignado.',
    cat: 'Incidencias'
  },
  {
    q: '¿Y si la puerta no cierra?',
    a: 'No fuerces la puerta. Entra en «Reportar falla», selecciona «No cierra de manera adecuada» e indica el número de compartimento para que soporte lo resuelva.',
    cat: 'Incidencias'
  },
  {
    q: '¿Cómo elijo el tamaño correcto?',
    a: 'Revisa las dimensiones aproximadas de tu caja (S, M o L) antes de confirmar. Si dudas entre dos tamaños, elige el superior disponible.',
    cat: 'Devoluciones'
  }
];

const state = {
  route: 'explorar',
  searchQuery: '',
  filterMode: 'recoger', // 'recoger' | 'devolver' | 'todos'
  filterSize: 'todos', // 'todos' | 'S' | 'M' | 'L'
  onlyOperative: true,
  selectedPointId: 'ECO 01',
  actionMode: 'recoger', // 'recoger' | 'devolver'
  packageSize: 'M',
  selectedCompartmentId: '12',
  orderId: 'ECO-28491',
  accessCode: ['4', '8', '2', '9', '1', '6'],
  validUntil: 'Válido hasta hoy, 18:30',
  lockerState: 'Listo para abrir', // 'Listo para abrir' | 'Abierto' | 'Cerrado correctamente'
  report: {
    issue: 'No abre',
    compartment: '12',
    comment: '',
    photoName: '',
    refCode: 'REP-1048'
  },
  helpSearch: '',
  helpCategory: 'Todos',
  openFaqIndex: 0
};

const appEl = document.getElementById('app');
const toastEl = document.getElementById('toast');
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
}

function getSelectedPoint() {
  return ECOBOX_POINTS.find((p) => p.id === state.selectedPointId) || ECOBOX_POINTS[0];
}

function getSelectedCompartment(point) {
  return (
    point.compartments.find((c) => c.id === state.selectedCompartmentId) ||
    point.compartments.find((c) => c.state === 'normal') ||
    point.compartments[0]
  );
}

function generateSixDigits() {
  return Array.from({ length: 6 }, () => String(Math.floor(Math.random() * 10)));
}

function navigate(route) {
  state.route = route;
  document.querySelectorAll('.nav__link').forEach((btn) => {
    const r = btn.getAttribute('data-route');
    const active =
      (route === 'explorar' && r === 'explorar') ||
      ((route === 'detalle' || route === 'codigo' || route === 'abrir' || route === 'reportar' || route === 'reporte-enviado') &&
        r === 'codigo') ||
      (route === 'ayuda' && r === 'ayuda');
    btn.classList.toggle('is-active', active);
  });
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getFilteredPoints() {
  return ECOBOX_POINTS.filter((pt) => {
    const q = state.searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      pt.name.toLowerCase().includes(q) ||
      pt.address.toLowerCase().includes(q) ||
      pt.id.toLowerCase().includes(q);

    const matchesMode =
      state.filterMode === 'todos' ||
      (state.filterMode === 'recoger' && pt.supportsPickup) ||
      (state.filterMode === 'devolver' && pt.supportsReturn);

    const matchesSize = state.filterSize === 'todos' || pt.sizes.includes(state.filterSize);

    return matchesQuery && matchesMode && matchesSize;
  });
}

/* =========================================
   SCREEN 01: LOCALIZAR PUNTO
   ========================================= */
function renderExplore() {
  const filtered = getFilteredPoints();
  const activePoint = filtered.find((p) => p.id === state.selectedPointId) || filtered[0] || ECOBOX_POINTS[0];

  appEl.innerHTML = `
    <section>
      <p class="eyebrow">CERCA DE TI</p>
      <h1 class="page-title">Tu próxima parada,<br />más cerca.</h1>
      <p class="page-subtitle">Recoge o devuelve tu paquete en un punto ECOBOX.</p>

      <div class="search-box">
        <span class="search-box__icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
          </svg>
        </span>
        <input
          id="searchInput"
          class="search-box__input"
          type="search"
          value="${state.searchQuery}"
          placeholder="Buscar dirección o código postal"
          aria-label="Buscar dirección o código postal"
        />
      </div>

      <div class="filters-row" role="group" aria-label="Filtros de disponibilidad">
        <button type="button" class="filter-chip ${state.filterMode === 'recoger' ? 'is-active' : ''}" data-filter-mode="recoger">Recoger</button>
        <button type="button" class="filter-chip ${state.filterMode === 'devolver' ? 'is-active' : ''}" data-filter-mode="devolver">Devolver</button>
        <button type="button" class="filter-chip ${state.filterSize === 'todos' ? 'is-active' : ''}" data-cycle-size="true">
          Tamaño: ${state.filterSize === 'todos' ? 'todos' : state.filterSize}
        </button>
        <button type="button" class="filter-chip ${state.onlyOperative ? 'is-active' : ''}" id="toggleOperativeBtn">
          Solo operativos
        </button>
      </div>

      <p class="location-note">Madrid, Centro · Ubicación de ejemplo</p>

      <div class="explore-grid">
        <div>
          <h2 class="points-column__heading">${filtered.length} ${filtered.length === 1 ? 'punto cerca de ti' : 'puntos cerca de ti'}</h2>
          <div class="points-list">
            ${
              filtered.length
                ? filtered
                    .map((pt) => {
                      const isSel = pt.id === activePoint.id;
                      const badgeCls = pt.statusType === 'mint' ? 'badge--mint' : 'badge--warn';
                      return `
                        <article class="point-card ${isSel ? 'is-selected' : ''}" data-select-point="${pt.id}">
                          <div class="point-card__meta">${pt.distance}</div>
                          <h3 class="point-card__title">${pt.name}</h3>
                          <p class="point-card__addr">${pt.address}</p>
                          <div class="point-card__hours">${pt.hours}</div>
                          <div class="point-card__footer">
                            <span class="badge ${badgeCls}">${pt.statusText}</span>
                            <button type="button" class="btn btn--primary btn--sm" data-open-point="${pt.id}">
                              Ver punto →
                            </button>
                          </div>
                        </article>
                      `;
                    })
                    .join('')
                : `<div class="card info-card"><p class="page-subtitle">No hay puntos con ese filtro. Prueba a cambiar el tamaño o «Devolver / Recoger».</p></div>`
            }
          </div>
        </div>

        <div class="map-panel" aria-label="Mapa interactivo de estaciones ECOBOX">
          <div class="map-grid">
            <div class="map-park map-park--one"></div>
            <div class="map-park map-park--two"></div>
            <div class="map-road map-road--diag1"></div>
            <div class="map-road map-road--diag2"></div>
            <div class="map-road map-road--vert"></div>

            <span class="map-label" style="left: 9%; top: 24%;">CHAMB<br/>ERÍ</span>
            <span class="map-label" style="left: 66%; top: 27%;">TRAFAL<br/>GAR</span>
            <span class="map-label" style="left: 41%; top: 53%;">Plaza de<br/>Olavide</span>
            <span class="map-label" style="left: 59%; top: 82%;">C. de<br/>Fuencarral</span>

            <div class="map-user-pill">
              <span class="map-user-dot"></span>
              Tu ubicación
            </div>

            <svg class="map-route-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline
                points="50,58 55,61 57,59"
                fill="none"
                stroke="#047857"
                stroke-width="0.7"
                stroke-dasharray="1.4,1.2"
              />
            </svg>

            ${ECOBOX_POINTS.map((pt) => {
              const isAct = pt.id === activePoint.id;
              return `
                <button
                  type="button"
                  class="map-pin ${isAct ? 'is-active' : ''}"
                  style="left: ${pt.pinStyle.left}; top: ${pt.pinStyle.top};"
                  data-pin-point="${pt.id}"
                >
                  ${pt.id}
                </button>
              `;
            }).join('')}

            <button type="button" class="map-center-btn" id="centerMapBtn">◎ Centrar</button>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderExplore();
    const el = document.getElementById('searchInput');
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  });

  document.querySelectorAll('[data-filter-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-filter-mode');
      state.filterMode = state.filterMode === m ? 'todos' : m;
      renderExplore();
    });
  });

  document.querySelector('[data-cycle-size]').addEventListener('click', () => {
    const order = ['todos', 'S', 'M', 'L'];
    const next = order[(order.indexOf(state.filterSize) + 1) % order.length];
    state.filterSize = next;
    if (next !== 'todos') state.packageSize = next;
    renderExplore();
  });

  document.getElementById('toggleOperativeBtn').addEventListener('click', () => {
    state.onlyOperative = !state.onlyOperative;
    renderExplore();
  });

  document.querySelectorAll('[data-select-point]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-point]')) return;
      state.selectedPointId = card.getAttribute('data-select-point');
      renderExplore();
    });
  });

  document.querySelectorAll('[data-pin-point]').forEach((pin) => {
    pin.addEventListener('click', () => {
      state.selectedPointId = pin.getAttribute('data-pin-point');
      renderExplore();
    });
  });

  document.querySelectorAll('[data-open-point]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ptId = btn.getAttribute('data-open-point');
      state.selectedPointId = ptId;
      const pt = getSelectedPoint();
      const firstNormal = pt.compartments.find((c) => c.state === 'normal') || pt.compartments[0];
      state.selectedCompartmentId = firstNormal.id;
      state.report.compartment = firstNormal.id;
      navigate('detalle');
    });
  });

  document.getElementById('centerMapBtn').addEventListener('click', () => {
    showToast('Mapa centrado en tu ubicación actual');
  });
}

/* =========================================
   SCREEN 02: DETALLE Y CONFIRMAR
   ========================================= */
function renderDetail() {
  const pt = getSelectedPoint();
  const comp = getSelectedCompartment(pt);
  const gridSlots = ['10', '11', '12', '13', '14', '15', '16', '17', '18'];

  appEl.innerHTML = `
    <section>
      <button type="button" class="back-btn" id="backToMapBtn">← Volver al mapa</button>
      <p class="eyebrow">01 / ELIGE TU PUNTO</p>
      <h1 class="page-title">Un lugar para tu paquete.</h1>
      <p class="page-subtitle">Revisa el punto y confirma tu compartimento.</p>

      <div class="detail-grid" style="margin-top: 22px;">
        <div class="detail-left">
          <div class="locker-matrix-card">
            <div class="locker-matrix-top">
              <div>
                <div class="locker-matrix-brand">ECOBOX</div>
                <div class="locker-matrix-sub">${pt.name.replace('ECOBOX · ', '')}</div>
              </div>
              <span style="font-size: 0.86rem; opacity: 0.85;">01</span>
            </div>

            <div class="locker-grid">
              ${gridSlots
                .map((slot) => {
                  const isSel = slot === comp.id;
                  return `
                    <div class="locker-cell ${isSel ? 'is-selected' : ''}">
                      <span>${slot}</span>
                      <span>${isSel ? '●' : '–'}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>

            <div class="locker-matrix-caption">
              Vista orientativa · Compartimento ${comp.id} seleccionado
            </div>
          </div>

          <div class="card info-card">
            <h2 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 2px;">${pt.name}</h2>
            <p style="font-size: 0.84rem; color: var(--text-muted); margin: 0 0 12px;">${pt.address}</p>

            <div class="info-row">
              <span class="info-row__label">Distancia</span>
              <span class="info-row__value">${pt.distance}</span>
            </div>
            <div class="info-row">
              <span class="info-row__label">Horario</span>
              <span class="info-row__value">${pt.hours.replace('Abierto · ', '')}</span>
            </div>

            <div style="margin-top: 12px;">
              <span class="badge badge--mint"><span class="dot"></span>${pt.pointStatus}</span>
            </div>
          </div>
        </div>

        <div class="card config-card">
          <div>
            <p class="config-label">¿Qué necesitas hacer?</p>
            <div class="mode-toggle">
              <button type="button" class="mode-btn ${state.actionMode === 'recoger' ? 'is-active' : ''}" data-mode="recoger">Recoger</button>
              <button type="button" class="mode-btn ${state.actionMode === 'devolver' ? 'is-active' : ''}" data-mode="devolver">Devolver</button>
            </div>
          </div>

          <div>
            <p class="config-label">Tamaño del paquete</p>
            <div class="size-toggle">
              ${['S', 'M', 'L']
                .map(
                  (sz) =>
                    `<button type="button" class="size-btn ${state.packageSize === sz ? 'is-active' : ''}" data-size="${sz}">${sz}</button>`
                )
                .join('')}
            </div>
            <p class="size-hint">${SIZE_DIMS[state.packageSize]}</p>
          </div>

          <div>
            <p class="config-label">Compartimentos</p>
            <div class="comp-list">
              ${pt.compartments
                .map((c) => {
                  const isSel = c.id === comp.id;
                  const disabled = c.state === 'occupied';
                  let badge = `<span class="badge badge--mint">${c.status}</span>`;
                  if (c.state === 'occupied') badge = `<span class="badge badge--neutral">${c.status}</span>`;
                  if (c.state === 'fault') badge = `<span class="badge badge--warn">${c.status}</span>`;

                  return `
                    <button
                      type="button"
                      class="comp-item ${isSel ? 'is-selected' : ''}"
                      data-comp-id="${c.id}"
                      ${disabled ? 'disabled' : ''}
                    >
                      <span style="font-weight: 700; font-size: 0.9rem;">${c.label}</span>
                      ${badge}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="confirm-box">
            <h3 class="confirm-box__title">Todo listo para continuar</h3>
            <p class="confirm-box__summary">
              ${state.actionMode === 'recoger' ? 'Recogida' : 'Devolución'} · Tamaño ${state.packageSize} · Compartimento ${comp.id}
            </p>
            <button type="button" class="btn btn--primary btn--block" id="confirmBtn">Elegir y confirmar</button>
            <p class="confirm-box__note">Al confirmar, verás tu código de acceso.</p>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('backToMapBtn').addEventListener('click', () => navigate('explorar'));

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.actionMode = btn.getAttribute('data-mode');
      renderDetail();
    });
  });

  document.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.packageSize = btn.getAttribute('data-size');
      renderDetail();
    });
  });

  document.querySelectorAll('[data-comp-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-comp-id');
      state.selectedCompartmentId = id;
      state.report.compartment = id;
      renderDetail();
    });
  });

  document.getElementById('confirmBtn').addEventListener('click', () => {
    state.accessCode = generateSixDigits();
    state.lockerState = 'Listo para abrir';
    showToast(`Compartimento ${comp.id} confirmado · Código generado`);
    navigate('codigo');
  });
}

/* =========================================
   SCREEN 03: GENERACIÓN DE CÓDIGO
   ========================================= */
function renderCode() {
  const pt = getSelectedPoint();
  const comp = getSelectedCompartment(pt);
  const fullCode = state.accessCode.join('');

  appEl.innerHTML = `
    <section>
      <p class="eyebrow">02 / TU ACCESO</p>
      <h1 class="page-title">Tu paquete te espera.</h1>
      <p class="page-subtitle">Guarda este código. Lo necesitarás cuando llegues al punto.</p>

      <div class="stepper">
        <span class="stepper__item is-done">✓ Punto elegido</span>
        <span class="stepper__item is-current">02 Código listo</span>
        <span class="stepper__item">03 Abrir locker</span>
      </div>

      <div class="code-grid" style="margin-top: 22px;">
        <div>
          <div class="code-hero">
            <p class="code-hero__eyebrow">${state.actionMode === 'recoger' ? 'CÓDIGO DE RECOGIDA' : 'CÓDIGO DE DEVOLUCIÓN'}</p>
            <h2 class="code-hero__title">Un código. Tu paquete.</h2>

            <div class="digits-row" aria-label="Código de 6 dígitos">
              ${state.accessCode.map((d) => `<div class="digit-box">${d}</div>`).join('')}
            </div>

            <p class="code-hero__sub">Introduce los 6 dígitos en la pantalla del locker.</p>

            <div class="code-comp-bar">
              <span class="code-comp-bar__label">Tu compartimento</span>
              <span class="code-comp-bar__num">${comp.id}</span>
            </div>

            <div class="validity-banner">
              <p class="validity-banner__title">${state.validUntil}</p>
              <p class="validity-banner__sub">Código y vigencia de demostración</p>
            </div>
          </div>

          <div class="code-actions">
            <button type="button" class="btn btn--secondary" id="copyCodeBtn">Copiar código</button>
            <button type="button" class="btn btn--secondary" id="saveCodeBtn">Guardar</button>
          </div>

          <div class="personal-tip">
            <h3 class="personal-tip__title">Tu acceso es personal</h3>
            <p class="personal-tip__text">No compartas el código con otras personas. Abre el compartimento cuando estés frente al locker.</p>
          </div>
        </div>

        <div>
          <div class="card summary-card">
            <span class="badge badge--mint">✓ Código generado</span>
            <h2 class="summary-card__title">Resumen del pedido</h2>

            <div class="summary-item">
              <div class="summary-item__k">Pedido</div>
              <div class="summary-item__v">${state.orderId}</div>
            </div>
            <div class="summary-item">
              <div class="summary-item__k">Operación</div>
              <div class="summary-item__v">${state.actionMode === 'recoger' ? 'Recogida de paquete' : 'Devolución de paquete'}</div>
            </div>
            <div class="summary-item">
              <div class="summary-item__k">Punto ECOBOX</div>
              <div class="summary-item__v">${pt.name.replace('ECOBOX · ', '')}</div>
            </div>
            <div class="summary-item">
              <div class="summary-item__k">Dirección</div>
              <div class="summary-item__v">${pt.address}</div>
            </div>
            <div class="summary-item">
              <div class="summary-item__k">Compartimento</div>
              <div class="summary-item__v">${comp.id} · Tamaño ${state.packageSize}</div>
            </div>
            <div class="summary-item">
              <div class="summary-item__k">Horario de acceso</div>
              <div class="summary-item__v">${pt.accessLabel}</div>
            </div>

            <button type="button" class="btn btn--primary btn--block" id="goToOpenBtn" style="margin-top: 16px;">
              Ver cómo abrir
            </button>
          </div>

          <div class="card info-card">
            <h3 style="font-size: 0.9rem; font-weight: 700; margin: 0 0 4px;">¿No encuentras tu código?</h3>
            <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0;">
              Consulta tu pedido o solicita el reenvío desde la guía de apertura.
            </p>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('copyCodeBtn').addEventListener('click', () => {
    navigator.clipboard?.writeText(fullCode).catch(() => {});
    showToast(`Código ${fullCode} copiado al portapapeles`);
  });

  document.getElementById('saveCodeBtn').addEventListener('click', () => {
    showToast(`Código ${fullCode} guardado en tu sesión`);
  });

  document.getElementById('goToOpenBtn').addEventListener('click', () => navigate('abrir'));
}

/* =========================================
   SCREEN 04: ABRIR COMPARTIMENTO
   ========================================= */
function renderOpen() {
  const pt = getSelectedPoint();
  const comp = getSelectedCompartment(pt);
  const fullCode = state.accessCode.join('');

  appEl.innerHTML = `
    <section>
      <p class="eyebrow">03 / EN EL PUNTO ECOBOX</p>
      <h1 class="page-title">Abre. Recoge. Sigue.</h1>
      <p class="page-subtitle">Estás a tres pasos de tener tu paquete.</p>

      <div class="open-grid" style="margin-top: 22px;">
        <div>
          <div class="locker-console">
            <span class="badge badge--mint"><span class="dot"></span>${state.lockerState}</span>

            <div class="locker-screen">
              <div class="locker-screen__top">${pt.name}</div>
              <div class="locker-screen__box">
                <div class="locker-screen__num">${comp.id}</div>
                <div class="locker-screen__size">COMPARTIMENTO ${state.packageSize}</div>
              </div>
              <div class="locker-screen__status">
                <span class="dot"></span>
                ${
                  state.lockerState === 'Listo para abrir'
                    ? 'Esperando tu código'
                    : state.lockerState === 'Abierto'
                    ? 'Puerta abierta · Retira o deposita tu paquete'
                    : 'Puerta asegurada · Operación completada'
                }
              </div>
            </div>

            <p class="instruction-callout">Introduce ${fullCode} en el locker</p>
            <p class="instruction-sub">El compartimento se abre desde la pantalla del punto ECOBOX, no desde esta app.</p>

            <button type="button" class="btn btn--mint-outline btn--block" id="resendCodeBtn">Reenviar código</button>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;">
              <button type="button" class="btn btn--secondary btn--sm" id="simOpenBtn">Simular: Abierto</button>
              <button type="button" class="btn btn--secondary btn--sm" id="simCloseBtn">Simular: Cerrado</button>
            </div>
          </div>

          <div class="card trouble-card">
            <h3 class="trouble-card__title">¿Algo no funciona?</h3>
            <p class="trouble-card__sub">No fuerces la puerta. Puedes enviar un reporte con el número de compartimento.</p>
            <button type="button" class="btn btn--secondary btn--block" id="goReportBtn">Reportar falla</button>
          </div>
        </div>

        <div>
          <div class="card steps-card">
            <h2 class="steps-card__title">${state.actionMode === 'recoger' ? 'Tu recogida, paso a paso' : 'Tu devolución, paso a paso'}</h2>

            <div class="step-row">
              <span class="step-num">01</span>
              <div>
                <h3 class="step-row__title">Ingresa tu código</h3>
                <p class="step-row__desc">Toca la pantalla del locker e introduce los 6 dígitos de tu código de acceso.</p>
              </div>
            </div>

            <div class="step-row">
              <span class="step-num">02</span>
              <div>
                <h3 class="step-row__title">${state.actionMode === 'recoger' ? 'Retira tu paquete' : 'Coloca tu paquete'}</h3>
                <p class="step-row__desc">
                  ${
                    state.actionMode === 'recoger'
                      ? `Cuando se abra la puerta del compartimento ${comp.id}, saca tu paquete y revisa que no quede nada dentro.`
                      : `Cuando se abra la puerta del compartimento ${comp.id}, deposita tu paquete cerrado en su interior.`
                  }
                </p>
              </div>
            </div>

            <div class="step-row">
              <span class="step-num">03</span>
              <div>
                <h3 class="step-row__title">Cierra hasta el final</h3>
                <p class="step-row__desc">Empuja la puerta suavemente y verifica el estado «Cerrado correctamente».</p>
              </div>
            </div>
          </div>

          <div class="card info-card" style="margin-bottom: 16px;">
            <h3 class="steps-card__title" style="margin-bottom: 10px;">Así cambia el estado</h3>
            <div class="state-guide-row">
              <span class="badge badge--mint">Listo para abrir</span>
              <span>Ahora · Introduce tu código</span>
            </div>
            <div class="state-guide-row">
              <span class="badge badge--neutral">Abierto</span>
              <span>Después · Retira o coloca el paquete</span>
            </div>
            <div class="state-guide-row">
              <span class="badge badge--neutral">Cerrado correctamente</span>
              <span>Al finalizar · Puerta asegurada</span>
            </div>
          </div>

          <div class="confirm-box">
            <h3 class="confirm-box__title">${state.actionMode === 'recoger' ? '¿Vas a devolver?' : '¿Vas a recoger?'}</h3>
            <p class="confirm-box__summary" style="margin-bottom: 0;">
              Sigue los mismos pasos, pero ${state.actionMode === 'recoger' ? 'coloca el paquete dentro del compartimento antes de cerrar' : 'retira tu paquete y verifica el cierre'}.
            </p>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('resendCodeBtn').addEventListener('click', () => {
    state.accessCode = generateSixDigits();
    showToast(`Nuevo código enviado: ${state.accessCode.join('')}`);
    renderOpen();
  });

  document.getElementById('simOpenBtn').addEventListener('click', () => {
    state.lockerState = 'Abierto';
    showToast(`Compartimento ${comp.id}: Abierto`);
    renderOpen();
  });

  document.getElementById('simCloseBtn').addEventListener('click', () => {
    state.lockerState = 'Cerrado correctamente';
    showToast(`Compartimento ${comp.id}: Cerrado correctamente`);
    renderOpen();
  });

  document.getElementById('goReportBtn').addEventListener('click', () => {
    state.report.compartment = comp.id;
    navigate('reportar');
  });
}

/* =========================================
   SCREEN 05: REPORTAR FALLA
   ========================================= */
function renderReport() {
  const pt = getSelectedPoint();
  const issues = ['No abre', 'No cierra de manera adecuada', 'Falla en cerradura / pantalla'];

  appEl.innerHTML = `
    <section>
      <button type="button" class="back-btn" id="backFromReportBtn">← Volver a mi recogida</button>
      <p class="eyebrow">TE ESCUCHAMOS</p>
      <h1 class="page-title">Vamos a solucionarlo.</h1>
      <p class="page-subtitle">Cuéntanos qué pasa con tu compartimento.</p>

      <div class="report-grid" style="margin-top: 22px;">
        <form id="reportForm" class="card report-form-card">
          <p class="config-label" style="margin-bottom: 2px;">¿Cuál es el problema?</p>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 12px;">Selecciona una opción *</p>

          ${issues
            .map((issue) => {
              const checked = state.report.issue === issue;
              return `
                <label class="radio-option ${checked ? 'is-selected' : ''}">
                  <input type="radio" name="issue" value="${issue}" ${checked ? 'checked' : ''} />
                  <span>${issue}</span>
                </label>
              `;
            })
            .join('')}

          <div class="field-group">
            <label for="compNumberInput" class="field-label">Número de compartimento *</label>
            <input
              id="compNumberInput"
              class="field-input"
              type="text"
              value="${state.report.compartment}"
              required
            />
          </div>

          <div class="field-group">
            <label for="commentInput" class="field-label">Comentario (opcional)</label>
            <textarea
              id="commentInput"
              class="field-textarea"
              maxlength="250"
              placeholder="Describe brevemente lo que ha ocurrido..."
            >${state.report.comment}</textarea>
            <div id="charCounter" class="char-count">${state.report.comment.length} / 250 caracteres</div>
          </div>

          <div class="upload-box">
            <p class="upload-box__title">Añade una foto del problema</p>
            <p class="upload-box__sub">Opcional · Evita incluir datos personales.</p>
            <input type="file" id="photoInput" accept="image/*" style="display: none;" />
            <button type="button" class="btn btn--secondary btn--sm" id="attachPhotoBtn">Adjuntar foto</button>
            <span id="photoNameLabel" style="font-size: 0.8rem; color: var(--brand-emerald); font-weight: 600; margin-left: 10px;">
              ${state.report.photoName ? `✓ ${state.report.photoName}` : ''}
            </span>
          </div>

          <button type="submit" class="btn btn--primary btn--block">Enviar reporte</button>
          <p style="font-size: 0.72rem; color: var(--text-muted); margin: 10px 0 0;">* Campos obligatorios</p>
        </form>

        <div class="side-stack">
          <div class="card info-card">
            <span class="badge badge--danger" style="margin-bottom: 10px;">Incidencia · ${state.report.issue}</span>
            <h3 style="font-size: 1rem; font-weight: 700; margin: 0 0 2px;">${pt.name}</h3>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0 0 10px;">${pt.address}</p>
            <div style="font-size: 0.82rem; color: var(--text-secondary);">
              <div>Compartimento ${state.report.compartment || '12'} · Tamaño ${state.packageSize}</div>
              <div>Pedido ${state.orderId}</div>
            </div>
          </div>

          <div class="warn-card">
            <span class="badge badge--warn">Importante</span>
            <h3 class="warn-card__title">No fuerces la puerta</h3>
            <p class="warn-card__text">Si no abre o no cierra correctamente, detén la operación y solicita ayuda.</p>
          </div>

          <div class="confirm-box">
            <h3 class="confirm-box__title">¿Necesitas ayuda ahora?</h3>
            <p class="confirm-box__summary">Consulta la guía de incidencias o contacta con soporte desde Ayuda.</p>
            <button type="button" class="btn btn--secondary btn--block btn--sm" id="reportToHelpBtn">Ir a Ayuda</button>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('backFromReportBtn').addEventListener('click', () => navigate('abrir'));
  document.getElementById('reportToHelpBtn').addEventListener('click', () => navigate('ayuda'));

  document.querySelectorAll('input[name="issue"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      state.report.issue = e.target.value;
      renderReport();
    });
  });

  document.getElementById('compNumberInput').addEventListener('input', (e) => {
    state.report.compartment = e.target.value;
  });

  document.getElementById('commentInput').addEventListener('input', (e) => {
    state.report.comment = e.target.value;
    document.getElementById('charCounter').textContent = `${e.target.value.length} / 250 caracteres`;
  });

  const photoInput = document.getElementById('photoInput');
  document.getElementById('attachPhotoBtn').addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', () => {
    if (photoInput.files && photoInput.files[0]) {
      state.report.photoName = photoInput.files[0].name;
      document.getElementById('photoNameLabel').textContent = `✓ ${state.report.photoName}`;
      showToast(`Foto adjuntada: ${state.report.photoName}`);
    }
  });

  document.getElementById('reportForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const randomNum = Math.floor(1050 + Math.random() * 8900);
    state.report.refCode = `REP-${randomNum}`;
    showToast(`Reporte ${state.report.refCode} enviado`);
    navigate('reporte-enviado');
  });
}

/* =========================================
   SCREEN 05b: REPORTE ENVIADO
   ========================================= */
function renderReportSent() {
  const pt = getSelectedPoint();

  appEl.innerHTML = `
    <section>
      <p class="eyebrow">CONFIRMACIÓN DEL REPORTE</p>
      <h1 class="page-title">Gracias por avisarnos.</h1>
      <p class="page-subtitle">Tu reporte nos ayuda a cuidar cada punto ECOBOX.</p>

      <div class="report-grid" style="margin-top: 22px;">
        <div class="sent-main">
          <div class="check-circle" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <div><span class="badge badge--mint">✓ Reporte enviado</span></div>

          <h2 style="font-size: 1.55rem; font-weight: 800; margin: 12px 0 6px;">Ya tenemos tu reporte.</h2>
          <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
            Hemos registrado el problema del compartimento ${state.report.compartment || '12'} en ${pt.name}.
          </p>

          <div class="ref-box">
            <div class="ref-box__k">NÚMERO DE REPORTE</div>
            <div class="ref-box__v">${state.report.refCode}</div>
            <div class="ref-box__sub">Referencia de demostración</div>
          </div>

          <h3 style="font-size: 0.92rem; font-weight: 700; margin: 0 0 4px;">¿Qué puedes hacer ahora?</h3>
          <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0 0 18px;">
            Conserva la referencia para consultar tu incidencia con soporte. No fuerces el compartimento.
          </p>

          <button type="button" class="btn btn--primary btn--block" id="backToOrderBtn">Volver a mi pedido</button>
          <button type="button" class="btn btn--secondary btn--block" id="contactSupportSentBtn" style="margin-top: 10px;">
            Contactar con soporte
          </button>
        </div>

        <div class="card info-card">
          <h3 style="font-size: 1rem; font-weight: 700; margin: 0 0 14px;">Detalle de la incidencia</h3>

          <div class="summary-item">
            <div class="summary-item__k">Problema</div>
            <div class="summary-item__v">${state.report.issue}</div>
          </div>
          <div class="summary-item">
            <div class="summary-item__k">Punto</div>
            <div class="summary-item__v">${pt.name}</div>
          </div>
          <div class="summary-item">
            <div class="summary-item__k">Compartimento</div>
            <div class="summary-item__v">${state.report.compartment || '12'} · Tamaño ${state.packageSize}</div>
          </div>
          <div class="summary-item">
            <div class="summary-item__k">Pedido</div>
            <div class="summary-item__v">${state.orderId}</div>
          </div>
          <div class="summary-item">
            <div class="summary-item__k">Comentario</div>
            <div class="summary-item__v">${state.report.comment.trim() || 'Sin comentario'}</div>
          </div>
          <div class="summary-item">
            <div class="summary-item__k">Foto adjunta</div>
            <div class="summary-item__v">${state.report.photoName || 'Sin foto'}</div>
          </div>

          <div style="margin-top: 14px;">
            <span class="badge badge--mint">Registrado</span>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('backToOrderBtn').addEventListener('click', () => navigate('codigo'));
  document.getElementById('contactSupportSentBtn').addEventListener('click', () => navigate('ayuda'));
}

/* =========================================
   SCREEN 06: AYUDA
   ========================================= */
function renderHelp() {
  const categories = ['Todos', 'Recogidas', 'Devoluciones', 'Incidencias'];
  const q = state.helpSearch.trim().toLowerCase();

  const filteredFaqs = FAQS.filter((item) => {
    const matchCat = state.helpCategory === 'Todos' || item.cat === state.helpCategory;
    const matchQ = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  appEl.innerHTML = `
    <section>
      <p class="eyebrow">CENTRO DE AYUDA</p>
      <h1 class="page-title">Aquí para ayudarte.</h1>
      <p class="page-subtitle">Resuelve tus dudas y sigue con tu día.</p>

      <div class="search-box">
        <span class="search-box__icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
          </svg>
        </span>
        <input
          id="helpSearchInput"
          class="search-box__input"
          type="search"
          value="${state.helpSearch}"
          placeholder="Busca una pregunta o un tema"
          aria-label="Busca una pregunta o un tema"
        />
      </div>

      <div class="filters-row" role="group" aria-label="Categorías de ayuda">
        ${categories
          .map(
            (cat) =>
              `<button type="button" class="filter-chip ${state.helpCategory === cat ? 'is-active' : ''}" data-help-cat="${cat}">${cat}</button>`
          )
          .join('')}
      </div>

      <div class="help-grid">
        <div>
          <h2 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 12px;">Preguntas frecuentes</h2>
          <div class="faq-list">
            ${
              filteredFaqs.length
                ? filteredFaqs
                    .map((item, idx) => {
                      const isOpen = state.openFaqIndex === idx;
                      return `
                        <article class="faq-item ${isOpen ? 'is-open' : ''}">
                          <button type="button" class="faq-trigger" data-faq-idx="${idx}">
                            <span>${item.q}</span>
                            <span>${isOpen ? '−' : '+'}</span>
                          </button>
                          ${isOpen ? `<div class="faq-body">${item.a}</div>` : ''}
                        </article>
                      `;
                    })
                    .join('')
                : `<div class="card info-card"><p class="page-subtitle">No hemos encontrado preguntas con ese criterio.</p></div>`
            }
          </div>
        </div>

        <div>
          <div class="quick-guide-card">
            <h2 style="font-size: 1.15rem; font-weight: 800; margin: 0 0 6px;">Tu primera vez, fácil.</h2>
            <p class="code-hero__eyebrow" style="margin-bottom: 16px;">GUÍA RÁPIDA</p>

            <div class="step-row">
              <span class="step-num">01</span>
              <div>
                <h3 class="step-row__title">Encuentra tu punto</h3>
                <p class="step-row__desc">Busca un ECOBOX cercano.</p>
              </div>
            </div>

            <div class="step-row">
              <span class="step-num">02</span>
              <div>
                <h3 class="step-row__title">Usa tu código</h3>
                <p class="step-row__desc">Introduce los 6 dígitos en el locker.</p>
              </div>
            </div>

            <div class="step-row">
              <span class="step-num">03</span>
              <div>
                <h3 class="step-row__title">Recoge o devuelve</h3>
                <p class="step-row__desc">Comprueba el cierre al terminar.</p>
              </div>
            </div>

            <button type="button" class="btn btn--secondary btn--block" id="fullGuideBtn" style="margin-top: 18px; color: var(--brand-forest);">
              Ver guía completa
            </button>
          </div>

          <div class="card info-card">
            <h3 style="font-size: 1.05rem; font-weight: 700; margin: 0 0 6px;">Hablemos.</h3>
            <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0 0 4px;">
              Si la guía no resuelve tu duda, contacta con soporte.
            </p>
            <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0 0 14px;">
              Ten a mano tu pedido y el número de compartimento.
            </p>
            <button type="button" class="btn btn--primary btn--block" id="talkSupportBtn">Hablar con soporte</button>
            <button type="button" class="btn btn--secondary btn--block" id="helpReportBtn" style="margin-top: 10px;">
              Reportar falla
            </button>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('helpSearchInput').addEventListener('input', (e) => {
    state.helpSearch = e.target.value;
    state.openFaqIndex = 0;
    renderHelp();
    const el = document.getElementById('helpSearchInput');
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  });

  document.querySelectorAll('[data-help-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.helpCategory = btn.getAttribute('data-help-cat');
      state.openFaqIndex = 0;
      renderHelp();
    });
  });

  document.querySelectorAll('[data-faq-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-faq-idx'));
      state.openFaqIndex = state.openFaqIndex === idx ? -1 : idx;
      renderHelp();
    });
  });

  document.getElementById('fullGuideBtn').addEventListener('click', () => navigate('abrir'));
  document.getElementById('talkSupportBtn').addEventListener('click', () => {
    showToast('Soporte ECOBOX disponible · Ref. pedido ' + state.orderId);
  });
  document.getElementById('helpReportBtn').addEventListener('click', () => navigate('reportar'));
}

function render() {
  switch (state.route) {
    case 'explorar':
      renderExplore();
      break;
    case 'detalle':
      renderDetail();
      break;
    case 'codigo':
      renderCode();
      break;
    case 'abrir':
      renderOpen();
      break;
    case 'reportar':
      renderReport();
      break;
    case 'reporte-enviado':
      renderReportSent();
      break;
    case 'ayuda':
      renderHelp();
      break;
    default:
      renderExplore();
  }
}

document.querySelectorAll('[data-route]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(el.getAttribute('data-route'));
  });
});

render();