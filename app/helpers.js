// helpers.js — shared helper functions
import { state, refs } from './state.js';

export function setMarker(kind, latlng, map) {
  const isOrigin = kind === 'origin';
  if (isOrigin && refs.originMarker) refs.originMarker.remove();
  if (!isOrigin && refs.destinationMarker) refs.destinationMarker.remove();

  const marker = L.marker(latlng, {
    title: isOrigin ? 'Origin' : 'Destination',
    alt: isOrigin ? 'Origin marker' : 'Destination marker'
  }).addTo(map);

  if (isOrigin) refs.originMarker = marker;
  else refs.destinationMarker = marker;
}

export function updateReadout() {
  const oEl = document.getElementById('originDisplay');
  const dEl = document.getElementById('destinationDisplay');
  oEl.textContent = state.origin
    ? `${state.origin.lat.toFixed(6)}, ${state.origin.lng.toFixed(6)}`
    : '—';
  dEl.textContent = state.destination
    ? `${state.destination.lat.toFixed(6)}, ${state.destination.lng.toFixed(6)}`
    : '—';
}

export function drawLineIfBoth(map) {
  if (refs.odLine) { refs.odLine.remove(); refs.odLine = null; }
  if (state.origin && state.destination) {
    refs.odLine = L.polyline(
      [
        [state.origin.lat, state.origin.lng],
        [state.destination.lat, state.destination.lng]
      ],
      { weight: 3 }
    ).addTo(map);

    const bounds = L.latLngBounds(
      [state.origin.lat, state.origin.lng],
      [state.destination.lat, state.destination.lng]
    );
    map.fitBounds(bounds, { padding: [40, 40] });
  }
}

export function clearAll() {
  state.origin = null;
  state.destination = null;
  if (refs.originMarker) { refs.originMarker.remove(); refs.originMarker = null; }
  if (refs.destinationMarker) { refs.destinationMarker.remove(); refs.destinationMarker = null; }
  if (refs.odLine) { refs.odLine.remove(); refs.odLine = null; }
  updateReadout();
}
