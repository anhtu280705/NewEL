import { ReadingPassage } from '../../types';

export const READING_PACK_5: ReadingPassage[] = [
  // ===== Meetings & Project Management =====
  {
    id: "meetings-r1",
    topicId: "meetings",
    title: "Weekly Project Update & Rescheduled Review",
    genre: "Email",
    level: "B2",
    minutes: 3,
    paragraphs: [
      "Hi everyone, I am writing to share a quick update after yesterday's sprint review, which overran by twenty minutes due to the technical demo. Because two senior engineers are visiting our Hanoi client tomorrow, we have decided to reschedule Friday's planning briefing to Monday at 9:30 a.m. Please accept the new calendar invitation by noon today; Linh will chair the session while I am away.",
      "Overall, the website redesign remains on track for our end-of-month launch. The payment testing milestone was signed off on Tuesday, and the remaining content uploads have a strict deadline of next Wednesday. However, the photography team has hit a minor bottleneck waiting for product samples from the warehouse, which has slowed down the catalogue pages.",
      "To keep things moving smoothly, I will allocate two junior designers to support the image editing work until Friday. Nam has also agreed to delegate the routine browser checks to his interns so he can focus on server speed. Please review the updated project timeline in our shared folder before Monday's meeting.",
      "Finally, remember to update your assigned action items in the tracker by 5 p.m. each day. If you are taking leave next week, please prepare short handover notes for your backup colleague so no urgent requests are missed. Let me know if any task seems unclear.",
    ],
    translationVi: [
      "Chào mọi người, tôi viết email này để chia sẻ nhanh tình hình sau buổi đánh giá sprint hôm qua, vốn đã kéo dài quá giờ hai mươi phút do phần chạy thử kỹ thuật. Vì hai kỹ sư cấp cao sẽ đi thăm khách hàng ở Hà Nội vào ngày mai, chúng ta quyết định dời buổi họp lập kế hoạch từ thứ Sáu sang 9:30 sáng thứ Hai. Vui lòng chấp nhận lời mời lịch mới trước trưa nay; Linh sẽ chủ trì buổi họp trong lúc tôi vắng mặt.",
      "Nhìn chung, việc thiết kế lại trang web vẫn đúng tiến độ cho đợt ra mắt cuối tháng. Cột mốc kiểm thử thanh toán đã được phê duyệt vào thứ Ba, và phần tải lên nội dung còn lại có hạn chót nghiêm ngặt là thứ Tư tuần tới. Tuy nhiên, nhóm chụp ảnh đang gặp một nút thắt nhỏ do phải chờ mẫu sản phẩm từ kho, khiến các trang danh mục bị chậm lại.",
      "Để công việc tiếp tục trôi chảy, tôi sẽ phân bổ hai thiết kế viên trẻ hỗ trợ chỉnh sửa hình ảnh cho đến thứ Sáu. Nam cũng đã đồng ý giao phó các bước kiểm tra trình duyệt thường nhật cho thực tập sinh để anh ấy tập trung vào tốc độ máy chủ. Vui lòng xem lại lịch trình dự án đã cập nhật trong thư mục dùng chung trước cuộc họp thứ Hai.",
      "Cuối cùng, hãy nhớ cập nhật các đầu việc được giao của bạn trên hệ thống theo dõi trước 5 giờ chiều mỗi ngày. Nếu bạn nghỉ phép vào tuần tới, vui lòng chuẩn bị ghi chú bàn giao ngắn gọn cho đồng nghiệp phụ trách thay để không bỏ sót yêu cầu khẩn cấp nào. Hãy báo cho tôi biết nếu có nhiệm vụ nào chưa rõ.",
    ],
    keywordIds: [
      "meetings-1",
      "meetings-2",
      "meetings-3",
      "meetings-4",
      "meetings-5",
      "meetings-6",
      "meetings-9",
      "meetings-12",
      "meetings-14",
      "meetings-16",
      "meetings-18",
      "meetings-19",
      "meetings-20",
    ],
    questions: [
      {
        id: "meetings-r1-q1",
        question: "What is the main purpose of this email?",
        options: [
          "To cancel the website redesign project until next month",
          "To inform the team of a schedule change, current progress, and next steps",
          "To complain about the warehouse staff delaying product deliveries",
          "To introduce two new senior engineers joining the Hanoi office",
        ],
        answerIndex: 1,
        explanation:
          "Email thông báo dời lịch họp sang thứ Hai (đoạn 1), cập nhật tiến độ các hạng mục và nút thắt hiện tại (đoạn 2), phân công hỗ trợ (đoạn 3) và nhắc nhở cập nhật đầu việc, bàn giao (đoạn 4).",
      },
      {
        id: "meetings-r1-q2",
        question: "Why is Friday's planning briefing being moved to Monday?",
        options: [
          "Two senior engineers will be away visiting a client.",
          "The previous sprint review lasted two hours too long.",
          "The payment testing milestone has not been approved yet.",
          "Linh is unavailable to attend meetings on Friday mornings.",
        ],
        answerIndex: 0,
        explanation:
          "Đoạn 1 nêu rõ: 'Because two senior engineers are visiting our Hanoi client tomorrow, we have decided to reschedule Friday's planning briefing to Monday at 9:30 a.m.'",
      },
      {
        id: "meetings-r1-q3",
        question: "The word 'bottleneck' in paragraph 2 is closest in meaning to:",
        options: [
          "a major financial bonus",
          "a sudden increase in sales",
          "a point where progress slows down",
          "a formal agreement with a supplier",
        ],
        answerIndex: 2,
        explanation:
          "Ở đoạn 2, 'hit a minor bottleneck waiting for product samples... which has slowed down the catalogue pages' cho thấy 'bottleneck' là điểm nghẽn làm chậm tiến độ.",
      },
      {
        id: "meetings-r1-q4",
        question: "What can be inferred about Nam's workload from paragraph 3?",
        options: [
          "He is leaving the company next week and needs a replacement.",
          "He will stop working on the website redesign completely.",
          "He has asked the photography team to edit his reports.",
          "He needs to free up time to handle a higher-priority technical task.",
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 3 viết Nam giao việc kiểm tra trình duyệt thường nhật cho thực tập sinh 'so he can focus on server speed' — suy ra anh ấy cần giải phóng thời gian để tập trung vào công việc kỹ thuật ưu tiên hơn.",
      },
    ],
  },
  {
    id: "meetings-r2",
    topicId: "meetings",
    title: "Q3 ERP Migration — Risk & Governance Report",
    genre: "Report excerpt",
    level: "C1",
    minutes: 4,
    paragraphs: [
      "During its quarterly review, the Steering Committee examined progress on the enterprise software migration. Although core data conversion has met all early milestones, requests from regional branches for custom reporting tools have significantly expanded the original project scope. Senior managers warned that absorbing these additions without adjusting the budget would put the October launch at serious risk.",
      "An independent technical audit concluded that delivering both the core system and the regional add-ons within the existing timeline is not feasible. After reviewing the workload estimates, committee members reached a broad consensus to postpone the custom reporting module until Phase 2 in January. This decision protects the primary launch deadline while allowing developers sufficient time for security testing.",
      "To mitigate the risk of data loss during the switchover weekend, the project team has prepared a detailed contingency plan. Backup servers will remain active for seventy-two hours, and additional support engineers have been allocated to assist branch offices during peak trading hours. Any critical fault must be logged immediately so recovery steps can begin within fifteen minutes.",
      "Finally, department heads must submit their final staff training lists before the next committee review on 14 September. With all governance items approved and action owners confirmed, the chairperson adjourned the session at 11:45 a.m. A formal summary of approved changes will be distributed to regional directors later this afternoon.",
    ],
    translationVi: [
      "Trong buổi rà soát hàng quý, Ban chỉ đạo đã xem xét tiến độ chuyển đổi phần mềm doanh nghiệp. Mặc dù việc chuyển đổi dữ liệu cốt lõi đã đạt mọi cột mốc ban đầu, các yêu cầu từ chi nhánh khu vực về công cụ báo cáo tùy chỉnh đã làm mở rộng đáng kể phạm vi dự án ban đầu. Các quản lý cấp cao cảnh báo rằng việc gánh thêm các hạng mục này mà không điều chỉnh ngân sách sẽ khiến đợt ra mắt tháng Mười gặp rủi ro nghiêm trọng.",
      "Một cuộc kiểm tra kỹ thuật độc lập kết luận rằng việc bàn giao cả hệ thống cốt lõi lẫn các tiện ích bổ sung cho khu vực trong lịch trình hiện tại là không khả thi. Sau khi xem xét ước tính khối lượng công việc, các thành viên ủy ban đã đạt được sự đồng thuận rộng rãi về việc hoãn mô-đun báo cáo tùy chỉnh sang Giai đoạn 2 vào tháng Giêng. Quyết định này bảo vệ hạn chót ra mắt chính đồng thời giúp lập trình viên có đủ thời gian kiểm thử bảo mật.",
      "Để giảm thiểu nguy cơ mất dữ liệu trong dịp cuối tuần chuyển đổi hệ thống, nhóm dự án đã chuẩn bị một phương án dự phòng chi tiết. Các máy chủ sao lưu sẽ duy trì hoạt động trong 72 giờ và các kỹ sư hỗ trợ bổ sung đã được phân bổ để giúp các văn phòng chi nhánh trong giờ giao dịch cao điểm. Mọi sự cố nghiêm trọng phải được ghi nhận ngay lập tức để các bước khôi phục có thể bắt đầu trong vòng 15 phút.",
      "Cuối cùng, trưởng các bộ phận phải nộp danh sách đào tạo nhân viên chính thức trước cuộc họp rà soát tiếp theo của ủy ban vào ngày 14 tháng Chín. Khi mọi hạng mục quản trị đã được phê duyệt và người phụ trách hành động đã được xác nhận, chủ tọa đã bế mạc phiên họp lúc 11:45 sáng. Bản tóm tắt chính thức các thay đổi được thông qua sẽ được gửi tới giám đốc các khu vực vào cuối chiều nay.",
    ],
    keywordIds: [
      "meetings-1",
      "meetings-2",
      "meetings-3",
      "meetings-7",
      "meetings-8",
      "meetings-10",
      "meetings-11",
      "meetings-13",
      "meetings-14",
      "meetings-15",
      "meetings-17",
    ],
    questions: [
      {
        id: "meetings-r2-q1",
        question: "What is the main focus of this report excerpt?",
        options: [
          "Managing scope changes, schedule adjustments, and transition risks in a software migration",
          "Recruiting new branch managers for regional offices before January",
          "Comparing software prices offered by competing technology vendors",
          "Explaining why the October software launch has been cancelled permanently",
        ],
        answerIndex: 0,
        explanation:
          "Đoạn trích báo cáo tập trung vào việc kiểm soát phạm vi mở rộng (đoạn 1), điều chỉnh lịch trình bằng cách dời mô-đun phụ sang tháng Giêng (đoạn 2), kế hoạch dự phòng giảm rủi ro chuyển đổi (đoạn 3) và chốt bước tiếp theo (đoạn 4).",
      },
      {
        id: "meetings-r2-q2",
        question: "The word 'feasible' in paragraph 2 is closest in meaning to:",
        options: [
          "legally required",
          "workable and realistic",
          "popular among staff",
          "costly to maintain",
        ],
        answerIndex: 1,
        explanation:
          "Trong đoạn 2, kiểm tra kỹ thuật kết luận không thể giao cả hai phần trong khung thời gian hiện tại ('not feasible'), nên 'feasible' đồng nghĩa với khả thi, có thể thực hiện được ('workable and realistic').",
      },
      {
        id: "meetings-r2-q3",
        question: "According to paragraph 3, what measure is included in the contingency plan?",
        options: [
          "Closing all regional branch offices for seventy-two hours",
          "Training regional directors to repair servers themselves",
          "Keeping backup servers running for three days during the switchover",
          "Replacing the independent technical audit team before October",
        ],
        answerIndex: 2,
        explanation:
          "Đoạn 3 nêu rõ: 'Backup servers will remain active for seventy-two hours' (72 giờ tương đương 3 ngày).",
      },
      {
        id: "meetings-r2-q4",
        question: "What can be inferred about the committee's decision regarding custom reporting tools?",
        options: [
          "Regional branches no longer want any reporting tools in the system.",
          "Developers had already finished building the reporting tools in September.",
          "The chairperson disagreed with the technical audit and ended the meeting early.",
          "Deferring them was necessary to avoid compromising the core October release.",
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 1 và 2 cho biết việc nhồi thêm công cụ báo cáo sẽ gây rủi ro cho đợt ra mắt tháng Mười và việc hoãn sang tháng Giêng giúp bảo vệ hạn chót ra mắt chính cũng như đảm bảo kiểm thử bảo mật.",
      },
    ],
  },

  // ===== Recruitment, HR & Contracts =====
  {
    id: "hr-r1",
    topicId: "hr",
    title: "Job Vacancy: Operations & Logistics Coordinator (Full-Time)",
    genre: "Job advert",
    level: "B1",
    minutes: 3,
    paragraphs: [
      "Pacific Freight Solutions is looking for a reliable Operations & Logistics Coordinator to join our Da Nang office. This is a permanent, full-time position starting next month, with an initial two-month probation period. You will coordinate daily delivery schedules, communicate with port customs officers, and prepare shipment reports for regional clients.",
      "Successful applicants should hold relevant qualifications in supply chain management, business, or a related field, along with at least two years of office experience. Because you will track orders across international spreadsheets, you must be proficient in Microsoft Excel and confident reading and writing business emails in English.",
      "We offer a competitive monthly salary plus an attractive benefits package, including private medical insurance and twenty days of paid annual leave. While standard working hours are Monday to Friday from 8:30 a.m. to 5:30 p.m., occasional paid overtime may be required during peak shipping seasons. New staff also receive structured two-week onboarding.",
      "To apply for this vacancy, please email your CV and a brief cover letter to careers@pacificfreight.vn by 20 May. Only shortlisted candidates will be contacted for an interview, which will include a short spreadsheet exercise. Please note that any formal job offer will depend on two satisfactory employer references.",
    ],
    translationVi: [
      "Pacific Freight Solutions đang tìm kiếm một Điều phối viên Vận hành & Logistics đáng tin cậy làm việc tại văn phòng Đà Nẵng. Đây là vị trí toàn thời gian dài hạn bắt đầu từ tháng tới, với thời gian thử việc ban đầu là hai tháng. Bạn sẽ điều phối lịch giao hàng hằng ngày, trao đổi với cán bộ hải quan cảng và lập báo cáo lô hàng cho khách hàng khu vực.",
      "Ứng viên trúng tuyển cần có bằng cấp phù hợp về quản lý chuỗi cung ứng, kinh doanh hoặc lĩnh vực liên quan, cùng ít nhất hai năm kinh nghiệm văn phòng. Vì bạn sẽ theo dõi đơn hàng trên các bảng tính quốc tế, bạn phải thành thạo Microsoft Excel và tự tin đọc viết email công việc bằng tiếng Anh.",
      "Chúng tôi mang đến mức lương tháng cạnh tranh cùng gói phúc lợi hấp dẫn, bao gồm bảo hiểm y tế tư nhân và hai mươi ngày nghỉ phép năm có lương. Dù giờ làm việc tiêu chuẩn là từ thứ Hai đến thứ Sáu, 8:30 sáng đến 5:30 chiều, thỉnh thoảng bạn có thể cần làm thêm giờ có trả lương vào mùa vận chuyển cao điểm. Nhân viên mới cũng được đào tạo hội nhập bài bản trong hai tuần.",
      "Để ứng tuyển cho vị trí này, vui lòng gửi CV và thư xin việc ngắn qua email careers@pacificfreight.vn trước ngày 20 tháng Năm. Chỉ những ứng viên trong danh sách rút gọn mới được liên hệ phỏng vấn, trong đó có một bài tập bảng tính ngắn. Xin lưu ý rằng mọi lời mời làm việc chính thức sẽ phụ thuộc vào hai xác nhận đạt yêu cầu từ nhà tuyển dụng trước đây.",
    ],
    keywordIds: [
      "hr-1",
      "hr-2",
      "hr-3",
      "hr-4",
      "hr-5",
      "hr-6",
      "hr-9",
      "hr-13",
      "hr-14",
      "hr-15",
      "hr-17",
      "hr-18",
    ],
    questions: [
      {
        id: "hr-r1-q1",
        question: "How long is the initial probation period for this role?",
        options: [
          "Two weeks",
          "Two months",
          "Six months",
          "Two years",
        ],
        answerIndex: 1,
        explanation:
          "Đoạn 1 ghi rõ: 'with an initial two-month probation period' (thời gian thử việc ban đầu là hai tháng).",
      },
      {
        id: "hr-r1-q2",
        question: "The word 'proficient' in paragraph 2 is closest in meaning to:",
        options: [
          "skilled",
          "interested",
          "responsible",
          "careful",
        ],
        answerIndex: 0,
        explanation:
          "Ở đoạn 2, 'proficient in Microsoft Excel' nghĩa là sử dụng thành thạo Excel, gần nghĩa nhất với 'skilled' (có kỹ năng tốt, thành thạo).",
      },
      {
        id: "hr-r1-q3",
        question: "What happens during the interview stage for shortlisted candidates?",
        options: [
          "They meet port customs officers in Da Nang.",
          "They begin a two-week onboarding programme.",
          "They sign a permanent employment contract immediately.",
          "They complete a brief spreadsheet task.",
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 4 nêu: 'an interview, which will include a short spreadsheet exercise' (buổi phỏng vấn sẽ bao gồm một bài tập bảng tính ngắn).",
      },
      {
        id: "hr-r1-q4",
        question: "What can be inferred from paragraph 4 about the hiring process?",
        options: [
          "Candidates do not need to send a cover letter.",
          "Everyone who emails a CV will be invited to an interview.",
          "Previous employers may be contacted before a final hiring decision is confirmed.",
          "Applications submitted after 20 May will receive higher priority.",
        ],
        answerIndex: 2,
        explanation:
          "Đoạn 4 cho biết lời mời làm việc chính thức phụ thuộc vào 'two satisfactory employer references', nghĩa là công ty sẽ kiểm tra xác nhận từ các nơi làm việc cũ trước khi chốt tuyển.",
      },
    ],
  },
  {
    id: "hr-r2",
    topicId: "hr",
    title: "Standard Employment Contract — Key Terms & Clauses",
    genre: "Contract clause",
    level: "C1",
    minutes: 4,
    paragraphs: [
      "1. Appointment and Probation. The Employee is appointed on a permanent basis, subject to the satisfactory completion of a ninety-day probation period. During this initial term, either party may terminate the agreement by providing seven calendar days' written notice. Upon confirmation, the Employee will receive an annual performance appraisal each December to review objectives and professional development.",
      "2. Remuneration and Leave. The Employee's gross remuneration shall be paid in arrears on the final working day of each month via bank transfer. In addition to public holidays, the Employee is entitled to fifteen days of paid annual leave, accrued on a monthly basis. Unused holiday days above five days cannot be carried forward without written HR approval.",
      "3. Termination and Redundancy. Following confirmation, the standard notice period required from either party to end employment is thirty calendar days. Should the Company undergo restructuring resulting in redundancy, affected staff will receive severance compensation calculated in accordance with statutory labour regulations, alongside support from Human Resources.",
      "4. Confidentiality and Grievances. Throughout employment and for two years thereafter, the Employee must observe strict confidentiality regarding client records, pricing models, and internal software. If any workplace dispute arises, the Employee is encouraged to raise the matter through the formal grievance procedure outlined in the Staff Handbook before seeking external mediation.",
    ],
    translationVi: [
      "1. Bổ nhiệm và Thử việc. Người lao động được bổ nhiệm theo diện dài hạn, tùy thuộc vào việc hoàn thành đạt yêu cầu thời gian thử việc chín mươi ngày. Trong giai đoạn đầu này, mỗi bên có thể chấm dứt thỏa thuận bằng cách gửi thông báo bằng văn bản trước bảy ngày theo lịch. Sau khi được nhận chính thức, Người lao động sẽ được đánh giá hiệu suất hàng năm vào mỗi tháng Mười Hai để rà soát mục tiêu và phát triển chuyên môn.",
      "2. Thù lao và Nghỉ phép. Tổng thù lao gộp của Người lao động sẽ được thanh toán vào ngày làm việc cuối cùng của mỗi tháng qua chuyển khoản ngân hàng. Ngoài các ngày lễ, Người lao động được hưởng mười lăm ngày nghỉ phép năm có lương, tích lũy theo tháng. Số ngày nghỉ chưa dùng vượt quá năm ngày không được chuyển sang năm sau nếu không có chấp thuận bằng văn bản của phòng Nhân sự.",
      "3. Chấm dứt hợp đồng và Cắt giảm nhân sự. Sau khi trở thành nhân viên chính thức, thời gian báo trước tiêu chuẩn mà mỗi bên cần thực hiện để chấm dứt hợp đồng lao động là ba mươi ngày theo lịch. Nếu Công ty tiến hành tái cơ cấu dẫn đến cắt giảm nhân sự, nhân viên bị ảnh hưởng sẽ nhận trợ cấp thôi việc được tính theo quy định pháp luật lao động hiện hành, cùng sự hỗ trợ từ phòng Nhân sự.",
      "4. Bảo mật và Khiếu nại. Trong suốt thời gian làm việc và trong hai năm sau khi nghỉ việc, Người lao động phải tuân thủ bảo mật nghiêm ngặt đối với hồ sơ khách hàng, mô hình định giá và phần mềm nội bộ. Nếu phát sinh tranh chấp tại nơi làm việc, Người lao động được khuyến khích nêu vấn đề theo quy trình khiếu nại chính thức được trình bày trong Sổ tay Nhân viên trước khi tìm đến hòa giải bên ngoài.",
    ],
    keywordIds: [
      "hr-5",
      "hr-7",
      "hr-8",
      "hr-9",
      "hr-10",
      "hr-11",
      "hr-12",
      "hr-14",
      "hr-16",
      "hr-19",
      "hr-20",
    ],
    questions: [
      {
        id: "hr-r2-q1",
        question: "What does this document excerpt primarily set out?",
        options: [
          "Legal terms governing employment, pay, leave, termination, and workplace conduct",
          "Instructions for applicants preparing for a first-round job interview",
          "A quarterly sales target report for the Human Resources department",
          "Guidelines for calculating overtime pay during public holidays",
        ],
        answerIndex: 0,
        explanation:
          "Văn bản trình bày 4 điều khoản chuẩn của hợp đồng lao động: thử việc và đánh giá, lương và nghỉ phép, chấm dứt hợp đồng và cắt giảm nhân sự, cùng bảo mật và quy trình khiếu nại.",
      },
      {
        id: "hr-r2-q2",
        question: "Under Clause 2, what happens to unused annual leave?",
        options: [
          "All unused days are automatically paid out in December.",
          "Employees lose all unused days if they do not take them by June.",
          "Carrying over more than five unused days requires written HR permission.",
          "Public holidays are deducted from the fifteen-day annual leave allowance.",
        ],
        answerIndex: 2,
        explanation:
          "Điều khoản 2 quy định: 'Unused holiday days above five days cannot be carried forward without written HR approval' (số ngày phép chưa dùng quá 5 ngày không thể chuyển tiếp nếu thiếu chấp thuận bằng văn bản của Nhân sự).",
      },
      {
        id: "hr-r2-q3",
        question: "The word 'entitled' in paragraph 2 is closest in meaning to:",
        options: [
          "officially required",
          "given the right",
          "temporarily limited",
          "financially penalised",
        ],
        answerIndex: 1,
        explanation:
          "Cụm 'is entitled to fifteen days of paid annual leave' có nghĩa là có quyền/được hưởng 15 ngày nghỉ phép năm có lương, tương ứng với 'given the right'.",
      },
      {
        id: "hr-r2-q4",
        question: "What can be inferred from Clause 1 and Clause 3 about ending employment?",
        options: [
          "Staff cannot resign once they pass their ninety-day probation period.",
          "Only the employer has the right to end the contract during probation.",
          "Restructuring dismissals are exempt from statutory labour regulations.",
          "A much longer written notice period applies after probation is confirmed.",
        ],
        answerIndex: 3,
        explanation:
          "Theo Điều 1, trong thời gian thử việc chỉ cần báo trước 7 ngày, nhưng theo Điều 3 sau khi được nhận chính thức ('Following confirmation'), thời gian báo trước tiêu chuẩn tăng lên 30 ngày.",
      },
    ],
  },
];
