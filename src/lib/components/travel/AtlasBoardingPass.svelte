<script lang="ts">
  import { asset } from "$app/paths";
  import { t } from "#lib/i18n/index.svelte.js";

  import type { Lang } from "#lib/types/project.types.js";
  import type { AtlasPlace } from "#lib/types/travel-atlas.types.js";

  import type {
    AtlasCoverage,
    AtlasIndex,
  } from "#lib/utils/travel-atlas/index.js";

  import type { AtlasGeographicGroup } from "#lib/utils/travel-atlas/geography.js";
  import { getAtlasNavigationLabel } from "#lib/utils/travel-atlas/navigation.js";

  interface Props {
    index: AtlasIndex;
    selectedPlace: AtlasPlace | null;
    path: AtlasPlace[];
    coverage: AtlasCoverage;
    lang: Lang;
    accentColor: string;
    group?: AtlasGeographicGroup | null;
    onselectgroup?: (id: string) => void;
    onselect: (placeId: string | null) => void;
  }

  let {
    index,
    selectedPlace,
    path,
    coverage,
    lang,
    accentColor,
    group = null,
    onselectgroup,
    onselect,
  }: Props = $props();

  const articleListId = $props.id();

  let showAllArticles = $state(false);
  let previousPlaceId: string | null | undefined;

  const villageIllustrations: Readonly<Partial<Record<string, string>>> = {
    ESP: "spain/pueblo-espanol.webp",
    FRA: "france/alsacia.webp",
  };

  let illustrationPath = $derived(
    selectedPlace?.illustration ??
      (selectedPlace?.type === "municipality"
        ? villageIllustrations[path[0]?.boundaryId ?? ""]
        : undefined),
  );

  let illustrationUrl = $derived(
    illustrationPath
      ? asset(
          `atlas/illustrations/${illustrationPath}` as Parameters<
            typeof asset
          >[0],
        )
      : null,
  );

  let visibleArticles = $derived(
    showAllArticles ? coverage.articles : coverage.articles.slice(0, 1),
  );

  $effect(() => {
    const currentPlaceId = selectedPlace?.id ?? group?.id;

    if (currentPlaceId !== previousPlaceId) {
      previousPlaceId = currentPlaceId;
      showAllArticles = false;
    }
  });
</script>

<aside
  class="boarding-pass"
  aria-label={t.travelAtlas.aria.destinationCard}
  style:--atlas-accent={accentColor}
>
  <div
    class="ticket-identity"
    class:has-illustration={illustrationUrl !== null}
  >
    {#if selectedPlace || group}
      <nav class="ticket-path" aria-label={t.travelAtlas.aria.geographicPath}>
        <button type="button" onclick={() => onselect(null)}>
          {t.travelAtlas.allDestinations}
        </button>

        {#if group && selectedPlace && onselectgroup}
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onclick={() => {
              if (group) onselectgroup?.(group.id);
            }}
          >
            {group.name[lang]}
          </button>
        {/if}

        {#each path.slice(0, -1) as ancestor (ancestor.id)}
          <span aria-hidden="true">/</span>

          <button type="button" onclick={() => onselect(ancestor.id)}>
            {getAtlasNavigationLabel(index, ancestor, lang)}
          </button>
        {/each}
      </nav>
    {/if}

    <h3>
      {selectedPlace?.name[lang] ??
        group?.name[lang] ??
        t.travelAtlas.allDestinations}
    </h3>
    {#if illustrationUrl}
      <span
        class="ticket-illustration"
        style:--ticket-illustration-image={`url("${illustrationUrl}")`}
        aria-hidden="true"
      ></span>
    {/if}
  </div>

  <div class="ticket-editorial">
    {#if selectedPlace || group}
      <p class="ticket-caption">
        {coverage.articleCount}
        {coverage.articleCount === 1
          ? t.travelAtlas.articles.one
          : t.travelAtlas.articles.other}
      </p>

      {#if coverage.articles.length > 0}
        <ul class="article-list" id={articleListId}>
          {#each visibleArticles as match (match.article.id)}
            <li class="article-item">
              <h4>
                {#if match.article.externalUrl}
                  <a
                    href={match.article.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {match.title[lang]}
                    <span aria-hidden="true">↗</span>
                    <span class="sr-only">
                      {t.travelAtlas.aria.newTab}
                    </span>
                  </a>
                {:else}
                  {match.title[lang]}
                {/if}
              </h4>

              {#if match.article.mediumStyle}
                <p class="article-medium">
                  {match.article.mediumStyle}
                </p>
              {/if}
            </li>
          {/each}
        </ul>

        {#if coverage.articles.length > 1}
          <button
            class="ticket-more"
            type="button"
            aria-expanded={showAllArticles}
            aria-controls={articleListId}
            onclick={() => (showAllArticles = !showAllArticles)}
          >
            {showAllArticles
              ? t.travelAtlas.ticketList.lessArticles
              : t.travelAtlas.ticketList.moreArticles.replace(
                  "{count}",
                  String(coverage.articles.length - 1),
                )}

            <span aria-hidden="true">
              {showAllArticles ? "−" : "+"}
            </span>
          </button>
        {/if}
      {:else}
        <p class="ticket-message">
          {t.travelAtlas.emptyArticles}
        </p>
      {/if}
    {:else}
      <p class="ticket-message">
        {t.travelAtlas.selectPrompt}
      </p>
    {/if}
  </div>
</aside>

<style>
  .boarding-pass {
    --atlas-tint-identity: color-mix(
      in srgb,
      var(--atlas-accent) 10%,
      var(--color-white)
    );
    --atlas-tint-editorial: color-mix(
      in srgb,
      var(--atlas-accent) 10%,
      var(--color-white)
    );
    --ticket-perforation: color-mix(
      in oklch,
      var(--atlas-accent) 48%,
      var(--color-white)
    );
    --ticket-notch: 8px;

    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    min-width: 0;
    overflow: hidden;
    border: var(--border-1);
    border-radius: var(--radius-sm);
    background: var(--atlas-tint-editorial);
    color: var(--color-text);
  }

  /* Real cut-outs at the seam, not circles painted over the paper. */
  @supports (mask-composite: intersect) {
    .boarding-pass {
      mask-image: radial-gradient(
          circle at 40% 0,
          transparent var(--ticket-notch),
          #000 calc(var(--ticket-notch) + 0.5px)
        ),
        radial-gradient(
          circle at 40% 100%,
          transparent var(--ticket-notch),
          #000 calc(var(--ticket-notch) + 0.5px)
        );
      mask-composite: intersect;
    }
  }

  .ticket-identity,
  .ticket-editorial {
    display: flex;
    flex-direction: column;
    justify-content: center;

    min-width: 0;
    padding: var(--space-4) var(--space-5);
  }

  .ticket-identity {
    --ticket-illustration-width: clamp(64px, 9vw, 112px);

    position: relative;
    gap: var(--space-1);
    background: var(--atlas-tint-identity);
    box-shadow: inset 0 3px 0 var(--atlas-accent);
  }

  .ticket-identity.has-illustration {
    padding-inline-end: calc(
      var(--space-5) + var(--ticket-illustration-width) + var(--space-2)
    );
  }

  .ticket-illustration {
    position: absolute;

    inset-block: var(--space-2);
    inset-inline-end: var(--space-5);

    width: var(--ticket-illustration-width);

    background-color: var(--atlas-accent);

    mask-image: var(--ticket-illustration-image);
    mask-mode: alpha;
    mask-size: contain;
    mask-position: center;
    mask-repeat: no-repeat;

    pointer-events: none;
  }

  .ticket-path {
    display: flex;
    align-items: center;
    flex-wrap: wrap;

    gap: 0 var(--space-2);

    color: var(--color-muted);
    font-size: var(--text-xs);
  }

  .ticket-path button {
    min-height: 32px;
    padding: 0;

    border: 0;
    background: transparent;

    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: underline;
    text-underline-offset: 0.2em;

    cursor: pointer;
  }

  h3,
  h4,
  p {
    margin: 0;
  }

  h3 {
    font-family: var(--font-serif);
    font-size: var(--text-xl);
    line-height: var(--lh-titles);
    overflow-wrap: anywhere;
  }

  .ticket-editorial {
    position: relative;
    gap: var(--space-2);
    border-inline-start: 1px dashed var(--ticket-perforation);
    background: var(--atlas-tint-editorial);
  }

  .ticket-caption {
    color: var(--color-muted);
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .article-list {
    display: grid;
    gap: var(--space-3);

    margin: 0;
    padding: 0;

    list-style: none;
  }

  .article-item {
    display: grid;
    gap: var(--space-1);
  }

  .article-item + .article-item {
    padding-top: var(--space-3);
    border-top: 1px solid var(--ticket-perforation);
  }

  h4 {
    font-family: var(--font-serif);
    font-size: var(--text-lg);
    line-height: var(--lh-titles);
    overflow-wrap: anywhere;
  }

  .article-item a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  .article-item a:hover {
    color: color-mix(in oklch, var(--atlas-accent) 75%, var(--color-black));
  }

  .article-medium,
  .ticket-message {
    color: var(--color-muted);
    font-size: var(--text-sm);
    line-height: var(--lh-base);
  }

  .ticket-more {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: var(--space-2);

    min-height: var(--atlas-control-min-size);
    padding: 0;

    border: 0;
    background: transparent;

    color: var(--color-text);
    font: inherit;
    font-size: var(--text-sm);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 0.2em;

    cursor: pointer;
  }

  button:focus-visible,
  a:focus-visible {
    outline: 2px solid var(--atlas-accent);
    outline-offset: 3px;
  }

  @media (max-width: 640px) {
    .boarding-pass {
      grid-template-columns: minmax(0, 1fr);
      mask-image: none;
    }

    .ticket-identity,
    .ticket-editorial {
      padding: var(--space-3) var(--space-4);
    }

    .ticket-editorial {
      border-inline-start: 0;
      border-block-start: 1px dashed var(--ticket-perforation);
    }

    .ticket-path button {
      min-height: var(--atlas-control-min-size);
    }

    .ticket-identity {
      --ticket-illustration-width: clamp(64px, 18vw, 96px);
    }

    .ticket-identity.has-illustration {
      padding-inline-end: calc(
        var(--space-4) + var(--ticket-illustration-width) + var(--space-2)
      );
    }

    .ticket-illustration {
      inset-inline-end: var(--space-4);
    }
  }
</style>
