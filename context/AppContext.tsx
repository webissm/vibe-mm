'use client';

import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { AppState, AppSettings, ModelResult, FinalResult, HistoryItem } from '@/types';
import { DEFAULT_SETTINGS, STORAGE_KEYS, MAX_HISTORY_ITEMS, MODEL_OPTIONS } from '@/utils/constants';
import { getTodayString } from '@/utils/dateUtils';

function getModelName(modelId: string): string {
  return MODEL_OPTIONS.find((m) => m.id === modelId)?.name ?? modelId;
}

function createEmptyResult(modelId: string): ModelResult {
  return {
    modelId,
    modelName: getModelName(modelId),
    content: '',
    latencyMs: 0,
    status: 'idle',
  };
}

function createInitialState(settings: AppSettings): AppState {
  return {
    inputDate: getTodayString(),
    inputText: '',
    settings,
    baseResult1: createEmptyResult(settings.baseModel1),
    baseResult2: createEmptyResult(settings.baseModel2),
    finalResult: null,
    history: [],
    isSettingsOpen: false,
    isHistoryOpen: false,
  };
}

type Action =
  | { type: 'SET_INPUT_DATE'; payload: string }
  | { type: 'SET_INPUT_TEXT'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: AppSettings }
  | { type: 'SET_BASE_RESULT_1'; payload: ModelResult }
  | { type: 'SET_BASE_RESULT_2'; payload: ModelResult }
  | { type: 'SET_FINAL_RESULT'; payload: FinalResult | null }
  | { type: 'ADD_HISTORY_ITEM'; payload: HistoryItem }
  | { type: 'REMOVE_HISTORY_ITEM'; payload: string }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'SET_HISTORY'; payload: HistoryItem[] }
  | { type: 'TOGGLE_SETTINGS' }
  | { type: 'TOGGLE_HISTORY' }
  | { type: 'RESET_RESULTS' }
  | { type: 'RESTORE_HISTORY_ITEM'; payload: HistoryItem };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_INPUT_DATE':
      return { ...state, inputDate: action.payload };
    case 'SET_INPUT_TEXT':
      return { ...state, inputText: action.payload };
    case 'UPDATE_SETTINGS': {
      const settings = action.payload;
      return {
        ...state,
        settings,
        baseResult1:
          settings.baseModel1 !== state.settings.baseModel1
            ? createEmptyResult(settings.baseModel1)
            : state.baseResult1,
        baseResult2:
          settings.baseModel2 !== state.settings.baseModel2
            ? createEmptyResult(settings.baseModel2)
            : state.baseResult2,
      };
    }
    case 'SET_BASE_RESULT_1':
      return { ...state, baseResult1: action.payload };
    case 'SET_BASE_RESULT_2':
      return { ...state, baseResult2: action.payload };
    case 'SET_FINAL_RESULT':
      return { ...state, finalResult: action.payload };
    case 'ADD_HISTORY_ITEM': {
      const updated = [action.payload, ...state.history].slice(0, MAX_HISTORY_ITEMS);
      return { ...state, history: updated };
    }
    case 'REMOVE_HISTORY_ITEM':
      return { ...state, history: state.history.filter((h) => h.id !== action.payload) };
    case 'CLEAR_HISTORY':
      return { ...state, history: [] };
    case 'SET_HISTORY':
      return { ...state, history: action.payload };
    case 'TOGGLE_SETTINGS':
      return { ...state, isSettingsOpen: !state.isSettingsOpen, isHistoryOpen: false };
    case 'TOGGLE_HISTORY':
      return { ...state, isHistoryOpen: !state.isHistoryOpen, isSettingsOpen: false };
    case 'RESET_RESULTS':
      return {
        ...state,
        baseResult1: createEmptyResult(state.settings.baseModel1),
        baseResult2: createEmptyResult(state.settings.baseModel2),
        finalResult: null,
      };
    case 'RESTORE_HISTORY_ITEM':
      return {
        ...state,
        inputDate: action.payload.date,
        inputText: action.payload.inputText,
        baseResult1: action.payload.baseResult1,
        baseResult2: action.payload.baseResult2,
        finalResult: action.payload.finalResult,
        isHistoryOpen: false,
      };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  saveSettings: (settings: AppSettings) => void;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_SETTINGS, createInitialState);

  useEffect(() => {
    // 환경변수 키는 클라이언트 마운트 후에만 읽어 SSR 불일치를 방지
    const envApiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ?? '';

    try {
      const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const rawHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      const rawDraft = localStorage.getItem(STORAGE_KEYS.DRAFT);

      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        if (!parsed.apiKey) parsed.apiKey = envApiKey;
        const settings: AppSettings = { ...DEFAULT_SETTINGS, ...parsed };
        dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
        if (settings.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } else {
        // localStorage 기록 없음 → 환경변수 키만 적용
        if (envApiKey) {
          dispatch({ type: 'UPDATE_SETTINGS', payload: { ...DEFAULT_SETTINGS, apiKey: envApiKey } });
        }
      }

      if (rawHistory) {
        const history: HistoryItem[] = JSON.parse(rawHistory);
        dispatch({ type: 'SET_HISTORY', payload: history });
      }
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        if (draft.inputDate) dispatch({ type: 'SET_INPUT_DATE', payload: draft.inputDate });
        if (draft.inputText) dispatch({ type: 'SET_INPUT_TEXT', payload: draft.inputText });
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    } catch {}
  }, [state.settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
    } catch {}
  }, [state.history]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.DRAFT,
        JSON.stringify({ inputDate: state.inputDate, inputText: state.inputText })
      );
    } catch {}
  }, [state.inputDate, state.inputText]);

  const applyTheme = (theme: 'light' | 'dark') => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    document.cookie = `theme=${theme};path=/;max-age=31536000;SameSite=Lax`;
  };

  const saveSettings = useCallback(
    (settings: AppSettings) => {
      dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
      applyTheme(settings.theme);
    },
    []
  );

  const toggleTheme = useCallback(() => {
    const newTheme = state.settings.theme === 'dark' ? 'light' : 'dark';
    dispatch({ type: 'UPDATE_SETTINGS', payload: { ...state.settings, theme: newTheme } });
    applyTheme(newTheme);
  }, [state.settings]);

  return (
    <AppContext.Provider value={{ state, dispatch, saveSettings, toggleTheme }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
