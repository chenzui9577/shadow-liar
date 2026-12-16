// progress.js — saved progress and the thirty-six achievements of
// THE SHADOW LIAR. Stars per scene, lifetime counters, earned feats,
// all kept in localStorage under one key.
const KEY = 'shadow-liar-v1';

export const FEATS = [
  { id: 'first-lie',    icon: '👁', name: 'First Lie Exposed',   desc: 'Find your first shadow-lie' },
  { id: 'streak-5',     icon: '🔥', name: 'Warm Trail',          desc: 'Reach a streak of 5 finds' },
  { id: 'streak-8',     icon: '🌋', name: 'Hot Trail',           desc: 'Reach a streak of 8 finds' },
  { id: 'streak-12',    icon: '☄', name: 'Flawless Sweep',      desc: 'Find all 12 lies in one unbroken streak' },
  { id: 'no-miss',      icon: '🎯', name: 'Never Fooled',        desc: 'Solve a scene with no misclicks' },
  { id: 'under-par',    icon: '⏱', name: 'Ahead of the Sun',    desc: 'Solve a Campaign scene under par time' },
  { id: 'hintless',     icon: '🦉', name: 'Owl Eyes',            desc: 'Solve a scene without using a hint' },
  { id: 'rush-win',     icon: '⚡', name: 'Beat the Dusk',       desc: 'Clear a Shadow Rush before the clock dies' },
  { id: 'rush-clean',   icon: '💎', name: 'Clean Rush',          desc: 'Clear Shadow Rush with no misclicks' },
  { id: 'zen-solve',    icon: '🧘', name: 'Still Water',         desc: 'Solve a scene in Zen mode' },
  { id: 'scenes-3',     icon: '🗺', name: 'Shadow Walker',       desc: 'Solve 3 different scenes' },
  { id: 'scenes-6',     icon: '🧭', name: 'Atlas Explorer',      desc: 'Solve 6 different scenes' },
  { id: 'scenes-12',    icon: '🌗', name: 'Dozen Shadows',       desc: 'Solve 12 different scenes' },
  { id: 'scenes-18',    icon: '🗾', name: 'Shadow Cartographer', desc: 'Solve 18 different scenes' },
  { id: 'scenes-24',    icon: '🌖', name: 'Half the Atlas',      desc: 'Solve 24 different scenes' },
  { id: 'scenes-36',    icon: '🧭', name: 'Shadow Voyager',      desc: 'Solve 36 different scenes' },
  { id: 'scenes-48',    icon: '👑', name: 'Lord of Shadows',     desc: 'Solve all 48 scenes' },
  { id: 'lies-50',      icon: '🔍', name: 'Lie Hunter',          desc: 'Expose 50 shadow-lies in total' },
  { id: 'lies-144',     icon: '🌘', name: 'Half the Truth',      desc: 'Expose 144 shadow-lies in total' },
  { id: 'lies-288',     icon: '🌑', name: 'Three-Quarter Truth', desc: 'Expose 288 shadow-lies in total' },
  { id: 'lies-432',     icon: '🔭', name: 'Lie Astronomer',      desc: 'Expose 432 shadow-lies in total' },
  { id: 'lies-576',     icon: '🏆', name: 'Every Lie Told',      desc: 'Expose all 576 shadow-lies' },
  { id: 'night-solve',  icon: '🌙', name: 'Night Watch',         desc: 'Solve a moonlit scene (tier III)' },
  { id: 'three-star',   icon: '★', name: 'Triple Star',         desc: 'Earn 3 stars on any scene' },
  { id: 'swift-find',   icon: '🐆', name: 'Lightning Eye',       desc: 'Find a lie within 3 seconds of the last' },
  { id: 'rush-swift',   icon: '🌠', name: 'Dusk Sprinter',       desc: 'Clear Shadow Rush with 30s to spare' },
  { id: 'zen-clean',    icon: '🪷', name: 'Unruffled',           desc: 'Solve in Zen with no misclicks' },
  { id: 'par-master',   icon: '🌅', name: 'Shadow at Noon',      desc: 'Solve a Campaign scene in half its par time' },
  { id: 'rush-45',      icon: '☄', name: 'Comet Chaser',        desc: 'Clear Shadow Rush with 45s to spare' },
  { id: 'zen-swift',    icon: '🍃', name: 'Quiet Speed',         desc: 'Solve in Zen under par time' },
  { id: 'clean-par',    icon: '🎖', name: 'Perfect Hunt',        desc: 'No misclicks and under par in Campaign' },
  { id: 'night-clean',  icon: '🦇', name: 'Bat Eyes',            desc: 'Solve a tier III scene with no misclicks' },
  { id: 'rush-hintless',icon: '🗡', name: 'Unaided Rush',        desc: 'Clear Shadow Rush without a hint' },
  { id: 'stars-72',     icon: '✨', name: 'Star Collector',      desc: 'Earn 72 stars across the atlas' },
  { id: 'stars-144',    icon: '🌟', name: 'Constellation',       desc: 'Earn all 144 stars' },
  { id: 'streak-10',    icon: '🔱', name: 'Relentless',          desc: 'Reach a streak of 10 finds' },
];

function blank() {
  return {
    stars: {},          // sceneIndex -> best stars (Campaign)
    solved: {},         // sceneIndex -> true (any mode)
    feats: {},          // featId -> true
    totalLies: 0,
    bestStreak: 0,
    sound: true,
    mode: 'campaign',
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return { ...blank(), ...JSON.parse(raw) };
  } catch {
    return blank();
  }
}

export function saveProgress(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ }
}

export function resetProgress() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  return blank();
}

// Award a feat if new; returns the feat object when freshly earned.
export function award(progress, id) {
  if (progress.feats[id]) return null;
  progress.feats[id] = true;
  return FEATS.find((f) => f.id === id) || null;
}

export function solvedCount(progress) {
  return Object.keys(progress.solved).length;
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((a, b) => a + b, 0);
}
