import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { AnswerKeyModal } from "@/components/AnswerKeyModal";
import { CreditsModal } from "@/components/CreditsModal";
import { SettingsPanel } from "@/components/SettingsPanel";
import { TeacherControls } from "@/components/TeacherControls";
import { makeSfx, SettingsContext } from "@/context/SettingsContext";
import { useProgress } from "@/hooks/useProgress";
import { useSettings } from "@/hooks/useSettings";
import { LessonReveal } from "@/screens/LessonReveal";
import { QuizScreen } from "@/screens/QuizScreen";
import { ResultScreen } from "@/screens/ResultScreen";
import { VideoScreen } from "@/screens/VideoScreen";
import { WelcomeScreen } from "@/screens/WelcomeScreen";
import type { ScreenId } from "@/types";
import { playSound, unlockAudio } from "@/utils/sound";

export default function App() {
  const progress = useProgress();
  const { settings, toggleSound, toggleMotion, setPresentation } = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [answerKeyOpen, setAnswerKeyOpen] = useState(false);

  const { state, goto } = progress;
  const sfx = useMemo(() => makeSfx(settings.sound), [settings.sound]);
  const ctx = useMemo(() => ({ settings, sfx }), [settings, sfx]);

  // Luôn bắt đầu màn hình mới từ đầu trang.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.screen]);

  // Trình duyệt chỉ cho phát âm thanh sau thao tác đầu tiên của người dùng.
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true, capture: true });
    window.addEventListener("keydown", unlock, { once: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
  }, []);

  const handleToggleSound = () => {
    const next = !settings.sound;
    toggleSound();
    if (next) {
      unlockAudio();
      window.setTimeout(() => playSound("select"), 90);
    }
  };

  const go = (screen: ScreenId) => {
    setSettingsOpen(false);
    goto(screen);
  };

  const skipVideo = () => {
    sfx("whoosh");
    progress.markVideoDone();
    go("QUIZ");
  };

  let screen;
  switch (state.screen) {
    case "WELCOME":
      screen = (
        <WelcomeScreen
          onStart={() => go("VIDEO")}
          onResume={progress.hasSaved ? progress.resume : undefined}
        />
      );
      break;
    case "VIDEO":
      screen = (
        <VideoScreen
          onVideoEnded={progress.markVideoDone}
          onStartQuiz={() => go("QUIZ")}
          onSkip={skipVideo}
        />
      );
      break;
    case "QUIZ":
      screen = (
        <QuizScreen
          index={state.index}
          answers={state.answers}
          onAnswer={progress.answer}
          onNext={progress.next}
        />
      );
      break;
    case "RESULT":
      screen = (
        <ResultScreen
          answers={state.answers}
          score={progress.score}
          onRetry={progress.restartQuiz}
          onReveal={() => go("LESSON_REVEAL")}
        />
      );
      break;
    case "LESSON_REVEAL":
      screen = <LessonReveal onHome={() => go("WELCOME")} onOpenCredits={() => setCreditsOpen(true)} />;
      break;
  }

  return (
    <SettingsContext.Provider value={ctx}>
      <MotionConfig reducedMotion={settings.motion ? "user" : "always"}>
        <main className="relative min-h-dvh bg-forest">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={state.screen}
              initial={{ opacity: 0, y: 16, scale: 0.994 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.996 }}
              transition={{ duration: 0.38, ease: [0.22, 0.8, 0.28, 1] }}
            >
              {screen}
            </motion.div>
          </AnimatePresence>
        </main>

        <TeacherControls
          settingsOpen={settingsOpen}
          presentation={settings.presentation}
          sound={settings.sound}
          onToggleSound={handleToggleSound}
          onToggleSettings={() => setSettingsOpen((o) => !o)}
          onTogglePresentation={() => void setPresentation(!settings.presentation)}
          onOpenCredits={() => setCreditsOpen(true)}
        />

        <AnimatePresence>
          {settingsOpen && (
            <SettingsPanel
              settings={settings}
              screen={state.screen}
              onClose={() => setSettingsOpen(false)}
              onToggleSound={handleToggleSound}
              onToggleMotion={toggleMotion}
              onTogglePresentation={() => void setPresentation(!settings.presentation)}
              onSkipVideo={skipVideo}
              onRestartAll={() => {
                progress.resetAll();
                void setPresentation(false);
                setSettingsOpen(false);
              }}
              onShowAnswerKey={() => {
                setSettingsOpen(false);
                setAnswerKeyOpen(true);
              }}
              onGoto={go}
              onClearSaved={progress.clearSaved}
            />
          )}
          {creditsOpen && <CreditsModal key="credits" onClose={() => setCreditsOpen(false)} />}
          {answerKeyOpen && <AnswerKeyModal key="key" onClose={() => setAnswerKeyOpen(false)} />}
        </AnimatePresence>
      </MotionConfig>
    </SettingsContext.Provider>
  );
}
