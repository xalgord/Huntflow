<script lang="ts">
  /**
   * Theme control in two shapes:
   * - `segmented`: System / Light / Dark, the switcher Vercel puts in its
   *   footers.
   * - `toggle`: one icon button that flips light ↔ dark (sun or moon).
   */
  import { settingsStore } from '$lib/stores/settingsStore';
  import { THEME_LABELS, isDarkNow, setTheme, toggleTheme, type ThemeChoice } from '$lib/utils/theme';
  import { Monitor, Moon, Sun } from 'lucide-svelte';
  import { onMount } from 'svelte';

  export let variant: 'segmented' | 'toggle' = 'segmented';
  /** Extra classes for the outer element. */
  let className = '';
  export { className as class };

  const options: Array<{ id: ThemeChoice; icon: typeof Monitor }> = [
    { id: 'system', icon: Monitor },
    { id: 'light', icon: Sun },
    { id: 'dark', icon: Moon }
  ];

  // The page's actual appearance, which `system` resolves at runtime.
  let dark = false;
  // Icons swap without animation until the first frame, so a dark page
  // doesn't show the moon turning into the sun on load.
  let animate = false;
  onMount(() => {
    dark = isDarkNow();
    requestAnimationFrame(() => (animate = true));
    const observer = new MutationObserver(() => (dark = isDarkNow()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  });

  $: current = $settingsStore.theme;

  function onKeydown(event: KeyboardEvent, index: number): void {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = options[(index + step + options.length) % options.length];
    void setTheme(next.id);
    const group = (event.currentTarget as HTMLElement).parentElement;
    group?.querySelector<HTMLButtonElement>(`[data-theme-option="${next.id}"]`)?.focus();
  }
</script>

{#if variant === 'toggle'}
  <button
    type="button"
    class="hf-icon-button hf-theme-toggle {className}"
    class:hf-theme-toggle--animate={animate}
    aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    on:click={() => void toggleTheme()}
  >
    <span class="hf-theme-toggle__icon" class:hf-theme-toggle__icon--hidden={dark} aria-hidden="true">
      <Moon size={16} />
    </span>
    <span class="hf-theme-toggle__icon" class:hf-theme-toggle__icon--hidden={!dark} aria-hidden="true">
      <Sun size={16} />
    </span>
  </button>
{:else}
  <div class="hf-theme-switcher {className}" role="radiogroup" aria-label="Theme">
    {#each options as option, index}
      {@const active = current === option.id}
      <button
        type="button"
        role="radio"
        aria-checked={active}
        aria-label={`${THEME_LABELS[option.id]} theme`}
        title={`${THEME_LABELS[option.id]} theme`}
        tabindex={active ? 0 : -1}
        data-theme-option={option.id}
        class="hf-theme-switcher__option"
        class:hf-theme-switcher__option--active={active}
        on:click={() => void setTheme(option.id)}
        on:keydown={(event) => onKeydown(event, index)}
      >
        <svelte:component this={option.icon} size={14} aria-hidden="true" />
      </button>
    {/each}
  </div>
{/if}

<style>
  .hf-theme-toggle {
    position: relative;
  }

  /* Sun and moon swap with a short turn and fade. */
  .hf-theme-toggle__icon {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .hf-theme-toggle--animate .hf-theme-toggle__icon {
    transition:
      opacity 200ms ease,
      transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .hf-theme-toggle__icon--hidden {
    opacity: 0;
    transform: rotate(-90deg) scale(0.6);
  }

  .hf-theme-switcher {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
    border-radius: 999px;
    background: var(--hf-surface);
    box-shadow: var(--hf-ring);
  }

  .hf-theme-switcher__option {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    min-height: 0;
    border-radius: 999px;
    color: hsl(var(--hf-gray-text-500));
    transition:
      color 120ms ease,
      background-color 120ms ease;
  }

  .hf-theme-switcher__option:hover {
    color: hsl(var(--foreground));
  }

  .hf-theme-switcher__option--active,
  .hf-theme-switcher__option--active:hover {
    color: hsl(var(--foreground));
    background: var(--hf-fill-hover);
  }

  @media (pointer: coarse) {
    .hf-theme-switcher__option {
      width: 2.25rem;
      height: 2.25rem;
    }
  }
</style>
