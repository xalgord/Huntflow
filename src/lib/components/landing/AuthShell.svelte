<script lang="ts">
  import BrandMark from '$lib/components/brand/BrandMark.svelte';
  import ThemeSwitcher from '$lib/components/ui/ThemeSwitcher.svelte';
  import { ArrowLeft } from 'lucide-svelte';

  export let title: string;
  export let subtitle: string = '';
  export let footer: 'sign-in' | 'sign-up' | null = null;
</script>

<div class="auth-shell relative min-h-dvh overflow-hidden text-foreground">
  <div class="hf-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[520px]" aria-hidden="true"></div>
  <header class="hf-toolbar-material hf-hairline-b sticky top-0 z-10">
    <div class="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6">
      <a href="/" class="flex items-center gap-2.5 text-[1rem] font-semibold tracking-[-0.02em]">
        <BrandMark size={22} />
        HuntFlow
      </a>
      <div class="flex items-center gap-3">
        <ThemeSwitcher variant="toggle" class="h-8 w-8" />
        <a href="/" class="inline-flex items-center gap-1.5 text-[0.875rem] text-zinc-500 transition-colors hover:text-foreground">
          <ArrowLeft size={14} aria-hidden="true" />
          Back to home
        </a>
      </div>
    </div>
  </header>

  <main class="relative flex min-h-[calc(100dvh-64px)] items-center justify-center px-5 py-16">
    <div class="hf-hero-in w-full max-w-md">
      <div class="text-center">
        <h1 class="text-[2rem] font-semibold tracking-[-0.04em] sm:text-[2.5rem]">{title}</h1>
        {#if subtitle}
          <p class="mt-3 text-[0.9375rem] leading-6 text-zinc-500">{subtitle}</p>
        {/if}
      </div>

      <div class="hf-card hf-glass-elevated mt-8 p-6 sm:p-8">
        <slot />
      </div>

      {#if footer === 'sign-in'}
        <p class="mt-6 text-center text-[0.875rem] text-zinc-500">
          Don&apos;t have an account?
          <a href="/sign-up" class="hf-link">Create one free</a>
        </p>
      {:else if footer === 'sign-up'}
        <p class="mt-6 text-center text-[0.875rem] text-zinc-500">
          Already have an account?
          <a href="/sign-in" class="hf-link">Sign in</a>
        </p>
      {/if}
    </div>
  </main>
</div>
