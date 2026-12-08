import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '$lib/types';
import { DESIGN_VERSION, normalizeSettings } from './settingsStore';

const saved = (overrides: Partial<Settings>): Settings => {
  const { designVersion: _ignored, ...base } = DEFAULT_SETTINGS;
  return { ...base, ...overrides } as Settings;
};

describe('normalizeSettings (Geist redesign migration)', () => {
  it('moves the old default accent to mono once and records the version', () => {
    const next = normalizeSettings(saved({ accentColor: 'crimson' }));
    expect(next.accentColor).toBe('mono');
    expect(next.designVersion).toBe(DESIGN_VERSION);
  });

  it('maps the legacy green accent to mono', () => {
    expect(normalizeSettings(saved({ accentColor: 'green' })).accentColor).toBe('mono');
    expect(normalizeSettings(saved({ accentColor: 'green', designVersion: DESIGN_VERSION })).accentColor).toBe('mono');
  });

  it('keeps an accent the user picked before the redesign', () => {
    const next = normalizeSettings(saved({ accentColor: 'blue' }));
    expect(next.accentColor).toBe('blue');
    expect(next.designVersion).toBe(DESIGN_VERSION);
  });

  it('leaves crimson alone once it was chosen after the redesign', () => {
    const settings = saved({ accentColor: 'crimson', designVersion: DESIGN_VERSION });
    expect(normalizeSettings(settings)).toBe(settings);
  });

  it('defaults new installs to mono', () => {
    expect(DEFAULT_SETTINGS.accentColor).toBe('mono');
  });
});
