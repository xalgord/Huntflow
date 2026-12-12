<script lang="ts">
  import { goto } from '$app/navigation';
  import GlobalSearch from '$lib/components/workspace/GlobalSearch.svelte';
  import QuickAddMenu from '$lib/components/workspace/QuickAddMenu.svelte';
  import ThemeSwitcher from '$lib/components/ui/ThemeSwitcher.svelte';
  import { sessionStore, targetStore, timerStore } from '$lib/stores';
  import { quickCaptureStore } from '$lib/stores/quickCaptureStore';
  import { formatTimer } from '$lib/utils/workspace';
  import { PanelLeft, PenSquare, Play } from 'lucide-svelte';
  import { createEventDispatcher, onMount } from 'svelte';

  export let title = '';

  const dispatch = createEventDispatcher<{ openMobileNav: void }>();

  onMount(() => {
    void Promise.all([sessionStore.load(), targetStore.load()]);
  });

  $: activeSession = $timerStore.sessionId
    ? $sessionStore.find((session) => session.id === $timerStore.sessionId)
    : undefined;
  $: activeProgram = activeSession ? $targetStore.find((target) => target.id === activeSession?.targetId) : undefined;
  $: timerActive = $timerStore.status === 'running' || $timerStore.status === 'paused';
</script>

<header
  class="hf-topbar hf-toolbar-material hf-hairline-b fixed left-0 right-0 top-0 z-30 h-14 pt-[env(safe-area-inset-top)] lg:left-[var(--hf-sidebar-width)]"
>
  <div class="flex h-full w-full items-center gap-1.5 px-3 sm:px-5">
    <button
      type="button"
      class="hf-icon-button lg:hidden"
      aria-label="Open navigation"
      on:click={() => dispatch('openMobileNav')}
    >
      <PanelLeft size={18} aria-hidden="true" />
    </button>

    {#if title}
      <p class="min-w-0 truncate text-[0.875rem] font-semibold tracking-[-0.01em] text-zinc-100 lg:hidden">{title}</p>
    {/if}

    <div class="flex-1"></div>

    {#if timerActive}
      <a
        href="/timer"
        class="hf-chip hidden h-8 max-w-[15rem] gap-2 px-3 text-xs sm:inline-flex"
        title="Open the running session"
      >
        <span
          class="h-2 w-2 shrink-0 rounded-full {$timerStore.status === 'running'
            ? 'bg-blue-500 animate-priority-pulse'
            : 'bg-amber-500'}"
          aria-hidden="true"
        ></span>
        <span class="font-mono font-medium tabular-nums text-zinc-50">{formatTimer($timerStore.remainingMs)}</span>
        <span class="truncate text-zinc-500">{activeProgram?.name ?? 'Session'}</span>
      </a>
    {/if}

    <button
      type="button"
      class="hf-icon-button"
      aria-label="Quick capture (Shift ⌘K)"
      title="Quick capture  ⇧⌘K"
      on:click={() => quickCaptureStore.open()}
    >
      <PenSquare size={16} aria-hidden="true" />
    </button>

    <ThemeSwitcher variant="toggle" />
    <QuickAddMenu />

    {#if !timerActive}
      <button
        type="button"
        class="hf-button-primary ml-1 hidden h-8 min-h-0 px-3 sm:inline-flex"
        on:click={() => goto('/timer')}
      >
        <Play size={12} fill="currentColor" aria-hidden="true" />
        Start Session
      </button>
    {/if}

    <div class="ml-2 hidden w-56 md:block xl:w-64">
      <GlobalSearch />
    </div>
    <div class="md:hidden">
      <GlobalSearch compact />
    </div>
  </div>
</header>
