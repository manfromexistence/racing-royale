// embedded-city.js — mounts a real cloned Slop City app (from inspirations/slop-city-repos)
// inside a full-viewport container, keeping the pinned Country/City Switcher bar above.
// No procedural boxes; real cloned map or a clear "source unavailable" notice.

export async function initEmbeddedCity(cityId, city) {
  const prev = document.getElementById('embedded-city-container');
  if (prev) prev.remove();

  document.body.classList.add('city-embedded');

  const container = document.createElement('div');
  container.id = 'embedded-city-container';
  container.style.cssText = 'position:fixed;inset:0;top:56px;z-index:1;background:#000;overflow:hidden;';
  document.body.appendChild(container);

  const url = `/city-apps/${cityId}/index.html`;
  let exists = false;
  let isStatic = false;
  try {
    const r = await (globalThis.__nativeFetch || fetch)(url);
    if (r.ok) {
      exists = true;
      const text = await r.text();
      isStatic = text.includes('importmap') && text.includes('three/webgpu');
    }
  } catch (_) { exists = false; }

  const teardown = () => {
    document.body.classList.remove('city-embedded');
    try { if (iframe) iframe.src = 'about:blank'; } catch (_) {}
    container.remove();
  };
  let iframe = null;

  if (!exists || !isStatic) {
    const msg = document.createElement('div');
    msg.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px;';
    msg.textContent = `${city?.name || cityId}: real cloned source requires a build step (not a static bundle). See inspirations/slop-city-repos/${city?.repo || cityId}.`;
    container.appendChild(msg);
    window.__RRA_DISPOSE_CITY__ = teardown;
    return;
  }

  iframe = document.createElement('iframe');
  iframe.src = url;
  iframe.style.cssText = 'width:100%;height:100%;border:0;display:block;';
  iframe.setAttribute('allow', 'fullscreen; autoplay');
  container.appendChild(iframe);

  window.__RRA_DISPOSE_CITY__ = teardown;
}
