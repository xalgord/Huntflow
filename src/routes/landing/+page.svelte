<script lang="ts">
  // Back-compat redirect. The marketing landing page used to live at
  // `/landing` but moved to `/` so visitors hitting huntflow.xalgorix.com
  // see the marketing surface first. Anything still pointing at `/landing`
  // (old bookmarks, indexed search results, social shares) lands here and
  // is bounced to the new canonical URL on mount. The link below is the
  // graceful fallback for users with JavaScript disabled.
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  onMount(() => {
    void goto('/', { replaceState: true });
  });
</script>

<svelte:head>
  <title>Redirecting | HuntFlow</title>
  <meta name="robots" content="noindex,follow" />
  <link rel="canonical" href="https://huntflow.xalgorix.com/" />
</svelte:head>

<main class="flex min-h-screen items-center justify-center px-6 text-center text-foreground" style="background: var(--hf-window)">
  <div class="max-w-sm">
    <p class="text-sm text-muted-foreground">Redirecting to the new home page&hellip;</p>
    <a class="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline" href="/">
      Continue to HuntFlow
    </a>
  </div>
</main>
