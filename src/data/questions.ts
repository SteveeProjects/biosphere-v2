import { images } from "@/data/images";
import type { Question } from "@/types";

/**
 * NGÂN HÀNG 5 CÂU HỎI CHÍNH THỨC — đáp án đúng lần lượt: B, C, A, D, B.
 * Không thay đổi nội dung hoặc đáp án nếu chưa có sự đồng ý của giáo viên.
 */
export const questions: Question[] = [
  {
    id: "q1",
    order: 1,
    skill: "Quan sát",
    scene: "Suối nước nóng & Nam Cực",
    prompt:
      "Video cho thấy sự sống xuất hiện cả ở suối nước nóng và vùng băng tuyết. Điều đó gợi cho em suy nghĩ gì?",
    options: [
      { key: "A", text: "Mọi sinh vật đều sống tốt trong môi trường nóng." },
      { key: "B", text: "Một số sinh vật có thể sống ở những nơi con người khó chịu đựng." },
      { key: "C", text: "Nơi càng lạnh thì càng có nhiều sinh vật." },
      { key: "D", text: "Tất cả sinh vật đều cần điều kiện sống giống nhau." },
    ],
    correct: "B",
    feedback: "Sự sống có thể xuất hiện ở cả những nơi tưởng chừng rất khó tồn tại.",
    image: {
      src: images.hotSpring,
      alt: "Suối nước nóng với những dải màu cam, đỏ và xanh ngọc do thảm vi sinh vật tạo nên",
      position: "50% 40%",
    },
    accent: "#E58F5B",
  },
  {
    id: "q2",
    order: 2,
    skill: "Suy luận",
    scene: "Nam Cực",
    prompt:
      "Trong video, chim cánh cụt đứng sát nhau giữa gió tuyết. Theo em, hành động này có ích lợi gì?",
    options: [
      { key: "A", text: "Giúp chúng tìm thức ăn nhanh hơn." },
      { key: "B", text: "Giúp chúng quan sát được xa hơn." },
      { key: "C", text: "Giúp chúng giữ ấm và hạn chế ảnh hưởng của gió lạnh." },
      { key: "D", text: "Giúp chúng di chuyển nhanh hơn trên băng." },
    ],
    correct: "C",
    feedback:
      "Đứng sát nhau giúp chim cánh cụt hạn chế mất nhiệt, tương tự khi con người quây quần trong thời tiết lạnh.",
    image: {
      src: images.penguins,
      alt: "Nhóm chim cánh cụt hoàng đế đứng sát nhau trên nền tuyết trắng",
      position: "50% 50%",
    },
    accent: "#7EC4E8",
  },
  {
    id: "q3",
    order: 3,
    skill: "Liên hệ thực tế",
    scene: "Sa mạc lúc hoàng hôn",
    prompt:
      "Những con cáo tai to trong video bắt đầu rời hang khi Mặt Trời dần khuất. Theo em, vì sao thời điểm này có thể thuận lợi hơn để chúng kiếm ăn?",
    options: [
      { key: "A", text: "Nhiệt độ thường dịu hơn so với ban ngày." },
      { key: "B", text: "Sa mạc không còn cát vào ban đêm." },
      { key: "C", text: "Mọi loài động vật khác đều biến mất." },
      { key: "D", text: "Ban đêm luôn có nhiều nước trên mặt đất." },
    ],
    correct: "A",
    feedback: "Thời điểm mát hơn có thể giúp động vật tránh được sức nóng khắc nghiệt ban ngày.",
    image: {
      src: images.fennecFox,
      alt: "Cáo tai to với đôi tai rất lớn nằm nghỉ trên nền cát khô",
      position: "50% 45%",
    },
    accent: "#E3B561",
  },
  {
    id: "q4",
    order: 4,
    skill: "Tư duy thực nghiệm",
    scene: "Hoa cẩm tú cầu",
    prompt:
      "Nếu muốn tìm hiểu đất trồng có ảnh hưởng đến màu hoa cẩm tú cầu hay không, em nên thực hiện cách nào?",
    options: [
      { key: "A", text: "Trồng hai giống hoa khác nhau trên cùng một loại đất." },
      { key: "B", text: "Thay đổi đồng thời đất, lượng nước và ánh sáng." },
      { key: "C", text: "Chỉ quan sát hoa tại một cửa hàng." },
      {
        key: "D",
        text: "Trồng cùng một giống hoa trên hai loại đất, giữ các điều kiện chăm sóc tương đương.",
      },
    ],
    correct: "D",
    feedback:
      "Giữ các điều kiện khác tương đương sẽ giúp chúng ta dễ nhận biết ảnh hưởng của đất trồng.",
    image: {
      src: images.hydrangea,
      alt: "Hai cụm hoa cẩm tú cầu, một cụm màu xanh lam nhạt và một cụm màu hồng đậm",
      position: "50% 40%",
    },
    accent: "#E58AA0",
  },
  {
    id: "q5",
    order: 5,
    skill: "Khám phá",
    scene: "Núi theo độ cao",
    prompt:
      "Nếu muốn tìm hiểu vì sao cây cối thay đổi từ chân núi lên vùng núi cao, em nên làm gì?",
    options: [
      { key: "A", text: "Chỉ quan sát cây ở chân núi." },
      {
        key: "B",
        text: "Quan sát và so sánh cây cối, điều kiện tự nhiên ở nhiều độ cao khác nhau.",
      },
      { key: "C", text: "Chỉ chụp ảnh trên đỉnh núi." },
      { key: "D", text: "Đếm số cây tại một vị trí bất kỳ." },
    ],
    correct: "B",
    feedback:
      "So sánh nhiều vị trí giúp chúng ta phát hiện những thay đổi và đặt ra câu hỏi về nguyên nhân.",
    image: {
      src: images.mountain,
      alt: "Sườn núi phủ rừng xanh ở phía dưới, cây cối thưa dần về phía trên và những dãy núi xa mờ",
      position: "50% 55%",
    },
    accent: "#8FD08A",
  },
];

export const TOTAL_QUESTIONS = questions.length;
