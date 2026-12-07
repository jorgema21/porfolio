<script lang="ts">
  import "#lib/styles/global.css";
  import ImageLightbox from "#lib/components/ImageLightbox.svelte";
  import Header from "#lib/components/Header.svelte";
  import Footer from "#lib/components/Footer.svelte";
  import { page } from "$app/state";
  import { browser } from "$app/env";

  import { langSignal } from "#lib/i18n/lang.svelte.js";
  import { layout } from "#lib/i18n/dictionaries/layout.js";
  import { onMount } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";

  const { children } = $props();

  let showScrollTop = $state(false);

  const t = $derived(layout[langSignal.current]);

  onMount(() => {
    langSignal.initialize();
  });

  const handleScroll = () => {
    const documentHeight = document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;
    const totalScrollableDistance = documentHeight - windowHeight;

    if (totalScrollableDistance <= 0) {
      showScrollTop = false;
      return;
    }

    const scrollPercentage = (window.scrollY / totalScrollableDistance) * 100;

    showScrollTop = scrollPercentage >= 95;
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion.current ? "auto" : "smooth",
    });
  };

  $effect(() => {
    if (browser) {
      document.documentElement.lang = langSignal.current;
      window.addEventListener("scroll", handleScroll, { passive: true });

      handleScroll();
    }

    return () => {
      if (browser) {
        window.removeEventListener("scroll", handleScroll);
      }
    };
  });

  const routeLabels: Record<string, keyof typeof layout.es.nav> = {
    "/": "home",
    "/graphics": "graphics",
    "/graphics/[slug]": "graphics",
    "/lifestyle": "lifestyle",
    "/travel": "travel",
    "/parenting": "parenting",
    "/about-me": "about-me",
    "/contact": "contact",
  };

  let currentPath = $derived(routeLabels[page.route.id ?? "/"] ?? "home");

  let announcePath = $derived(
    t.navigationAnnouncement.replace("{page}", t.nav[currentPath]),
  );
</script>

<svelte:head>
  <title>{t.seo.title}</title>
  <meta name="description" content={t.seo.description} />

  {#if page.route.id === "/"}
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://jorgema21.github.io/porfolio/" />
  {:else}
    <meta name="robots" content="noindex, follow" />
  {/if}

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Jorge Marzo" />
  <meta property="og:title" content={t.seo.title} />
  <meta property="og:description" content={t.seo.ogDescription} />

  <meta
    property="og:image"
    content="https://jorgema21.github.io/porfolio/images/projects/este-porfolio-ip.webp"
  />
</svelte:head>

<div class="sr-only" role="status" aria-live="assertive" aria-atomic="true">
  {announcePath}
</div>

<Header />

<main>
  {@render children()}
</main>

<button
  class="scroll-top-btn"
  class:visible={showScrollTop}
  type="button"
  onclick={scrollToTop}
  aria-label={t.scrollToTop}
  disabled={!showScrollTop}
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="m18 15-6-6-6 6"></path>
  </svg>
</button>

<Footer />
<ImageLightbox />

<style>
  .scroll-top-btn {
    position: fixed;
    bottom: var(--space-6, 24px);
    right: var(--space-6, 24px);
    z-index: 90;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border: 1px solid var(--color-border, #e5e7eb);
    border-radius: var(--radius-full, 9999px);
    background: var(--color-white, #ffffff);
    color: var(--color-text, #111827);
    cursor: pointer;
    box-shadow: 0 4px 12px rgb(0 0 0 / 8%);
    opacity: 0;
    pointer-events: none;
    transform: translateY(15px);
    transition:
      opacity 300ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 300ms cubic-bezier(0.16, 1, 0.3, 1),
      background-color 200ms ease;
  }

  .scroll-top-btn svg {
    width: 16px;
    height: 16px;
    transition: transform 200ms ease;
  }

  .scroll-top-btn.visible {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }

  .scroll-top-btn:hover {
    background: var(--color-muted-background, #f9fafb);
  }

  .scroll-top-btn:hover svg {
    transform: translateY(-2px);
  }

  .scroll-top-btn:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 3px;
  }

  @media (max-width: 768px) {
    .scroll-top-btn {
      bottom: var(--space-4, 16px);
      right: var(--space-4, 16px);
      width: 36px;
      height: 36px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(*),
    :global(*::before),
    :global(*::after) {
      animation-duration: 0.01ms !important;
      animation-delay: 0ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      transition-delay: 0ms !important;
      scroll-behavior: auto !important;
    }

    .scroll-top-btn,
    .scroll-top-btn.visible {
      transform: none;
      transition: none;
    }

    .scroll-top-btn svg {
      transition: none;
    }

    .scroll-top-btn:hover svg {
      transform: none;
    }
  }
</style>
