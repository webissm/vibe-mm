'use client';

import { useRef, useEffect, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import LoadingSpinner from './LoadingSpinner';

interface Props {
  onSubmit: () => void;
  isProcessing: boolean;
  hasFreeModel: boolean;
}

const MAX_CHARS = 5000;

export default function InputSection({ onSubmit, isProcessing, hasFreeModel }: Props) {
  const { state, dispatch } = useAppContext();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 400)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [state.inputText, adjustHeight]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isProcessing) {
      e.preventDefault();
      if (state.inputText.trim()) onSubmit();
    }
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 pb-6">
      {hasFreeModel && (
        <div className="mb-4 px-4 py-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl text-sm text-yellow-800 dark:text-yellow-300">
          ⚠️ 무료 모델은 품질이 낮거나 응답이 느릴 수 있습니다.
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm p-5">
        {/* 날짜 */}
        <div className="flex items-center gap-3">
          <label htmlFor="date-input" className="text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">
            날짜
          </label>
          <input
            id="date-input"
            type="date"
            value={state.inputDate}
            onChange={(e) => dispatch({ type: 'SET_INPUT_DATE', payload: e.target.value })}
            className="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          />
        </div>

        {/* 텍스트 입력 */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={state.inputText}
            onChange={(e) => {
              const val = e.target.value.slice(0, MAX_CHARS);
              dispatch({ type: 'SET_INPUT_TEXT', payload: val });
            }}
            onKeyDown={handleKeyDown}
            placeholder="오늘 수업/회의 내용을 붙여넣으세요"
            className="w-full min-h-[160px] resize-none rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors leading-relaxed"
            disabled={isProcessing}
          />
          <div className="absolute bottom-3 right-3 text-xs text-gray-400 dark:text-gray-500 select-none pointer-events-none">
            {state.inputText.length.toLocaleString()}/{MAX_CHARS.toLocaleString()}자
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            <kbd className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-[11px] border border-gray-200 dark:border-gray-600">
              Ctrl+Enter
            </kbd>
            {' '}로 빠르게 실행
          </p>
          <button
            onClick={onSubmit}
            disabled={isProcessing || !state.inputText.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white text-sm font-semibold transition-colors shadow-sm disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <LoadingSpinner size="sm" />
                정리 중...
              </>
            ) : (
              <>
                <Sparkles size={15} />
                정리하기
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
