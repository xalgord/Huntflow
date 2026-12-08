<script lang="ts" context="module">
  export interface ToastProps {
    open?: boolean;
    type?: 'success' | 'warning' | 'danger' | 'info' | 'primary';
    title?: string;
    message?: string;
    duration?: number;
  }
</script>

<script lang="ts">
  import { AlertCircle, CheckCircle, Info, X, XCircle } from 'lucide-svelte';
  import { createEventDispatcher, onDestroy } from 'svelte';
  import { fade } from 'svelte/transition';

  export let open = true;
  export let type: ToastProps['type'] = 'info';
  export let title = '';
  export let message = '';
  export let duration = 4000;

  const dispatch = createEventDispatcher<{ dismiss: void }>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const typeClass = {
    success: 'text-green-500',
    warning: 'text-amber-500',
    danger: 'text-red-500',
    info: 'text-blue-500',
    primary: 'text-zinc-100'
  };

  const iconByType = {
    success: CheckCircle,
    warning: AlertCircle,
    danger: XCircle,
    info: Info,
    primary: Info
  };

  function dismiss(): void {
    open = false;
    dispatch('dismiss');
  }

  function startTimer(): void {
    if (timer) clearTimeout(timer);
    if (open && duration > 0) timer = setTimeout(dismiss, duration);
  }

  onDestroy(() => {
    if (timer) clearTimeout(timer);
  });

  $: icon = iconByType[type ?? 'info'];
  $: if (open) startTimer();
</script>

{#if open}
  <section
    class="hf-popover fixed inset-x-4 top-[calc(1rem+env(safe-area-inset-top))] z-50 animate-slide-up px-4 py-3 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-auto sm:w-[22rem] {typeClass[
      type ?? 'info'
    ]}"
    role="status"
    out:fade={{ duration: 120 }}
  >
    <div class="flex items-start gap-3">
      <svelte:component this={icon} size={16} class="mt-0.5 shrink-0" aria-hidden="true" />
      <div class="min-w-0 flex-1">
        {#if title}
          <h2 class="text-[0.875rem] font-medium text-zinc-100">{title}</h2>
        {/if}
        {#if message}
          <p class="mt-0.5 text-[0.8125rem] leading-5 text-zinc-500">{message}</p>
        {:else}
          <slot />
        {/if}
      </div>
      <button
        type="button"
        class="hf-icon-button -mr-1.5 -mt-1 h-7 min-h-0 w-7"
        aria-label="Dismiss notification"
        on:click={dismiss}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  </section>
{/if}
