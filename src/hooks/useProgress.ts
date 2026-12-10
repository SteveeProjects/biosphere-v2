import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { TOTAL_QUESTIONS } from "@/data/questions";
import type { OptionKey, ProgressState, ScreenId } from "@/types";
import { clearProgress, initialProgress, loadProgress, saveProgress } from "@/utils/storage";

type Action =
  | { type: "goto"; screen: ScreenId }
  | { type: "answer"; index: number; selected: OptionKey; correct: boolean }
  | { type: "next" }
  | { type: "videoDone" }
  | { type: "restartQuiz" }
  | { type: "resetAll" }
  | { type: "hydrate"; state: ProgressState };

function freshAnswers() {
  return Array.from({ length: TOTAL_QUESTIONS }, () => null) as ProgressState["answers"];
}

export function progressReducer(state: ProgressState, action: Action): ProgressState {
  switch (action.type) {
    case "goto":
      return state.screen === action.screen ? state : { ...state, screen: action.screen };
    case "answer": {
      // Mỗi câu chỉ được ghi nhận một lần — không thể ghi điểm lặp.
      if (action.index < 0 || action.index >= TOTAL_QUESTIONS) return state;
      if (state.answers[action.index]) return state;
      const answers = state.answers.slice();
      answers[action.index] = { selected: action.selected, correct: action.correct };
      return { ...state, answers };
    }
    case "next":
      if (state.index >= TOTAL_QUESTIONS - 1) return { ...state, screen: "RESULT" };
      return { ...state, index: state.index + 1 };
    case "videoDone":
      return state.videoDone ? state : { ...state, videoDone: true };
    case "restartQuiz":
      return { ...state, screen: "QUIZ", index: 0, answers: freshAnswers() };
    case "resetAll":
      return { ...initialProgress, answers: freshAnswers() };
    case "hydrate":
      return action.state;
  }
}

export function useProgress() {
  const [saved, setSaved] = useState<ProgressState | null>(() => loadProgress());
  const [state, dispatch] = useReducer(progressReducer, initialProgress);
  const initialRef = useRef(state);

  // Chỉ lưu khi trạng thái thực sự thay đổi (không ghi đè dữ liệu cũ lúc vừa mở trang).
  useEffect(() => {
    if (state !== initialRef.current) saveProgress(state);
  }, [state]);

  const hasSaved =
    !!saved &&
    (saved.screen !== "WELCOME" || saved.answers.some(Boolean) || saved.videoDone) &&
    state === initialRef.current;

  const score = state.answers.filter((a) => a?.correct).length;
  const answeredCount = state.answers.filter(Boolean).length;

  return {
    state,
    score,
    answeredCount,
    hasSaved,
    savedScreen: saved?.screen ?? null,
    goto: useCallback((screen: ScreenId) => dispatch({ type: "goto", screen }), []),
    answer: useCallback(
      (index: number, selected: OptionKey, correct: boolean) =>
        dispatch({ type: "answer", index, selected, correct }),
      [],
    ),
    next: useCallback(() => dispatch({ type: "next" }), []),
    markVideoDone: useCallback(() => dispatch({ type: "videoDone" }), []),
    restartQuiz: useCallback(() => dispatch({ type: "restartQuiz" }), []),
    resume: useCallback(() => {
      if (saved) dispatch({ type: "hydrate", state: saved });
    }, [saved]),
    resetAll: useCallback(() => {
      clearProgress();
      dispatch({ type: "resetAll" });
    }, []),
    clearSaved: useCallback(() => {
      clearProgress();
      setSaved(null);
    }, []),
  };
}

export type ProgressApi = ReturnType<typeof useProgress>;
