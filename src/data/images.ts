/**
 * Tất cả ảnh được import từ src/assets để Vite tối ưu và nhúng sẵn vào bản build
 * (không phụ thuộc đường dẫn khi triển khai ở thư mục con của GitHub Pages).
 */
import earth from "@/assets/images/earth.webp";
import earthHero from "@/assets/images/earth-hero.webp";
import fennecFox from "@/assets/images/fennec-fox.webp";
import hotSpring from "@/assets/images/hot-spring.webp";
import hydrangea from "@/assets/images/hydrangea.webp";
import mountain from "@/assets/images/mountain.webp";
import penguins from "@/assets/images/penguins.webp";
import videoPoster from "@/assets/images/video-poster.webp";

export const images = {
  earth,
  earthHero,
  fennecFox,
  hotSpring,
  hydrangea,
  mountain,
  penguins,
  videoPoster,
} as const;

/** Thứ tự các cảnh xuất hiện trong màn hình công bố bài học */
export const revealSequence = [
  { src: hotSpring, alt: "Suối nước nóng nhiều màu sắc nhìn từ trên cao" },
  { src: penguins, alt: "Đàn chim cánh cụt trên băng tuyết Nam Cực" },
  { src: fennecFox, alt: "Cáo tai to nghỉ ngơi trên cát" },
  { src: hydrangea, alt: "Hoa cẩm tú cầu màu xanh và màu hồng" },
  { src: mountain, alt: "Sườn núi với rừng cây xanh và thảm thực vật thay đổi theo độ cao" },
] as const;
