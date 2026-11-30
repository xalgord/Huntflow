<script lang="ts">
  /**
   * Top bar shared by the public marketing pages (landing, pricing), so the
   * two can't drift apart again. The default actions are the GitHub link and
   * "Open App"; a page can pass its own through the `actions` slot.
   */
  import BrandMark from '$lib/components/brand/BrandMark.svelte';
  import { Github } from 'lucide-svelte';

  /** Marks a nav link as the current page. */
  export let current: '' | 'pricing' = '';

  const REPO = 'https://github.com/xalgord/huntflow';

  const links: { href: string; label: string; key?: 'pricing' }[] = [
    { href: '/#workflow', label: 'Workflow' },
    { href: '/#terminal', label: 'Terminal' },
    { href: '/#private', label: 'Privacy' },
    { href: '/#faq', label: 'FAQ' },
    { href: '/pricing', label: 'Pricing', key: 'pricing' }
  ];
</script>

<header class="hf-toolbar-material sticky top-0 z-50 border-b-[0.5px] border-zinc-800">
  <nav class="mx-auto flex h-12 max-w-[1024px] items-center justify-between px-5" aria-label="Main">
    <a href="/" class="flex items-center gap-2 text-[0.9375rem] font-semibold">
      <BrandMark size={24} />
      HuntFlow
    </a>
    <div class="hidden items-center gap-7 text-[0.8125rem] text-muted-foreground md:flex">
      {#each links as link}
        <a
          class="transition hover:text-foreground"
          class:text-foreground={current !== '' && link.key === current}
          aria-current={current !== '' && link.key === current ? 'page' : undefined}
          href={link.href}>{link.label}</a
        >
      {/each}
    </div>
    <div class="flex items-center gap-1.5">
      <slot name="actions">
        <a href={REPO} class="hf-icon-button" target="_blank" rel="noreferrer" aria-label="HuntFlow on GitHub">
          <Github size={17} aria-hidden="true" />
        </a>
        <a href="/dashboard" class="hf-button-primary h-8 min-h-0 px-3.5 text-[0.8125rem]">Open App</a>
      </slot>
    </div>
  </nav>
</header>
