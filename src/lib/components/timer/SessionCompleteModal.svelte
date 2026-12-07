<script lang="ts">
  import type { SessionTag } from '$lib/types';
  import { CheckCircle2, X } from 'lucide-svelte';
  import { createEventDispatcher } from 'svelte';

  export let open = false;
  export let targetName = '';

  const dispatch = createEventDispatcher<{
    save: { quickNote?: string; tags: SessionTag[] };
    dismiss: void;
  }>();

  const availableTags: SessionTag[] = ['critical', 'high', 'medium', 'low', 'needs-report', 'duplicate'];
  let quickNote = '';
  let tags: SessionTag[] = [];

  function toggleTag(tag: SessionTag) {
    tags = tags.includes(tag) ? tags.filter((candidate) => candidate !== tag) : [...tags, tag].slice(0, 5);
  }

  function save() {
    dispatch('save', {
      quickNote: quickNote.trim() || undefined,
      tags
    });
    quickNote = '';
    tags = [];
  }

  function dismiss() {
    dispatch('dismiss');
  }
</script>

{#if open}
  <div class="hf-overlay fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
    <section
      class="hf-dialog w-full max-w-md p-6 text-zinc-100"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-complete-title"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-3">
          <span class="flex h-10 w-10 items-center justify-center rounded-full text-zinc-100 shadow-border">
            <CheckCircle2 size={22} aria-hidden="true" />
          </span>
          <div>
            <h2 id="session-complete-title" class="text-lg font-semibold text-zinc-100">
              Session complete
            </h2>
            {#if targetName}
              <p class="mt-1 text-sm text-zinc-400">{targetName}</p>
            {/if}
          </div>
        </div>

        <button
          type="button"
          class="hf-icon-button h-10 w-10"
          aria-label="Close modal"
          on:click={dismiss}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <label class="mt-5 block">
        <span class="hf-label">Quick note</span>
        <textarea
          bind:value={quickNote}
          class="hf-input mt-2 min-h-[100px] resize-y"
          placeholder="What did you find?"
        />
      </label>

      <div class="mt-4">
        <p class="hf-label">Tags</p>
        <div class="mt-2 flex flex-wrap gap-2">
          {#each availableTags as tag}
            <button
              type="button"
              class="hf-chip min-h-[1.75rem] px-2.5 text-xs {tags.includes(tag) ? 'hf-chip-active' : ''}"
              on:click={() => toggleTag(tag)}
            >
              #{tag}
            </button>
          {/each}
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-3">
        <button
          type="button"
          class="hf-button-secondary min-h-[44px]"
          on:click={dismiss}
        >
          Cancel
        </button>
        <button
          type="button"
          class="hf-button-primary min-h-[44px]"
          on:click={save}
        >
          Save Session
        </button>
      </div>
    </section>
  </div>
{/if}
