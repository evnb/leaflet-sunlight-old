// state.js — shared app state + refs for markers/line
export const state = {
    origin: null,        // { lat, lng, name }
    destination: null    // { lat, lng, name }
  };
  
  // marker/line refs live here so multiple modules can touch them
  export const refs = {
    originMarker: null,
    destinationMarker: null,
    odLine: null
  };
  