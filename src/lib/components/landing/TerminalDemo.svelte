<script lang="ts">
  import { Check, Copy } from 'lucide-svelte';

  const lines = [
    { prompt: true, text: 'subfinder -d acme.com -silent | huntflow push -P acme' },
    { prompt: false, text: '✓ Sent 1,204 lines to HuntFlow for acme.' },
    { prompt: true, text: 'httpx -l hosts.txt -json | huntflow push -P acme' },
    { prompt: false, text: '✓ Sent 318 lines to HuntFlow for acme.' },
    { prompt: true, text: 'nuclei -l live.txt -jsonl | huntflow push -P acme' },
    { prompt: false, text: '✓ Sent 7 lines to HuntFlow for acme.' }
  ];

  let copied = false;
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText('subfinder -d acme.com -silent | huntflow push -P acme');
      copied = true;
      setTimeout(() => (copied = false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  }
</script>

<div class="hf-terminal overflow-hidden rounded-xl text-left">
  <div class="flex items-center gap-2 px-4 py-3" style="box-shadow: inset 0 -1px 0 rgb(255 255 255 / 0.1)">
    <span class="h-2.5 w-2.5 rounded-full bg-white/20"></span>
    <span class="h-2.5 w-2.5 rounded-full bg-white/20"></span>
    <span class="h-2.5 w-2.5 rounded-full bg-white/20"></span>
    <span class="ml-2 flex-1 text-center font-mono text-[0.6875rem] text-white/40">zsh — recon</span>
    <button
      type="button"
      class="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
      on:click={copy}
      aria-label="Copy the first command"
    >
      {#if copied}<Check size={12} aria-hidden="true" />Copied{:else}<Copy size={12} aria-hidden="true" />Copy{/if}
    </button>
  </div>
  <pre class="overflow-x-auto px-5 py-4 font-mono text-[12.5px] leading-7 sm:text-[13px]"><code>{#each lines as line}<span class="block {line.prompt ? 'text-white' : 'text-white/50'}">{#if line.prompt}<span class="select-none text-[#3291ff]">$ </span>{/if}{line.text}</span>{/each}</code></pre>
</div>

<style>
  .hf-terminal {
    background: #0a0a0a;
    box-shadow:
      0 0 0 1px rgb(255 255 255 / 0.1),
      0 1px 1px rgb(0 0 0 / 0.02),
      0 8px 16px -4px rgb(0 0 0 / 0.12),
      0 24px 32px -8px rgb(0 0 0 / 0.16);
  }
</style>
