// main.js — compose the app
import './map/map.js';                 // sets up the map (exported)
import { initGeocoders } from './map/geocode.js';
import { initUI } from './ui.js';

initGeocoders();
initUI();
