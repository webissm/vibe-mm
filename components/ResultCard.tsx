'use client';

import { Copy, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { PROVIDER_COLORS, MODEL_OPTIONS } from '@/utils/constants';
import { downloadTxt, removeKeywordsSection } from '@/utils/fileUtils';
import { dateToYYMMDD } from '@/utils/dateUtils';
import LoadingSpinner from './LoadingSpinner';
import type { ModelResult, FinalResult } from '@/types';

interface Props {
  result: ModelResult | FinalResult;
  label: 'A' | 'B' | 'C';
  inputDate: string;
  onRetry: () => void;
  onCopy: (msg: string) => void;
  onDownload: (msg: string) => void;
  isFinal?: boolean;
  animationDelay?: number;
}

const labelConfig = {
  A: { title: '모델 A 정리', bg: 'bg-blue-50 dark:bg-blue-950/20', border: 'border-blue-200 dark:border-blue-800' },
  B: { title: '모델 B 정리', bg: 'bg-purple-50 dark:bg-purple-950/20', border: 'border-purple-200 dark:border-purple-800' },
  C: { title: '통합 최종본', bg: 'bg-emerald-50 dark:bg-emerald-950/20', border: 'border-emerald-200 dark:border-emerald-800' },
};

export default function ResultCard({ result, label, inputDate, onRetry, onCopy, onDownload, isFinal, animationDelay = 0 }: Props) {
  const config = labelConfig[label];
  const provider = MODEL_OPTIONS.find((m) => m.id === result.modelId)?.provider ?? '';
  const badgeClass = PROVIDER_COLORS[provider] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  const displayContent = isFinal ? removeKeywordsSection(result.content) : result.content;
  const yymmdd = dateToYYMMDD(inputDate);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayContent);
    onCopy('클립보드에 복사되었습니다');
  };

  const handleDownload = () => {
    let filename: string;
    if (isFinal && result.status === 'success') {
      const final = result as FinalResult;
      filename = `${yymmdd}_${final.keywords[0]}_${final.keywords[1]}.txt`;
    } else {
      const alias = result.modelName.replace(/\s+/g, '').slice(0, 12);
      filename = `${yymmdd}_${alias}.txt`;
    }
    downloadTxt(displayContent, filename);
    onDownload('파일이 다운로드되었습니다');
  };

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border shadow-sm transition-all opacity-0',
        config.bg,
        config.border,
        'animate-fade-in'
      )}
      style={{ animationDelay: `${animationDelay}ms`, animationFillMode: 'forwards' }}
    >
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-2 p-4 pb-2">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {config.title}
            </span>
            {label === 'C' && (
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 rounded-full">
                통합
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium truncate text-gray-700 dark:text-gray-300">
              {result.modelName}
            </span>
            {provider && (
              <span className={cn('text-xs px-1.5 py-0.5 rounded-md font-medium', badgeClass)}>
                {provider}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {result.status === 'success' && (
            <>
              <button
                onClick={handleCopy}
                title="복사"
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
              >
                <Copy size={14} />
              </button>
              <button
                onClick={handleDownload}
                title="TXT 다운로드"
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
              >
                <Download size={14} />
              </button>
            </>
          )}
          {result.status !== 'loading' && (
            <button
              onClick={onRetry}
              title="다시 요청"
              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <RefreshCw size={14} />
            </button>
          )}
        </div>
      </div>

      {/* 메타 정보 */}
      {result.status === 'success' && (
        <div className="flex items-center gap-3 px-4 pb-2 text-xs text-gray-500 dark:text-gray-400">
          <span>{(result.latencyMs / 1000).toFixed(1)}초</span>
          {result.tokenUsage && (
            <span>
              토큰 {result.tokenUsage.total.toLocaleString()}
              <span className="opacity-60">
                {' '}(입력 {result.tokenUsage.prompt} / 출력 {result.tokenUsage.completion})
              </span>
            </span>
          )}
        </div>
      )}

      {/* 내용 */}
      <div className="flex-1 px-4 pb-4">
        {result.status === 'idle' && (
          <div className="h-32 flex items-center justify-center text-sm text-gray-400 dark:text-gray-500">
            결과가 여기에 표시됩니다
          </div>
        )}

        {result.status === 'loading' && (
          <div className="h-32 flex flex-col items-center justify-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <LoadingSpinner size="lg" className="text-gray-400" />
            <span>정리 중...</span>
          </div>
        )}

        {result.status === 'error' && (
          <div className="flex flex-col items-start gap-3 py-4">
            <div className="flex items-start gap-2 text-red-600 dark:text-red-400">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <p className="text-sm">{result.errorMessage ?? '오류가 발생했습니다.'}</p>
            </div>
            <button
              onClick={onRetry}
              className="text-xs px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors font-medium"
            >
              다시 시도
            </button>
          </div>
        )}

        {result.status === 'success' && (
          <div className="rounded-lg bg-white/70 dark:bg-gray-900/40 border border-black/5 dark:border-white/10 p-3">
            <pre className="text-sm leading-relaxed whitespace-pre-wrap break-words text-gray-800 dark:text-gray-200 font-sans">
              {displayContent}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
