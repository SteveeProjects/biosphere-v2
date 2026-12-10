import { Check, Compass, Minus } from "lucide-react";
import { questions } from "@/data/questions";
import type { AnswerRecord } from "@/types";

interface AnswerReviewProps {
  answers: (AnswerRecord | null)[];
  /** teacher: chỉ hiển thị đáp án đúng và phản hồi; student: so sánh với lựa chọn của học sinh */
  mode: "teacher" | "student";
}

export function AnswerReview({ answers, mode }: AnswerReviewProps) {
  return (
    <ol className="space-y-5">
      {questions.map((q, i) => {
        const record = answers[i];
        const correctOption = q.options.find((o) => o.key === q.correct);
        return (
          <li key={q.id} className="border-l-2 pl-4" style={{ borderColor: q.accent }}>
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: q.accent }}>
              Câu {q.order} · {q.skill}
              {mode === "teacher" && <span className="ml-2 text-mist">· Đáp án đúng: {q.correct}</span>}
            </p>
            <p className="mt-1 text-base font-semibold leading-snug sm:text-lg">{q.prompt}</p>

            {mode === "teacher" ? (
              <p className="mt-2 flex gap-2 text-leaf">
                <Check size={20} className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  <strong>{q.correct}.</strong> {correctOption?.text}
                </span>
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {q.options.map((o) => {
                  const isCorrect = o.key === q.correct;
                  const isChosen = record?.selected === o.key;
                  return (
                    <li
                      key={o.key}
                      className={`flex gap-2 rounded-lg px-3 py-2 text-sm sm:text-base ${
                        isCorrect
                          ? "bg-leaf/15 text-ivory"
                          : isChosen
                            ? "bg-sand/15 text-ivory"
                            : "text-mist"
                      }`}
                    >
                      <span className="mt-0.5 shrink-0" aria-hidden>
                        {isCorrect ? (
                          <Check size={18} className="text-leaf" />
                        ) : isChosen ? (
                          <Compass size={18} className="text-sand" />
                        ) : (
                          <Minus size={18} className="opacity-40" />
                        )}
                      </span>
                      <span>
                        <strong>{o.key}.</strong> {o.text}
                        {isCorrect && <span className="ml-2 font-semibold text-leaf">(Đáp án đúng)</span>}
                        {isChosen && !isCorrect && (
                          <span className="ml-2 font-semibold text-sand">(Em đã chọn)</span>
                        )}
                        {isChosen && isCorrect && (
                          <span className="ml-2 font-semibold text-leaf">(Em đã chọn)</span>
                        )}
                      </span>
                    </li>
                  );
                })}
                {!record && <li className="px-3 text-sm italic text-mist">Câu này chưa được thực hiện.</li>}
              </ul>
            )}
            <p className="mt-2 text-sm leading-relaxed text-mist sm:text-base">{q.feedback}</p>
          </li>
        );
      })}
    </ol>
  );
}
