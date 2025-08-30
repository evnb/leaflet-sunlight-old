// main.js — compose the app
import './map.js';                 // sets up the map (exported)
import { initGeocoders } from './geocode.js';
import { initUI } from './ui.js';

initGeocoders();
initUI();
