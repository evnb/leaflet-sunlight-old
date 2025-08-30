// Leaflet map
const map = L.map('map').setView([39.8283, -98.5795], 4); // USA-ish

// Tiles (OpenStreetMap via tile.openstreetmap.org)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// App state
const state = {
  origin: null,        // { lat, lng, name }
  destination: null    // { lat, lng, name }
};

let originMarker = null;
let destinationMarker = null;
let odLine = null;

// Helpers
function setMarker(kind, latlng) {
  const isOrigin = kind === 'origin';
  if (isOrigin && originMarker) originMarker.remove();
  if (!isOrigin && destinationMarker) destinationMarker.remove();

  const marker = L.marker(latlng, {
    title: isOrigin ? 'Origin' : 'Destination',
    alt: isOrigin ? 'Origin marker' : 'Destination marker',
    // Different colored pin via default icon? (Leaflet default is blue.)
    // For a color difference, use a simple circle marker:
    icon: undefined
  }).addTo(map);

  if (isOrigin) originMarker = marker; else destinationMarker = marker;
}

function updateReadout() {
  const oEl = document.getElementById('originDisplay');
  const dEl = document.getElementById('destinationDisplay');
  oEl.textContent = state.origin ? `${state.origin.lat.toFixed(6)}, ${state.origin.lng.toFixed(6)}` : '—';
  dEl.textContent = state.destination ? `${state.destination.lat.toFixed(6)}, ${state.destination.lng.toFixed(6)}` : '—';
}

function drawLineIfBoth() {
  if (odLine) { odLine.remove(); odLine = null; }
  if (state.origin && state.destination) {
    odLine = L.polyline(
      [
        [state.origin.lat, state.origin.lng],
        [state.destination.lat, state.destination.lng]
      ],
      { weight: 3 } // straight line; style as you like
    ).addTo(map);

    const bounds = L.latLngBounds(
      [state.origin.lat, state.origin.lng],
      [state.destination.lat, state.destination.lng]
    );
    map.fitBounds(bounds, { padding: [40, 40] });
  }
}

function clearAll() {
  state.origin = null;
  state.destination = null;
  if (originMarker) { originMarker.remove(); originMarker = null; }
  if (destinationMarker) { destinationMarker.remove(); destinationMarker = null; }
  if (odLine) { odLine.remove(); odLine = null; }
  updateReadout();
}

// Two geocoder controls (stacked in the top-left)
const geocoderOpts = {
  defaultMarkGeocode: false, // we’ll handle placing markers
  geocoder: L.Control.Geocoder.nominatim({
    geocodingQueryParams: {
      // You can bias results to a country with: countrycodes: 'us'
      // Or add viewbox/bounded to bias a region. Keep fair-use in mind.
    }
  }),
  placeholder: '' // set individually below
};

// Common handler that works for either event shape
function onGeocode(kind, e) {
  // e.geocode (markgeocode) OR e (select) depending on event
  const g = e.geocode || e;
  if (!g || !g.center) return;

  // Nominatim returns Leaflet LatLng with .lat/.lng
  const latlng = g.center;
  setMarker(kind, latlng);

  const name =
    g.name || (g.properties && g.properties.display_name) || g.html || "";

  if (kind === "origin") {
    state.origin = { lat: latlng.lat, lng: latlng.lng, name };
  } else {
    state.destination = { lat: latlng.lat, lng: latlng.lng, name };
  }

  updateReadout();
  drawLineIfBoth();
}

// Origin control
const originCtrl = L.Control.geocoder({
  defaultMarkGeocode: false,
  geocoder: L.Control.Geocoder.nominatim(),
  placeholder: "Origin (address, place…)"
});
originCtrl.on("markgeocode", (e) => onGeocode("origin", e));
originCtrl.on("select", (e) => onGeocode("origin", e));
originCtrl.addTo(map);

// Destination control
const destCtrl = L.Control.geocoder({
  defaultMarkGeocode: false,
  geocoder: L.Control.Geocoder.nominatim(),
  placeholder: "Destination (address, place…)"
});
destCtrl.on("markgeocode", (e) => onGeocode("destination", e));
destCtrl.on("select", (e) => onGeocode("destination", e));
destCtrl.addTo(map);

// --- OPTIONAL TWEAK: set origin/destination by clicking map ---
// Shift-click → set Origin
// Alt/Option-click → set Destination
map.on("click", (ev) => {
    if (ev.originalEvent.shiftKey) {
      onGeocode("origin", { center: ev.latlng, name: "Picked on map" });
    } else if (ev.originalEvent.altKey) {
      onGeocode("destination", { center: ev.latlng, name: "Picked on map" });
    }
  });

// “Use these coords” button (hook up your own app logic here)
document.getElementById('useCoordsBtn').addEventListener('click', () => {
  if (!state.origin || !state.destination) {
    alert('Pick both an origin and a destination first.');
    return;
  }
  const payload = {
    origin: state.origin,
    destination: state.destination
  };
  console.info('Use these coordinates in your app:', payload);

  // TODO: replace with your integration
  // sendToMyApp(payload);
});

document.getElementById('clearBtn').addEventListener('click', clearAll);

// Optional: allow URL params to prefill (?origin=lat,lng&dest=lat,lng)
(function prefillFromURL() {
  const url = new URL(window.location.href);
  const o = url.searchParams.get('origin');
  const d = url.searchParams.get('dest');
  if (o) {
    const [lat, lng] = o.split(',').map(Number);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      setMarker('origin', [lat, lng]);
      state.origin = { lat, lng, name: '' };
    }
  }
  if (d) {
    const [lat, lng] = d.split(',').map(Number);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      setMarker('destination', [lat, lng]);
      state.destination = { lat, lng, name: '' };
    }
  }
  updateReadout();
  drawLineIfBoth();
})();
