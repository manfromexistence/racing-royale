// Unified Country & City Switcher for Racing Royale — World Edition.
// Featured top 3 (Bangladesh / Dhaka, India / Indore, USA / New York) followed by
// every country in the registry, grouped by country flag + name. Selecting a city
// disposes the active city GPU resources and reloads with ?city=<id>.

let registryPromise = null;

export function getCurrentCityId() {
  const requested = new URLSearchParams(location.search).get('city');
  return requested && /^[a-z0-9-]+$/.test(requested) ? requested : 'dhaka';
}

export function loadCityRegistry() {
  if (!registryPromise) {
    const fetcher = globalThis.__nativeFetch || fetch;
    registryPromise = fetcher('/cities/index.json')
      .then((r) => (r.ok ? r.json() : { default: 'dhaka', featured: ['dhaka', 'indore', 'nyc'], countries: [], cities: [] }))
      .catch(() => ({ default: 'dhaka', featured: ['dhaka', 'indore', 'nyc'], countries: [], cities: [] }));
  }
  return registryPromise;
}

function buildMenu(registry, current, onPick) {
  const list = document.getElementById('city-switcher-list');
  const count = document.getElementById('city-switcher-count');
  const search = document.getElementById('city-switcher-search');
  if (!list) return;

  const cities = registry.cities || [];
  const featuredIds = registry.featured || ['dhaka', 'indore', 'nyc'];
  const featured = featuredIds.map((id) => cities.find((c) => c.id === id)).filter(Boolean);
  const countries = registry.countries || [];
  if (count) count.textContent = `${countries.length} countries · ${cities.length} cities`;

  const makeOption = (city, isFeatured) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `city-option${city.id === current.id ? ' active' : ''}${isFeatured ? ' featured' : ''}`;
    btn.dataset.cityId = city.id;
    btn.dataset.search = `${city.flag || ''} ${city.name} ${city.country} ${city.id} ${city.driveSide || ''}`.toLowerCase();
    btn.setAttribute('role', 'menuitemradio');
    btn.setAttribute('aria-checked', String(city.id === current.id));
    const flag = document.createElement('span');
    flag.className = 'city-option-flag';
    flag.textContent = city.flag || '🏙️';
    const name = document.createElement('span');
    name.className = 'city-option-name';
    name.textContent = isFeatured ? `${city.name} — ${city.country}` : city.name;
    const side = document.createElement('span');
    side.className = 'city-option-side';
    side.textContent = city.driveSide === 'left' ? 'LHT' : 'RHT';
    btn.append(flag, name, side);
    btn.addEventListener('click', () => onPick(city.id));
    return btn;
  };

  const render = (query = '') => {
    const q = query.trim().toLowerCase();
    list.replaceChildren();
    let shown = 0;

    if (!q && featured.length) {
      const title = document.createElement('div');
      title.className = 'city-group-title';
      title.innerHTML = '<span class="group-flag">★</span> Featured · Top 3';
      list.appendChild(title);
      for (const c of featured) {
        list.appendChild(makeOption(c, true));
        shown++;
      }
    }

    for (const country of countries) {
      const matchedCities = (country.cities || [])
        .map((id) => cities.find((c) => c.id === id))
        .filter((c) => c && (!q || `${country.flag || ''} ${country.name} ${c.name} ${c.id}`.toLowerCase().includes(q)));
      if (!matchedCities.length) continue;
      const title = document.createElement('div');
      title.className = 'city-group-title';
      const flag = document.createElement('span');
      flag.className = 'group-flag';
      flag.textContent = country.flag || '🌐';
      const label = document.createElement('span');
      label.textContent = country.name;
      const sub = document.createElement('span');
      sub.className = 'city-switcher-sub';
      sub.textContent = `${matchedCities.length}`;
      title.append(flag, label, sub);
      list.appendChild(title);
      for (const c of matchedCities) {
        // Avoid duplicating the featured cards when there is no search query.
        if (!q && featuredIds.includes(c.id)) continue;
        list.appendChild(makeOption(c, false));
        shown++;
      }
    }

    if (!shown) {
      const empty = document.createElement('div');
      empty.className = 'city-option';
      empty.style.color = 'var(--text-3)';
      empty.textContent = 'No matching country or city';
      list.appendChild(empty);
    }
  };

  render();
  if (search) {
    search.addEventListener('input', () => render(search.value));
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        search.value = '';
        render();
        e.stopPropagation();
      }
    });
  }
  return { render };
}

export async function initCitySwitcher(currentCityId, onBeforeSwitch) {
  const select = document.getElementById('city-select');
  const status = document.getElementById('city-drive-side');
  const btn = document.getElementById('city-switcher-btn');
  const panel = document.getElementById('city-switcher-panel');
  const currentLabel = document.getElementById('city-switcher-current');
  const currentFlag = document.getElementById('city-switcher-flag');
  const registry = await loadCityRegistry();
  const cities = registry.cities || [];
  const current = cities.find((c) => c.id === currentCityId)
    || cities[0]
    || { id: currentCityId, name: currentCityId, country: '', flag: '🌐', driveSide: 'right' };

  const setOpen = (open) => {
    if (!panel) return;
    panel.classList.toggle('open', open);
    btn?.setAttribute('aria-expanded', String(open));
    if (open) document.getElementById('city-switcher-search')?.focus();
  };

  const pick = async (next) => {
    setOpen(false);
    if (!next || next === current.id) return;
    if (btn) btn.disabled = true;
    if (select) select.disabled = true;
    try {
      await onBeforeSwitch?.(next);
    } catch (err) {
      console.warn('[city] dispose failed before switch:', err);
    }
    const url = new URL(location.href);
    url.searchParams.set('city', next);
    location.href = url.toString();
  };

  buildMenu(registry, current, pick);

  if (select) {
    select.replaceChildren(...cities.map((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.flag || ''} ${c.country} — ${c.name}${c.driveSide === 'left' ? ' · LHT' : ''}`;
      return opt;
    }));
    if (!cities.some((c) => c.id === current.id)) {
      const opt = document.createElement('option');
      opt.value = current.id;
      opt.textContent = current.name;
      select.appendChild(opt);
    }
    select.value = current.id;
    select.disabled = false;
    select.onchange = () => pick(select.value);
  }

  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!panel?.classList.contains('open'));
  });
  panel?.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel?.classList.contains('open')) setOpen(false);
  });

  if (currentLabel) currentLabel.textContent = `${current.name}, ${current.country || 'World'}`;
  if (currentFlag) currentFlag.textContent = current.flag || '🌐';
  if (status) {
    status.textContent = `${current.name} · ${current.driveSide === 'left' ? 'Left-hand traffic' : 'Right-hand traffic'}`;
  }
  document.documentElement.dataset.city = current.id;
  document.documentElement.dataset.country = current.countryCode || '';
  return { registry, current };
}
