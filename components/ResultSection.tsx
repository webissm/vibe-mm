'use client';

import { useAppContext } from '@/context/AppContext';
import { MODEL_OPTIONS } from '@/utils/constants';
import ResultCard from './ResultCard';
import type { FinalResult, ModelResult } from '@/types';

interface Props {
  onRetryBase1: () => void;
  onRetryBase2: () => void;
  onRetryFinal: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function ResultSection({ onRetryBase1, onRetryBase2, onRetryFinal, onToast }: Props) {
  const { state } = useAppContext();
  const { baseResult1, baseResult2, finalResult, inputDate, settings } = state;

  const mergeModelName = MODEL_OPTIONS.find((m) => m.id === settings.mergeModel)?.name ?? settings.mergeModel;

  const emptyFinal: ModelResult = {
    modelId: settings.mergeModel,
    modelName: mergeModelName,
    content: '',
    latencyMs: 0,
    status: 'idle',
  };

  const finalForCard: ModelResult | FinalResult = finalResult ?? emptyFinal;

  const hasAnyResult =
    baseResult1.status !== 'idle' ||
    baseResult2.status !== 'idle' ||
    finalResult !== null;

  if (!hasAnyResult) return null;

  return (
    <section className="w-full max-w-7xl mx-auto px-4 pb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ResultCard
          result={baseResult1}
          label="A"
          inputDate={inputDate}
          onRetry={onRetryBase1}
          onCopy={(msg) => onToast(msg, 'success')}
          onDownload={(msg) => onToast(msg, 'success')}
          animationDelay={0}
        />
        <ResultCard
          result={baseResult2}
          label="B"
          inputDate={inputDate}
          onRetry={onRetryBase2}
          onCopy={(msg) => onToast(msg, 'success')}
          onDownload={(msg) => onToast(msg, 'success')}
          animationDelay={100}
        />
        <div className="md:col-span-2">
          <ResultCard
            result={finalForCard}
            label="C"
            inputDate={inputDate}
            onRetry={onRetryFinal}
            onCopy={(msg) => onToast(msg, 'success')}
            onDownload={(msg) => onToast(msg, 'success')}
            isFinal
            animationDelay={200}
          />
        </div>
      </div>
    </section>
  );
}
