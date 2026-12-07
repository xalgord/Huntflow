<script lang="ts">
  import { navItems, tabNavItems } from '$lib/components/layout/navItems';
  import StorageStatusBanner from '$lib/components/pwa/StorageStatusBanner.svelte';
  import { MoreHorizontal } from 'lucide-svelte';
  import Sidebar from './Sidebar.svelte';
  import Topbar from './Topbar.svelte';

  export let pathname: string;
  export let collapsed = false;

  let mobileOpen = false;

  $: sidebarWidth = collapsed ? '3.75rem' : '15rem';
  $: current = navItems.find((item) => item.match(pathname));
  $: onTab = tabNavItems.some((item) => item.match(pathname));
</script>

<div class="min-h-dvh text-zinc-50" style={`--hf-sidebar-width: ${sidebarWidth}`}>
  <a
    href="#main-content"
    data-print="hide"
    class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
  >
    Skip to content
  </a>
  <div data-print="hide" class="contents">
    <Sidebar {pathname} bind:collapsed {mobileOpen} on:closeMobile={() => (mobileOpen = false)} />
  </div>
  <div
    data-print="flat"
    class="min-h-dvh lg:pl-[var(--hf-sidebar-width)]"
  >
    <div data-print="hide" class="contents">
      <Topbar title={current?.label ?? ''} on:openMobileNav={() => (mobileOpen = true)} />
    </div>
    <!-- Each page renders its own <main> landmark; this is only the frame.
         During a route change (html.hf-vt) it gets a view-transition name
         so this area cross-fades alone; see app.css. -->
    <div
      id="main-content"
      tabindex="-1"
      data-print="flat"
      class="hf-main min-h-dvh pb-[calc(3.5rem+env(safe-area-inset-bottom))] pt-14 outline-none lg:pb-0"
    >
      <div data-print="hide" class="contents"><StorageStatusBanner /></div>
      <slot />
    </div>
  </div>

  <!-- Phone tab bar: flush, frosted, hairline on top. -->
  <nav
    data-print="hide"
    class="hf-tabbar hf-toolbar-material hf-hairline-t fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom)] lg:hidden"
    aria-label="Tab bar"
  >
    <ul class="mx-auto grid h-14 max-w-lg grid-cols-5 px-1">
      {#each tabNavItems as item}
        {@const active = item.match(pathname)}
        <li class="flex">
          <a
            href={item.href}
            class="hf-tab {active ? 'hf-tab--active' : ''}"
            aria-current={active ? 'page' : undefined}
          >
            <svelte:component this={item.icon} size={20} strokeWidth={active ? 2.1 : 1.8} aria-hidden="true" />
            {item.label}
          </a>
        </li>
      {/each}
      <li class="flex">
        <button
          type="button"
          class="hf-tab {onTab ? '' : 'hf-tab--active'}"
          aria-label="More sections"
          on:click={() => (mobileOpen = true)}
        >
          <MoreHorizontal size={20} strokeWidth={1.8} aria-hidden="true" />
          More
        </button>
      </li>
    </ul>
  </nav>
</div>

<style>
  .hf-tab {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1875rem;
    min-height: 0;
    font-size: 0.6875rem;
    font-weight: 500;
    color: hsl(var(--hf-gray-text-500));
    transition:
      color 120ms ease,
      transform 120ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .hf-tab--active {
    color: hsl(var(--foreground));
  }

  /* A short bar marks the active tab. */
  .hf-tab--active::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    width: 1.25rem;
    height: 2px;
    border-radius: 0 0 2px 2px;
    background: hsl(var(--foreground));
    transform: translateX(-50%);
    animation: hf-tab-mark 200ms cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  .hf-tab:active {
    transform: scale(0.94);
  }

  @keyframes hf-tab-mark {
    from {
      transform: translateX(-50%) scaleX(0);
    }
  }
</style>
