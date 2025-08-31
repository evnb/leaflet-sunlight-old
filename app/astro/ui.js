// astro/ui.js
import { state } from '../map/state.js';
import { sunAndFacing } from '../sun-facing.js';

export function initAstroUI() {
  // Create a panel to show results (reuse .readout styling)
  const panel = document.createElement('div');
  panel.id = 'astroPanel';
  panel.className = 'readout';
  panel.innerHTML = `
    <strong>Sun & Facing</strong>
    <div>Observer azimuth: <code id="obsAz">—</code></div>
    <div>Sun azimuth: <code id="sunAz">—</code></div>
    <div>Sun altitude: <code id="sunAlt">—</code></div>
  `;

  // Insert right after the existing .readout block
  const firstReadout = document.querySelector('.readout');
  if (firstReadout && firstReadout.parentNode) {
    firstReadout.parentNode.insertBefore(panel, firstReadout.nextSibling);
  } else {
    document.body.appendChild(panel);
  }

  // Hook into the same button your UI uses
  const btn = document.getElementById('useCoordsBtn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (!state.origin || !state.destination) {
      return; // existing UI already alerts for missing points
    }

    const o = toLatLon(state.origin);
    const d = toLatLon(state.destination);
    if (!o || !d) {
      console.warn('Could not normalize coordinates from state:', state);
      return;
    }

    // Log geocoded coordinates
    console.log('Origin lat/lon:', o);
    console.log('Destination lat/lon:', d);

    // Compute angles (degrees)
    const when = new Date();
    const { observerAz, sunAz, sunAlt } = sunAndFacing(o, d, when, /*elevMeters=*/0);

    // Update UI
    setText('obsAz', fmtDeg(observerAz));
    setText('sunAz', fmtDeg(sunAz));
    setText('sunAlt', fmtDeg(sunAlt));
  }, { passive: true });
}

function toLatLon(obj) {
  if (!obj) return null;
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

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function fmtDeg(x) {
  return Number.isFinite(x) ? x.toFixed(2) + '°' : '—';
}
