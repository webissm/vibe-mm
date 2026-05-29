'use client';

import { useState, useCallback } from 'react';
import { AppProvider, useAppContext } from '@/context/AppContext';
import { MODEL_OPTIONS } from '@/utils/constants';
import { buildBasePrompt, buildMergePrompt } from '@/utils/prompts';
import { callOpenRouterModel } from '@/utils/openrouter';
import { extractKeywords } from '@/utils/fileUtils';
import { formatDate } from '@/utils/dateUtils';
import { useToast } from '@/hooks/useToast';
import type { ModelResult, FinalResult, HistoryItem } from '@/types';
import Header from './Header';
import InputSection from './InputSection';
import ResultSection from './ResultSection';
import SettingsPanel from './SettingsPanel';
import HistoryPanel from './HistoryPanel';
import Toast from './Toast';

function AppContent() {
  const { state, dispatch } = useAppContext();
  const { toasts, addToast, removeToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const { settings } = state;

  const hasFreeModel =
    MODEL_OPTIONS.find((m) => m.id === settings.baseModel1)?.isFree ||
    MODEL_OPTIONS.find((m) => m.id === settings.baseModel2)?.isFree ||
    MODEL_OPTIONS.find((m) => m.id === settings.mergeModel)?.isFree ||
    false;

  const getModelName = (modelId: string) =>
    MODEL_OPTIONS.find((m) => m.id === modelId)?.name ?? modelId;

  const runBase1 = useCallback(async (inputText: string, inputDate: string): Promise<ModelResult> => {
    const { month, day, weekday } = formatDate(inputDate);
    const prompt = buildBasePrompt(inputText, month, day, weekday);
    const modelId = settings.baseModel1;
    const partial: ModelResult = {
      modelId,
      modelName: getModelName(modelId),
      content: '',
      latencyMs: 0,
      status: 'loading',
    };
    dispatch({ type: 'SET_BASE_RESULT_1', payload: partial });

    try {
      const result = await callOpenRouterModel(modelId, prompt, settings.apiKey);
      const success: ModelResult = { ...partial, ...result, status: 'success' };
      dispatch({ type: 'SET_BASE_RESULT_1', payload: success });
      return success;
    } catch (e) {
      const err: ModelResult = { ...partial, status: 'error', errorMessage: (e as Error).message };
      dispatch({ type: 'SET_BASE_RESULT_1', payload: err });
      return err;
    }
  }, [settings, dispatch]);

  const runBase2 = useCallback(async (inputText: string, inputDate: string): Promise<ModelResult> => {
    const { month, day, weekday } = formatDate(inputDate);
    const prompt = buildBasePrompt(inputText, month, day, weekday);
    const modelId = settings.baseModel2;
    const partial: ModelResult = {
      modelId,
      modelName: getModelName(modelId),
      content: '',
      latencyMs: 0,
      status: 'loading',
    };
    dispatch({ type: 'SET_BASE_RESULT_2', payload: partial });

    try {
      const result = await callOpenRouterModel(modelId, prompt, settings.apiKey);
      const success: ModelResult = { ...partial, ...result, status: 'success' };
      dispatch({ type: 'SET_BASE_RESULT_2', payload: success });
      return success;
    } catch (e) {
      const err: ModelResult = { ...partial, status: 'error', errorMessage: (e as Error).message };
      dispatch({ type: 'SET_BASE_RESULT_2', payload: err });
      return err;
    }
  }, [settings, dispatch]);

  const runMerge = useCallback(async (r1: ModelResult, r2: ModelResult): Promise<FinalResult | null> => {
    if (r1.status !== 'success' && r2.status !== 'success') return null;

    const modelId = settings.mergeModel;
    const c1 = r1.status === 'success' ? r1.content : '[모델 A 실패]';
    const c2 = r2.status === 'success' ? r2.content : '[모델 B 실패]';
    const prompt = buildMergePrompt(c1, c2);

    const loadingFinal: FinalResult = {
      modelId,
      modelName: getModelName(modelId),
      content: '',
      latencyMs: 0,
      status: 'loading',
      keywords: ['정리', '수업'],
    };
    dispatch({ type: 'SET_FINAL_RESULT', payload: loadingFinal });

    try {
      const result = await callOpenRouterModel(modelId, prompt, settings.apiKey);
      const keywords = extractKeywords(result.content);
      const final: FinalResult = { ...loadingFinal, ...result, status: 'success', keywords };
      dispatch({ type: 'SET_FINAL_RESULT', payload: final });
      return final;
    } catch (e) {
      const errFinal: FinalResult = {
        ...loadingFinal,
        status: 'error',
        errorMessage: (e as Error).message,
      };
      dispatch({ type: 'SET_FINAL_RESULT', payload: errFinal });
      return null;
    }
  }, [settings, dispatch]);

  const handleSubmit = useCallback(async () => {
    if (!settings.apiKey) {
      addToast('설정에서 API Key를 입력하세요', 'error');
      dispatch({ type: 'TOGGLE_SETTINGS' });
      return;
    }
    if (!state.inputText.trim()) {
      addToast('내용을 입력해주세요', 'warning');
      return;
    }

    setIsProcessing(true);
    dispatch({ type: 'RESET_RESULTS' });

    const inputText = state.inputText;
    const inputDate = state.inputDate;

    const [r1, r2] = await Promise.all([
      runBase1(inputText, inputDate),
      runBase2(inputText, inputDate),
    ]);

    const final = await runMerge(r1, r2);

    if (r1.status === 'success' || r2.status === 'success' || final) {
      const historyItem: HistoryItem = {
        id: crypto.randomUUID(),
        date: inputDate,
        formattedDate: formatDate(inputDate).formatted,
        inputText,
        baseResult1: r1,
        baseResult2: r2,
        finalResult: final ?? {
          modelId: settings.mergeModel,
          modelName: getModelName(settings.mergeModel),
          content: '',
          latencyMs: 0,
          status: 'error',
          keywords: ['정리', '수업'],
        },
        timestamp: Date.now(),
      };
      dispatch({ type: 'ADD_HISTORY_ITEM', payload: historyItem });
    }

    setIsProcessing(false);
  }, [settings, state.inputText, state.inputDate, dispatch, addToast, runBase1, runBase2, runMerge]);

  const handleRetryBase1 = useCallback(async () => {
    if (!settings.apiKey) { addToast('API Key를 설정해주세요', 'error'); return; }
    setIsProcessing(true);
    const r1 = await runBase1(state.inputText, state.inputDate);
    if (r1.status === 'success' && state.baseResult2.status === 'success') {
      await runMerge(r1, state.baseResult2);
    }
    setIsProcessing(false);
  }, [settings, state, runBase1, runMerge, addToast]);

  const handleRetryBase2 = useCallback(async () => {
    if (!settings.apiKey) { addToast('API Key를 설정해주세요', 'error'); return; }
    setIsProcessing(true);
    const r2 = await runBase2(state.inputText, state.inputDate);
    if (state.baseResult1.status === 'success' && r2.status === 'success') {
      await runMerge(state.baseResult1, r2);
    }
    setIsProcessing(false);
  }, [settings, state, runBase2, runMerge, addToast]);

  const handleRetryFinal = useCallback(async () => {
    if (!settings.apiKey) { addToast('API Key를 설정해주세요', 'error'); return; }
    setIsProcessing(true);
    await runMerge(state.baseResult1, state.baseResult2);
    setIsProcessing(false);
  }, [settings, state, runMerge, addToast]);

  const handleResetAll = useCallback(() => {
    dispatch({ type: 'RESET_RESULTS' });
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <Header isProcessing={isProcessing} onResetAll={handleResetAll} />

      <main className="w-full pt-6 pb-12">
        <div className="w-full max-w-7xl mx-auto px-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">학습 일지 정리</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            수업/회의 내용을 붙여넣으면 AI가 학습 일지 형식으로 정리해 드립니다.
          </p>
        </div>

        <InputSection
          onSubmit={handleSubmit}
          isProcessing={isProcessing}
          hasFreeModel={hasFreeModel}
        />

        <ResultSection
          onRetryBase1={handleRetryBase1}
          onRetryBase2={handleRetryBase2}
          onRetryFinal={handleRetryFinal}
          onToast={addToast}
        />
      </main>

      <SettingsPanel onToast={addToast} />
      <HistoryPanel onToast={addToast} />
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default function MainApp() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
