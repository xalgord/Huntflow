<script lang="ts">
  import BrandMark from '$lib/components/brand/BrandMark.svelte';
  import ThemeSwitcher from '$lib/components/ui/ThemeSwitcher.svelte';
  import { navItems, navSections } from '$lib/components/layout/navItems';
  import { navTargets } from '$lib/utils/shortcuts';
  import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-svelte';
  import { createEventDispatcher, onMount, tick } from 'svelte';

  export let pathname: string;
  export let collapsed = false;
  export let mobileOpen = false;

  const dispatch = createEventDispatcher<{ closeMobile: void }>();

  const shortcutFor = (href: string): string | undefined => {
    const target = navTargets.find((candidate) => candidate.href === href);
    return target ? target.keys.join(' ').toUpperCase() : undefined;
  };

  $: groups = navSections
    .filter((section) => section.id !== 'system')
    .map((section) => ({ ...section, items: navItems.filter((item) => item.section === section.id) }))
    .filter((group) => group.items.length > 0);
  $: systemItems = navItems.filter((item) => item.section === 'system');
  // On phones the drawer always shows labels, even if the desktop rail is collapsed.
  $: rail = collapsed && !mobileOpen;

  function tooltip(label: string, href: string): string {
    const keys = shortcutFor(href);
    return keys ? `${label}  ${keys}` : label;
  }

  // ── Sliding selection ─────────────────────────────────────────────────
  // One highlight slides to the active item instead of each item painting
  // its own background, so changing sections reads as movement.
  let aside: HTMLElement;
  let indicator = { y: 0, x: 0, w: 0, h: 0, visible: false, animate: false };

  async function placeIndicator(animate: boolean): Promise<void> {
    await tick();
    if (!aside) return;
    const active = aside.querySelector<HTMLElement>('[data-nav-item][aria-current="page"]');
    if (!active) {
      indicator = { ...indicator, visible: false };
      return;
    }
    const box = aside.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    // Items in the scrolling list hide the highlight once scrolled away.
    const nav = active.closest('nav');
    const bounds = nav?.getBoundingClientRect();
    const inView = !bounds || (rect.bottom > bounds.top + 4 && rect.top < bounds.bottom - 4);
    indicator = {
      x: rect.left - box.left,
      y: rect.top - box.top,
      w: rect.width,
      h: rect.height,
      visible: inView,
      animate: animate && indicator.visible && inView
    };
  }

  // Re-measure whenever the route or the rail changes.
  $: indicatorKey = `${pathname}|${rail}`;
  $: if (indicatorKey) void placeIndicator(true);

  onMount(() => {
    void placeIndicator(false);
    const nav = aside?.querySelector('nav');
    const onScroll = () => void placeIndicator(false);
    nav?.addEventListener('scroll', onScroll, { passive: true });
    const observer = new ResizeObserver(() => void placeIndicator(false));
    observer.observe(aside);
    return () => {
      nav?.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  });
</script>

{#if mobileOpen}
  <button
    type="button"
    class="hf-overlay fixed inset-0 z-40 lg:hidden"
    aria-label="Close navigation overlay"
    on:click={() => dispatch('closeMobile')}
  ></button>
{/if}

<aside
  bind:this={aside}
  class="hf-sidebar fixed bottom-0 left-0 top-0 z-50 flex w-[17rem] flex-col pt-[env(safe-area-inset-top)] transition-transform duration-300 ease-out lg:w-[var(--hf-sidebar-width)] {mobileOpen
    ? 'hf-sidebar--drawer translate-x-0'
    : '-translate-x-full lg:translate-x-0'}"
  aria-label="Primary"
>
  <span
    class="hf-nav-indicator {indicator.animate ? 'hf-nav-indicator--animate' : ''}"
    style={`transform: translate(${indicator.x}px, ${indicator.y}px); width: ${indicator.w}px; height: ${indicator.h}px; opacity: ${indicator.visible ? 1 : 0};`}
    aria-hidden="true"
  ></span>

  <div class="flex h-14 shrink-0 items-center gap-2.5 {rail ? 'justify-center px-2' : 'pl-5 pr-3'}">
    <a href="/dashboard" class="flex min-w-0 items-center gap-2.5" aria-label="HuntFlow home">
      <BrandMark size={22} />
      {#if !rail}
        <span class="truncate text-[0.9375rem] font-semibold tracking-[-0.02em] text-zinc-50">HuntFlow</span>
      {/if}
    </a>
    {#if !rail}
      <button
        type="button"
        class="hf-icon-button ml-auto hidden h-8 w-8 lg:inline-flex"
        aria-label="Collapse sidebar"
        title="Collapse sidebar"
        on:click={() => (collapsed = true)}
      >
        <PanelLeftClose size={16} aria-hidden="true" />
      </button>
    {/if}
    <button
      type="button"
      class="hf-icon-button ml-auto h-8 w-8 lg:hidden"
      aria-label="Close navigation"
      on:click={() => dispatch('closeMobile')}
    >
      <X size={16} aria-hidden="true" />
    </button>
  </div>

  <nav class="relative flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-2" aria-label="Sections">
    {#each groups as group}
      <div class="mb-5">
        {#if group.label && !rail}
          <p class="px-2.5 pb-1.5 text-[0.75rem] font-medium text-zinc-600">{group.label}</p>
        {:else if group.label}
          <div class="mx-2.5 mb-2 h-px" style="background: var(--hf-hairline)" aria-hidden="true"></div>
        {/if}
        <ul class="space-y-px">
          {#each group.items as item}
            {@const active = item.match(pathname)}
            <li>
              <a
                href={item.href}
                data-nav-item
                class="hf-nav-item {active ? 'hf-nav-item--active' : ''} {rail ? 'justify-center' : ''}"
                aria-current={active ? 'page' : undefined}
                title={rail ? tooltip(item.label, item.href) : undefined}
                on:click={() => dispatch('closeMobile')}
              >
                <svelte:component this={item.icon} size={16} strokeWidth={1.9} class="shrink-0" aria-hidden="true" />
                {#if !rail}
                  <span class="truncate">{item.label}</span>
                {/if}
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </nav>

  <div class="relative shrink-0 px-3 pb-4 pt-2">
    {#each systemItems as item}
      {@const active = item.match(pathname)}
      <a
        href={item.href}
        data-nav-item
        class="hf-nav-item {active ? 'hf-nav-item--active' : ''} {rail ? 'justify-center' : ''}"
        aria-current={active ? 'page' : undefined}
        title={rail ? tooltip(item.label, item.href) : undefined}
        on:click={() => dispatch('closeMobile')}
      >
        <svelte:component this={item.icon} size={16} strokeWidth={1.9} class="shrink-0" aria-hidden="true" />
        {#if !rail}
          <span class="truncate">{item.label}</span>
        {/if}
      </a>
    {/each}
    {#if rail}
      <div class="mt-1 flex justify-center">
        <ThemeSwitcher variant="toggle" class="h-9 w-9" />
      </div>
    {:else}
      <div class="mt-2 flex items-center justify-between gap-3 px-2.5 pt-3" style="box-shadow: inset 0 1px 0 var(--hf-hairline)">
        <span class="text-[0.8125rem] text-zinc-500">Theme</span>
        <ThemeSwitcher />
      </div>
    {/if}
    {#if rail}
      <button
        type="button"
        class="hf-nav-item mt-1 hidden justify-center lg:flex"
        aria-label="Expand sidebar"
        title="Expand sidebar"
        on:click={() => (collapsed = false)}
      >
        <PanelLeftOpen size={16} aria-hidden="true" />
      </button>
    {/if}
  </div>
</aside>

<style>
  .hf-sidebar {
    background: var(--hf-sidebar);
    box-shadow: inset -1px 0 0 var(--hf-hairline);
  }

  /* On phones the sidebar is a drawer over the page. */
  .hf-sidebar--drawer {
    background: var(--hf-surface);
    box-shadow: var(--hf-shadow-modal);
  }

  @media (min-width: 1024px) {
    .hf-sidebar--drawer {
      background: var(--hf-sidebar);
      box-shadow: inset -1px 0 0 var(--hf-hairline);
    }
  }

  .hf-nav-indicator {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    border-radius: 6px;
    background: var(--hf-fill-hover);
    pointer-events: none;
  }

  .hf-nav-indicator--animate {
    transition:
      transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 120ms ease;
  }

  .hf-nav-item {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 0.625rem;
    width: 100%;
    min-height: 2.25rem;
    padding: 0.375rem 0.625rem;
    border-radius: 6px;
    font-size: 0.875rem;
    font-weight: 500;
    color: hsl(var(--hf-gray-text-500));
    transition:
      background-color 120ms ease,
      color 120ms ease;
  }

  .hf-nav-item:hover {
    color: hsl(var(--foreground));
    background: var(--hf-fill);
  }

  .hf-nav-item--active,
  .hf-nav-item--active:hover {
    color: hsl(var(--foreground));
    background: transparent;
  }

  @media (pointer: coarse) {
    .hf-nav-item {
      min-height: 2.75rem;
      font-size: 0.9375rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hf-nav-indicator--animate {
      transition: none;
    }
  }
</style>
