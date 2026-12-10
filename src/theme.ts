import type { MilestoneCategory } from './data/milestones';

export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceElevated: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  inkFaint: string;
  border: string;
  borderStrong: string;
  gridLine: string;
  spine: string;
  reticleTick: string;
  aiAccent: string;
  aiAccentSoft: string;
  aiBeamMid: string;
  aiZoneMid: string;
  aiZoneEnd: string;
  filamentDefault: string;
  filamentAi: string;
  leaderDefault: string;
  leaderAi: string;
  scrim: string;
  categoryColors: Record<
    MilestoneCategory,
    { color: string; glow: string }
  >;
}

export const THEMES: Record<ThemeMode, ThemePalette> = {
  dark: {
    mode: 'dark',
    bg: '#060608',
    surface: '#08080b',
    surfaceElevated: '#0a0a0e',
    ink: '#f2f0eb',
    inkSecondary: '#b8b5ae',
    inkMuted: '#85837e',
    inkFaint: '#666560',
    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    gridLine: 'rgba(242, 240, 235, 0.045)',
    spine: 'rgba(242, 240, 235, 0.28)',
    reticleTick: 'rgba(242, 240, 235, 0.22)',
    aiAccent: '#ff5a26',
    aiAccentSoft: '#ff7b52',
    aiBeamMid: 'rgba(255, 90, 38, 0.24)',
    aiZoneMid: 'rgba(255, 90, 38, 0.045)',
    aiZoneEnd: 'rgba(255, 90, 38, 0.11)',
    filamentDefault: 'rgba(242, 240, 235, 0.16)',
    filamentAi: 'rgba(255, 90, 38, 0.42)',
    leaderDefault: 'rgba(242, 240, 235, 0.22)',
    leaderAi: 'rgba(255, 90, 38, 0.5)',
    scrim: 'rgba(6, 6, 8, 0.8)',
    categoryColors: {
      cosmic: { color: '#9aa8c2', glow: 'rgba(154, 168, 194, 0.48)' },
      biological: { color: '#7fb398', glow: 'rgba(127, 179, 152, 0.45)' },
      human: { color: '#d8b888', glow: 'rgba(216, 184, 136, 0.45)' },
      technological: { color: '#c98e82', glow: 'rgba(201, 142, 130, 0.48)' },
      ai: { color: '#ff5a26', glow: 'rgba(255, 90, 38, 0.72)' },
    },
  },
  light: {
    mode: 'light',
    bg: '#f4efe6', // warm archival cotton paper
    surface: '#faf6ee',
    surfaceElevated: '#fcf9f3',
    ink: '#12100e', // deep carbon ink (~16:1)
    inkSecondary: '#302c27', // rich editorial body ink (~11.5:1)
    inkMuted: '#4d473f', // crisp metadata/date ink (~7.5:1)
    inkFaint: '#5e584e', // readable secondary numerals (~5.8:1)
    border: 'rgba(18, 16, 14, 0.16)',
    borderStrong: 'rgba(18, 16, 14, 0.34)',
    gridLine: 'rgba(18, 16, 14, 0.09)',
    spine: 'rgba(18, 16, 14, 0.52)',
    reticleTick: 'rgba(18, 16, 14, 0.42)',
    aiAccent: '#c82800', // rich international vermilion ink (~5.6:1)
    aiAccentSoft: '#a82200',
    aiBeamMid: 'rgba(200, 40, 0, 0.22)',
    aiZoneMid: 'rgba(200, 40, 0, 0.055)',
    aiZoneEnd: 'rgba(200, 40, 0, 0.13)',
    filamentDefault: 'rgba(18, 16, 14, 0.26)',
    filamentAi: 'rgba(200, 40, 0, 0.55)',
    leaderDefault: 'rgba(18, 16, 14, 0.42)',
    leaderAi: 'rgba(200, 40, 0, 0.65)',
    scrim: 'rgba(244, 239, 230, 0.92)',
    categoryColors: {
      cosmic: { color: '#273e66', glow: 'rgba(39, 62, 102, 0.28)' },
      biological: { color: '#1c573c', glow: 'rgba(28, 87, 60, 0.28)' },
      human: { color: '#7c4b0e', glow: 'rgba(124, 75, 14, 0.28)' },
      technological: { color: '#82332c', glow: 'rgba(130, 51, 44, 0.28)' },
      ai: { color: '#c82800', glow: 'rgba(200, 40, 0, 0.38)' },
    },
  },
};
