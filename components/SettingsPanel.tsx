'use client';

import { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Info } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { MODEL_OPTIONS } from '@/utils/constants';
import type { AppSettings } from '@/types';

interface Props {
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function SettingsPanel({ onToast }: Props) {
  const { state, dispatch, saveSettings } = useAppContext();
  const [form, setForm] = useState<AppSettings>(state.settings);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (state.isSettingsOpen) {
      setForm(state.settings);
    }
  }, [state.isSettingsOpen, state.settings]);

  const handleSave = () => {
    saveSettings(form);
    dispatch({ type: 'TOGGLE_SETTINGS' });
    onToast('설정이 저장되었습니다', 'success');
  };

  const freeModels = MODEL_OPTIONS.filter((m) => m.isFree);
  const paidModels = MODEL_OPTIONS.filter((m) => !m.isFree);

  if (!state.isSettingsOpen) return null;

  return (
    <>
      {/* 배경 오버레이 */}
      <div
        className="fixed inset-0 z-40 bg-black/30 dark:bg-black/50 backdrop-blur-sm"
        onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
      />

      {/* 패널 */}
      <aside className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl flex flex-col animate-slide-in-right">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">설정</h2>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* 내용 */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-6">
          {/* API Key */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              OpenRouter API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                placeholder="sk-or-..."
                className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 pr-10 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              openrouter.ai에서 발급한 API 키를 입력하세요. 로컬에만 저장됩니다.
            </p>
          </div>

          {/* 모델 선택 */}
          {(['baseModel1', 'baseModel2', 'mergeModel'] as const).map((key, i) => {
            const label = key === 'baseModel1' ? '기본 모델 A' : key === 'baseModel2' ? '기본 모델 B' : '통합 모델';
            return (
              <div key={key} className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {label}
                </label>
                <select
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  <optgroup label="유료 모델">
                    {paidModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.provider})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="무료 모델 ⚠️ 품질 주의">
                    {freeModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.provider})
                      </option>
                    ))}
                  </optgroup>
                </select>
                {MODEL_OPTIONS.find((m) => m.id === form[key])?.isFree && (
                  <div className="flex items-start gap-1.5 text-xs text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-2 rounded-lg border border-yellow-200 dark:border-yellow-700">
                    <Info size={12} className="shrink-0 mt-0.5" />
                    무료 모델은 속도가 느리거나 품질이 낮을 수 있습니다.
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 하단 저장 */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleSave}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            저장
          </button>
        </div>
      </aside>
    </>
  );
}
