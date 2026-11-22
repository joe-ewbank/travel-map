import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Leaflet's own styles (needed for tiles/controls to look right)
import 'leaflet.heat'; // Plugin: adds L.heatLayer onto the Leaflet object above
import { weightFor } from './places';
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

// Every place gets at least this much intensity (0 to 1), so short trips
// show up strongly. In leaflet.heat, strength and colour are the SAME number,
// so raising this also nudges short trips slightly up the colour scale.
const MIN_INTENSITY = 0.2;

// Roughly how far a city stretches from its centre, in km. When you zoom in,
// blobs grow so they cover about this much ground instead of shrinking to a dot.
const CITY_RADIUS_KM = 15;

// Blob size limits, in screen pixels.
const MIN_RADIUS_PX = 8; // size when zoomed out
const MAX_RADIUS_PX = 400; // cap, so huge zooms don't create giant images

// How many metres one screen pixel covers at a given zoom and latitude.
// At zoom 0 the whole world (40,075 km around) is 256 px wide; each zoom
// level doubles that. Maps also stretch near the poles, hence cos(latitude).
function metresPerPixel(zoom, lat) {
  return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom + 8);
}

// Pick a blob size for the current zoom: whichever is bigger,
// the fixed minimum or "a city's worth of ground" in pixels.
function blobSizeFor(map) {
  const cityPx = (CITY_RADIUS_KM * 1000) / metresPerPixel(map.getZoom(), map.getCenter().lat);
  const radius = Math.min(MAX_RADIUS_PX, Math.max(MIN_RADIUS_PX, cityPx * 0.6));
  // Blur is the soft fade at the edge. A smaller ratio = sharper, more concentrated blob.
  return { radius, blur: radius * 0.65 };
}

// Turn trips into the format leaflet.heat wants: [lat, lng, intensity 0-1].
// First: how big is each trip compared to the biggest? (0 to 1)
// Then squeeze that into MIN_INTENSITY..1, so nothing is too faint
// but the order (who's hotter) stays the same.
function toHeatPoints(trips) {
  if (trips.length === 0) return [];
  const maxWeight = Math.max(...trips.map((t) => weightFor(t.days)));
  return trips.map((t) => {
    const relative = weightFor(t.days) / maxWeight;
    const intensity = MIN_INTENSITY + (1 - MIN_INTENSITY) * relative;
    return [t.lat, t.lng, intensity];
  });
}

export default function HeatMap({ trips }) {
  // A "ref" is a handle to a real DOM element. Leaflet needs an actual <div> to draw into.
  const containerRef = useRef(null);
  // Refs can also hold any value that should survive redraws without causing one.
  // We keep the heat layer here so the second effect below can update it.
  const heatRef = useRef(null);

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

    // 3. Create an empty heat layer. Effect 2 below fills it with your trips.
    const heat = L.heatLayer([], {
      ...blobSizeFor(map),
      max: 1, // intensities are already on a 0-1 scale
      minOpacity: 0.3, // keeps the faint outer edges of blobs visible
      // By default leaflet.heat fades points when you zoom out (it divides the
      // intensity by 2 for every zoom level below maxZoom). At world view that
      // made every city the same faint colour. Setting maxZoom to our lowest
      // zoom level turns that fading off, so colours always mean "relative time".
      maxZoom: 2,
      gradient: HEAT_GRADIENT,
    }).addTo(map);
    heatRef.current = heat;

    // 4. Every time you finish zooming, recalculate the blob size.
    //    "zoomend" is an event Leaflet fires; we give it a function to run.
    const resize = () => heat.setOptions(blobSizeFor(map));
    map.on('zoomend', resize);

    // 5. Cleanup: when this component goes away, destroy the map.
    //    (In development React deliberately runs effects twice to catch bugs,
    //    so without this you'd get a "Map container is already initialized" error.)
    return () => {
      map.off('zoomend', resize);
      map.remove();
      heatRef.current = null;
    };
  }, []); // [] = run once, when the component first appears

  // EFFECT 2: whenever the trips change, give the heat layer the new points.
  // [trips] = "re-run this whenever trips is different from last time".
  // This just swaps the data; the map itself isn't rebuilt.
  useEffect(() => {
    heatRef.current?.setLatLngs(toHeatPoints(trips));
  }, [trips]);

  return (
    <>
      <div ref={containerRef} className="map" />
      <Legend gradient={HEAT_GRADIENT} />
    </>
  );
}
