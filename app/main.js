import './map/map.js';
import { initGeocoders } from './map/geocode.js';
import { initUI } from './map/ui.js';
import { sunAndFacing } from './astro/sun-facing.js';
import { initAstroUI } from './astro/ui.js';

initGeocoders();
initUI();
initAstroUI();

// Example run with the points you already choose elsewhere.
// If you want to hardcode for now:
const origin = { lat: 40.7128, lon: -74.0060 };
const dest   = { lat: 34.0522, lon: -118.2437 };
const when   = new Date();

const { observerAz, sunAz, sunAlt } = sunAndFacing(origin, dest, when, 10);
console.log({ observerAz, sunAz, sunAlt });
