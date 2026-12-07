<script lang="ts">
  import FaqSection from '$lib/components/landing/FaqSection.svelte';
  import SiteFooter from '$lib/components/landing/SiteFooter.svelte';
  import SiteHeader from '$lib/components/landing/SiteHeader.svelte';
  import ProductShot from '$lib/components/landing/ProductShot.svelte';
  import TerminalDemo from '$lib/components/landing/TerminalDemo.svelte';
  import { reveal } from '$lib/actions/reveal';
  import {
    ArrowRight,
    Check,
    CircleDollarSign,
    Copy as CopyIcon,
    DatabaseBackup,
    Gauge,
    Github,
    HardDrive,
    Layers,
    ScanSearch,
    ShieldCheck,
    Timer,
    WifiOff
  } from 'lucide-svelte';

  const REPO = 'https://github.com/xalgord/huntflow';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'HuntFlow',
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Web, Windows, macOS, Linux',
    description:
      'Local-first workspace for bug bounty hunters and pentesters: scope and recon imports, findings that export to HackerOne, Bugcrowd, Intigriti and YesWeHack, engagement reports and payouts.',
    url: 'https://huntflow.xalgorix.com',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: 'xalgorix', url: 'https://huntflow.xalgorix.com' }
  };
  const jsonLdScript = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  const steps = [
    {
      eyebrow: 'Scope & recon',
      tone: 'develop',
      title: 'Bring your scope and recon in.',
      body: 'Drop in a HackerOne scope CSV or paste a Bugcrowd table, then pipe in subfinder, httpx, nuclei, nmap or Burp. Every host is checked against the program’s rules first, so out-of-scope assets never reach your test list.',
      points: ['HackerOne, Bugcrowd and Intigriti scope', 'subfinder, amass, httpx, nmap', 'nuclei and Burp become draft findings'],
      shot: 'import',
      alt: 'Import sheet previewing httpx and subfinder output with out-of-scope hosts skipped'
    },
    {
      eyebrow: 'Write-ups',
      tone: 'preview',
      title: 'Reports triage accepts the first time.',
      body: 'Start from one of 29 templates, score with CVSS 3.1 or 4.0, attach the exact request and response, and get warned about likely duplicates. Then copy each field straight into the platform’s form.',
      points: ['HackerOne, Bugcrowd, Intigriti, YesWeHack', 'CVSS 3.1 and 4.0 calculators', 'Duplicate warnings before you submit'],
      shot: 'findings',
      alt: 'Findings editor with an IDOR write-up, severity and CWE'
    },
    {
      eyebrow: 'Deliver',
      tone: 'ship',
      title: 'A client-ready report in one click.',
      body: 'For pentests and VDPs, HuntFlow writes the engagement report for you: executive summary, scope, findings overview and every finding with its evidence — exported as a clean PDF or Markdown.',
      points: ['Executive summary written from your findings', 'Severity overview and overall risk', 'PDF and Markdown export'],
      shot: 'report',
      alt: 'Engagement report preview with cover page and executive summary'
    }
  ];

  const features = [
    { icon: ShieldCheck, title: 'Scope guard', body: 'Wildcards, exclusions, CIDRs and URL paths. Check any URL in a keystroke.' },
    { icon: Timer, title: 'Focused sessions', body: 'Time-box your hunting per program and see where the hours actually go.' },
    { icon: Layers, title: 'Evidence vault', body: 'Screenshots, requests and notes linked to the findings they prove.' },
    { icon: ScanSearch, title: 'Duplicate warnings', body: 'Similar findings surface before you submit, not after triage closes them.' },
    { icon: CircleDollarSign, title: 'Payouts & taxes', body: 'Bounties by program and platform, with a year-end export for your accountant.' },
    { icon: Gauge, title: 'Today view', body: 'What needs you next: overdue triage, drafts, unpaid bounties, untested targets.' }
  ];

  let copied = false;
  async function copyInstall(): Promise<void> {
    try {
      await navigator.clipboard.writeText('npx huntflow');
      copied = true;
      setTimeout(() => (copied = false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  }
</script>

<svelte:head>
  <title>HuntFlow — The workspace for bug bounty hunters and pentesters</title>
  <link rel="canonical" href="https://huntflow.xalgorix.com/" />
  <meta name="robots" content="index,follow" />
  {@html `<script type="application/ld+json">${jsonLdScript}</script>`}
</svelte:head>

<div class="min-h-dvh overflow-x-clip text-foreground" style="background: var(--hf-window)">
  <SiteHeader />

  <main class="hf-rails">
    <!-- Hero -->
    <section class="relative overflow-hidden px-5 pb-16 pt-20 text-center sm:px-12 sm:pt-28">
      <div class="hf-grid-bg pointer-events-none absolute inset-0" aria-hidden="true"></div>
      <div class="hf-hero-in relative">
        <p class="mx-auto inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[0.75rem] font-medium uppercase tracking-[0.02em] text-zinc-400 shadow-border" style="background: var(--hf-surface)">
          <span class="h-1.5 w-1.5 rounded-full bg-[var(--hf-develop)]" aria-hidden="true"></span>
          For bug bounty hunters and pentesters
        </p>
        <h1 class="mx-auto mt-6 max-w-[900px] text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-[4rem] lg:text-[4.75rem]">
          Recon to report.<br />One calm workspace.
        </h1>
        <p class="mx-auto mt-6 max-w-[620px] text-[1.0625rem] leading-7 text-zinc-500 sm:text-[1.25rem] sm:leading-8">
          HuntFlow keeps scope, targets, findings and payouts together. Pipe in your tools, write reports triage accepts,
          and never lose a lead — all on your own machine.
        </p>
        <div class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="/demo?go=/dashboard" class="hf-button-primary group h-12 px-6 text-[1rem]">
            Try the Demo
            <ArrowRight size={16} class="transition-transform duration-150 ease-out group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            class="hf-button-secondary h-12 gap-2.5 px-5 font-mono text-[0.875rem]"
            on:click={copyInstall}
            aria-label="Copy install command: npx huntflow"
          >
            <span class="select-none text-zinc-500">$</span> npx huntflow
            {#if copied}<Check size={15} class="text-green-500" aria-hidden="true" />{:else}<CopyIcon size={15} class="text-zinc-500" aria-hidden="true" />{/if}
          </button>
        </div>
        <p class="mt-5 text-[0.8125rem] text-zinc-500">Free and open source · No account · Works offline</p>

        <div class="relative mx-auto mt-16 max-w-[1080px] sm:mt-20">
          <div class="hf-hero-wash pointer-events-none absolute -inset-x-10 -inset-y-12" aria-hidden="true"></div>
          <div class="relative">
            <ProductShot name="today" alt="HuntFlow Today view: hunting time, findings in flight, acceptance rate, earnings and what needs attention" eager />
          </div>
        </div>
      </div>
    </section>

    <!-- Workflow -->
    <section id="workflow" class="hf-rail-section px-5 py-20 sm:px-12 sm:py-28">
      <div class="mx-auto max-w-[760px] text-center" use:reveal>
        <p class="font-mono text-[0.75rem] font-medium uppercase tracking-[0.02em] text-zinc-500">Workflow</p>
        <h2 class="mt-3 text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.045em] sm:text-[3rem]">Built around how you actually hunt.</h2>
        <p class="mx-auto mt-4 max-w-[600px] text-[1.0625rem] leading-7 text-zinc-500">
          Not a notes app with a security skin. Every screen follows the path from a program’s scope to a paid report.
        </p>
      </div>

      <!-- Pipeline: scope → write-up → deliver -->
      <ol class="mx-auto mt-14 grid max-w-[880px] grid-cols-3 items-start gap-2 sm:gap-4" use:reveal={{ delay: 80 }} aria-label="Workflow steps">
        {#each steps as step, index}
          <li class="relative flex flex-col items-center text-center">
            {#if index > 0}
              <span class="hf-pipe absolute right-1/2 top-[18px] w-full" aria-hidden="true"></span>
            {/if}
            <span
              class="relative z-[1] flex h-9 w-9 items-center justify-center rounded-full font-mono text-[0.75rem] font-medium shadow-border"
              style={`background: var(--hf-surface); color: var(--hf-${step.tone})`}
            >
              0{index + 1}
            </span>
            <span class="mt-3 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.02em] sm:text-[0.75rem]" style={`color: var(--hf-${step.tone})`}>{step.eyebrow}</span>
          </li>
        {/each}
      </ol>

      <div class="mx-auto mt-20 max-w-[1080px] space-y-24 sm:mt-24 sm:space-y-32">
        {#each steps as step, index}
          <article class="grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16" use:reveal>
            <div class={index % 2 === 1 ? 'lg:order-2' : ''}>
              <p class="font-mono text-[0.75rem] font-medium uppercase tracking-[0.02em]" style={`color: var(--hf-${step.tone})`}>
                0{index + 1} · {step.eyebrow}
              </p>
              <h3 class="mt-3 text-[1.75rem] font-semibold leading-tight tracking-[-0.04em] sm:text-[2.25rem]">{step.title}</h3>
              <p class="mt-4 text-[1rem] leading-7 text-zinc-500">{step.body}</p>
              <ul class="mt-6 space-y-3">
                {#each step.points as point}
                  <li class="flex items-start gap-2.5 text-[0.9375rem]">
                    <Check size={16} class="mt-1 shrink-0 text-zinc-500" aria-hidden="true" />
                    {point}
                  </li>
                {/each}
              </ul>
            </div>
            <div class={index % 2 === 1 ? 'lg:order-1' : ''}>
              <ProductShot name={step.shot} alt={step.alt} />
            </div>
          </article>
        {/each}
      </div>
    </section>

    <!-- Terminal -->
    <section id="terminal" class="hf-rail-section px-5 py-20 sm:px-12 sm:py-28">
      <div class="mx-auto grid max-w-[1040px] items-center gap-12 lg:grid-cols-2" use:reveal>
        <div>
          <p class="font-mono text-[0.75rem] font-medium uppercase tracking-[0.02em] text-zinc-500">huntflow push</p>
          <h2 class="mt-3 text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.045em] sm:text-[3rem]">Pipe it in.</h2>
          <p class="mt-4 text-[1.0625rem] leading-7 text-zinc-500">
            Recon happens in the terminal, so that’s where HuntFlow listens. Add <code class="rounded px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-100" style="background: var(--hf-fill)">| huntflow push</code>
            to any command. The output waits for your review with the program already picked, the scope already checked and
            duplicates already merged.
          </p>
          <p class="mt-4 text-[0.875rem] text-zinc-500">If HuntFlow isn’t running, it’s queued for next time.</p>
        </div>
        <TerminalDemo />
      </div>
    </section>

    <!-- Features -->
    <section class="hf-rail-section py-20 sm:py-28">
      <div class="mx-auto max-w-[760px] px-5 text-center sm:px-12" use:reveal>
        <p class="font-mono text-[0.75rem] font-medium uppercase tracking-[0.02em] text-zinc-500">Details</p>
        <h2 class="mt-3 text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.045em] sm:text-[3rem]">The details matter.</h2>
      </div>
      <div class="hf-feature-grid mt-14 grid sm:grid-cols-2 lg:grid-cols-3">
        {#each features as feature, index}
          <article class="hf-feature group px-6 py-8 sm:px-10 sm:py-10" use:reveal={{ delay: (index % 3) * 60 }}>
            <span class="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-100 shadow-border transition-transform duration-200 ease-out group-hover:-translate-y-0.5" style="background: var(--hf-surface)" aria-hidden="true">
              <svelte:component this={feature.icon} size={17} strokeWidth={1.9} />
            </span>
            <h3 class="mt-5 text-[1rem] font-semibold tracking-[-0.02em]">{feature.title}</h3>
            <p class="mt-1.5 text-[0.9375rem] leading-6 text-zinc-500">{feature.body}</p>
          </article>
        {/each}
      </div>
      <div class="mx-auto mt-16 max-w-[1080px] px-5 sm:px-12" use:reveal>
        <ProductShot name="scope" alt="Program scope with in-scope and out-of-scope rules and a URL checker" />
      </div>
    </section>

    <!-- Privacy -->
    <section id="private" class="hf-rail-section py-20 sm:py-28">
      <div class="mx-auto max-w-[760px] px-5 text-center sm:px-12" use:reveal>
        <p class="font-mono text-[0.75rem] font-medium uppercase tracking-[0.02em] text-zinc-500">Privacy</p>
        <h2 class="mt-3 text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.045em] sm:text-[3rem]">Your findings stay yours.</h2>
        <p class="mx-auto mt-4 max-w-[600px] text-[1.0625rem] leading-7 text-zinc-500">
          Unreported vulnerabilities are the most sensitive thing you own. HuntFlow keeps them on your machine, with no
          account and no telemetry.
        </p>
      </div>
      <div class="hf-feature-grid mt-14 grid text-left sm:grid-cols-3">
        <article class="hf-feature px-6 py-8 sm:px-10 sm:py-10" use:reveal>
          <HardDrive size={18} strokeWidth={1.9} class="text-zinc-500" aria-hidden="true" />
          <h3 class="mt-5 text-[1rem] font-semibold tracking-[-0.02em]">Local first</h3>
          <p class="mt-1.5 text-[0.9375rem] leading-6 text-zinc-500">Everything lives in your browser on your device. Nothing phones home.</p>
        </article>
        <article class="hf-feature px-6 py-8 sm:px-10 sm:py-10" use:reveal={{ delay: 60 }}>
          <DatabaseBackup size={18} strokeWidth={1.9} class="text-zinc-500" aria-hidden="true" />
          <h3 class="mt-5 text-[1rem] font-semibold tracking-[-0.02em]">Backed up to disk</h3>
          <p class="mt-1.5 text-[0.9375rem] leading-6 text-zinc-500">Run from <code class="font-mono text-[0.875em] text-zinc-100">npx huntflow</code> and rotating backups are written to your home folder.</p>
        </article>
        <article class="hf-feature px-6 py-8 sm:px-10 sm:py-10" use:reveal={{ delay: 120 }}>
          <WifiOff size={18} strokeWidth={1.9} class="text-zinc-500" aria-hidden="true" />
          <h3 class="mt-5 text-[1rem] font-semibold tracking-[-0.02em]">Works offline</h3>
          <p class="mt-1.5 text-[0.9375rem] leading-6 text-zinc-500">Installable and air-gap friendly. Sync across devices only if you choose Pro.</p>
        </article>
      </div>
      <div class="mt-10 text-center">
        <a href="/pricing" class="hf-link group inline-flex items-center gap-1 text-[0.9375rem]">
          Compare Free and Pro
          <ArrowRight size={15} class="transition-transform duration-150 ease-out group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </div>
    </section>

    <FaqSection />

    <!-- Final CTA -->
    <section class="hf-rail-section relative overflow-hidden px-5 py-24 text-center sm:px-12 sm:py-32">
      <div class="hf-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_70%_at_50%_100%,#000_30%,transparent_75%)]" aria-hidden="true"></div>
      <div class="relative mx-auto max-w-[760px]" use:reveal>
        <h2 class="text-[2.25rem] font-semibold leading-[1.1] tracking-[-0.045em] sm:text-[3.5rem]">Start your next hunt here.</h2>
        <p class="mt-4 text-[1.0625rem] leading-7 text-zinc-500">Open it in your browser, or run it locally with one command.</p>
        <div class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="/dashboard" class="hf-button-primary group h-12 px-6 text-[1rem]">
            Open HuntFlow
            <ArrowRight size={16} class="transition-transform duration-150 ease-out group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <a href={REPO} target="_blank" rel="noreferrer" class="hf-button-secondary h-12 px-5 text-[1rem]">
            <Github size={16} aria-hidden="true" />
            View on GitHub
          </a>
        </div>
      </div>
    </section>
  </main>

  <SiteFooter />
</div>

<style>
  /* Connector between pipeline steps. */
  .hf-pipe {
    height: 1px;
    background: linear-gradient(90deg, var(--hf-hairline-strong), var(--hf-hairline-strong));
  }

  /* Feature cells share hairlines like a table. */
  .hf-feature-grid {
    box-shadow:
      inset 0 1px 0 var(--hf-hairline),
      inset 0 -1px 0 var(--hf-hairline);
  }

  .hf-feature {
    box-shadow:
      inset -1px 0 0 var(--hf-hairline),
      inset 0 -1px 0 var(--hf-hairline);
    transition: background-color 200ms ease;
  }

  .hf-feature:hover {
    background: var(--hf-surface);
  }
</style>
