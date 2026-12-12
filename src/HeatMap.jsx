import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Leaflet's own styles (needed for tiles/controls to look right)
import 'leaflet.heat'; // Plugin: adds L.heatLayer onto the Leaflet object above
import { heatScore, MAX_HEAT_DAYS } from './places';
import Legend from './Legend';

// The colour scale. Numbers go from 0 (least time) to 1 (most time),
// and leaflet.heat blends smoothly between the colours we list.
export const HEAT_GRADIENT = {
  0.0: '#2b6cff', // blue: shortest stays
  0.5: '#00d5ff', // cyan
  0.65: '#3dff6e', // green
  0.82: '#ffe600', // yellow
  1.0: '#ff2a1a', // red: where you've spent the most time
};

// Every place gets at least this much intensity (0 to 1), so even a 1-day trip
// is visible. In leaflet.heat, strength and colour are the SAME number, so
// keeping this low lets short trips stay faint and blue.
const MIN_INTENSITY = 0.12;

// Blob SIZE also grows with time spent. leaflet.heat only allows one size per
// layer, so we make one layer per size "tier" and put each trip in the tier
// that matches its heat score. Each tier: trips with a score of at least
// "from" use blobs at "scale" times the full size.
const SIZE_TIERS = [
  { from: 0, scale: 0.5 }, // a few days
  { from: 0.25, scale: 0.65 }, // a couple of weeks
  { from: 0.5, scale: 0.8 }, // a few months
  { from: 0.75, scale: 1 }, // most of a year or more
];
// Which tier a score belongs in: the last one whose "from" it reaches.
function tierIndexFor(score) {
  let index = 0;
  SIZE_TIERS.forEach((tier, i) => {
    if (score >= tier.from) index = i;
  });
  return index;
}

// Roughly how far a city stretches from its centre, in km. When you zoom in,
// blobs grow so they cover about this much ground instead of shrinking to a dot.
const CITY_RADIUS_KM = 15;

// Blob size limits, in screen pixels.
const MIN_RADIUS_PX = 14; // size when zoomed out (before SIZE_TIERS shrink it)
const MAX_RADIUS_PX = 400; // cap, so huge zooms don't create giant images

// How many metres one screen pixel covers at a given zoom and latitude.
// At zoom 0 the whole world (40,075 km around) is 256 px wide; each zoom
// level doubles that. Maps also stretch near the poles, hence cos(latitude).
function metresPerPixel(zoom, lat) {
  return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom + 8);
}

// Pick a blob size for the current zoom: whichever is bigger,
// the fixed minimum or "a city's worth of ground" in pixels.
// "scale" shrinks it for shorter trips (see SIZE_TIERS).
function blobSizeFor(map, scale) {
  const cityPx = (CITY_RADIUS_KM * 1000) / metresPerPixel(map.getZoom(), map.getCenter().lat);
  const fullSize = Math.min(MAX_RADIUS_PX, Math.max(MIN_RADIUS_PX, cityPx * 0.6));
  const radius = Math.max(6, fullSize * scale); // never smaller than 6px
  // Blur is the soft fade at the edge. A smaller ratio = sharper, more concentrated blob.
  return { radius, blur: radius * 0.65 };
}

// Sort trips into the size tiers, in the format leaflet.heat wants:
// [lat, lng, intensity 0-1]. Returns one list of points per tier.
// The heat score (0-1) is squeezed into MIN_INTENSITY..1 so nothing vanishes.
function toHeatPointsByTier(trips) {
  const tiers = SIZE_TIERS.map(() => []); // one empty list per tier
  trips.forEach((t) => {
    const score = heatScore(t.days);
    const intensity = MIN_INTENSITY + (1 - MIN_INTENSITY) * score;
    tiers[tierIndexFor(score)].push([t.lat, t.lng, intensity]);
  });
  return tiers;
}

export default function HeatMap({ trips }) {
  // A "ref" is a handle to a real DOM element. Leaflet needs an actual <div> to draw into.
  const containerRef = useRef(null);
  // Refs can also hold any value that should survive redraws without causing one.
  // We keep the heat layers here so the second effect below can update them.
  const heatLayersRef = useRef([]);

  // EFFECT 1: build the map (runs once).
  // useEffect runs AFTER React has put the <div> on the page,
  // so this is the right moment to hand that div to Leaflet.
  useEffect(() => {
    // 1. Create the map, centered on the world.
    const map = L.map(containerRef.current, {
      center: [20, 0],
      zoom: 2,
      minZoom: 2,
      worldCopyJump: true,
    });

    // 2. Add the background map "tiles" (the little square images that make up the map).
    //    These come from OpenStreetMap, which is free and needs no API key.
    //    Their only requirement: keep the attribution (the credit line in the corner).
    //    The map is light-colored; index.css darkens it so the heat stands out.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // 3. Create one empty heat layer per size tier. Effect 2 fills them with your trips.
    const layers = SIZE_TIERS.map((tier) =>
      L.heatLayer([], {
        ...blobSizeFor(map, tier.scale),
        max: 1, // intensities are already on a 0-1 scale
        minOpacity: 0.3, // keeps the faint outer edges of blobs visible
        // By default leaflet.heat fades points when you zoom out (it divides the
        // intensity by 2 for every zoom level below maxZoom). At world view that
        // made every city the same faint colour. Setting maxZoom to our lowest
        // zoom level turns that fading off, so colours always mean "relative time".
        maxZoom: 2,
        gradient: HEAT_GRADIENT,
      }).addTo(map)
    );
    heatLayersRef.current = layers;

    // 4. Every time you finish zooming, recalculate the blob sizes.
    //    "zoomend" is an event Leaflet fires; we give it a function to run.
    const resize = () =>
      layers.forEach((layer, i) => layer.setOptions(blobSizeFor(map, SIZE_TIERS[i].scale)));
    map.on('zoomend', resize);

    // 5. Cleanup: when this component goes away, destroy the map.
    //    (In development React deliberately runs effects twice to catch bugs,
    //    so without this you'd get a "Map container is already initialized" error.)
    return () => {
      map.off('zoomend', resize);
      map.remove();
      heatLayersRef.current = [];
    };
  }, []); // [] = run once, when the component first appears

  // EFFECT 2: whenever the trips change, give each heat layer its new points.
  // [trips] = "re-run this whenever trips is different from last time".
  // This just swaps the data; the map itself isn't rebuilt.
  useEffect(() => {
    const pointsByTier = toHeatPointsByTier(trips);
    heatLayersRef.current.forEach((layer, i) => layer.setLatLngs(pointsByTier[i]));
  }, [trips]);

  return (
    <>
      <div ref={containerRef} className="map" />
      <Legend gradient={HEAT_GRADIENT} maxLabel={`${MAX_HEAT_DAYS / 365}+ years`} />
    </>
  );
}
