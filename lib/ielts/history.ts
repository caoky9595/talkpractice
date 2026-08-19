"use client";

import { IeltsScoringResult, IeltsCriterionKey, IELTS_CRITERION_KEYS } from "@/lib/ielts/schemas";

const HISTORY_KEY = "ielts-history";
const MAX_HISTORY_ENTRIES = 10;

export interface IeltsHistoryEntry {
  completedAt: number;
  overallBand: number;
  criteria: Record<IeltsCriterionKey, number>;
}

export function loadIeltsHistory(): IeltsHistoryEntry[] {
  const raw = localStorage.getItem(HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendIeltsHistory(scoring: IeltsScoringResult, completedAt: number) {
  const history = loadIeltsHistory();
  const entry: IeltsHistoryEntry = {
    completedAt,
    overallBand: scoring.overall_band,
    criteria: {
      fluency_and_coherence: scoring.criteria.fluency_and_coherence.band,
      lexical_resource: scoring.criteria.lexical_resource.band,
      grammatical_range_and_accuracy: scoring.criteria.grammatical_range_and_accuracy.band,
      pronunciation: scoring.criteria.pronunciation.band,
    },
  };
  const updated = [...history, entry].slice(-MAX_HISTORY_ENTRIES);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function getRecentAverageBand(history: IeltsHistoryEntry[]): number | null {
  if (history.length === 0) return null;
  const sum = history.reduce((acc, e) => acc + e.overallBand, 0);
  return Math.round((sum / history.length) * 2) / 2;
}

export function getWeakestCriterion(history: IeltsHistoryEntry[]): IeltsCriterionKey | null {
  if (history.length === 0) return null;

  let weakest: IeltsCriterionKey = IELTS_CRITERION_KEYS[0];
  let lowestAverage = Infinity;

  for (const key of IELTS_CRITERION_KEYS) {
    const sum = history.reduce((acc, e) => acc + e.criteria[key], 0);
    const average = sum / history.length;
    if (average < lowestAverage) {
      lowestAverage = average;
      weakest = key;
    }
  }

  return weakest;
}
