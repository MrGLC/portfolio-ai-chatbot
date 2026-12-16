import { describe, it, expect } from 'vitest';
import { getPerfProfile } from '../hooks/usePerfProfile';

describe('getPerfProfile', () => {
  it('full profile on desktop without reduced motion', () => {
    expect(getPerfProfile(1280, false)).toEqual({ tier: 'full' });
  });
  it('lite profile on mobile width', () => {
    expect(getPerfProfile(390, false)).toEqual({ tier: 'lite' });
  });
  it('lite when prefers-reduced-motion', () => {
    expect(getPerfProfile(1280, true)).toEqual({ tier: 'lite' });
  });
});
