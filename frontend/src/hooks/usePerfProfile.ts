import { useEffect, useState } from 'react';

export interface PerfProfile {
  tier: 'full' | 'lite';
}

export function getPerfProfile(width: number, reducedMotion: boolean): PerfProfile {
  return { tier: width < 768 || reducedMotion ? 'lite' : 'full' };
}

export function usePerfProfile(): PerfProfile {
  const [profile, setProfile] = useState<PerfProfile>(() =>
    getPerfProfile(window.innerWidth, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setProfile(getPerfProfile(window.innerWidth, mq.matches));
    window.addEventListener('resize', update);
    mq.addEventListener('change', update);
    return () => {
      window.removeEventListener('resize', update);
      mq.removeEventListener('change', update);
    };
  }, []);
  return profile;
}
