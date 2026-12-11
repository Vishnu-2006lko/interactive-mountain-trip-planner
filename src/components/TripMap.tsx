"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { CITY_DIRECTORY_BY_ID, GEO_STATE_CODES, KIND_LABEL, PLACES, PLACE_BY_ID, STATE_CUISINE, STATES } from "@/lib/places";
import type { PathSegment, Place, StateCode, Tier } from "@/lib/types";

export type MapMode = "satellite" | "terrain" | "transit";
export type PickRole = "from" | "to";

export interface MapApi {
  zoomIn(): void;
  zoomOut(): void;
  reset(): void;
  showIndia(): void;
  focusPlace(id: string): void;
}

interface Props {
  fromId: string | null;
  toId: string | null;
  mode: MapMode;
  path: PathSegment[];
  routeKey: string;
  pickRole: PickRole;
  onPick: (role: PickRole, id: string) => void;
  onLearn: (id: string) => void;
  onReady?: (api: MapApi) => void;
  onWheelChange?: (enabled: boolean) => void;
}

const INITIAL_BOUNDS: L.LatLngBoundsExpression = [
  [28.5, 73.7],
  [35.3, 80.5],
];
const INDIA_BOUNDS: L.LatLngBoundsExpression = [
  [6.5, 68],
  [37.2, 97.5],
];

/** zoom at which a tier's dot / name first appears: keeps the overview calm */
const DOT_MIN: Record<Tier, number> = { 1: 0, 2: 6.75, 3: 8 };
const LABEL_MIN: Record<Tier, number> = { 1: 7, 2: 8, 3: 9.25 };
const STATE_LABEL_MAX = 8.75;
const DISTRICT_MIN = 7.75;
const DISTRICT_LABEL_MIN = 8.5;

type Side = "right" | "left" | "top" | "bottom";
type Box = { x: number; y: number; w: number; h: number };
const SIDES: Side[] = ["right", "left", "top", "bottom"];
const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const PRIORITY: Record<string, number> = { gateway: 0, "hill-station": 1, town: 2, valley: 3, pilgrimage: 3, lake: 4, pass: 4, village: 5, trek: 5 };
const markerTier = (place: Place): Tier => (CITY_DIRECTORY_BY_ID[place.id] ? 1 : place.tier);
const SORTED: Place[] = [...PLACES].sort(
  (a, b) => markerTier(a) - markerTier(b) || (PRIORITY[a.kind] ?? 9) - (PRIORITY[b.kind] ?? 9) || b.elevation - a.elevation,
);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const labelWidth = (name: string, tier: Tier) => name.length * (tier === 1 ? 7.2 : tier === 2 ? 6.6 : 6.0) + 6;

function labelBox(side: Side, x: number, y: number, w: number, h: number): Box {
  switch (side) {
    case "right":
      return { x: x + 9, y: y - h / 2, w, h };
    case "left":
      return { x: x - 9 - w, y: y - h / 2, w, h };
    case "top":
      return { x: x - w / 2, y: y - 8 - h, w, h };
    default:
      return { x: x - w / 2, y: y + 8, w, h };
  }
}

function makeBaseLayers(mode: MapMode): L.TileLayer[] {
  const tf = process.env.NEXT_PUBLIC_THUNDERFOREST_KEY;
  if (mode === "satellite") {
    return [
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxNativeZoom: 17,
        maxZoom: 17,
        className: "tiles--satellite",
        attribution: 'Imagery © <a href="https://www.esri.com">Esri</a>, Maxar, Earthstar Geographics',
      }),
    ];
  }
  if (mode === "terrain") {
    return [
      L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
        subdomains: "abc",
        maxNativeZoom: 17,
        maxZoom: 17,
        className: "tiles--terrain",
        attribution:
          'Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM · Style © <a href="https://opentopomap.org">OpenTopoMap</a>',
      }),
    ];
  }
  if (tf) {
    return [
      L.tileLayer(`https://{s}.tile.thunderforest.com/transport/{z}/{x}/{y}.png?apikey=${tf}`, {
        subdomains: "abc",
        maxZoom: 17,
        className: "tiles--transit",
        attribution: 'Maps © <a href="https://www.thunderforest.com">Thunderforest</a>, data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }),
    ];
  }
  // Keyless transport view: ÖPNVKarte (OpenStreetMap-based public-transport map) + OpenRailwayMap rail overlay
  return [
    L.tileLayer("https://tileserver.memomaps.de/tilegen/{z}/{x}/{y}.png", {
      maxNativeZoom: 17,
      maxZoom: 17,
      className: "tiles--transit",
      attribution:
        'Map <a href="https://memomaps.de/">memomaps.de</a> CC-BY-SA · data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }),
    L.tileLayer("https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png", {
      subdomains: "abc",
      maxZoom: 17,
      opacity: 0.75,
      className: "tiles--rail",
      attribution: 'Rail © <a href="https://www.openrailwaymap.org">OpenRailwayMap</a>',
    }),
  ];
}

/** Plain OpenStreetMap tiles: keyless fallback if a provider is down or rate-limits us. */
const OSM_FALLBACK = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

function ringCentroid(ring: number[][]): { lat: number; lng: number; area: number } {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j];
    const [x1, y1] = ring[i];
    const f = x0 * y1 - x1 * y0;
    a += f;
    cx += (x0 + x1) * f;
    cy += (y0 + y1) * f;
  }
  a /= 2;
  if (Math.abs(a) < 1e-12) return { lng: ring[0][0], lat: ring[0][1], area: 0 };
  return { lng: cx / (6 * a), lat: cy / (6 * a), area: Math.abs(a) };
}

function featureCentroid(geom: GeoJSON.Geometry): { lat: number; lng: number } | null {
  if (geom.type === "Polygon") return ringCentroid(geom.coordinates[0] as number[][]);
  if (geom.type === "MultiPolygon") {
    let best: { lat: number; lng: number; area: number } | null = null;
    for (const poly of geom.coordinates) {
      const c = ringCentroid(poly[0] as number[][]);
      if (!best || c.area > best.area) best = c;
    }
    return best;
  }
  return null;
}

function arc(a: [number, number], b: [number, number], bend: number, n = 28): L.LatLngExpression[] {
  const [lat1, lng1] = a;
  const [lat2, lng2] = b;
  const dLat = lat2 - lat1;
  const dLng = lng2 - lng1;
  if (Math.hypot(dLat, dLng) < 0.04) return [a, b];
  const cLat = (lat1 + lat2) / 2 - dLng * bend;
  const cLng = (lng1 + lng2) / 2 + dLat * bend;
  const pts: L.LatLngExpression[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push([u * u * lat1 + 2 * u * t * cLat + t * t * lat2, u * u * lng1 + 2 * u * t * cLng + t * t * lng2]);
  }
  return pts;
}

function popupContent(p: Place, role: PickRole, onPick: (r: PickRole) => void, onLearn: () => void): HTMLElement {
  const root = document.createElement("div");
  root.className = "pp";
  const st = STATES[p.state];
  root.innerHTML = `
    <div class="pp-kicker">${esc(st.name)} · ${esc(p.district)}</div>
    <div class="pp-title">${esc(p.name)}</div>
    <div class="pp-meta"><span>${p.elevation.toLocaleString("en-IN")} m</span><span>${esc(KIND_LABEL[p.kind])}</span>${
      p.snow ? `<span class="pp-snow">❄ Snow ${esc(p.season ?? "")}</span>` : ""
    }</div>
    <p class="pp-blurb">${esc(CITY_DIRECTORY_BY_ID[p.id]?.blurb ?? p.blurb)}</p>
    <p class="pp-local"><strong>Road transport:</strong> ${esc(st.operator)}</p>
    <p class="pp-local"><strong>Local food:</strong> ${STATE_CUISINE[p.state].slice(0, 3).map(esc).join(" · ")}</p>
    <div class="pp-actions">
      <button type="button" data-role="from" class="pp-btn ${role === "from" ? "pp-btn--primary" : ""}">Start here</button>
      <button type="button" data-role="to" class="pp-btn ${role === "to" ? "pp-btn--primary" : ""}">Go here</button>
    </div>`;
  const guideButton = document.createElement("button");
  guideButton.type = "button";
  guideButton.className = "pp-btn pp-btn--guide";
  guideButton.textContent = "Explore this place";
  guideButton.addEventListener("click", (event) => {
    L.DomEvent.stop(event);
    onLearn();
  });
  root.append(guideButton);
  root.querySelectorAll<HTMLButtonElement>("button[data-role]").forEach((btn) => {
    L.DomEvent.on(btn, "click", (ev) => {
      L.DomEvent.stop(ev);
      onPick(btn.dataset.role as PickRole);
    });
  });
  return root;
}

export default function TripMap({ fromId, toId, mode, path, routeKey, pickRole, onPick, onLearn, onReady, onWheelChange }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayersRef = useRef<L.TileLayer[]>([]);
  const routeGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef(new Map<string, L.Marker>());
  const updateRef = useRef<() => void>(() => {});
  const selRef = useRef({ fromId, toId });
  const roleRef = useRef(pickRole);
  const onPickRef = useRef(onPick);
  const onLearnRef = useRef(onLearn);
  const onReadyRef = useRef(onReady);
  const onWheelRef = useRef(onWheelChange);
  const lastRouteKey = useRef<string | null>(null);

  useEffect(() => {
    roleRef.current = pickRole;
    onPickRef.current = onPick;
    onLearnRef.current = onLearn;
    onReadyRef.current = onReady;
    onWheelRef.current = onWheelChange;
  }, [pickRole, onPick, onLearn, onReady, onWheelChange]);

  /* ───── init once ───── */
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    let disposed = false;

    const map = L.map(el, {
      zoomControl: false,
      attributionControl: true,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 110,
      minZoom: 4.5,
      maxZoom: 17,
      scrollWheelZoom: false,
      maxBounds: L.latLngBounds([5, 65], [38, 99]),
      maxBoundsViscosity: 0.75,
    });
    mapRef.current = map;
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    map.attributionControl.addAttribution(
      'State boundaries © <a href="https://github.com/datameet/maps/tree/master/States">DataMeet India community</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)',
    );
    map.fitBounds(INITIAL_BOUNDS, { padding: [8, 8] });

    map.createPane("statesPane").style.zIndex = "350";
    map.createPane("routePane").style.zIndex = "420";
    const labelsPane = map.createPane("labelsPane");
    labelsPane.style.zIndex = "430";
    labelsPane.style.pointerEvents = "none";

    routeGroupRef.current = L.layerGroup().addTo(map);

    /* popup */
    const popup = L.popup({ className: "pp-popup", autoPanPadding: [50, 50], offset: [0, -2], maxWidth: 290, minWidth: 250 });
    const openPopup = (p: Place) => {
      popup
        .setLatLng([p.lat, p.lng])
        .setContent(
          popupContent(
            p,
            roleRef.current,
            (role) => {
              onPickRef.current(role, p.id);
              map.closePopup(popup);
            },
            () => {
              onLearnRef.current(p.id);
              map.closePopup(popup);
            },
          ),
        )
        .openOn(map);
    };

    /* state labels */
    const stateLabels: { latlng: L.LatLng; w: number }[] = [];
    (Object.keys(STATES) as StateCode[]).forEach((code) => {
      const s = STATES[code];
      if (!s.label) return;
      const size = s.labelSize ?? "md";
      const latlng = L.latLng(s.label[0], s.label[1]);
      L.marker(latlng, {
        pane: "labelsPane",
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: `state-label sl--${size}`, html: `<span>${esc(s.name)}</span>`, iconSize: [0, 0] }),
      }).addTo(map);
      const per = size === "lg" ? 13 : size === "md" ? 11.5 : 8.6;
      stateLabels.push({ latlng, w: s.name.length * per });
    });

    /* place markers */
    const markers = markersRef.current;
    markers.clear();
    for (const p of PLACES) {
      const tier = markerTier(p);
      const icon = L.divIcon({
        className: `pm pm--t${tier} pm--${p.kind}${p.snow ? " pm--snow" : ""}`,
        html: `<span class="pm-dot"></span><span class="pm-label"><span class="pm-badge"></span><span>${esc(p.name)}</span></span>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      });
      const m = L.marker([p.lat, p.lng], { icon, title: p.name, riseOnHover: true, keyboard: true }).addTo(map);
      m.on("click", () => openPopup(p));
      markers.set(p.id, m);
    }

    /* districts */
    let districtLayer: L.GeoJSON | null = null;
    const districtLabels: { marker: L.Marker; latlng: L.LatLng; w: number }[] = [];

    /* label placement with collision avoidance */
    const update = () => {
      if (disposed) return;
      const z = map.getZoom();
      const size = map.getSize();
      const c = map.getContainer();
      c.classList.toggle("z-states", z < STATE_LABEL_MAX);
      if (districtLayer) {
        const has = map.hasLayer(districtLayer);
        if (z >= DISTRICT_MIN && !has) districtLayer.addTo(map);
        else if (z < DISTRICT_MIN && has) districtLayer.remove();
      }

      const placed: Box[] = [];
      const dots: { x: number; y: number }[] = [];
      if (z < STATE_LABEL_MAX) {
        for (const s of stateLabels) {
          const pt = map.latLngToContainerPoint(s.latlng);
          placed.push({ x: pt.x - s.w / 2, y: pt.y - 10, w: s.w, h: 20 });
        }
      }

      const { fromId: f, toId: t } = selRef.current;
      const order = [...SORTED.filter((p) => p.id === f || p.id === t), ...SORTED.filter((p) => p.id !== f && p.id !== t)];
      for (const p of order) {
        const m = markers.get(p.id);
        const node = m?.getElement();
        if (!m || !node) continue;
        const selected = p.id === f || p.id === t;
        const tier = markerTier(p);
        if (!selected && z < DOT_MIN[tier]) {
          node.classList.add("pm--hidden");
          node.classList.remove("pm--label");
          continue;
        }
        const pt = map.latLngToContainerPoint([p.lat, p.lng]);
        const onScreen = pt.x > -80 && pt.y > -40 && pt.x < size.x + 80 && pt.y < size.y + 40;
        if (!onScreen) {
          node.classList.remove("pm--label");
          continue;
        }
        if (!selected && dots.some((d) => Math.abs(d.x - pt.x) < 9 && Math.abs(d.y - pt.y) < 9)) {
          node.classList.add("pm--hidden");
          node.classList.remove("pm--label");
          continue;
        }
        node.classList.remove("pm--hidden");
        dots.push({ x: pt.x, y: pt.y });

        let side: Side | null = null;
        if (selected || z >= LABEL_MIN[tier]) {
          const w = labelWidth(p.name, tier) + (selected ? 44 : 0);
          const h = selected ? 24 : 15;
          for (const s of SIDES) {
            const b = labelBox(s, pt.x, pt.y, w, h);
            if (selected || !placed.some((o) => overlaps(o, b))) {
              side = s;
              placed.push(b);
              break;
            }
          }
        }
        if (side) {
          node.dataset.side = side;
          node.classList.add("pm--label");
        } else node.classList.remove("pm--label");
      }

      for (const d of districtLabels) {
        const node = d.marker.getElement();
        if (!node) continue;
        let on = false;
        if (z >= DISTRICT_LABEL_MIN) {
          const pt = map.latLngToContainerPoint(d.latlng);
          const b: Box = { x: pt.x - d.w / 2, y: pt.y - 8, w: d.w, h: 16 };
          const inside = pt.x > 20 && pt.y > 20 && pt.x < size.x - 20 && pt.y < size.y - 20;
          const clash = placed.some((o) => overlaps(o, b)) || dots.some((dt) => dt.x > b.x - 6 && dt.x < b.x + b.w + 6 && dt.y > b.y - 6 && dt.y < b.y + b.h + 6);
          if (inside && !clash) {
            on = true;
            placed.push(b);
          }
        }
        node.classList.toggle("dl--on", on);
      }
    };
    let raf = 0;
    const schedule = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    updateRef.current = schedule;
    map.on("zoomend moveend resize", schedule);

    /* boundaries */
    fetch("/geo/india-states.json")
      .then((r) => r.json())
      .then((data: GeoJSON.FeatureCollection) => {
        if (disposed) return;
        L.geoJSON(data, {
          pane: "statesPane",
          interactive: false,
          style: (feature) => {
            const code = GEO_STATE_CODES[(feature?.properties as { st_nm?: string } | undefined)?.st_nm ?? ""];
            const hill = code ? STATES[code].hill : false;
            return {
              className: `state-line${hill ? " state-line--hill" : ""}`,
              weight: hill ? 1.7 : 1.1,
              dashArray: hill ? "7 5" : "3 5",
              opacity: 1,
              fillOpacity: 1,
            };
          },
        }).addTo(map);
      })
      .catch(() => {});

    fetch("/geo/hill-districts.json")
      .then((r) => r.json())
      .then((data: GeoJSON.FeatureCollection) => {
        if (disposed) return;
        districtLayer = L.geoJSON(data, {
          pane: "statesPane",
          interactive: false,
          style: () => ({ className: "district-line", weight: 0.9, dashArray: "2 5", opacity: 1, fill: false }),
        });
        for (const f of data.features) {
          const name = (f.properties as { district?: string } | null)?.district;
          if (!name || !f.geometry) continue;
          const c = featureCentroid(f.geometry);
          if (!c) continue;
          const latlng = L.latLng(c.lat, c.lng);
          const marker = L.marker(latlng, {
            pane: "labelsPane",
            interactive: false,
            keyboard: false,
            icon: L.divIcon({ className: "district-label", html: `<span>${esc(name)}</span>`, iconSize: [0, 0] }),
          }).addTo(map);
          districtLabels.push({ marker, latlng, w: name.length * 6.4 + 6 });
        }
        schedule();
      })
      .catch(() => {});

    /* scroll-wheel zoom only after the user engages with the map */
    const enableWheel = () => {
      if (!map.scrollWheelZoom.enabled()) {
        map.scrollWheelZoom.enable();
        onWheelRef.current?.(true);
      }
    };
    const disableWheel = () => {
      if (map.scrollWheelZoom.enabled()) {
        map.scrollWheelZoom.disable();
        onWheelRef.current?.(false);
      }
    };
    map.on("click", enableWheel);
    el.addEventListener("mouseleave", disableWheel);

    onReadyRef.current?.({
      zoomIn: () => map.zoomIn(0.75),
      zoomOut: () => map.zoomOut(0.75),
      reset: () => map.flyToBounds(INITIAL_BOUNDS, { duration: 1.1, padding: [8, 8] }),
      showIndia: () => map.flyToBounds(INDIA_BOUNDS, { duration: 1.1, padding: [24, 24] }),
      focusPlace: (id: string) => {
        const p = PLACE_BY_ID[id];
        if (!p) return;
        map.closePopup();
        map.once("moveend", () => openPopup(p));
        map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 10), { duration: 1.2 });
      },
    });

    schedule();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("mouseleave", disableWheel);
      map.remove();
      mapRef.current = null;
      baseLayersRef.current = [];
      routeGroupRef.current = null;
      markers.clear();
    };
  }, []);

  /* ───── base layer by mode ───── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    baseLayersRef.current.forEach((l) => l.remove());
    const layers = makeBaseLayers(mode);
    layers.forEach((l) => l.addTo(map));
    baseLayersRef.current = layers;
    map.getContainer().dataset.mode = mode;

    // graceful fallback: after a few failed tiles, swap the base layer to plain OpenStreetMap
    const base = layers[0];
    let errors = 0;
    let swapped = false;
    const onTileError = () => {
      errors += 1;
      if (errors >= 4 && !swapped) {
        swapped = true;
        base.setUrl(OSM_FALLBACK);
      }
    };
    base.on("tileerror", onTileError);
    return () => {
      base.off("tileerror", onTileError);
    };
  }, [mode]);

  /* ───── selection styling ───── */
  useEffect(() => {
    selRef.current = { fromId, toId };
    markersRef.current.forEach((m, id) => {
      const node = m.getElement();
      const isFrom = id === fromId;
      const isTo = id === toId;
      node?.classList.toggle("pm--from", isFrom);
      node?.classList.toggle("pm--to", isTo && !isFrom);
      m.setZIndexOffset(isFrom || isTo ? 1000 : 0);
    });
    updateRef.current();
  }, [fromId, toId]);

  /* ───── route ───── */
  useEffect(() => {
    const map = mapRef.current;
    const group = routeGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    if (!path.length) {
      lastRouteKey.current = routeKey;
      return;
    }
    const all: L.LatLngExpression[] = [];
    const nodes = new Map<string, { at: [number, number]; name: string }>();
    path.forEach((seg, i) => {
      const pts = arc(seg.from, seg.to, i % 2 === 0 ? 0.14 : -0.14);
      all.push(...pts);
      const weight = seg.kind === "transfer" ? 2.5 : seg.kind === "lastmile" ? 3 : 3.6;
      L.polyline(pts, { pane: "routePane", className: "route-casing", weight: weight + 4, interactive: false }).addTo(group);
      L.polyline(pts, { pane: "routePane", className: `route-line route-line--${seg.kind}`, weight, interactive: false }).addTo(group);
      nodes.set(seg.from.map((v) => v.toFixed(3)).join(","), { at: seg.from, name: seg.fromName });
      nodes.set(seg.to.map((v) => v.toFixed(3)).join(","), { at: seg.to, name: seg.toName });
    });
    nodes.forEach((n) => {
      L.circleMarker(n.at, { pane: "routePane", radius: 4.5, className: "route-node", weight: 2 })
        .bindTooltip(n.name, { direction: "top", offset: [0, -6], className: "route-tip" })
        .addTo(group);
    });

    if (lastRouteKey.current !== null && lastRouteKey.current !== routeKey) {
      map.flyToBounds(L.latLngBounds(all as L.LatLngTuple[]), { padding: [80, 80], maxZoom: 9.5, duration: 1.1 });
    }
    lastRouteKey.current = routeKey;
  }, [path, routeKey]);

  return <div ref={elRef} className="map-shell isolate h-full w-full" data-mode={mode} />;
}
