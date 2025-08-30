// sun-facing.js
import * as Astronomy from './astronomy.browser.min.js'; //'https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.js';

/**
 * Compute the bearing (azimuth) from origin to destination.
 * @param {number} lat1 Origin latitude in degrees.
 * @param {number} lon1 Origin longitude in degrees.
 * @param {number} lat2 Destination latitude in degrees.
 * @param {number} lon2 Destination longitude in degrees.
 * @returns {number} Bearing in degrees clockwise from true north.
 */
export function bearingDeg(lat1, lon1, lat2, lon2) {
  const φ1 = lat1 * Math.PI/180, φ2 = lat2 * Math.PI/180;
  const Δλ = (lon2 - lon1) * Math.PI/180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1)*Math.sin(φ2) - Math.sin(φ1)*Math.cos(φ2)*Math.cos(Δλ);
  const θ = Math.atan2(y, x) * 180/Math.PI;
  return (θ + 360) % 360;
}

/**
 * Get Sun’s azimuth and altitude at a given observer/time.
 * @param {number} lat Latitude in degrees.
 * @param {number} lon Longitude in degrees.
 * @param {number} elevMeters Elevation in meters.
 * @param {Date} date JavaScript Date (interpreted as UTC).
 * @returns {{azimuth:number, altitude:number}}
 */
export function sunHorAt(lat, lon, elevMeters, date) {
  const obs = Astronomy.o.MakeObserver(lat, lon, elevMeters ?? 0);
  const eq = Astronomy.Equator('Sun', date, obs, true, true);
  const hor = Astronomy.Horizon(date, obs, eq.ra, eq.dec, 'normal');
  return { azimuth: hor.azimuth, altitude: hor.altitude };
}

/**
 * Convenience function: given origin, destination, and time,
 * returns observer azimuth, Sun azimuth, and Sun altitude.
 * @param {{lat:number, lon:number}} origin
 * @param {{lat:number, lon:number}} destination
 * @param {Date} date
 * @param {number} elevMeters Elevation of the observer in meters.
 * @returns {{observerAz:number, sunAz:number, sunAlt:number}}
 */
export function sunAndFacing(origin, destination, date, elevMeters=0) {
  const observerAz = bearingDeg(origin.lat, origin.lon, destination.lat, destination.lon);
  const { azimuth: sunAz, altitude: sunAlt } = sunHorAt(origin.lat, origin.lon, elevMeters, date);
  return { observerAz, sunAz, sunAlt };
}
