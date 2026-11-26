import { NpcDefinition } from '../types/game';

export const NPCS: Record<string, NpcDefinition> = {
  elder_eldrin: {
    id: 'elder_eldrin',
    name: 'Trưởng Lão Eldrin',
    title: 'Người Giữ Ký Ức Elyndra',
    role: 'elder',
    portraitUrl: '/src/assets/images/elder_portrait_1795684295600.jpg',
    greeting:
      'Ánh lam trên thanh kiếm của con... Ta đã chờ suốt nhiều thập kỷ để thấy dấu ấn của Kỷ Nguyên Ánh Sáng trỗi dậy một lần nữa.',
    loreLines: [
      'Bảy vương quốc của Elyndra từng hưng thịnh dưới ánh mặt trời, cho đến ngày Nhật Thực Vĩnh Hằng buông xuống và nuốt chửng mọi tinh tú.',
      'Hãy luôn cảnh giác trước Vệ Thần Cổ Đại trong Tàn Tích phía đông. Đừng quên né đòn đúng lúc bằng phím Shift và tích tụ năng lượng cho Nhật Thực Trảm (Q).',
    ],
    dialogueTopics: [
      {
        label: 'Hỏi về Nhật Thực Vĩnh Hằng',
        text: 'Hàng trăm năm trước, bảy vương quốc cùng rèn nên các cổ vật tinh tú để giữ cân bằng bầu trời. Khi lõi Nhật Thực bị nứt vỡ, bóng tối lan khắp Elyndra và đánh thức lũ quái vật tha hóa.',
      },
      {
        label: 'Hỏi về kho báu & cổ vật ẩn',
        text: 'Người xưa giấu nhiều rương báu ở góc rừng tây nam, phía sau khu làng và trong các gian phòng kín của Tàn Tích. Ba cổ vật quý giá nhất nằm rải rác trong Tàn Tích và Bắc Mật Thất Hầm Ngục.',
      },
      {
        label: 'Hỏi về Hầm Ngục Nhật Thực',
        text: 'Khi bước qua cổng Tàn Tích và tiến sâu về phía đông, con sẽ gặp Hầm Ngục Nhật Thực. Ngoài Đấu Trường trung tâm, hãy khám phá hai cánh Bắc và Nam để tìm Thánh Kiếm Tinh Tú cùng Lõi Hư Không.',
      },
    ],
  },
  blacksmith_kael: {
    id: 'blacksmith_kael',
    name: 'Thợ Rèn Kael',
    title: 'Bậc Thầy Lò Rèn Nguyệt Thiết',
    role: 'blacksmith',
    greeting:
      'Lửa lò rèn vẫn còn cháy! Mang cho ta Quặng Sắt, Tinh Thể Ma Thuật, Đá Mặt Trời hoặc Lõi Hư Không — ta có thể cường hóa trang bị lên tận +7 hoặc rèn hẳn vũ khí truyền thuyết.',
    loreLines: [
      'Mỗi lần cường hóa giúp trang bị đang mặc tăng thêm sức mạnh đáng kể. Từ +3 trở đi cần thêm Tinh Thể Ma Thuật, +5 cần Mảnh Đá Mặt Trời và +6/+7 cần Lõi Hư Không.',
    ],
    dialogueTopics: [
      {
        label: 'Bí quyết cường hóa +1 đến +7',
        text: 'Những cấp đầu chỉ cần Quặng Sắt và Vàng. Từ +3 trở lên ta cần Tinh Thể Ma Thuật để ổn định ma lực; đến +5 phải có Mảnh Đá Mặt Trời và +6/+7 cần Lõi Hư Không từ Hầm Ngục!',
      },
      {
        label: 'Nguồn gốc Trọng Kiếm Nhật Viêm',
        text: 'Chỉ cần ngươi tìm đủ Quặng Sắt, Mảnh Cổ Vật và Mảnh Đá Mặt Trời từ Hiệp Sĩ Bóng Đêm hay mỏ quặng trong Tàn Tích, ta có thể rèn trực tiếp Trọng Kiếm Nhật Viêm hoặc Pháp Bào Tinh Tú tại lò này.',
      },
      {
        label: 'Đánh giá về thanh kiếm của ngươi',
        text: 'Ánh lam trên lưỡi kiếm ngươi mang không phải thép phàm trần. Càng thu thập kinh nghiệm và phân bổ điểm tiềm năng (phím C), ngươi sẽ càng khai mở được toàn bộ uy lực của nó.',
      },
    ],
  },
  merchant_lyra: {
    id: 'merchant_lyra',
    name: 'Thương Nhân Lyra',
    title: 'Lữ Khách Chợ Đêm',
    role: 'merchant',
    greeting:
      'Chào nhà thám hiểm! Ta thu mua nguyên liệu từ rừng sâu, bán trang bị hiếm và có thể điều chế Linh Dược hoặc Tinh Chất Ánh Sao ngay tại quầy.',
    loreLines: [
      'Hãy chuẩn bị đủ Bình Máu và Bình Năng Lượng trước khi mở cổng Tàn Tích Cổ Đại. Ở đó có Bộ Xương Ma Pháp và Hiệp Sĩ Bóng Đêm rất nguy hiểm.',
    ],
    dialogueTopics: [
      {
        label: 'Hỏi về Thảo Mộc Ánh Sao & Giả Kim',
        text: 'Nếu tìm được Tinh Hoa Rừng Xanh và Thảo Mộc Ánh Sao ở các bụi cây phát sáng hoặc từ Sói Đầu Đàn Huyết Ám, hãy mở Cửa Hàng -> mục Điều Chế để ta nấu Linh Dược Hồi Sinh và Tinh Chất Ánh Sao cho bạn!',
      },
      {
        label: 'Tin đồn về kho báu ẩn quanh làng',
        text: 'Nghe các thương nhân cũ kể rằng sau rặng cây phía đông bắc ngôi làng và góc rừng tây nam đều có rương báu bị bỏ lại từ thời sơ tán. Đừng bỏ lỡ nếu bạn muốn trang bị tốt trước khi vào Tàn Tích!',
      },
      {
        label: 'Lời khuyên trước khi vào Hầm Ngục',
        text: 'Bên trong Hầm Ngục có Sát Thủ Hư Không di chuyển cực nhanh và tung đạn ma pháp bốn hướng. Hãy giữ phím Shift sẵn sàng và mang theo ít nhất vài bình Tinh Chất Ánh Sao!',
      },
    ],
  },
};
