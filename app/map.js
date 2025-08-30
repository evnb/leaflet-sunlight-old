// map.js — creates the Leaflet map and base layer
export const map = L.map('map').setView([39.8283, -98.5795], 4); // USA-ish

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
