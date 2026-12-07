# NewEL

Ứng dụng web học từ vựng tiếng Anh theo chủ đề kết hợp luyện đọc hiểu thực tế cho **cuộc sống** và **công việc** (trình độ B1–C1). Hoạt động offline-first bằng `localStorage` và hỗ trợ **đăng nhập & đồng bộ đám mây** qua Supabase.

---

## Tính năng chính

- **14 chủ đề thực tế (Cuộc sống & Công việc) + Từ vựng cá nhân:**
  - **Cuộc sống (7 chủ đề):** Sức khỏe & Y tế, Tài chính cá nhân & Ngân hàng, Nhà ở & Thuê nhà, Mua sắm & Quyền lợi tiêu dùng, Tin tức & Thời sự, Du lịch & Dịch vụ công, Đời sống số & An toàn trực tuyến.
  - **Công việc (7 chủ đề):** Giao tiếp công sở, Họp & Quản lý dự án, Tuyển dụng & Hợp đồng, Kinh doanh & Marketing, Báo cáo & Tài chính DN, Chăm sóc khách hàng & Đàm phán, Chính sách & Pháp lý.
- **Flashcard SRS & Quiz thông minh:**
  - Flashcard lật 2 mặt (IPA, nghĩa tiếng Việt, ví dụ ngữ cảnh thực tế, collocations) + phát âm TTS (`en-US` / `en-GB`) + phím tắt (`Space`, `R`, `1`, `2`, `3`).
  - Ôn tập xen kẽ sau mỗi 10 từ, Speed Review 20 từ, thêm/nhập hàng loạt từ cá nhân.
- **Luyện Đọc hiểu gắn với từ vựng:**
  - 28 bài đọc theo thể loại thực tế (*Email, Notice, News article, Contract clause, Memo, Report excerpt...*).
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
