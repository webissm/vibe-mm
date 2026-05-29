'use client';

import { Settings, History, Sun, Moon, RefreshCw } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';

interface Props {
  isProcessing: boolean;
  onResetAll: () => void;
}

export default function Header({ isProcessing, onResetAll }: Props) {
  const { state, dispatch, toggleTheme } = useAppContext();
  const { settings, baseResult1, baseResult2, finalResult } = state;
  const hasResults =
    baseResult1.status !== 'idle' || baseResult2.status !== 'idle' || finalResult !== null;

  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
      <div className="w-full max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* 좌측: 타이틀 */}
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            학습 일지 정리기
          </span>
          {settings.apiKey && (
            <span className="hidden sm:inline-flex text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-medium">
              API 연결됨
            </span>
          )}
        </div>

        {/* 우측: 액션 */}
        <div className="flex items-center gap-1">
          {hasResults && !isProcessing && (
            <button
              onClick={onResetAll}
              title="전체 다시 생성"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <RefreshCw size={13} />
              <span className="hidden sm:inline">다시 생성</span>
            </button>
          )}
          <button
            onClick={toggleTheme}
            title={settings.theme === 'dark' ? '라이트 모드' : '다크 모드'}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_HISTORY' })}
            title="히스토리"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <History size={17} />
          </button>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
            title="설정"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
          >
            <Settings size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
