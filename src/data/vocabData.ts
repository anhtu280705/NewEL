import { VocabTopic, VocabWord } from '../types';
import { VOCAB_PACK_1 } from './vocab/pack1';
import { VOCAB_PACK_2 } from './vocab/pack2';
import { VOCAB_PACK_3 } from './vocab/pack3';
import { VOCAB_PACK_4 } from './vocab/pack4';

export const VOCAB_TOPICS: VocabTopic[] = [
  // ===== Cuộc sống hằng ngày (5 chủ đề ưu tiên) =====
  {
    id: 'daily',
    title: 'Daily Life & Home',
    titleVi: 'Sinh hoạt & Nhà cửa',
    description: 'Những từ gặp mỗi ngày ở nhà: lịch trình, việc nhà, đồ dùng, thuê phòng và hóa đơn.',
    iconName: 'Home',
    color: 'violet',
    group: 'life',
  },
  {
    id: 'food-shop',
    title: 'Food & Shopping',
    titleVi: 'Ăn uống & Mua sắm',
    description: 'Đi chợ, siêu thị, đặt đồ ăn, thực đơn, giảm giá, hóa đơn và đổi trả hàng.',
    iconName: 'ShoppingBag',
    color: 'orange',
    group: 'life',
  },
  {
    id: 'health',
    title: 'Health & Feelings',
    titleVi: 'Sức khỏe & Cảm xúc',
    description: 'Triệu chứng thường gặp, hẹn khám, mua thuốc, giấc ngủ, căng thẳng và cảm xúc.',
    iconName: 'HeartPulse',
    color: 'rose',
    group: 'life',
  },
  {
    id: 'travel',
    title: 'Travel & Getting Around',
    titleVi: 'Đi lại & Du lịch',
    description: 'Đặt vé, sân bay, hành lý, chỉ đường, trễ chuyến, khách sạn và phương tiện công cộng.',
    iconName: 'Plane',
    color: 'teal',
    group: 'life',
  },
  {
    id: 'social',
    title: 'People & Social Life',
    titleVi: 'Gia đình, Bạn bè & Giao tiếp',
    description: 'Trò chuyện hằng ngày, mời hẹn, lời khuyên, tính cách và tin nhắn hỏi thăm.',
    iconName: 'Users',
    color: 'pink',
    group: 'life',
  },
  // ===== Công việc cơ bản (3 chủ đề thiết yếu) =====
  {
    id: 'work',
    title: 'Work & Office Basics',
    titleVi: 'Công việc & Văn phòng',
    description: 'Email cơ bản, đồng nghiệp, cuộc họp, hạn chót, lịch làm việc và phản hồi.',
    iconName: 'Briefcase',
    color: 'indigo',
    group: 'work',
  },
  {
    id: 'money',
    title: 'Money & Spending',
    titleVi: 'Tiền bạc & Chi tiêu',
    description: 'Tài khoản ngân hàng, lương, ngân sách, tiết kiệm, chuyển khoản và phí giao dịch.',
    iconName: 'Wallet',
    color: 'lime',
    group: 'work',
  },
  {
    id: 'tech',
    title: 'Tech & Internet',
    titleVi: 'Công nghệ & Đời sống số',
    description: 'Mật khẩu, cập nhật, thông báo, quyền riêng tư, tệp đính kèm và tránh lừa đảo.',
    iconName: 'Cpu',
    color: 'sky',
    group: 'work',
  },
];

export const DEFAULT_VOCAB_WORDS: VocabWord[] = [
  ...VOCAB_PACK_1,
  ...VOCAB_PACK_2,
  ...VOCAB_PACK_3,
  ...VOCAB_PACK_4,
];
