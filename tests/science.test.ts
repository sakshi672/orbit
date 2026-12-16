import test from "node:test";
import assert from "node:assert/strict";
import {
  orbit,
  GEO_ALT,
  SIDEREAL,
  subpoint,
  stationLink,
  ndvi,
  solarPower,
  batteryStep,
} from "../src/science.ts";
test("550 km orbit agrees with circular two-body reference values", () => {
  const s = orbit(550);
  assert.ok(Math.abs(s.speed - 7.588) < 0.002);
  assert.ok(Math.abs(s.period / 60 - 95.5) < 0.1);
});
test("higher circular orbit has longer period and lower speed", () => {
  assert.ok(orbit(20000).period > orbit(550).period);
  assert.ok(orbit(20000).speed < orbit(550).speed);
});
test("geostationary preset matches sidereal day and fixed subpoint", () => {
  assert.ok(Math.abs(orbit(GEO_ALT).period - SIDEREAL) < 1e-7);
  for (const t of [0, 10000, SIDEREAL]) {
    const p = subpoint(GEO_ALT, 0, t);
    assert.ok(Math.abs(p.lon) < 1e-8);
    assert.ok(Math.abs(p.lat) < 1e-10);
  }
});
test("polar subpoint reaches a pole; Earth rotation affects longitude", () => {
  const t = orbit(550).period / 4;
  assert.ok(Math.abs(subpoint(550, 90, t).lat - 90) < 1e-8);
  assert.notEqual(
    subpoint(550, 53, 1000).lon,
    subpoint(550, 53, 1000, 0, false).lon,
  );
});
test("station visibility excludes Earth occultation", () => {
  const overhead = stationLink(550, 0, 0, 0, 0);
  assert.ok(overhead.visible);
  assert.ok(Math.abs(overhead.distance - 550) < 1e-9);
  assert.ok(Math.abs(overhead.elevation - 90) < 1e-8);
  assert.equal(stationLink(550, 0, 0, 0, 180).visible, false);
  assert.ok(Math.abs(overhead.delay - 1.8346) < 0.001);
});
test("NDVI and zero denominator", () => {
  assert.equal(ndvi(0.2, 0.6), 0.49999999999999994);
  assert.equal(ndvi(0, 0), null);
  assert.equal(ndvi(1, 0), -1);
  assert.throws(() => ndvi(-1, 0.3), RangeError);
});
test("cosine power, eclipse and deployed states", () => {
  assert.ok(Math.abs(solarPower(0) - 947.256) < 1e-8);
  assert.ok(solarPower(90) < 1e-10);
  assert.equal(solarPower(180), 0);
  assert.equal(solarPower(0, false), 0);
  assert.equal(solarPower(0, true, true), 0);
});
test("energy integration and saturation", () => {
  assert.equal(batteryStep(600, 500, 200, 3600), 900);
  assert.equal(batteryStep(600, 0, 200, 3600), 400);
  assert.equal(batteryStep(1190, 500, 0, 3600), 1200);
  assert.equal(batteryStep(10, 0, 500, 3600), 0);
});
test("invalid altitude is rejected", () => {
  for (const v of [NaN, Infinity, -1, 0, 159, 50001])
    assert.throws(() => orbit(v), RangeError);
});
