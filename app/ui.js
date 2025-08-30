// ui.js — buttons, URL prefill, and (optional) map click tweak
import { map } from './map/map.js';
import { state } from './map/state.js';
import { onGeocode } from './map/geocode.js';
import { clearAll } from './map/helpers.js';

export function initUI() {
  // Use these coords → your integration point
  document.getElementById('useCoordsBtn').addEventListener('click', () => {
    if (!state.origin || !state.destination) {
      alert('Pick both an origin and a destination first.');
      return;
    }
    const payload = { origin: state.origin, destination: state.destination };
    console.info('Use these coordinates in your app:', payload);

    // TODO: replace with your app logic
    // sendToMyApp(payload);
  });

  // Clear selections
  document.getElementById('clearBtn').addEventListener('click', clearAll);

  // Optional: URL params prefill (?origin=lat,lng&dest=lat,lng)
  const url = new URL(window.location.href);
  const o = url.searchParams.get('origin');
  const d = url.searchParams.get('dest');
  if (o) {
    const [lat, lng] = o.split(',').map(Number);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      onGeocode('origin', { center: L.latLng(lat, lng), name: 'Prefill' });
    }
  }
  if (d) {
    const [lat, lng] = d.split(',').map(Number);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      onGeocode('destination', { center: L.latLng(lat, lng), name: 'Prefill' });
    }
  }

  // OPTIONAL TWEAK: set origin/destination by clicking map
  // Shift-click → set Origin; Alt/Option-click → set Destination
  map.on('click', (ev) => {
    if (ev.originalEvent.shiftKey) {
      onGeocode('origin', { center: ev.latlng, name: 'Picked on map' });
    } else if (ev.originalEvent.altKey) {
      onGeocode('destination', { center: ev.latlng, name: 'Picked on map' });
    }
  });
}
