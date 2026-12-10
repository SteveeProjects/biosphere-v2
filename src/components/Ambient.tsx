import type { CSSProperties } from "react";

interface MotesProps {
  count?: number;
  className?: string;
}

function makeMotes(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 2 + Math.random() * 4,
    duration: 13 + Math.random() * 16,
    delay: Math.random() * 22,
    drift: (Math.random() - 0.5) * 150,
    opacity: 0.2 + Math.random() * 0.45,
    tint: Math.random() > 0.78 ? "#E8C987" : Math.random() > 0.5 ? "#BCE8A5" : "#F4F7F2",
  }));
}

const MOTES = makeMotes(20);

/** Bụi sáng li ti bay lên rất chậm — tạo chiều sâu cho nền. */
export function Motes({ count = MOTES.length, className = "" }: MotesProps) {
  return (
    <div className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden ${className}`} aria-hidden>
      {MOTES.slice(0, count).map((m) => (
        <span
          key={m.id}
          className="mote"
          style={
            {
              left: `${m.left}%`,
              width: m.size,
              height: m.size,
              color: m.tint,
              backgroundColor: "currentColor",
              animationDuration: `${m.duration}s`,
              animationDelay: `-${m.delay}s`,
              opacity: m.opacity,
              "--drift": `${m.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

interface AuroraProps {
  accent?: string;
  className?: string;
}

/** Hai – ba quầng sáng màu chuyển động rất chậm phía sau nội dung. */
export function Aurora({ accent = "#BCE8A5", className = "" }: AuroraProps) {
  return (
    <div className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`} aria-hidden>
      <span
        className="aurora-blob"
        style={{
          width: "44vmax",
          height: "44vmax",
          left: "-12%",
          top: "-18%",
          background: `radial-gradient(circle, ${accent}66 0%, ${accent}1a 45%, transparent 70%)`,
          animationDelay: "-5s",
        }}
      />
      <span
        className="aurora-blob"
        style={{
          width: "38vmax",
          height: "38vmax",
          right: "-14%",
          top: "22%",
          background: "radial-gradient(circle, #5FD0C055 0%, #5FD0C012 48%, transparent 72%)",
          animationDelay: "-13s",
        }}
      />
      <span
        className="aurora-blob"
        style={{
          width: "34vmax",
          height: "34vmax",
          left: "28%",
          bottom: "-24%",
          background: "radial-gradient(circle, #BCE8A555 0%, #BCE8A510 50%, transparent 72%)",
          animationDelay: "-9s",
        }}
      />
    </div>
  );
}
