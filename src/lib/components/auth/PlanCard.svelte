<script lang="ts">
  /**
   * PlanCard — one plan on the pricing page (Free or HuntFlow Pro).
   *
   * Plain DOM only: an optional label ("Recommended"), plan name,
   * tagline, price with its period, a CTA slot and the feature list.
   * Colours come from the theme tokens, so the card follows light and
   * dark like the rest of the site. The highlighted plan gets a thin
   * accent outline, never a glow.
   *
   * Provider-agnostic: no third-party widgets, scripts or iframes; the
   * only product name shown is the one passed in.
   */

  import { Check } from 'lucide-svelte';

  /** Plan display name. */
  export let name: string = 'HuntFlow Pro';

  /** One-line summary under the name. */
  export let tagline: string = 'Cloud sync, evidence backup, and cross-device hunting.';

  /** Price, e.g. "$9". */
  export let price: string = '$X';

  /** Shown after the price, e.g. "per month" or "forever". */
  export let period: string = '';

  /** Small accent label above the name, e.g. "Recommended". */
  export let label: string = '';

  /** Draws the accent outline used for the recommended plan. */
  export let highlight: boolean = false;

  /** Feature rows, each with a check mark. */
  export let features: string[] = [];

  const headingId = `plan-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
</script>

<article
  class="plan-card"
  class:plan-card--highlight={highlight}
  aria-labelledby={headingId}
  data-testid="plan-card"
>
  <header>
    <!-- The label row is always reserved so side-by-side plans line up. -->
    <p class="plan-card__label" class:plan-card__label--empty={!label} aria-hidden={label ? undefined : 'true'}>{label || '\u00a0'}</p>
    <h2 id={headingId} class="plan-card__name">{name}</h2>
    <p class="plan-card__tagline">{tagline}</p>
  </header>

  <p class="plan-card__price-row">
    <span class="plan-card__price" data-testid="plan-card-price">{price}</span>
    {#if period}
      <span class="plan-card__period">{period}</span>
    {/if}
  </p>

  {#if $$slots.cta}
    <div class="plan-card__cta" data-testid="plan-card-cta">
      <slot name="cta" />
    </div>
  {/if}

  <ul class="plan-card__features" data-testid="plan-card-features">
    {#each features as feature}
      <li class="plan-card__feature">
        <Check size={17} strokeWidth={2.2} class="plan-card__check" aria-hidden="true" />
        <span>{feature}</span>
      </li>
    {/each}
  </ul>
</article>

<style>
  .plan-card {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    height: 100%;
    padding: 2rem 1.75rem;
    border-radius: 12px;
    background: var(--hf-surface);
    color: hsl(var(--foreground));
    box-shadow: var(--hf-shadow-sm);
  }

  /* Recommended plan: a crisp accent outline, no glow. */
  .plan-card--highlight {
    box-shadow:
      0 0 0 1.5px hsl(var(--primary)),
      var(--hf-shadow-sm);
  }

  .plan-card__label {
    margin: 0 0 0.5rem;
    font-family: 'Geist Mono Variable', ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.75rem;
    font-weight: 500;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: hsl(var(--muted-foreground));
  }

  .plan-card__name {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 1.2;
  }

  .plan-card__tagline {
    margin: 0.5rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.5;
    color: hsl(var(--muted-foreground));
  }

  .plan-card__price-row {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0;
  }

  .plan-card__price {
    font-size: 3rem;
    font-weight: 600;
    letter-spacing: -0.05em;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .plan-card__period {
    font-size: 0.9375rem;
    color: hsl(var(--muted-foreground));
  }

  .plan-card__cta {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .plan-card__features {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin: 0;
    padding: 1.5rem 0 0;
    border-top: 0.5px solid var(--hf-hairline);
    list-style: none;
  }

  .plan-card__feature {
    display: flex;
    align-items: flex-start;
    gap: 0.625rem;
    font-size: 0.9375rem;
    line-height: 1.45;
  }

  .plan-card__feature :global(.plan-card__check) {
    flex-shrink: 0;
    margin-top: 0.125rem;
    color: hsl(var(--primary));
  }

  /* Plans stack below 768px, so there is nothing to line up with. */
  @media (max-width: 767px) {
    .plan-card__label--empty {
      display: none;
    }
  }

  @media (max-width: 480px) {
    .plan-card {
      padding: 1.75rem 1.5rem;
    }
  }
</style>
