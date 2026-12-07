<script lang="ts">
  import { resolve } from "$app/paths";
  import { t, langSignal, toggleLang } from "#lib/i18n/index.svelte.js";
  import { fly } from "svelte/transition";
  import { cubicOut } from "svelte/easing";

  const navItems = [
    { href: resolve("/graphics"), key: "graphics" },
    { href: resolve("/lifestyle"), key: "lifestyle" },
    { href: resolve("/travel"), key: "travel" },
    { href: resolve("/parenting"), key: "parenting" },
    { href: resolve("/about-me"), key: "about-me" },
    { href: resolve("/contact"), key: "contact" },
  ] as const;

  let mobileOpen = $state(false);

  const toggleMenu = () => (mobileOpen = !mobileOpen);
  const closeMenu = () => (mobileOpen = false);
  const navLabel = (key: keyof typeof t.layout.nav) => t.layout.nav[key];

  function mobileFly(node: Element) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    return fly(node, {
      y: reducedMotion ? 0 : -12,
      duration: reducedMotion ? 0 : 250,
      easing: cubicOut,
    });
  }
</script>

<header class="site-header">
  <button
    class="hamburger"
    class:is-open={mobileOpen}
    type="button"
    aria-label={mobileOpen
      ? t.layout.navigationControls.close
      : t.layout.navigationControls.open}
    aria-expanded={mobileOpen}
    onclick={toggleMenu}
  >
    <span></span>
    <span></span>
    <span></span>
  </button>

  <h1 class="logo">
    <a href={resolve("/")}>{t.layout.nav.my_portfolio}</a>
  </h1>

  <nav class="nav desktop-nav">
    {#each navItems as item (item.key)}
      <a href={item.href}>{navLabel(item.key)}</a>
    {/each}
  </nav>

  <div
    class="lang-switch"
    role="group"
    aria-label={langSignal.current === "es" ? "Idioma" : "Language"}
  >
    <button
      type="button"
      class:active={langSignal.current === "es"}
      aria-label="Español"
      aria-pressed={langSignal.current === "es"}
      lang="es"
      onclick={() => {
        if (langSignal.current !== "es") toggleLang();
      }}
    >
      ES
    </button>

    <span class="lang-separator" aria-hidden="true">/</span>

    <button
      type="button"
      class:active={langSignal.current === "en"}
      aria-label="English"
      aria-pressed={langSignal.current === "en"}
      lang="en"
      onclick={() => {
        if (langSignal.current !== "en") toggleLang();
      }}
    >
      EN
    </button>
  </div>

  {#if mobileOpen}
    <nav class="mobile-nav" transition:mobileFly>
      {#each navItems as item (item.key)}
        <a href={item.href} onclick={closeMenu}>{navLabel(item.key)}</a>
      {/each}
    </nav>
  {/if}
</header>

<style>
  .site-header {
    --header-enter-duration: 1000ms;
    --header-enter-easing: cubic-bezier(0.333333, 1, 0.666667, 1);

    position: sticky;
    top: 0;
    z-index: 9999;

    display: grid;
    grid-template-columns: minmax(max-content, 1fr) auto minmax(
        max-content,
        1fr
      );
    align-items: center;
    gap: var(--space-4);

    padding: var(--space-6) var(--space-8);
    margin-bottom: var(--space-8);
    background: var(--color-white);
    border-bottom: var(--border-1);
    overflow: visible;
  }

  @keyframes header-enter {
    from {
      opacity: 0;
      translate: 0 -30px;
    }

    to {
      opacity: 1;
      translate: 0 0;
    }
  }

  .hamburger,
  .logo,
  .desktop-nav,
  .lang-switch {
    animation-name: header-enter;
    animation-duration: var(--header-enter-duration);
    animation-timing-function: var(--header-enter-easing);
    animation-fill-mode: both;
  }

  .hamburger,
  .logo {
    animation-delay: 0ms;
  }

  .desktop-nav {
    animation-delay: 220ms;
  }

  .lang-switch {
    animation-delay: 390ms;
  }

  .hamburger:focus-visible,
  .logo:focus-within,
  .desktop-nav:focus-within,
  .lang-switch:focus-within {
    opacity: 1 !important;
    translate: none !important;
  }

  .logo {
    margin: 0;
    font-family: var(--font-serif);
    font-size: var(--text-xl);
    cursor: default;
    transition: opacity var(--transition-fast);
  }

  .logo a {
    color: inherit;
    text-decoration: none;
  }

  .logo:hover {
    opacity: 0.7;
  }

  .nav {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(var(--space-2), 1.5vw, var(--space-8));
    white-space: nowrap;
  }

  .nav a,
  .mobile-nav a {
    position: relative;
    width: fit-content;
    padding: var(--space-1) 0;
    font-size: var(--text-sm);
    color: var(--color-text);
    text-decoration: none;
    transition: opacity var(--transition-fast);
  }

  .nav a::after,
  .mobile-nav a::after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -2px;
    width: 0%;
    height: 1px;
    background: currentColor;
    transition: width var(--transition);
  }

  .nav a:hover::after,
  .mobile-nav a:hover::after {
    width: 100%;
  }

  .lang-switch {
    display: flex;
    align-items: center;
    justify-content: center;
    justify-self: end;
    gap: var(--space-1);
    white-space: nowrap;
  }

  .lang-switch button {
    padding: var(--space-1);
    border: none;
    background: transparent;
    font-family: var(--font-sans);
    font-size: var(--text-sm);
    font-weight: 400;
    color: var(--color-muted);
    cursor: pointer;
    transition: color var(--transition-fast);
  }

  .lang-switch button.active {
    color: var(--color-text);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  .lang-switch button:hover {
    color: var(--color-text);
  }

  .lang-switch button:focus-visible {
    outline: 2px solid var(--color-text);
    outline-offset: 2px;
  }

  .lang-separator {
    font-size: var(--text-sm);
    color: var(--color-muted);
  }

  .hamburger {
    display: none;
    position: relative;
    width: 32px;
    height: 32px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  .hamburger span {
    position: absolute;
    left: 4px;
    width: 24px;
    height: 1.5px;
    background: var(--color-text);
    transition:
      top var(--transition),
      transform var(--transition),
      opacity var(--transition-fast);
  }

  .hamburger span:nth-child(1) {
    top: 10px;
  }

  .hamburger span:nth-child(2) {
    top: 16px;
  }

  .hamburger span:nth-child(3) {
    top: 22px;
  }

  .hamburger.is-open span:nth-child(1) {
    top: 16px;
    transform: rotate(45deg);
  }

  .hamburger.is-open span:nth-child(2) {
    opacity: 0;
  }

  .hamburger.is-open span:nth-child(3) {
    top: 16px;
    transform: rotate(-45deg);
  }

  .mobile-nav {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 999;
    display: none;
    flex-direction: column;
    gap: var(--space-4);
    width: 100%;
    box-sizing: border-box;
    padding: 0 var(--space-4) var(--space-6);
    background: var(--color-white);
    border-bottom: var(--border-1);
  }

    @media (max-width: 860px) {
    .mobile-nav {
      display: flex;
    }

    .site-header {
      display: grid;
      grid-template-columns: 64px minmax(0, 1fr) 64px;
      padding: var(--space-4);
      margin-bottom: var(--space-6);
    }

    .logo {
      justify-self: center;
      font-size: var(--text-lg);
    }

    .desktop-nav {
      display: none;
    }

    .lang-switch {
      justify-self: end;
      margin-left: 0;
      gap: 0;
    }

    .hamburger {
      display: block;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hamburger,
    .logo,
    .desktop-nav,
    .lang-switch {
      animation: none;
    }

    .logo,
    .nav a,
    .mobile-nav a,
    .nav a::after,
    .mobile-nav a::after,
    .lang-switch button,
    .hamburger span {
      transition: none;
    }
  }

  @media (scripting: none) {
    .hamburger,
    .lang-switch {
      display: none;
    }

    .logo,
    .desktop-nav {
      animation: none;
    }
  }

  @media (max-width: 1200px) and (scripting: none) {
    .site-header {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-3);
    }

    .desktop-nav {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--space-2) var(--space-4);
      white-space: normal;
    }
  }
</style>
