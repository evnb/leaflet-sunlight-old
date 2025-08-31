// astro/ui.js
import { state } from '../map/state.js';
import { sunAndFacing } from '../sun-facing.js';
import { map } from '../map/map.js'; // optional: also update on click bursts

export function initAstroUI() {
  // Run once on load (covers URL prefill case)
  scheduleUpdate();

  // Recompute anytime the Picked Points readout text changes.
  // This avoids touching map/ui.js and still reacts to geocoder + map picks.
  const originNode = document.getElementById('originDisplay');
  const destNode   = document.getElementById('destinationDisplay');

  const mo = new MutationObserver(scheduleUpdate);
  if (originNode) mo.observe(originNode, { childList: true, characterData: true, subtree: true });
  if (destNode)   mo.observe(destNode,   { childList: true, characterData: true, subtree: true });

  // Also listen to map clicks (Shift/Alt) as a lightweight extra signal.
  // This is harmless; geocoder picks are still captured via MutationObserver.
  if (map && map.on) {
    map.on('click', scheduleUpdate);
  }
}

/* ---------- helpers ---------- */

let raf = null;
function scheduleUpdate() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = null;
    updateSunStats();
  });
}

function updateSunStats() {
  const o = toLatLon(state.origin);
  const d = toLatLon(state.destination);

  if (!o || !d) {
    setAll('#obsAz', '—');
    setAll('#sunAz', '—');
    setAll('#sunAlt', '—');
    return;
  }

  // Log the geocoded coordinates every change
  console.log('Origin lat/lon:', o);
  console.log('Destination lat/lon:', d);

  const when = new Date();           // now; Astronomy treats Date as UTC
  const elevMeters = 0;              // tweak if you have elevation
  const { observerAz, sunAz, sunAlt } = sunAndFacing(o, d, when, elevMeters);

  setAll('#obsAz', fmtDeg(observerAz));
  setAll('#sunAz', fmtDeg(sunAz));
  setAll('#sunAlt', fmtDeg(sunAlt));
}

function toLatLon(obj) {
  if (!obj) return null;
  // Leaflet LatLng or plain object
  if (typeof obj.lat === 'number' && typeof obj.lng === 'number') return { lat: obj.lat, lon: obj.lng };
  if (typeof obj.latitude === 'number' && typeof obj.longitude === 'number') return { lat: obj.latitude, lon: obj.longitude };
  if (obj.center) return toLatLon(obj.center);
  if (obj.latlng) return toLatLon(obj.latlng);
  if (window.L) {
    const p = L.latLng(obj);
    if (p && Number.isFinite(p.lat) && Number.isFinite(p.lng)) return { lat: p.lat, lon: p.lng };
  }
  return null;
}

function setAll(selector, text) {
  // Handles your duplicate IDs by updating *all* matches.
  document.querySelectorAll(selector).forEach(el => { el.textContent = text; });
}

function fmtDeg(x) {
  return Number.isFinite(x) ? x.toFixed(2) + '°' : '—';
}
