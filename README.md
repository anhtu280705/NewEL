# NewEL

Ứng dụng web học từ vựng tiếng Anh theo chủ đề kết hợp luyện đọc hiểu thực tế cho **cuộc sống** và **công việc** (trình độ B1–C1). Hoạt động offline-first bằng `localStorage` và hỗ trợ **đăng nhập & đồng bộ đám mây** qua Supabase.

---

## Tính năng chính

- **8 chủ đề trọng điểm hằng ngày (A2–B1) + Từ vựng cá nhân:**
  - **Cuộc sống hằng ngày (5 chủ đề):** Sinh hoạt & Nhà cửa, Ăn uống & Mua sắm, Sức khỏe & Cảm xúc, Đi lại & Du lịch, Gia đình, Bạn bè & Giao tiếp.
  - **Công việc cơ bản (3 chủ đề):** Công việc & Văn phòng, Tiền bạc & Chi tiêu, Công nghệ & Đời sống số.
  - **Bộ từ B1 Trọng tâm (14 chủ đề):** City, Countryside, Education, Environment, Food & Nutrition, Health, Hobby, Holiday, House, Job & Study, Learning Foreign Languages, Sports & Fitness, Technology, Travel & Transport (đã lọc trùng với 160 từ hằng ngày).
- **Flashcard SRS & Quiz thông minh:**
  - Hơn 600 từ vựng quen thuộc & B1 trọng tâm (IPA, nghĩa tiếng Việt dễ hiểu, ví dụ ngắn gọn gần gũi) + phát âm TTS (`en-US` / `en-GB`) + phím tắt (`Space`, `R`, `1`, `2`, `3`).
  - Ôn tập xen kẽ sau mỗi 10 từ, Speed Review 20 từ, thêm/nhập hàng loạt từ cá nhân.
- **Luyện Đọc hiểu gắn với từ vựng:**
  - 16 bài đọc ngắn, thực tế (*Tin nhắn, Email, Thông báo, Menu, Blog ngắn, Hướng dẫn...*).
  - Tự động tô sáng từ vựng trọng tâm ngay trong bài đọc — bấm vào từ để xem nhanh IPA, nghĩa tiếng Việt, nghe phát âm và lưu thẻ nhớ.
  - Bản dịch từng đoạn (bật/tắt) + câu hỏi trắc nghiệm 4 lựa chọn có giải thích chi tiết.
- **Giao diện Graphite & Deep Cobalt (Sáng / Tối) & Đồng bộ Cloud:**
  - Lưu trạng thái dữ liệu vào bảng `newel_progress` trên Supabase (bảo mật RLS theo từng tài khoản).

---

## Cài đặt & Khởi chạy

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

---

## Cấu hình Supabase

1. Tạo `.env` (hoặc cấu hình biến môi trường trên Vercel):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
2. Chạy đoạn SQL khởi tạo bảng `public.newel_progress` và chính sách RLS (có sẵn trong hộp thoại **Đăng nhập / Đồng bộ** của ứng dụng).
