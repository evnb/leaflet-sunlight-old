// main.js — compose the app
import './map/map.js';                 // sets up the map (exported)
import { initGeocoders } from './map/geocode.js';
import { initUI } from './ui.js';
import { sunAndFacing } from './sun-facing.js';

initGeocoders();
initUI();


// Example: run immediately with fixed coords (NYC → LA)
const origin = { lat: 40.7128, lon: -74.0060 }; // NYC
const dest   = { lat: 34.0522, lon: -118.2437 }; // LA
const when   = new Date();

const { observerAz, sunAz, sunAlt } = sunAndFacing(origin, dest, when, 10);
console.log("Observer azimuth:", observerAz.toFixed(2));
console.log("Sun azimuth:", sunAz.toFixed(2));
console.log("Sun altitude:", sunAlt.toFixed(2));

document.getElementById('obsAz').textContent = observerAz.toFixed(2) + "°";
document.getElementById('sunAz').textContent = sunAz.toFixed(2) + "°";
document.getElementById('sunAlt').textContent = sunAlt.toFixed(2) + "°";
