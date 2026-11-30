<script lang="ts">
  /** Footer shared by the public marketing pages (landing, pricing). */
  const REPO = 'https://github.com/xalgord/huntflow';
</script>

<footer class="border-t-[0.5px] border-zinc-800 px-5 py-8 text-[0.75rem] text-zinc-500">
  <div class="mx-auto flex max-w-[1024px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <p>© 2026 HuntFlow by xalgorix · MIT License · For authorised testing only.</p>
    <nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
      <a class="hover:text-foreground" href="/dashboard">Open App</a>
      <a class="hover:text-foreground" href="/pricing">Pricing</a>
      <a class="hover:text-foreground" href="/sign-in">Sign In</a>
      <a class="hover:text-foreground" href={REPO} rel="noreferrer">GitHub</a>
      <a class="hover:text-foreground" href="mailto:huntflow@xalgorix.com">Contact</a>
    </nav>
  </div>
</footer>
