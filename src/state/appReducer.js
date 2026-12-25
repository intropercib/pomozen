export const DEFAULT_SETTINGS = {
  theme: 'dark', // 'dark' | 'light' | 'system'
  durations: {
    focus: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  },
  longBreakEvery: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  sessionAlerts: true,
  haptics: true,
  selectedSound: 'rainfall',
  soundVolume: 60,
  isSoundPlaying: false,
};

export const initialAppState = {
  hydrated: false,
  activeScreen: 'timer',
  settings: DEFAULT_SETTINGS,
  sessions: [],
};

export function appReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return {
        ...state,
        hydrated: true,
        settings: {
          ...DEFAULT_SETTINGS,
          ...(action.payload.settings || {}),
          durations: {
            ...DEFAULT_SETTINGS.durations,
            ...(action.payload.settings?.durations || {}),
          },
        },
        sessions: Array.isArray(action.payload.sessions)
          ? action.payload.sessions
          : [],
      };
    case 'NAVIGATE':
      return {
        ...state,
        activeScreen: action.screen,
      };
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.patch,
          durations: action.patch.durations
            ? { ...state.settings.durations, ...action.patch.durations }
            : state.settings.durations,
        },
      };
    case 'ADD_SESSION':
      return {
        ...state,
        sessions: [...state.sessions, action.session],
      };
    default:
      return state;
  }
}
