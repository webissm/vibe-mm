'use client';

import { X, Trash2, Clock } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import type { HistoryItem } from '@/types';

interface Props {
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function HistoryPanel({ onToast }: Props) {
  const { state, dispatch } = useAppContext();

  const handleRestore = (item: HistoryItem) => {
    dispatch({ type: 'RESTORE_HISTORY_ITEM', payload: item });
    onToast('히스토리를 불러왔습니다', 'info');
  };

  const handleRemove = (id: string) => {
    dispatch({ type: 'REMOVE_HISTORY_ITEM', payload: id });
  };

  const handleClearAll = () => {
    dispatch({ type: 'CLEAR_HISTORY' });
    onToast('히스토리가 모두 삭제되었습니다', 'info');
  };

  if (!state.isHistoryOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 dark:bg-black/50 backdrop-blur-sm"
        onClick={() => dispatch({ type: 'TOGGLE_HISTORY' })}
      />

      <aside className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            히스토리
            <span className="ml-2 text-sm font-normal text-gray-400">({state.history.length}개)</span>
          </h2>
          <div className="flex items-center gap-1">
            {state.history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs px-2.5 py-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
              >
                전체 삭제
              </button>
            )}
            <button
              onClick={() => dispatch({ type: 'TOGGLE_HISTORY' })}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
          {state.history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-400 dark:text-gray-500">
              <Clock size={32} className="opacity-30" />
              <p className="text-sm">저장된 히스토리가 없습니다</p>
            </div>
          ) : (
            state.history.map((item) => (
              <div
                key={item.id}
                className="group relative flex flex-col gap-1 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-3 cursor-pointer hover:border-blue-300 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all"
                onClick={() => handleRestore(item)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {item.formattedDate}
                    </span>
                    {item.finalResult?.keywords && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.finalResult.keywords.map((kw, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="text-xs text-gray-400 dark:text-gray-500 truncate">
                      {item.inputText.slice(0, 60)}...
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(item.id);
                    }}
                    className="shrink-0 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                  <span>{new Date(item.timestamp).toLocaleString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</span>
                  <span>·</span>
                  <span>{item.baseResult1.modelName}</span>
                  <span>+</span>
                  <span>{item.baseResult2.modelName}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
