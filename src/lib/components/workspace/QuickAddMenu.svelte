<script lang="ts">
  import {
    CircleDollarSign,
    Download,
    FileText,
    FolderKanban,
    Plus,
    ShieldAlert,
    Target,
    Timer
  } from 'lucide-svelte';
  import { onMount, tick } from 'svelte';
  import { fade } from 'svelte/transition';

  let open = false;
  let menu: HTMLDivElement | undefined;
  let trigger: HTMLButtonElement | undefined;

  const groups = [
    [
      { label: 'New Finding', href: '/findings?new=1', icon: ShieldAlert },
      { label: 'New Note', href: '/notes/new', icon: FileText }
    ],
    [
      { label: 'New Program', href: '/programs?new=1', icon: FolderKanban },
      { label: 'New Target', href: '/targets?new=1', icon: Target },
      { label: 'Start Session', href: '/timer', icon: Timer }
    ],
    [
      { label: 'Import Scope or Scan…', href: '/targets?import=1', icon: Download },
      { label: 'Record Payout', href: '/payouts?new=1', icon: CircleDollarSign }
    ]
  ];

  async function toggle(): Promise<void> {
    open = !open;
    if (open) {
      await tick();
      menu?.querySelector<HTMLElement>('a')?.focus();
    }
  }

  function close(returnFocus = false): void {
    open = false;
    if (returnFocus) trigger?.focus();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = Array.from(menu?.querySelectorAll<HTMLElement>('a') ?? []);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
    items[(next + items.length) % items.length]?.focus();
    event.preventDefault();
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });
</script>

<div class="relative">
  <button
    bind:this={trigger}
    type="button"
    class="hf-icon-button"
    aria-haspopup="menu"
    aria-expanded={open}
    aria-label="Create new"
    title="Create new"
    on:click={toggle}
  >
    <Plus size={18} aria-hidden="true" />
  </button>

  {#if open}
    <div class="fixed inset-0 z-40" role="presentation" on:click={() => close()}></div>
    <div
      bind:this={menu}
      class="hf-popover absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 p-1.5"
      style="transform-origin: top right"
      role="menu"
      out:fade={{ duration: 100 }}
    >
      {#each groups as group, groupIndex}
        {#if groupIndex > 0}
          <div class="-mx-1.5 my-1.5 h-px" style="background: var(--hf-hairline)" role="separator"></div>
        {/if}
        {#each group as item}
          <a href={item.href} class="hf-menu-item" role="menuitem" on:click={() => close()}>
            <svelte:component this={item.icon} size={16} class="text-zinc-500" aria-hidden="true" />
            {item.label}
          </a>
        {/each}
      {/each}
    </div>
  {/if}
</div>
