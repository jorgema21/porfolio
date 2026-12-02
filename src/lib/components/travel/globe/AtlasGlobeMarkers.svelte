<script lang="ts">
  import {
    getAtlasMarkerSize,
    getAtlasClusterMetrics,
    type GlobeMarker,
  } from "#lib/utils/travel-atlas/globe/markers.js";

  interface Props {
    markers: readonly GlobeMarker[];
    selectedPlaceId: string | null;
  }

  let { markers, selectedPlaceId }: Props = $props();

  let orderedMarkers = $derived(
    [...markers].sort((a, b) => {
      const aSelected =
        selectedPlaceId !== null && a.placeId === selectedPlaceId;

      const bSelected =
        selectedPlaceId !== null && b.placeId === selectedPlaceId;

      return Number(aSelected) - Number(bSelected);
    }),
  );
</script>

<g>
  {#each orderedMarkers as marker (marker.id)}
    {#if marker.count === 1}
      {@const size = getAtlasMarkerSize(marker.articleCount)}

      {#if marker.relevance === "detailed"}
        <rect
          class="article-marker"
          class:selected={marker.placeId === selectedPlaceId}
          class:inactive={marker.activeCount === 0}
          x={marker.x - size}
          y={marker.y - size}
          width={size * 2}
          height={size * 2}
          rx="0.5"
        />
      {:else if marker.relevance === "mention"}
        <polygon
          class="article-marker"
          class:selected={marker.placeId === selectedPlaceId}
          class:inactive={marker.activeCount === 0}
          points={`${marker.x},${marker.y - size * 1.2} ${marker.x + size * 1.14},${marker.y + size * 0.93} ${marker.x - size * 1.14},${marker.y + size * 0.93}`}
        />
      {:else}
        <circle
          class="article-marker"
          class:selected={marker.placeId === selectedPlaceId}
          class:inactive={marker.activeCount === 0}
          cx={marker.x}
          cy={marker.y}
          r={size}
        />
      {/if}
    {:else}
      {@const metrics = getAtlasClusterMetrics(
        marker.count,
        marker.activeCount,
      )}

      {@const activePercentage = (marker.activeCount / marker.count) * 100}

      <g class="article-cluster" class:inactive={marker.activeCount === 0}>
        <circle
          class="cluster-core"
          cx={marker.x}
          cy={marker.y}
          r={metrics.radius}
        />

        {#if metrics.hasPartialCoverage}
          <circle
            class="cluster-ring-track"
            cx={marker.x}
            cy={marker.y}
            r={metrics.ringRadius}
            stroke-width={metrics.ringWidth}
          />

          <circle
            class="cluster-ring-active"
            cx={marker.x}
            cy={marker.y}
            r={metrics.ringRadius}
            stroke-width={metrics.ringWidth}
            pathLength="100"
            stroke-dasharray={`${activePercentage} ${100 - activePercentage}`}
            transform={`rotate(-90 ${marker.x} ${marker.y})`}
          />
        {/if}

        <text
          class="cluster-count"
          x={marker.x}
          y={marker.y}
          font-size={metrics.fontSize}
          text-anchor="middle"
          dominant-baseline="central"
        >
          {marker.count}
        </text>
      </g>
    {/if}
  {/each}
</g>

<style>
  .article-marker {
    fill: var(--atlas-color-marker);
    stroke: var(--color-white);
    stroke-width: 0.8;
    opacity: 0.95;
    transition: opacity var(--transition-fast);
  }

  .article-marker.inactive,
  .article-cluster.inactive {
    opacity: var(--atlas-marker-inactive-opacity);
  }

  .article-marker.selected,
  .article-marker.selected.inactive {
    fill: var(--atlas-color-marker-selected);
    stroke: var(--color-white);
    stroke-width: 1.2;
    opacity: 1;
  }

  .article-cluster {
    opacity: 1;
    transition: opacity var(--transition-fast);
  }

  .cluster-core {
    fill: var(--atlas-color-land);
    stroke: var(--atlas-color-marker);
    stroke-width: 1;
  }

  .cluster-ring-track {
    fill: none;
    stroke: var(--atlas-color-marker);
    stroke-opacity: 0.2;
  }

  .cluster-ring-active {
    fill: none;
    stroke: var(--atlas-color-marker);
    stroke-linecap: butt;
  }

  .cluster-count {
    fill: var(--atlas-color-marker);

    font-family: var(--font-sans);
    font-weight: 700;
    font-variant-numeric: tabular-nums;

    pointer-events: none;
    user-select: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .article-marker,
    .article-cluster {
      transition: none;
    }
  }
</style>
