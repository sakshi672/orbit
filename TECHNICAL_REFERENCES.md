# Scientific references and model conventions

Sources consulted 6 December 2026. ORBIT is not affiliated with these organizations.

## Primary educational references

- NASA/JPL, Astrodynamic Parameters: https://ssd.jpl.nasa.gov/astro_par.html — Earth gravitational parameter, sidereal day and vacuum speed of light.
- NASA, Basics of Space Flight, reference systems: https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/ — inertial and rotating reference frames and sidereal rotation.
- NASA technical report, orbital characteristics: https://ntrs.nasa.gov/api/citations/19920000902/downloads/19920000902.pdf — circular orbit velocity and period relationships.
- NASA Earth Observatory, Measuring Vegetation: https://science.nasa.gov/earth/earth-observatory/measuring-vegetation-ndvi-evi/ — visible and near-infrared reflectance and NDVI.
- NASA ARSET, Fundamentals of Remote Sensing: https://appliedsciences.nasa.gov/sites/default/files/2023-02/Fundamentals_of_RS.pdf — reflected/emitted radiation and spectral measurements.
- NASA small spacecraft technology, systems overview: https://www.nasa.gov/smallsat-institute/sst-soa/ — educational context for structures, power, thermal, communications and attitude subsystems. No numerical O-01 performance is inferred.

## Circular orbit

Earth gravitational parameter μ = 398600.435507 km³/s² (JPL DE440 value). Assumed spherical mean radius R = 6371 km. Sidereal day = 86164.09054 seconds. r = R + h; v = sqrt(μ/r), T = 2π sqrt(r³/μ). Altitude functions reject nonfinite values and altitudes outside 160–50000 km; UI caps altitude at 40000 km. These are demonstration bounds, not statements of sustainable orbital lifetime.

550 km: v ≈ 7.589 km/s and T ≈ 95.50 minutes. Geostationary altitude is computed from the sidereal period, not rounded to an arbitrary altitude. Under the chosen mean radius, h is approximately 35793 km. The preset is equatorial, circular and prograde. Polar describes inclination, not altitude.

Inertial XYZ has Z north and XY equatorial. With argument u = phase + 2πt/T, position is r(cos u, sin u cos i, sin u sin i). Three.js receives (x,z,−y). Subpoint latitude = atan2(z,hypot(x,y)). Earth-fixed longitude = atan2(y,x) − 2πt/sidereal day, wrapped to ±180°. Initial Earth rotation is zero by convention, not a real-date ephemeris. Geographic ground track spans the following orbital period and splits at the longitude seam. The texture orientation is artistic; labelled geographical subpoints come from the equations, not texture lookup.

No drag, oblateness/J2, eccentricity, third-body effects, precession, terrain, manoeuvres, access constraints or launch feasibility. Simulated elapsed time advances at wall time × playback speed, with a 0.5 s wall-time cap per tick to avoid jumps after background suspension.

## Station geometry

Station vector is R(cos φ cos θ, cos φ sin θ, sin φ), θ = longitude + Earth rotation. With outward unit normal n and displacement d = satellite − station, elevation = asin((d·n)/|d|). Visibility requires elevation > 0°. This excludes links through Earth. No minimum operational elevation, atmosphere, link budget, antenna pattern, terrain or RF analysis. One-way vacuum delay = range / 299792.458 km/s; displayed in milliseconds. Illustrative stations are points, not claims of actual facilities.

## Solar and battery energy

P = 1361 W/m² × 2.4 m² × 0.29 × max(0, cos incidence). Irradiance is a rounded educational assumption near 1 AU; panel area and efficiency are fictional. P is zero when retracted or manually in eclipse. Eclipse is an explicit scenario flag, not calculated orbital shadow geometry. Battery energy E_next = clamp(E + (P − load)Δt/3600, 0, 1200 Wh). No temperature, degradation, conversion losses, battery efficiency, charge-controller limit, thermal balance or automatic load shedding. A full battery discards surplus; an empty battery does not model subsystem shutdown.

## Remote sensing

All landscapes, temperature fields, wavelength layers, cube slices and spectral curves are synthetic. They are neither multispectral measurements nor calibrated temperature retrievals. Layer palettes are generated from synthetic water/vegetation/soil categories rather than CSS filters on a photograph. Curves demonstrate a vegetation red edge, low water reflectance and gradually rising soil reflectance using invented functions. Cube depth represents wavelength, not spatial depth. Selected pixels are synthetic grid coordinates. NDVI = (NIR − Red)/(NIR + Red), with normalized inputs in [0,1]; zero denominator returns undefined. NDVI alone is not a plant-health diagnosis.

## Spacecraft and artistic representation

Every O-01 specification is fictional. Geometry illustrates subsystem relationships, not a validated engineering design. No resolution, mass, communications throughput, lifetime, reliability or commercial outcomes are claimed. Solar deployment and explosion are presentation transforms. Internal bus/optics/antenna proportions are not engineering drawings. Atmosphere, opening trajectory, journey downlink and scene scale are artistic. Reaction wheels exchange angular momentum with the body; no attitude dynamics solver or orbital thrust is implemented.
