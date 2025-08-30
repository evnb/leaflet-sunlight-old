// sun-facing.js
import * as Astronomy from './astronomy.browser.min.js'; //'https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.js';

export function bearingDeg(lat1, lon1, lat2, lon2) {
    const φ1 = lat1 * Math.PI/180, φ2 = lat2 * Math.PI/180;
    const Δλ = (lon2 - lon1) * Math.PI/180;
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1)*Math.sin(φ2) - Math.sin(φ1)*Math.cos(φ2)*Math.cos(Δλ);
    const θ = Math.atan2(y, x) * 180/Math.PI;
    return (θ + 360) % 360;
  }
  
  export function sunHorAt(lat, lon, elevMeters, date) {
    // ✅ Correct constructor in JS
    const obs = Astronomy.Observer(lat, lon, elevMeters ?? 0);
  
    const eq = Astronomy.Equator('Sun', date, obs, true, true);
    const hor = Astronomy.Horizon(date, obs, eq.ra, eq.dec, 'normal');
    return { azimuth: hor.azimuth, altitude: hor.altitude };
  }
  
  export function sunAndFacing(origin, destination, date, elevMeters=0) {
    const observerAz = bearingDeg(origin.lat, origin.lon, destination.lat, destination.lon);
    const { azimuth: sunAz, altitude: sunAlt } = sunHorAt(origin.lat, origin.lon, elevMeters, date);
    return { observerAz, sunAz, sunAlt };
  }