<script lang="ts">
  type IconName =
    | "graphics"
    | "writing"
    | "development"
    | "data"
    | "solo"
    | "team";

  const { name }: { name: IconName } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === "graphics"}
    <path d="M3 3v18h18" />
    <path d="M8 16v-3" />
    <path d="M13 16V8" />
    <path d="M18 16V5" />
  {:else if name === "writing"}
    <path d="M12 19h9" />
    <path d="m16 4 4 4" />
    <path d="m4 16 13-13 4 4L8 20l-5 1z" />
  {:else if name === "development"}
    <path d="m8 6-6 6 6 6" />
    <path d="m16 6 6 6-6 6" />
    <path d="m14 4-4 16" />
  {:else if name === "data"}
    <path d="M3 3v18h18" />
    <path d="m7 14 4-5 4 3 6-7" />
  {:else if name === "solo"}
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2" />
  {:else if name === "team"}
    <circle cx="9" cy="7" r="4" />
    <path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2" />
    <path d="M16 3a4 4 0 0 1 0 8" />
    <path d="M22 21v-2a6 6 0 0 0-5-6" />
  {/if}
</svg>

<style>
  svg {
    width: 1.15em;
    height: 1.15em;
    flex-shrink: 0;
    display: block;
  }
</style>
