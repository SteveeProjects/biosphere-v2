import { AnswerReview } from "@/components/AnswerReview";
import { Modal } from "@/components/Modal";
import { questions } from "@/data/questions";

export function AnswerKeyModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Bảng đáp án dành cho giáo viên" eyebrow="Chỉ hiển thị khi cần" onClose={onClose} wide>
      <p className="mb-5 rounded-xl bg-forest/60 px-4 py-3 text-leaf">
        Đáp án đúng: {questions.map((q) => `Câu ${q.order}: ${q.correct}`).join(" · ")}
      </p>
      <AnswerReview answers={[]} mode="teacher" />
    </Modal>
  );
}
