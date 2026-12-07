<script lang="ts">
  /** A screenshot from static/screenshots/v5, in the visitor's appearance. */
  export let name: string;
  export let alt: string;
  export let eager = false;
</script>

<figure class="overflow-hidden rounded-xl shadow-[var(--hf-shadow-modal)]">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="/screenshots/v5/{name}-dark.webp" />
    <img
      src="/screenshots/v5/{name}-light.webp"
      {alt}
      width="1920"
      height="1200"
      class="block h-auto w-full"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchpriority={eager ? 'high' : 'auto'}
    />
  </picture>
</figure>
