import { geoArea, geoCentroid, geoDistance } from "d3-geo";
import type { GeometryCollection, MultiPoint, MultiPolygon, Polygon } from "geojson";
import type { AtlasPlace } from "#lib/types/travel-atlas.types.js";
import type { AtlasAreaFeature } from "#lib/utils/travel-atlas/globe/topology.js";
import type { CameraPosition } from "#lib/utils/travel-atlas/globe/camera-controller.svelte.js";
import { ATLAS_CENTER, ATLAS_GLOBE_RADIUS } from "./geometry.js";
import { clampLatitude } from "#lib/utils/travel-atlas/globe/camera.js";

type Area = Polygon | MultiPolygon;

function largestPolygon(geometry: Area): Area {
  if (geometry.type === "Polygon") return geometry;
  let largest: Polygon | null = null;
  let largestArea = 0;
  for (const coordinates of geometry.coordinates) {
    const polygon: Polygon = { type: "Polygon", coordinates };
    const area = geoArea(polygon);
    if (area > largestArea) { largest = polygon; largestArea = area; }
  }
  return largest ?? geometry;
}

function fitPositions(centroid: [number, number], positions: readonly (readonly number[])[], minZoom: number, maxZoom: number): CameraPosition | null {
  if (!centroid.every(Number.isFinite) || positions.length === 0) return null;
  const center: [number, number] = [centroid[0], clampLatitude(centroid[1])];
  let radius = 0;
  for (const position of positions) {
    radius = Math.max(radius, geoDistance(center, [position[0], position[1]]));
  }
  if (!Number.isFinite(radius)) return null;
  const zoom = radius >= Math.PI / 2 ? minZoom : radius <= 0 ? maxZoom : (ATLAS_CENTER * 0.84) / (ATLAS_GLOBE_RADIUS * Math.sin(radius));
  return { longitude: center[0], latitude: center[1], zoom: Math.max(minZoom, Math.min(maxZoom, zoom)) };
}

function fitAreas(geometries: readonly Area[], minZoom: number, maxZoom: number): CameraPosition | null {
  if (geometries.length === 0) return null;
  const collection: GeometryCollection = { type: "GeometryCollection", geometries: [...geometries] };
  const exteriorPositions = geometries.flatMap((geometry) => {
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    return polygons.flatMap((polygon) => polygon[0] ?? []);
  });
  return fitPositions(geoCentroid(collection), exteriorPositions, minZoom, maxZoom);
}

export function fitAtlasBoundary(boundary: AtlasAreaFeature, place: AtlasPlace, minZoom: number, maxZoom: number): CameraPosition | null {
  return fitAreas([place.type === "country" ? largestPolygon(boundary.geometry) : boundary.geometry], minZoom, maxZoom);
}

export function fitAtlasGroupBoundaries(boundaries: readonly AtlasAreaFeature[], minZoom: number, maxZoom: number): CameraPosition | null {
  return fitAreas(boundaries.map((boundary) => largestPolygon(boundary.geometry)), minZoom, maxZoom);
}

export function fitAtlasGroupPoints(countries: readonly AtlasPlace[], minZoom: number, maxZoom: number): CameraPosition | null {
  const coordinates = countries.map((country) => [...country.coordinates]);
  const points: MultiPoint = { type: "MultiPoint", coordinates };
  return fitPositions(geoCentroid(points), coordinates, minZoom, Math.min(maxZoom, 8.5));
}
