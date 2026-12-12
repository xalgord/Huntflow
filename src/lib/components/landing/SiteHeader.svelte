<script lang="ts">
  /**
   * Top bar shared by the public marketing pages (landing, pricing), so the
   * two can't drift apart again. The default actions are the GitHub link and
   * "Open App"; a page can pass its own through the `actions` slot.
   */
  import BrandMark from '$lib/components/brand/BrandMark.svelte';
  import ThemeSwitcher from '$lib/components/ui/ThemeSwitcher.svelte';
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

<header class="hf-toolbar-material hf-hairline-b sticky top-0 z-50">
  <nav class="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-6" aria-label="Main">
    <a href="/" class="flex items-center gap-2.5 text-[1rem] font-semibold tracking-[-0.02em]">
      <BrandMark size={22} />
      HuntFlow
    </a>
    <div class="hidden items-center gap-1 text-[0.875rem] md:flex">
      {#each links as link}
        {@const active = current !== '' && link.key === current}
        <a
          class="rounded-full px-3 py-1.5 transition-colors duration-150 {active
            ? 'text-zinc-50'
            : 'text-zinc-500 hover:bg-[var(--hf-fill)] hover:text-zinc-50'}"
          aria-current={active ? 'page' : undefined}
          href={link.href}>{link.label}</a
        >
      {/each}
    </div>
    <div class="flex items-center gap-2">
      <ThemeSwitcher variant="toggle" class="h-8 w-8" />
      <slot name="actions">
        <a href={REPO} class="hf-icon-button h-8 w-8" target="_blank" rel="noreferrer" aria-label="HuntFlow on GitHub">
          <Github size={16} aria-hidden="true" />
        </a>
        <a href="/dashboard" class="hf-button-primary h-8 min-h-0 px-3 text-[0.875rem]">Open App</a>
      </slot>
    </div>
  </nav>
</header>
