interface BackdropProps {
  src: string;
  position?: string;
  /** Hiệu ứng zoom chậm rất nhẹ */
  zoom?: boolean;
  /** Độ tối của lớp phủ, 0–1 */
  dim?: number;
  /** Màu nhấn pha vào lớp phủ (tuỳ môi trường của từng câu hỏi) */
  tint?: string;
}

/** Ảnh nền toàn khung với lớp phủ tối để chữ luôn dễ đọc. */
export function Backdrop({ src, position = "50% 50%", zoom = true, dim = 0.55, tint }: BackdropProps) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-forest" aria-hidden>
      <img
        src={src}
        alt=""
        decoding="async"
        className={`h-full w-full object-cover ${zoom ? "kenburns" : ""}`}
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0" style={{ background: `rgba(11,25,21,${dim})` }} />
      {tint && (
        <div
          className="absolute inset-0 mix-blend-soft-light"
          style={{ background: `radial-gradient(80% 70% at 20% 100%, ${tint}55, transparent 70%)` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/30 to-forest/60" />
    </div>
  );
}
