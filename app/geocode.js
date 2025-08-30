// geocode.js — geocoder controls and event wiring (Origin/Destination)
import { map } from './map.js';
import { state } from './state.js';
import { setMarker, updateReadout, drawLineIfBoth } from './helpers.js';

// Unified handler for both 'markgeocode' and 'select' events
export function onGeocode(kind, e) {
  const g = e.geocode || e;           // 'markgeocode' has e.geocode; 'select' is the result directly
  if (!g || !g.center) return;

  const latlng = g.center;            // Leaflet LatLng
  setMarker(kind, latlng, map);

  const name = g.name
    || (g.properties && g.properties.display_name)
    || g.html
    || '';

  if (kind === 'origin') {
    state.origin = { lat: latlng.lat, lng: latlng.lng, name };
  } else {
    state.destination = { lat: latlng.lat, lng: latlng.lng, name };
  }

  updateReadout();
  drawLineIfBoth(map);
}

export function initGeocoders() {
  const geocoderOpts = {
    defaultMarkGeocode: false, // we place markers ourselves
    geocoder: L.Control.Geocoder.nominatim({
      geocodingQueryParams: {
        // e.g., countrycodes: 'us'
      }
    }),
    placeholder: '' // set per-control below
  };

  // Origin control
  const originCtrl = L.Control.geocoder({
    ...geocoderOpts,
    placeholder: 'Origin (address, place…)'
  });
  originCtrl.on('markgeocode', (e) => onGeocode('origin', e));
  originCtrl.on('select', (e) => onGeocode('origin', e));
  originCtrl.addTo(map);

  // Destination control
  const destCtrl = L.Control.geocoder({
    ...geocoderOpts,
    placeholder: 'Destination (address, place…)'
  });
  destCtrl.on('markgeocode', (e) => onGeocode('destination', e));
  destCtrl.on('select', (e) => onGeocode('destination', e));
  destCtrl.addTo(map);
}
