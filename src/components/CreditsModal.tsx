import { lesson } from "@/config/lesson";
import { Modal } from "@/components/Modal";

interface CreditsModalProps {
  onClose: () => void;
}

function Field({ label, value }: { label: string; value?: string }) {
  const filled = !!value && value.trim().length > 0;
  return (
    <div className="grid gap-1 border-b border-line py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold uppercase tracking-wider text-mist">{label}</dt>
      <dd className={filled ? "text-ivory" : "text-mist/70 italic"}>
        {filled ? value : "Chưa cập nhật"}
      </dd>
    </div>
  );
}

export function CreditsModal({ onClose }: CreditsModalProps) {
  const c = lesson.credits;
  const members = c.members.filter((m) => m.trim());
  const images = c.imageSources.filter((m) => m.trim());

  return (
    <Modal title="Thông tin thực hiện" eyebrow="Học liệu khởi động" onClose={onClose}>
      <dl>
        <Field label="Trường" value={c.school} />
        <Field label="Môn" value={c.subject} />
        <Field label="Lớp" value={c.grade} />
        <Field label="Bài học" value={c.lesson} />
        <Field label="Giáo viên hướng dẫn" value={c.teacher} />
        <Field label="Nhóm thực hiện" value={c.groupName} />
        <div className="grid gap-1 border-b border-line py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="text-sm font-semibold uppercase tracking-wider text-mist">Thành viên</dt>
          <dd>
            {members.length > 0 ? (
              <ul className="space-y-1">
                {members.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            ) : (
              <span className="italic text-mist/70">Chưa cập nhật</span>
            )}
          </dd>
        </div>
        <div className="grid gap-1 border-b border-line py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="text-sm font-semibold uppercase tracking-wider text-mist">Nguồn hình ảnh</dt>
          <dd>
            {images.length > 0 ? (
              <ul className="space-y-1 text-sm leading-relaxed text-ivory/90">
                {images.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            ) : (
              <span className="italic text-mist/70">Chưa cập nhật</span>
            )}
          </dd>
        </div>
        <Field label="Nguồn video" value={c.videoSource} />
      </dl>
      <p className="mt-4 text-sm text-mist">
        Chỉnh sửa các thông tin này trong tệp <code className="text-leaf">src/config/lesson.ts</code>.
      </p>
    </Modal>
  );
}
