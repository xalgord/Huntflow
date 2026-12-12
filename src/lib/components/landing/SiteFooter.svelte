<script lang="ts">
  /** Footer shared by the public marketing pages (landing, pricing). */
  import BrandMark from '$lib/components/brand/BrandMark.svelte';
  import ThemeSwitcher from '$lib/components/ui/ThemeSwitcher.svelte';

  const REPO = 'https://github.com/xalgord/huntflow';

  const columns = [
    {
      title: 'Product',
      links: [
        { href: '/dashboard', label: 'Open App' },
        { href: '/demo?go=/dashboard', label: 'Demo' },
        { href: '/pricing', label: 'Pricing' }
      ]
    },
    {
      title: 'Account',
      links: [
        { href: '/sign-in', label: 'Sign In' },
        { href: '/sign-up', label: 'Create Account' }
      ]
    },
    {
      title: 'Project',
      links: [
        { href: REPO, label: 'GitHub', external: true },
        { href: 'mailto:huntflow@xalgorix.com', label: 'Contact' }
      ]
    }
  ];
</script>

<footer class="hf-hairline-t px-5 pb-10 pt-12 sm:px-6">
  <div class="mx-auto grid max-w-[1200px] gap-10 sm:grid-cols-[1.4fr_repeat(3,1fr)]">
    <div>
      <a href="/" class="inline-flex items-center gap-2 text-[0.9375rem] font-semibold tracking-[-0.02em]">
        <BrandMark size={20} />
        HuntFlow
      </a>
      <p class="mt-3 max-w-[16rem] text-[0.8125rem] leading-6 text-zinc-500">
        The workspace for bug bounty hunters and pentesters. For authorised testing only.
      </p>
    </div>
    {#each columns as column}
      <nav aria-label={column.title}>
        <p class="text-[0.8125rem] font-medium text-zinc-100">{column.title}</p>
        <ul class="mt-3 space-y-2.5">
          {#each column.links as link}
            <li>
              <a
                class="text-[0.8125rem] text-zinc-500 transition-colors duration-150 hover:text-zinc-50"
                href={link.href}
                rel={link.external ? 'noreferrer' : undefined}>{link.label}</a
              >
            </li>
          {/each}
        </ul>
      </nav>
    {/each}
  </div>
  <div class="mx-auto mt-12 flex max-w-[1200px] flex-col gap-2 text-[0.75rem] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
    <p>© 2026 HuntFlow by xalgorix · MIT License</p>
    <div class="flex items-center gap-4">
      <p class="font-mono uppercase tracking-[0.02em]">Local-first · No telemetry</p>
      <ThemeSwitcher />
    </div>
  </div>
</footer>
