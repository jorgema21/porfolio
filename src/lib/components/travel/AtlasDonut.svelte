<script lang="ts">
  import type { Snippet } from "svelte";
  import { t } from "#lib/i18n/index.svelte.js";
  import type { AtlasDonutSegment } from "#lib/types/travel-atlas.types.js";
  import {
    ATLAS_CENTER as center,
    ATLAS_VIEWBOX_SIZE,
  } from "#lib/utils/travel-atlas/globe/geometry.js";
  import {
    ATLAS_DONUT_RADIUS as radius,
    getAtlasDonutLabelFontSize,
    getAtlasDonutLayout,
    getAtlasDonutSegmentPath,
  } from "#lib/utils/travel-atlas/donut.js";
  import { getAtlasLabelColor } from "#lib/utils/travel-atlas/colors.js";
  interface Props {
    segments: readonly AtlasDonutSegment[];
    selectedId?: string | null;
    label: string;
    centerLabel: string;
    onselect: (id: string) => void;
    children?: Snippet;
  }
  let {
    segments,
    selectedId = null,
    label,
    centerLabel,
    onselect,
    children,
  }: Props = $props();
  const pathPrefix = $props.id();
  let stageWidth = $state(0);
  let hoveredId = $state<string | null>(null);
  let labelFontSize = $derived(getAtlasDonutLabelFontSize(stageWidth));
  let layout = $derived(getAtlasDonutLayout(segments, labelFontSize));
  let arcs = $derived(layout.arcs);
  let total = $derived(layout.total);
  let activeArc = $derived(arcs.find((arc) => arc.id === hoveredId) ?? null);

  function placeLabel(value: number): string {
    return value === 1 ? t.travelAtlas.places.one : t.travelAtlas.places.other;
  }
  function handleKeydown(event: KeyboardEvent, id: string): void {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onselect(id);
  }
</script>

<div class="donut">
  <div class="donut-context" aria-live="off">
    {#if activeArc}
      <span
        class="donut-context-color"
        style:background={activeArc.color}
        aria-hidden="true"
      ></span>
      <span class="donut-context-name">{activeArc.label}</span>
      <span class="donut-context-value"
        >{activeArc.value} {placeLabel(activeArc.value)}</span
      >
    {:else}
      <span class="donut-context-name">{centerLabel}</span>
      <span class="donut-context-value">{total} {placeLabel(total)}</span>
    {/if}
  </div>
  <div class="donut-stage" bind:clientWidth={stageWidth}>
    <svg
      class="donut-svg"
      viewBox={`0 0 ${ATLAS_VIEWBOX_SIZE} ${ATLAS_VIEWBOX_SIZE}`}
      role="group"
      aria-label={label}
    >
      <defs>
        {#each arcs as arc, i (arc.id)}
          {#if arc.textPath}<path
              id={`${pathPrefix}-${i}`}
              d={arc.textPath}
            />{/if}
        {/each}
      </defs>
      <circle
        class="donut-track"
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke-width="20"
        aria-hidden="true"
      />
      {#each arcs as arc (arc.id)}
        <path
          class="donut-segment"
          class:is-selected={selectedId === arc.id}
          d={getAtlasDonutSegmentPath(arc.offset, arc.length)}
          fill="none"
          stroke={arc.color}
          stroke-width="20"
          role="button"
          tabindex="0"
          aria-label={`${arc.label}: ${arc.value} ${placeLabel(arc.value)}`}
          aria-current={selectedId === arc.id ? "location" : undefined}
          onclick={() => onselect(arc.id)}
          onkeydown={(event) => handleKeydown(event, arc.id)}
          onmouseenter={() => (hoveredId = arc.id)}
          onmouseleave={() => (hoveredId = null)}
          onfocus={() => (hoveredId = arc.id)}
          onblur={() => (hoveredId = null)}
        />
      {/each}
      <g class="donut-arc-labels" aria-hidden="true">
        {#each arcs as arc, i (arc.id)}
          {#if arc.textPath}
            <text
              class="donut-arc-label"
              style:font-size={`${labelFontSize}px`}
              fill={getAtlasLabelColor(arc.color)}
            >
              <textPath
                href={`#${pathPrefix}-${i}`}
                startOffset="50%"
                text-anchor="middle">{arc.label}</textPath
              >
            </text>
          {/if}
        {/each}
      </g>
    </svg>
    <div class="donut-center">
      {#if children}{@render children()}{:else}
        <div class="center-placeholder">
          <span class="center-caption">{t.travelAtlas.destinationsIn}</span>
          <strong>{centerLabel}</strong>
          <span class="center-total">{total} {placeLabel(total)}</span>
        </div>
      {/if}
    </div>
  </div>
  {#if total === 0}
    <p class="empty-message">{t.travelAtlas.emptyPlaces}</p>
  {:else}
    <details class="donut-legend">
      <summary>{t.travelAtlas.distributionDetails}</summary>
      <ul>
        {#each arcs as arc (arc.id)}
          <li>
            <button
              type="button"
              aria-current={selectedId === arc.id ? "location" : undefined}
              onclick={() => onselect(arc.id)}
            >
              <span
                class="legend-swatch"
                style:background={arc.color}
                aria-hidden="true"
              ></span>
              <span class="legend-name">{arc.label}</span>
              <span class="legend-value"
                >{arc.value} {placeLabel(arc.value)}</span
              >
            </button>
          </li>
        {/each}
      </ul>
    </details>
  {/if}
</div>

<style>
  .donut {
    min-width: 0;
  }
  .donut-context {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: nowrap;
    gap: var(--space-2);
    height: 28px;
    margin-bottom: 0;
    padding-inline: var(--space-2);
    color: var(--color-text);
    font-size: var(--text-sm);
    text-align: center;
    white-space: nowrap;
  }
  .donut-context-color {
    flex: 0 0 10px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  .donut-context-name {
    font-weight: 700;
    line-height: var(--lh-compact);
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .donut-context-value {
    color: var(--color-muted);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }
  .donut-stage {
    position: relative;
    width: 100%;
    max-width: var(--atlas-donut-max-width);
    margin-inline: auto;
    aspect-ratio: 1;
  }
  .donut-svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .donut-track {
    stroke: var(--bg-soft);
  }
  .donut-segment {
    cursor: pointer;
    pointer-events: visibleStroke;
    stroke-linecap: butt;
  }
  .donut-segment:hover {
    stroke-width: 23;
  }
  .donut-segment.is-selected {
    stroke-width: 25;
  }
  .donut-segment:focus-visible {
    outline: none;
    stroke-width: 28;
  }
  .donut-arc-labels {
    pointer-events: none;
  }
  .donut-arc-label {
    font-family: var(--font-sans);
    font-weight: 700;
    letter-spacing: 0;
    dominant-baseline: middle;
  }
  .donut-center {
    position: absolute;
    inset: 12%;
    overflow: hidden;
    border-radius: 50%;
    box-shadow: var(--atlas-globe-shadow);
  }
  .center-placeholder {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    height: 100%;
    padding: var(--space-4);
    background: var(--bg-soft);
    text-align: center;
  }
  .center-caption {
    color: var(--color-muted);
    font-size: var(--text-xs);
  }
  .center-placeholder strong {
    max-width: 100%;
    font-family: var(--font-serif);
    font-size: var(--text-xl);
    line-height: var(--lh-titles);
    overflow-wrap: anywhere;
  }
  .center-total,
  .empty-message {
    color: var(--color-muted);
    font-size: var(--text-sm);
    text-align: center;
  }
  .donut-legend {
    max-width: var(--atlas-donut-max-width);
    margin: var(--space-2) auto;
    font-size: var(--text-sm);
  }
  .donut-legend summary {
    cursor: pointer;
    width: fit-content;
    margin-inline: auto;
    padding: var(--space-2);
    min-height: var(--atlas-control-min-size);
  }
  .donut-legend ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
    gap: var(--space-1);
  }
  .donut-legend button {
    width: 100%;
    min-height: var(--atlas-control-min-size);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2);
    border: var(--border-1);
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .donut-legend button:hover,
  .donut-legend button[aria-current="location"] {
    background: var(--bg-soft);
  }
  .donut-legend button:focus-visible,
  .donut-legend summary:focus-visible {
    outline: 2px solid var(--color-travel);
    outline-offset: 2px;
  }
  .legend-swatch {
    flex: 0 0 12px;
    height: 12px;
    border-radius: 50%;
  }
  .legend-name {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .legend-value {
    margin-inline-start: auto;
    white-space: nowrap;
    color: var(--color-muted);
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 640px) {
    .donut-context {
      height: 24px;
      min-height: 24px;
      font-size: var(--text-xs);
    }
  }
</style>
