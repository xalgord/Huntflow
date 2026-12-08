<script lang="ts" context="module">
  export interface ModalProps {
    open?: boolean;
    title?: string;
    description?: string;
    closeOnOverlay?: boolean;
    closeOnEscape?: boolean;
    labelledBy?: string;
  }
</script>

<script lang="ts">
  import { X } from 'lucide-svelte';
  import { createEventDispatcher, onMount, tick } from 'svelte';
  import { fade } from 'svelte/transition';

  export let open = false;
  export let title = '';
  export let description = '';
  export let closeOnOverlay = true;
  export let closeOnEscape = true;
  export let labelledBy: ModalProps['labelledBy'] = undefined;

  const dispatch = createEventDispatcher<{ close: void }>();
  let dialog: HTMLDivElement;
  $: titleId = labelledBy ?? 'modal-title';

  function close(): void {
    dispatch('close');
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (open && closeOnEscape && event.key === 'Escape') close();
  }

  function handleOverlayClick(event: MouseEvent): void {
    if (closeOnOverlay && event.target === event.currentTarget) close();
  }

  // onMount never runs during SSR, so its returned cleanup is also SSR-safe.
  // Using onDestroy directly here would crash adapter-static prerendering
  // because onDestroy DOES fire during SSR cleanup, where `window` is undefined.
  onMount(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  });

  $: if (open) void tick().then(() => dialog?.focus());
</script>

{#if open}
  <div
    class="hf-overlay fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
    role="presentation"
    on:click={handleOverlayClick}
    out:fade={{ duration: 120 }}
  >
    <div
      bind:this={dialog}
      class="hf-dialog hf-sheet max-h-[92dvh] w-full overflow-y-auto rounded-b-none p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] outline-none sm:max-w-lg sm:rounded-b-xl sm:pb-6 lg:max-w-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title || labelledBy ? titleId : undefined}
      tabindex="-1"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          {#if title}
            <h2 id={titleId} class="text-[1.25rem] font-semibold leading-7 tracking-[-0.03em] text-foreground">{title}</h2>
          {/if}
          {#if description}
            <p class="mt-1 text-[0.875rem] leading-5 text-zinc-500">{description}</p>
          {/if}
        </div>
        <button
          type="button"
          class="hf-icon-button -mr-2 -mt-1.5 h-8 min-h-0 w-8"
          aria-label="Close dialog"
          on:click={close}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div class={title || description ? 'mt-5' : ''}>
        <slot />
      </div>
    </div>
  </div>
{/if}
