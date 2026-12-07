import { VocabTopic, VocabWord } from '../types';
import { VOCAB_PACK_1 } from './vocab/pack1';
import { VOCAB_PACK_2 } from './vocab/pack2';
import { VOCAB_PACK_3 } from './vocab/pack3';
import { VOCAB_PACK_4 } from './vocab/pack4';
import { VOCAB_PACK_5 } from './vocab/pack5';
import { VOCAB_PACK_6 } from './vocab/pack6';
import { VOCAB_PACK_7 } from './vocab/pack7';

export const VOCAB_TOPICS: VocabTopic[] = [
  // ===== Cuộc sống =====
  {
    id: 'health',
    title: 'Health & Medical Information',
    titleVi: 'Sức khỏe & Thông tin y tế',
    description: 'Đọc hiểu đơn thuốc, tờ hướng dẫn sử dụng, thông báo bệnh viện và bảo hiểm y tế.',
    iconName: 'HeartPulse',
    color: 'rose',
    group: 'life',
  },
  {
    id: 'money',
    title: 'Personal Finance & Banking',
    titleVi: 'Tài chính cá nhân & Ngân hàng',
    description: 'Sao kê, lãi suất, khoản vay, thẻ tín dụng và các loại phí giao dịch.',
    iconName: 'Wallet',
    color: 'lime',
    group: 'life',
  },
  {
    id: 'housing',
    title: 'Housing, Rentals & Utilities',
    titleVi: 'Nhà ở, Thuê nhà & Tiện ích',
    description: 'Hợp đồng thuê nhà, tiền đặt cọc, hóa đơn điện nước và nội quy chung cư.',
    iconName: 'Home',
    color: 'violet',
    group: 'life',
  },
  {
    id: 'consumer',
    title: 'Shopping & Consumer Rights',
    titleVi: 'Mua sắm & Quyền lợi tiêu dùng',
    description: 'Bảo hành, đổi trả, hoàn tiền, khuyến mãi và điều khoản mua hàng.',
    iconName: 'ShoppingBag',
    color: 'orange',
    group: 'life',
  },
  {
    id: 'news',
    title: 'News & Current Affairs',
    titleVi: 'Tin tức & Thời sự',
    description: 'Từ vựng hay gặp khi đọc báo: kinh tế – xã hội, chính sách, số liệu thống kê.',
    iconName: 'Newspaper',
    color: 'slate',
    group: 'life',
  },
  {
    id: 'travel',
    title: 'Travel & Public Services',
    titleVi: 'Du lịch & Dịch vụ công',
    description: 'Vé, lịch trình, thủ tục sân bay, visa và giấy tờ hành chính.',
    iconName: 'Plane',
    color: 'teal',
    group: 'life',
  },
  {
    id: 'digital',
    title: 'Digital Life & Online Safety',
    titleVi: 'Đời sống số & An toàn trực tuyến',
    description: 'Điều khoản sử dụng, quyền riêng tư, cảnh báo lừa đảo và bảo mật tài khoản.',
    iconName: 'ShieldCheck',
    color: 'sky',
    group: 'life',
  },
  // ===== Công việc =====
  {
    id: 'office',
    title: 'Workplace Communication',
    titleVi: 'Giao tiếp công sở',
    description: 'Email, memo, thông báo nội bộ — đọc nhanh và nắm đúng yêu cầu công việc.',
    iconName: 'Mail',
    color: 'indigo',
    group: 'work',
  },
  {
    id: 'meetings',
    title: 'Meetings & Project Management',
    titleVi: 'Họp & Quản lý dự án',
    description: 'Chương trình họp, biên bản, hạn chót, mốc dự án và phân công nhiệm vụ.',
    iconName: 'CalendarCheck',
    color: 'amber',
    group: 'work',
  },
  {
    id: 'hr',
    title: 'Recruitment, HR & Contracts',
    titleVi: 'Tuyển dụng, Nhân sự & Hợp đồng',
    description: 'Tin tuyển dụng, phúc lợi, thử việc, đánh giá hiệu suất và hợp đồng lao động.',
    iconName: 'Users',
    color: 'fuchsia',
    group: 'work',
  },
  {
    id: 'business',
    title: 'Business, Sales & Marketing',
    titleVi: 'Kinh doanh, Bán hàng & Marketing',
    description: 'Thị trường, đối thủ cạnh tranh, chiến dịch, thương hiệu và doanh số.',
    iconName: 'TrendingUp',
    color: 'emerald',
    group: 'work',
  },
  {
    id: 'reports',
    title: 'Reports, Data & Corporate Finance',
    titleVi: 'Báo cáo, Số liệu & Tài chính DN',
    description: 'Doanh thu, lợi nhuận, ngân sách, xu hướng tăng giảm và dự báo.',
    iconName: 'BarChart3',
    color: 'cyan',
    group: 'work',
  },
  {
    id: 'customer',
    title: 'Customer Service & Negotiation',
    titleVi: 'Chăm sóc khách hàng & Đàm phán',
    description: 'Xử lý khiếu nại, báo giá, chiết khấu, nhượng bộ và đi đến thỏa thuận.',
    iconName: 'Headset',
    color: 'pink',
    group: 'work',
  },
  {
    id: 'policy',
    title: 'Policies, Legal & Compliance',
    titleVi: 'Chính sách, Pháp lý & Tuân thủ',
    description: 'Quy định, điều khoản, bảo mật dữ liệu, trách nhiệm pháp lý và an toàn lao động.',
    iconName: 'Scale',
    color: 'red',
    group: 'work',
  },
];

export const DEFAULT_VOCAB_WORDS: VocabWord[] = [
  ...VOCAB_PACK_1,
  ...VOCAB_PACK_2,
  ...VOCAB_PACK_3,
  ...VOCAB_PACK_4,
  ...VOCAB_PACK_5,
  ...VOCAB_PACK_6,
  ...VOCAB_PACK_7,
];
