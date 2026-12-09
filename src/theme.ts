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
    ink: '#181613', // deep carbon ink
    inkSecondary: '#4a453e',
    inkMuted: '#6f695f',
    inkFaint: '#968f83',
    border: 'rgba(24, 22, 19, 0.1)',
    borderStrong: 'rgba(24, 22, 19, 0.2)',
    gridLine: 'rgba(24, 22, 19, 0.065)',
    spine: 'rgba(24, 22, 19, 0.34)',
    reticleTick: 'rgba(24, 22, 19, 0.28)',
    aiAccent: '#d9380b', // archival international vermilion ink
    aiAccentSoft: '#c23008',
    aiBeamMid: 'rgba(217, 56, 11, 0.18)',
    aiZoneMid: 'rgba(217, 56, 11, 0.04)',
    aiZoneEnd: 'rgba(217, 56, 11, 0.1)',
    filamentDefault: 'rgba(24, 22, 19, 0.18)',
    filamentAi: 'rgba(217, 56, 11, 0.45)',
    leaderDefault: 'rgba(24, 22, 19, 0.26)',
    leaderAi: 'rgba(217, 56, 11, 0.52)',
    scrim: 'rgba(244, 239, 230, 0.86)',
    categoryColors: {
      cosmic: { color: '#3b527a', glow: 'rgba(59, 82, 122, 0.26)' },
      biological: { color: '#2b6b4f', glow: 'rgba(43, 107, 79, 0.26)' },
      human: { color: '#99621e', glow: 'rgba(153, 98, 30, 0.26)' },
      technological: { color: '#9c4840', glow: 'rgba(156, 72, 64, 0.26)' },
      ai: { color: '#d9380b', glow: 'rgba(217, 56, 11, 0.36)' },
    },
  },
};
