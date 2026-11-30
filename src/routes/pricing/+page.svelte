<script lang="ts">
  /**
   * `/pricing` — public marketing surface for the single "HuntFlow Pro" tier.
   *
   * After the Firebase Auth + Dodo Payments migration, this page no longer
   * mounts a third-party `<PricingTable />` widget. The plan presentation is
   * a custom `<PlanCard>` and the upgrade/manage entry point is the
   * brand-clean `<SubscriptionCard>` (which calls the `/api/billing/*` endpoints and
   * full-page-redirects to a Dodo-hosted checkout / customer portal).
   *
   * Three rendering modes, mutually exclusive, keyed off the auth store:
   *
   *   - localView  (`!$authStore.configured`)
   *       Self-hosted install with no Firebase config. There's no billing
   *       in this mode; we silently bounce to `/account` so the user lands
   *       on the local-workspace summary instead of a cloud-only pitch.
   *
   *   - signedInView (`$authStore.signedIn === true`)
   *       Renders `<PlanCard>` with `<SubscriptionCard>` slotted as the CTA.
   *       SubscriptionCard reads `$authStore.isPro` and either:
   *         - shows "Upgrade to Pro" → calls `dodo.createCheckoutSession`,
   *         - or shows "Manage subscription" → calls `dodo.getCustomerPortalUrl`.
   *
   *   - guestView (configured but signed out)
   *       Renders `<PlanCard>` with a "Sign in to upgrade" link slotted as
   *       the CTA. The link routes to `/sign-in?redirect=/pricing` so the
   *       user lands back here after authenticating, where SubscriptionCard
   *       takes over the upgrade flow.
   *
   * Brand-clean by construction: zero third-party widgets, zero remote
   * scripts, zero third-party trust or attribution badges. The only
   * product name shown is HuntFlow Pro.
   *
   * Feature: firebase-auth-migration
   * Validates: Requirements 7.7, 8.1, 8.5, 10.3
   */

  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { authStore } from '$lib/cloud/firebase';
  import PlanCard from '$lib/components/auth/PlanCard.svelte';
  import SubscriptionCard from '$lib/components/auth/SubscriptionCard.svelte';
  import SiteFooter from '$lib/components/landing/SiteFooter.svelte';
  import SiteHeader from '$lib/components/landing/SiteHeader.svelte';
  import { ArrowRight, Cloud, Crosshair, Github, Lock, Smartphone } from 'lucide-svelte';
  import { onMount } from 'svelte';

  // Set true when bouncing to /account in local-mode so the marketing
  // chrome doesn't flash before the redirect lands.
  let redirectingLocal = false;

  const REPO = 'https://github.com/xalgord/huntflow';

  // What the free workspace includes. Everything here works with no
  // account, on one device, offline.
  const freeFeatures: string[] = [
    'Programs, scope, targets, findings and payouts',
    'Imports from HackerOne, Bugcrowd and Intigriti scopes, nuclei, Burp, httpx and nmap',
    'Reports formatted for HackerOne, Bugcrowd, Intigriti and YesWeHack',
    'Client-ready engagement reports as PDF or Markdown',
    'Works offline; your data stays on your device',
    'Automatic disk backups when you run npx huntflow'
  ];

  // The `HuntFlow Pro` feature list rendered inside `<PlanCard>`. Kept
  // in sync with the value props on the landing page; brand-clean by
  // construction (no provider names, no third-party copy).
  const proFeatures: string[] = [
    'Everything in Free',
    'Cloud sync across every device you sign in on (web, desktop, mobile PWA)',
    'Evidence file backup, up to 1 GB',
    'Edit offline; changes merge automatically when you reconnect',
    'Encrypted in transit and at rest, readable only by your account',
    'Priority email support',
    'Early access to upcoming features'
  ];

  const proValues = [
    {
      icon: Cloud,
      title: 'Sync that keeps up',
      body: 'Every edit reaches your other signed-in devices within seconds. Same data on laptop, phone and tablet.'
    },
    {
      icon: Lock,
      title: 'Private by design',
      body: 'Your workspace always lives on your device first. The cloud copy is encrypted in transit and at rest and is readable only by your signed-in account.'
    },
    {
      icon: Smartphone,
      title: 'Capture anywhere',
      body: 'Note a finding on your phone the moment you spot it. It is on your laptop before you sit down.'
    }
  ];

  function normalizePathname(pathname: string): string {
    if (pathname === '/') return pathname;
    return pathname.replace(/\/+$/, '') || '/';
  }

  onMount(async () => {
    if (!browser) return;

    // Local-mode short-circuit. There's no billing in a self-hosted
    // build — bounce to /account, which renders a local-workspace
    // view (with a "get cloud sync at huntflow.xalgorix.com" CTA) in
    // that mode.
    if (!$authStore.configured) {
      redirectingLocal = true;
      try {
        await goto('/account', { replaceState: true });
      } catch {
        /* fall through */
      }
      if (browser && normalizePathname(window.location.pathname) === '/pricing') {
        window.location.replace('/account');
      }
    }
  });
</script>

<svelte:head>
  <title>Pricing &middot; HuntFlow</title>
  <meta
    name="description"
    content="HuntFlow is free forever for the core. Upgrade to Pro for real-time cloud sync, evidence backup, and priority support."
  />
  <link rel="canonical" href="https://huntflow.xalgorix.com/pricing" />
</svelte:head>

{#if redirectingLocal || !$authStore.configured}
  <!--
    Local-mode placeholder. Pricing has no meaning when running
    self-hosted (no billing, no subscription concept), so we silently
    bounce to /account. Showing this minimal frame instead of the
    full marketing pricing chrome avoids a flash of the cloud pitch
    on private offline installs.
  -->
  <main
    class="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center text-zinc-300"
    aria-busy="true"
    aria-live="polite"
  >
    <span
      class="flex h-12 w-12 items-center justify-center rounded-xl border border-primary-500/30 bg-primary-500/10 text-primary-400"
    >
      <Crosshair size={22} aria-hidden="true" />
    </span>
    <p class="text-sm font-medium text-zinc-200">Opening your local workspace&hellip;</p>
  </main>
{:else}
<div class="min-h-screen text-foreground" style="background: var(--hf-window)">
  <SiteHeader current="pricing" />

  <main>
    <!-- Hero -->
    <section class="px-5 pb-12 pt-16 text-center sm:pb-16 sm:pt-24">
      <p class="text-[0.9375rem] font-semibold text-primary">Pricing</p>
      <h1 class="mx-auto mt-3 max-w-[820px] text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[4rem]">
        Free forever.<br />Pro when you need sync.
      </h1>
      <p class="mx-auto mt-6 max-w-[620px] text-[1.0625rem] leading-7 text-muted-foreground sm:text-[1.1875rem] sm:leading-8">
        Every feature works without an account. Pro adds cloud sync and evidence backup across the devices you hunt from.
      </p>
    </section>

    <!--
      Plans. The Pro CTA is:
        - `<SubscriptionCard compact>` for signed-in users (Upgrade or
          Manage, based on `$authStore.isPro`), or
        - a "Sign in to upgrade" link for signed-out users (billing needs
          an authenticated identity). `redirect=/pricing` brings them back
          here afterwards.
    -->
    <section class="px-5 pb-20 sm:pb-28" aria-label="Plans">
      <div class="mx-auto grid max-w-[880px] gap-5 md:grid-cols-2">
        <PlanCard
          name="Free"
          tagline="The whole workspace on one device. No account needed."
          price="$0"
          period="forever"
          features={freeFeatures}
        >
          <svelte:fragment slot="cta">
            <a href="/dashboard" class="hf-button-secondary h-11 w-full text-[0.9375rem]" data-testid="pricing-free-cta">
              Open HuntFlow
            </a>
            <p class="text-center text-[0.8125rem] text-muted-foreground">Or run it locally with <code class="font-mono text-[0.9em]">npx huntflow</code></p>
          </svelte:fragment>
        </PlanCard>

        <PlanCard
          name="HuntFlow Pro"
          label="Recommended"
          highlight
          tagline="Everything in Free, synced and backed up across your devices."
          price="$9"
          period="per month"
          features={proFeatures}
        >
          <svelte:fragment slot="cta">
            {#if $authStore.signedIn}
              <SubscriptionCard compact />
            {:else}
              <a
                href="/sign-in?redirect=/pricing"
                class="hf-button-primary h-11 w-full text-[0.9375rem]"
                data-testid="pricing-signin-cta"
              >
                Sign in to upgrade
              </a>
              <p class="text-center text-[0.8125rem] text-muted-foreground">
                New to HuntFlow? <a href="/sign-up?redirect=/pricing" class="hf-link">Create an account</a>
              </p>
            {/if}
          </svelte:fragment>
        </PlanCard>
      </div>
    </section>

    <!-- What Pro adds -->
    <section class="px-5 py-20 sm:py-28" style="background: var(--hf-surface)">
      <div class="mx-auto max-w-[1024px]">
        <h2 class="text-center text-[2.25rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[3rem]">What Pro adds.</h2>
        <p class="mx-auto mt-4 max-w-[620px] text-center text-[1.0625rem] leading-7 text-muted-foreground">
          Three things, no fluff. Everything else is already free.
        </p>
        <div class="mt-12 grid gap-4 sm:grid-cols-3">
          {#each proValues as value}
            <article class="rounded-[18px] p-6" style="background: var(--hf-window)">
              <svelte:component this={value.icon} size={24} strokeWidth={1.8} class="text-primary" aria-hidden="true" />
              <h3 class="mt-4 text-[1.0625rem] font-semibold">{value.title}</h3>
              <p class="mt-1.5 text-[0.9375rem] leading-6 text-muted-foreground">{value.body}</p>
            </article>
          {/each}
        </div>
      </div>
    </section>

    <!-- Final CTA -->
    <section class="px-5 py-24 text-center sm:py-32">
      <div class="mx-auto max-w-[760px]">
        <h2 class="text-[2.25rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[3rem]">Start free. Upgrade any time.</h2>
        <p class="mt-4 text-[1.0625rem] leading-7 text-muted-foreground">Open it in your browser, or run it locally with one command.</p>
        <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="/dashboard" class="hf-button-primary h-11 px-6 text-[0.9375rem]">
            Open HuntFlow
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a href={REPO} target="_blank" rel="noreferrer" class="hf-button-secondary h-11 px-5 text-[0.9375rem]">
            <Github size={16} aria-hidden="true" />
            View on GitHub
          </a>
        </div>
      </div>
    </section>
  </main>

  <SiteFooter />
</div>
{/if}
