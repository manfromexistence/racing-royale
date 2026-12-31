import {Box3, Group, Vector3} from 'three/webgpu';
import {marine} from './fleet-profiles.js';
// Normalize each source to -Z. The controller advances along local +Z.
const manifest = {
  'cng': { yawOffset: 0 },
  'yaiba-arv-q340-semimaru-2077': { yawOffset: 0, raw: true, length: 4.6 },
  'ural-4320-soviet-army-truck': { yawOffset: 0 },
  'vespa-ss180-v091': { yawOffset: 0 },
  'yaiba-kusanagi-mizuchi-2077': { yawOffset: 0, raw: true, length: 2.3 },
  'auto-rickshaw': { yawOffset: Math.PI },
  'bangladeshi-cycle-rickshaw': { yawOffset: Math.PI },
  'realistic-traditional-bangladeshi-rickshaw': { yawOffset: 0 },
  'jeep-wrangler-sport-s-1941-2025': { yawOffset: 0 },
  'deshi-beast-x-the-pride-of-bangladesh': { yawOffset: 0 },
  'ashok-leyland-1': { yawOffset: Math.PI },
  'boat': { yawOffset: 0 },
  'zodiac-boat': { yawOffset: Math.PI },
  '1966-shelby-ac-cobra-427': { yawOffset: 0, raw: true, length: 4 },
  '2010-ariel-atom-500-v8': { yawOffset: 0, raw: true, length: 3.41 },
  '2013-ariel-atom-3-5': { yawOffset: 0, raw: true, length: 3.41 },
  // Raw front bumper is at -48% of body length from center.
  '2010-porsche-911-gt3-cup': { yawOffset: 0, raw: true, length: 4.46 },
  '2011-nissan-sumo-power-gt-gt-r-gt1': { yawOffset: 0, raw: true, length: 4.73 },
  '2012-lamborghini-murcielago-lp-670-r-sv-gt1': { yawOffset: 0, raw: true, length: 4.7 },
  '2013-audi-r8-v10-coupe': { yawOffset: 0, raw: true, length: 4.44 },
  '2018-ferrari-488-gt3': { yawOffset: 0, raw: true, length: 4.61 },
  '2019-aston-martin-vantage': { yawOffset: Math.PI, raw: true, length: 4.47 },
  '2023-radical-sr10-xxr': { yawOffset: 0, raw: true, length: 4.1 },
  'archer-hella-ec-d-i360-2077': { yawOffset: 0 },
  '2021-ducati-panigale-v4-sp': { yawOffset: Math.PI },
  '2024-rezvani-vengeance': { yawOffset: 0 },
  'caterpillar-ct680': { yawOffset: 0 },
  '2021-volkswagen-tacqua-1-5l': { yawOffset: 0 },
  '2026-redbull-rb22': { yawOffset: 0 },
  // Bundled cockpit is at -46% Z, tail at +40% Z. No additional quarter-turn.
  'boeing-787-9-dreamliner-bangladesh-flag-livery': { yawOffset: 0, length: 60 },
};
const planes = [['boeing-787-9-dreamliner-bangladesh-flag-livery','Boeing 787-9 · Bangladesh',120000]];
const choices = mode => mode==='helicopter'?planes:mode==='boat'?boats:roads;
const roads = [
  ['1966-shelby-ac-cobra-427','Shelby Cobra 427',1100],
  ['2010-ariel-atom-500-v8','Ariel Atom 500 V8',550],
  ['2013-ariel-atom-3-5','Ariel Atom 3.5',600],
  ['2010-porsche-911-gt3-cup','Porsche 911 GT3 Cup',1250],
  ['2011-nissan-sumo-power-gt-gt-r-gt1','Nissan GT-R GT1',1300],
  ['2012-lamborghini-murcielago-lp-670-r-sv-gt1','Lamborghini Murciélago GT1',1350],
  ['2013-audi-r8-v10-coupe','Audi R8 V10',1600],
  ['2018-ferrari-488-gt3','Ferrari 488 GT3',1280],
  ['2019-aston-martin-vantage','Aston Martin Vantage',1650],
  ['2023-radical-sr10-xxr','Radical SR10 XXR',760],
  ['archer-hella-ec-d-i360-2077','Archer Hella',1650],
  ['2021-ducati-panigale-v4-sp','Ducati Panigale V4 SP',210,.52],
  ['2024-rezvani-vengeance','Rezvani Vengeance',3100],
  ['caterpillar-ct680','Caterpillar CT680',9500],
  ['2021-volkswagen-tacqua-1-5l','VW Tacqua',1350],
  ['2026-redbull-rb22','Red Bull RB22',800],
  ['cng','CNG',460], ['auto-rickshaw','Auto Rickshaw',425],
  ['bangladeshi-cycle-rickshaw','Bangladeshi Cycle Rickshaw',180],
  ['realistic-traditional-bangladeshi-rickshaw','Traditional Rickshaw',185],
  ['vespa-ss180-v091','Vespa SS180',195,.34], ['yaiba-kusanagi-mizuchi-2077','Yaiba Mizuchi',310,.52],
  ['yaiba-arv-q340-semimaru-2077','Yaiba Semimaru',1450],
  ['jeep-wrangler-sport-s-1941-2025','Jeep Wrangler',2050],
  ['deshi-beast-x-the-pride-of-bangladesh','Deshi Beast',1900],
  ['ashok-leyland-1','Ashok Leyland',6800], ['ural-4320-soviet-army-truck','Ural 4320',8200]
];
const boats = [['boat','Rowboat',520],['zodiac-boat','Zodiac',600]];

// Wheel count, wheelbase/length, track/width, tread/width, clearance/height.
const chassis = {
 motorcycle:[2,.64,0,.16,.12], three_wheeler:[3,.65,.74,.078,.09],
 sedan:[4,.61,.82,.11,.1], supercar:[4,.6,.82,.15,.075],
 f1:[4,.66,.82,.2,.045], suv:[4,.63,.82,.125,.14],
 heavy_truck:[6,.62,.82,.165,.13], plane:[0,0,0,0,0], boat:[0,0,0,0,0]
};
function classify(id) {
 if (/boeing/.test(id)) return 'plane';
 if (/boat/.test(id)) return 'boat';
 if (/vespa|ducati|mizuchi/.test(id)) return 'motorcycle';
 if (/rickshaw|^cng$/.test(id)) return 'three_wheeler';
 if (/ashok|ural|caterpillar/.test(id)) return 'heavy_truck';
 if (/jeep|rezvani/.test(id)) return 'suv';
 if (/volkswagen|deshi/.test(id)) return 'sedan';
 return id.includes('redbull')?'f1':'supercar';
}

function release(root) {
  if (!root) return;
  root.removeFromParent();
  const resources = new Set(), images = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    resources.add(o.geometry);
    for (const m of [].concat(o.material)) {
      resources.add(m);
      for (const t of Object.values(m)) if (t?.isTexture) {
        resources.add(t);
        images.add(t.image);
      }
    }
  });
  for (const r of resources) r.dispose();
  for (const im of images) im?.close?.();
}

// ---- Model fetching -------------------------------------------------------
// Different hosts serve `public/` from different roots (plain static server,
// Google AI Studio preview, Next.js, Tauri), so never trust one hard-coded
// base. Probe a handful of candidate paths once per session and cache the one
// that answers. Every fetch is timed so a stalled sandbox shows an error
// instead of a spinner that never ends.
const MODEL_TIMEOUT_MS = 120000;
const PROBE_TIMEOUT_MS = 15000;

function timeoutSignal(ms) {
  if (AbortSignal.timeout) return AbortSignal.timeout(ms);
  const controller = new AbortController();
  setTimeout(() => controller.abort(new Error('Timed out after ' + ms + 'ms')), ms);
  return controller.signal;
}

function candidateBases(id) {
  const remote = 'public/models/' + id + '/';
  return [...new Set([
    new URL('../models/' + id + '/', import.meta.url).href,        // module-relative (public/js/…)
    new URL('models/' + id + '/', document.baseURI).href,          // page-relative
    new URL('/models/' + id + '/', location.origin).href,          // site root
    new URL('/public/models/' + id + '/', location.origin).href,   // repo-root static servers
    // Last resort: the GitHub-hosted copy (repo is public). Saves sandboxes
    // whose file sync skipped the large GLBs. jsDelivr caps files at 50 MB.
    'https://cdn.jsdelivr.net/gh/manfromexistence/racing-royale@main/' + remote,
    'https://raw.githubusercontent.com/manfromexistence/racing-royale/main/' + remote
  ])];
}

const resolvedBase = new Map(); // id -> working base URL

async function resolveBase(id, file) {
  if (resolvedBase.has(id)) return resolvedBase.get(id);
  const attempts = [];
  for (const base of candidateBases(id)) {
    const url = base + file;
    try {
      const response = await fetch(url, { signal: timeoutSignal(PROBE_TIMEOUT_MS) });
      response.body?.cancel().catch(() => {}); // headers only: probing large GLBs stays cheap
      if (response.ok) {
        console.info('[fleet] model base for', id, '→', base);
        resolvedBase.set(id, base);
        return base;
      }
      attempts.push('HTTP ' + response.status + ' ' + url);
    } catch (err) {
      attempts.push((err?.name === 'TimeoutError' ? 'timeout' : err?.message || err) + ' ' + url);
    }
  }
  throw Error('Fleet model unreachable — tried:\n  ' + attempts.join('\n  '));
}

async function load([id,label,mass,lean=0]) {
  const {raw,yawOffset,length:targetLength}=manifest[id];
  const file = raw ? 'raw.glb' : 'model.glb';
  const base = await resolveBase(id, file);
  async function json(name) {
    const response = await fetch(base + name, { signal: timeoutSignal(MODEL_TIMEOUT_MS) });
    if (!response.ok) throw Error(id + ' missing ' + name + ' (HTTP ' + response.status + ')');
    return response.json();
  }
  const [{GLTFLoader},meta,hull] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    raw ? null : json('meta.json'), raw ? null : json('collider.json')
  ]);
  if (!raw && (meta.pivot_mode !== 'bottom-center' || hull.vertices.length !== meta.collider_verts ||
      hull.vertices.length > 64)) throw Error('Invalid model bounds');
  const bounds=meta?.aabb_meters;
  const length=targetLength ?? (bounds.max[2]-bounds.min[2]);
  const extent = i => Math.max(Math.abs(bounds.min[i]),bounds.max[i],...hull.vertices.map(v=>Math.abs(v[i])));
  if (raw) console.info('[fleet] Using original node transforms and materials for',id);
  // Fetch + parse (instead of loader.loadAsync) so slow/stalled transfers are
  // bounded by MODEL_TIMEOUT_MS and failures carry the exact URL and status.
  const modelUrl = base + file;
  const response = await fetch(modelUrl, { signal: timeoutSignal(MODEL_TIMEOUT_MS) });
  if (!response.ok) throw Error('HTTP ' + response.status + ' fetching ' + modelUrl);
  const buffer = await response.arrayBuffer();
  const {scene:model} = await new GLTFLoader().parseAsync(buffer, base);
  const scene=new Group(), alignment=new Group();
  scene.add(alignment);
  alignment.add(model);
  alignment.rotation.y=yawOffset;
  scene.rotation.y=Math.PI;
  const box=new Box3().setFromObject(scene,true);
  const initial=box.getSize(new Vector3());
  if (!(initial.z>0)) throw Error('Invalid length for '+id);
  scene.scale.setScalar(length/initial.z);
  box.setFromObject(scene,true);
  const size=box.getSize(new Vector3());
  scene.position.set(-(box.min.x+box.max.x)/2,-box.min.y,-(box.min.z+box.max.z)/2);
  const kind=classify(id);
  const [wheelCount,wb,track,tread,clearance]=chassis[kind];
  const width=size.x;
  let hullHeight=size.y;
  scene.traverse(o => {
    // The inflatable collar marks the gunwale. Ignore the console and aerial.
    if (id==='zodiac-boat' && o.isMesh && /boudin/i.test(o.material.name)) {
      hullHeight=new Box3().setFromObject(o,true).max.y-box.min.y;
    }
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    if (id === 'cng' && o.material.map && !o.material.metalnessMap && o.material.metalness === 1)
      o.material.metalness = .16;
  });
  const sound = id==='bangladeshi-cycle-rickshaw'||id==='realistic-traditional-bangladeshi-rickshaw'?'pedal':kind;
  return {id,label,hullHeight,mass,lean,scene,kind,sound,wheelCount,wheelbase:wb*size.z,
    track:track*width,tread:tread*width,clearance:clearance*size.y,
    halfW:raw?size.x/2:Math.max(size.x/2,extent(0)),halfL:raw?size.z/2:Math.max(size.z/2,extent(2)),height:size.y};
}

export function installFleet(manager,dhaka) {
  const panel = document.querySelector('#vehicle-switcher');
  const picker = document.createElement('select');
  picker.id = 'fleet-picker';
  picker.setAttribute('aria-label','Choose vehicle');
  picker.style.cssText = 'background:#15202b;color:white;border:1px solid #647789;border-radius:7px;padding:6px;max-width:180px;cursor:pointer';
  panel.setAttribute('aria-label','Player vehicles');
  panel.append(picker);
  panel.style.flexWrap='wrap';
  const legacy = [...panel.children].filter(o=>o!==picker);
  const hud = document.querySelector('#hud-active-mode');
  let mode,active,undo,revision=0;

  function restore() {
    revision++;
    if (active) {
      release(active.scene);
      undo();
      active = undo = null;
    }
    picker.value = '';
    picker.disabled = false;
    if (hud) hud.textContent = manager.getActiveEntity().label;
  }
  function refresh() {
    restore();
    mode = manager.activeMode;
    panel.hidden = mode !== 'car' && mode !== 'boat' && mode !== 'helicopter';
    for (const el of legacy) el.style.display = dhaka && mode==='car' ? '' : 'none';
    picker.replaceChildren(new Option(mode==='helicopter'?'Sightseeing Plane / Heli':mode==='boat'?'Harbor Speedboat':dhaka?'Dhaka vehicles':'NYC Yellow Taxi',''));
    for (const [id,name] of choices(mode)) picker.add(new Option(name,id));
  }
  function legacySelect() {
    if (mode==='car' && dhaka) restore();
  }
  for (const button of panel.querySelectorAll('button')) button.addEventListener('click',legacySelect,true);
  window.addEventListener('keydown',e=>{
    if (e.code==='KeyC' && e.target!==picker) legacySelect();
  },true);
  picker.addEventListener('keydown',e=>e.stopPropagation());
  picker.onchange = async () => {
    picker.blur();
    const entry = (choices(mode)).find(([id])=>id===picker.value);
    if (!entry) return restore();
    const ticket = ++revision;
    picker.disabled = true;
    picker.title = 'Loading ' + entry[1];
    try {
      const next = await load(entry);
      if (ticket!==revision || mode!==manager.activeMode) return release(next.scene);
      restore();
      const car = mode==='car', entity = manager.getActiveEntity();
      const previous = dhaka?.active;
      if (car) dhaka?.setVehicle('sports');
      const pivot = car ? entity.chassisPivot : entity.hullPivot ?? entity.tiltPivot;
      const hidden = [...pivot.children.filter(o=>!entity.headLights?.some(l=>o===l||o===l.target)),
        ...(car ? entity.mesh.children.filter(o=>o!==pivot) : [])].map(o=>[o,o.visible]);
      const {label,chaseDistance,chaseHeight} = entity;
      const y = entity.cameraTargetOffset.y;
      undo = () => {
        for (const [o,visible] of hidden) o.visible=visible;
        Object.assign(entity,{label,chaseDistance,chaseHeight,fleet:null});
        entity.cameraTargetOffset.y=y;
        if (car && previous) dhaka.setVehicle(previous);
      };
      for (const [o] of hidden) o.visible=false;
      if (mode==='boat') {
        // Apply draft exactly once, relative to the sampled surface at the root.
        next.scene.position.y-=next.hullHeight*marine[next.id].draft;
        entity.verticalVel=entity.pitchAngle=entity.rollAngle=0;
        pivot.rotation.set(0,0,0);
      }
      if (mode==='helicopter') next.scene.position.y-=next.height*.38;
      pivot.add(next.scene);
      active=entity.fleet=next;
      entity.label=next.label;
      entity.chaseDistance=Math.max(5.6,next.halfL*3.2,next.height*3.35,next.halfW*6);
      entity.chaseHeight=Math.max(1.65,next.height*1.18+.43);
      entity.cameraTargetOffset.y=next.height*.42;
      if (next.kind==='plane') {
        entity.chaseDistance=Math.max(next.halfL*3.6,next.halfW*4.2);
        entity.chaseHeight=next.height*1.65;
        entity.cameraTargetOffset.y=next.height*.1;
      }
      picker.value=next.id;
      picker.title=next.label;
      if (hud) hud.textContent=next.label;
    } catch (error) {
      if (ticket!==revision) return;
      picker.disabled=false;
      picker.value=active?.id??'';
      picker.title='Vehicle unavailable — see console: ' + String(error?.message||error).split('\n').slice(0,2).join(' ');
      if (hud) hud.textContent='Vehicle unavailable';
      console.error(error);
    }
  };
  refresh();
  return {update(dt){
    if (mode!==manager.activeMode) refresh();
    if (active && mode==='car') {
      const c=manager.entities.car;
      const pivot=c.chassisPivot;
      // Limit compression to available clearance and compensate for chassis tilt.
      const lift=Math.abs(Math.sin(pivot.rotation.x))*active.wheelbase*.5+
        Math.abs(Math.sin(pivot.rotation.z))*active.track*.5;
      pivot.position.y=Math.max(0,Math.max(-active.clearance*.25,c.heaveY||0)+lift);
    }
    if (active?.lean) {
      const c=manager.entities.car;
      active.scene.rotation.z+=(active.lean*Math.tanh(c.steerAngle*c.speed)-active.scene.rotation.z)*(1-Math.exp(-8*dt));
    }
  }};
}
