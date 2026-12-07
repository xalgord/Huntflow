<script lang="ts">
  /**
   * Remounts the page when the route changes. The cross-fade itself is a
   * view transition started in +layout.svelte; browsers without the View
   * Transitions API get a short CSS fade on `.hf-route` instead.
   */
  export let name = '';
</script>

{#key name}
  <div class="hf-route">
    <slot />
  </div>
{/key}
