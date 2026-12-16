export const MU = 398600.435507; // km³ s⁻², JPL
export const R = 6371; // spherical mean radius, km
export const SIDEREAL = 86164.09054;
export const GEO_ALT = Math.cbrt(MU * (SIDEREAL / (2 * Math.PI)) ** 2) - R;
export const rad = (d: number) => (d * Math.PI) / 180;
export function orbit(alt: number) {
  if (!Number.isFinite(alt) || alt < 160 || alt > 50000)
    throw new RangeError("Altitude must be 160–50000 km");
  const r = R + alt;
  return {
    r,
    speed: Math.sqrt(MU / r),
    period: 2 * Math.PI * Math.sqrt(r ** 3 / MU),
  };
}
export function position(
  alt: number,
  inc: number,
  time: number,
  phase = 0,
): [number, number, number] {
  const { r, period } = orbit(alt),
    a = (time / period) * 2 * Math.PI + rad(phase),
    i = rad(inc);
  return [
    r * Math.cos(a),
    r * Math.sin(a) * Math.cos(i),
    r * Math.sin(a) * Math.sin(i),
  ];
}
export function subpoint(
  alt: number,
  inc: number,
  time: number,
  phase = 0,
  rotate = true,
) {
  const [x, y, z] = position(alt, inc, time, phase);
  return {
    lat: (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI,
    lon:
      ((((Math.atan2(y, x) - (rotate ? (time / SIDEREAL) * 2 * Math.PI : 0)) *
        180) /
        Math.PI +
        540) %
        360) -
      180,
  };
}
export function stationLink(
  alt: number,
  inc: number,
  time: number,
  lat: number,
  lon: number,
  phase = 0,
  rotate = true,
) {
  const theta = rad(lon) + (rotate ? (time / SIDEREAL) * 2 * Math.PI : 0),
    p = rad(lat);
  const n = [
    Math.cos(p) * Math.cos(theta),
    Math.cos(p) * Math.sin(theta),
    Math.sin(p),
  ];
  const sat = position(alt, inc, time, phase),
    d = sat.map((v, k) => v - R * n[k]),
    distance = Math.hypot(...d);
  const elevation =
    (Math.asin(
      Math.max(
        -1,
        Math.min(1, d.reduce((s, v, k) => s + v * n[k], 0) / distance),
      ),
    ) *
      180) /
    Math.PI;
  return {
    visible: elevation > 0,
    elevation,
    distance,
    delay: (distance / 299792.458) * 1000,
  };
}
export function solarPower(angle: number, deployed = true, eclipse = false) {
  return deployed && !eclipse
    ? 1361 * 2.4 * 0.29 * Math.max(0, Math.cos(rad(angle)))
    : 0;
}
export function ndvi(red: number, nir: number) {
  if (![red, nir].every((v) => Number.isFinite(v) && v >= 0 && v <= 1))
    throw new RangeError("Reflectance must be 0–1");
  return red + nir === 0 ? null : (nir - red) / (nir + red);
}
export function batteryStep(
  wh: number,
  power: number,
  load: number,
  seconds: number,
) {
  return Math.max(0, Math.min(1200, wh + ((power - load) * seconds) / 3600));
}
