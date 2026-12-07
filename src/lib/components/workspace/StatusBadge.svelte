<script lang="ts">
  type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

  export let label: string;
  export let tone: Tone = 'neutral';

  // Geist badges: pill, 12px/500, tinted fill with a darker label.
  const toneClass: Record<Tone, string> = {
    neutral: 'text-zinc-400',
    info: 'bg-blue-500/[0.12] text-blue-400',
    success: 'bg-green-500/[0.14] text-green-400',
    warning: 'bg-amber-500/[0.16] text-amber-400',
    danger: 'bg-red-500/[0.14] text-red-400'
  };
</script>

<span
  class="inline-flex h-[1.375rem] shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-[0.75rem] font-medium leading-none {toneClass[tone]}"
  style={tone === 'neutral' ? 'background: var(--hf-fill)' : ''}
>
  {label}
</span>
