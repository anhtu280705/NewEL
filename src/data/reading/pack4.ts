import { ReadingPassage } from '../../types';

export const READING_PACK_4: ReadingPassage[] = [
  // ===== Digital Life & Online Safety =====
  {
    id: 'digital-r1',
    topicId: 'digital',
    title: 'Protect Your Account from Phishing Scams',
    genre: 'Notice',
    level: 'B2',
    minutes: 2,
    paragraphs: [
      "Over the past few months, we have seen a rise in phishing messages targeting online banking customers. Criminals often impersonate trusted banks, courier firms, or tax offices by sending urgent emails or text messages. These messages usually claim there is a problem with your account and urge you to click a link right away.",
      "The link typically leads to a fraudulent website designed to look identical to our official login page. Once you enter your username and password, scammers steal your login credentials and gain access to your funds. Remember that our staff will never ask you to verify your PIN, password, or one-time authentication code by email, phone, or SMS.",
      "To keep your device safe, never open unexpected attachments, as they may contain malware that records what you type. You should also install software updates and security patches as soon as they become available, since updates close weaknesses that attackers rely on.",
      "Always check the sender's address carefully and pause before acting on any suspicious request. If you believe your account has been compromised or notice any unauthorised transactions on your statement, freeze your card in the mobile app and contact our 24-hour support line immediately.",
    ],
    translationVi: [
      "Trong vài tháng qua, chúng tôi ghi nhận sự gia tăng của các tin nhắn lừa đảo giả mạo nhắm vào khách hàng ngân hàng trực tuyến. Kẻ xấu thường mạo danh các ngân hàng uy tín, công ty chuyển phát hoặc cơ quan thuế bằng cách gửi email hay tin nhắn khẩn cấp. Những tin nhắn này thường nói rằng tài khoản của bạn đang gặp sự cố và thúc giục bạn nhấp vào một đường liên kết ngay lập tức.",
      "Đường liên kết đó thường dẫn đến một trang web lừa đảo được thiết kế giống hệt trang đăng nhập chính thức của chúng tôi. Khi bạn nhập tên người dùng và mật khẩu, kẻ gian sẽ đánh cắp thông tin đăng nhập và chiếm quyền truy cập tiền của bạn. Hãy nhớ rằng nhân viên của chúng tôi không bao giờ yêu cầu bạn xác minh mã PIN, mật khẩu hay mã xác thực dùng một lần qua email, điện thoại hoặc SMS.",
      "Để giữ an toàn cho thiết bị, đừng bao giờ mở các tệp đính kèm bất ngờ vì chúng có thể chứa phần mềm độc hại ghi lại những gì bạn gõ. Bạn cũng nên cài đặt các bản cập nhật phần mềm và bản vá bảo mật ngay khi có sẵn, vì chúng giúp đóng lại những điểm yếu mà kẻ tấn công hay lợi dụng.",
      "Hãy luôn kiểm tra kỹ địa chỉ người gửi và dừng lại suy nghĩ trước khi làm theo bất kỳ yêu cầu đáng ngờ nào. Nếu bạn tin rằng tài khoản của mình đã bị xâm nhập hoặc phát hiện bất kỳ giao dịch trái phép nào trên sao kê, hãy khóa thẻ trong ứng dụng di động và liên hệ ngay với đường dây hỗ trợ 24/7 của chúng tôi.",
    ],
    keywordIds: [
      'digital-3',
      'digital-4',
      'digital-6',
      'digital-8',
      'digital-9',
      'digital-10',
      'digital-11',
      'digital-15',
      'digital-16',
      'digital-17',
      'digital-20',
    ],
    questions: [
      {
        id: 'digital-r1-q1',
        question: 'What is the main purpose of this notice?',
        options: [
          'To announce a new fee for mobile banking users',
          'To warn customers about online scams and explain how to stay safe',
          'To explain how to open a bank account using an email link',
          'To apologise for a recent bank system outage',
        ],
        answerIndex: 1,
        explanation:
          "Đoạn thông báo cảnh báo về các tin nhắn lừa đảo giả mạo (phishing) đang gia tăng và hướng dẫn khách hàng cách phòng tránh cũng như xử lý khi nghi ngờ tài khoản bị xâm nhập.",
      },
      {
        id: 'digital-r1-q2',
        question: 'According to the notice, what will bank staff NEVER ask customers to do?',
        options: [
          'Freeze their card in the mobile app',
          'Install security patches on their devices',
          'Confirm their PIN or password via email, phone, or text message',
          "Check the sender's email address carefully",
        ],
        answerIndex: 2,
        explanation:
          "Đoạn 2 nêu rõ: 'our staff will never ask you to verify your PIN, password, or one-time authentication code by email, phone, or SMS'.",
      },
      {
        id: 'digital-r1-q3',
        question: 'The word "impersonate" in paragraph 1 is closest in meaning to:',
        options: [
          'pretend to be',
          'complain about',
          'work together with',
          'protect from',
        ],
        answerIndex: 0,
        explanation:
          "Trong đoạn 1, 'Criminals often impersonate trusted banks, courier firms, or tax offices' có nghĩa là kẻ xấu giả danh hoặc mạo danh các tổ chức uy tín, gần nghĩa nhất với 'pretend to be'.",
      },
      {
        id: 'digital-r1-q4',
        question: 'What can be inferred from paragraph 3 about delaying software updates?',
        options: [
          'It will automatically delete your banking app.',
          'It prevents hackers from sending text messages.',
          'It makes your phone battery drain much faster.',
          'It leaves known security gaps open for attackers to exploit.',
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 3 giải thích nên cài bản cập nhật và bản vá ngay khi có vì chúng đóng lại các điểm yếu mà kẻ tấn công dựa vào ('updates close weaknesses that attackers rely on'), suy ra việc trì hoãn sẽ để hở các lỗ hổng đó.",
      },
    ],
  },
  {
    id: 'digital-r2',
    topicId: 'digital',
    title: 'CloudBox Data Privacy and Security Policy',
    genre: 'Policy',
    level: 'C1',
    minutes: 3,
    paragraphs: [
      "CloudBox Ltd collects only the personal information required to operate your workspace, process payments, and improve service reliability. By registering an account, you give your consent to the collection and processing of this information as described in this policy. We retain your account records only for as long as your subscription remains active or as required by applicable law.",
      "To safeguard customer files against unauthorised viewing, all documents uploaded to CloudBox are protected with strong encryption both during transfer and while stored on our servers. Our engineering team conducts regular security audits to identify any technical vulnerability and applies a software patch promptly whenever a risk is discovered.",
      "CloudBox does not sell customer profiles to advertisers. We will never disclose your private data to any third party unless we have your explicit permission or are legally required to respond to a court order. For optional product updates and promotional newsletters, users may opt out at any time through their account settings.",
      "In the unlikely event of a confirmed data breach affecting your account, CloudBox will notify impacted users within 72 hours. Our notice will outline the nature of the incident, the steps taken to contain it, and practical measures you can follow to secure your account.",
    ],
    translationVi: [
      "CloudBox Ltd chỉ thu thập những thông tin cá nhân cần thiết để vận hành không gian làm việc của bạn, xử lý thanh toán và cải thiện độ ổn định của dịch vụ. Khi đăng ký tài khoản, bạn đồng ý với việc thu thập và xử lý thông tin này như được mô tả trong chính sách này. Chúng tôi chỉ lưu giữ hồ sơ tài khoản của bạn trong thời gian gói đăng ký còn hiệu lực hoặc theo quy định của pháp luật hiện hành.",
      "Để bảo vệ tệp của khách hàng khỏi việc bị xem trái phép, mọi tài liệu tải lên CloudBox đều được bảo vệ bằng mã hóa mạnh cả trong quá trình truyền tải lẫn khi lưu trữ trên máy chủ của chúng tôi. Đội ngũ kỹ sư thực hiện kiểm tra bảo mật định kỳ để phát hiện mọi lỗ hổng kỹ thuật và nhanh chóng áp dụng bản vá phần mềm bất cứ khi nào phát hiện rủi ro.",
      "CloudBox không bán hồ sơ khách hàng cho các nhà quảng cáo. Chúng tôi sẽ không bao giờ tiết lộ dữ liệu riêng tư của bạn cho bất kỳ bên thứ ba nào trừ khi có sự cho phép rõ ràng của bạn hoặc phải tuân theo yêu cầu hợp pháp từ tòa án. Đối với các thông báo cập nhật sản phẩm tùy chọn và bản tin khuyến mãi, người dùng có thể từ chối nhận bất cứ lúc nào trong phần cài đặt tài khoản.",
      "Trong trường hợp hiếm hoi xảy ra sự cố rò rỉ dữ liệu được xác nhận có ảnh hưởng đến tài khoản của bạn, CloudBox sẽ thông báo cho những người dùng bị ảnh hưởng trong vòng 72 giờ. Thông báo của chúng tôi sẽ nêu rõ bản chất sự cố, các bước đã thực hiện để kiểm soát tình hình và những biện pháp thiết thực bạn có thể làm theo để bảo mật tài khoản.",
    ],
    keywordIds: [
      'digital-1',
      'digital-2',
      'digital-5',
      'digital-7',
      'digital-8',
      'digital-12',
      'digital-13',
      'digital-14',
      'digital-17',
      'digital-18',
      'digital-19',
    ],
    questions: [
      {
        id: 'digital-r2-q1',
        question: "Under what condition may CloudBox share a user's private data with another organisation?",
        options: [
          'When advertisers offer to improve product recommendations',
          'When the user gives clear permission or a court orders it',
          'Whenever a user updates their account settings',
          "After the user's subscription has ended for 72 hours",
        ],
        answerIndex: 1,
        explanation:
          "Đoạn 3 nêu rõ: 'We will never disclose your private data to any third party unless we have your explicit permission or are legally required to respond to a court order'.",
      },
      {
        id: 'digital-r2-q2',
        question: 'The word "retain" in paragraph 1 is closest in meaning to:',
        options: ['keep', 'delete', 'sell', 'publish'],
        answerIndex: 0,
        explanation:
          "Trong đoạn 1, 'We retain your account records only for as long as your subscription remains active' có nghĩa là lưu giữ hồ sơ tài khoản, gần nghĩa nhất với 'keep'.",
      },
      {
        id: 'digital-r2-q3',
        question: 'What does paragraph 2 mainly explain?',
        options: [
          'How customers can cancel their CloudBox subscription',
          'Why users must pay extra for server storage',
          'How CloudBox protects stored and transferred files technically',
          'What happens if a user forgets their account password',
        ],
        answerIndex: 2,
        explanation:
          "Đoạn 2 trình bày các biện pháp kỹ thuật bảo vệ tệp của khách hàng: dùng mã hóa mạnh ('strong encryption') khi truyền và lưu trữ, kiểm tra bảo mật định kỳ tìm lỗ hổng và cài bản vá kịp thời.",
      },
      {
        id: 'digital-r2-q4',
        question: "What is implied about CloudBox's promotional emails?",
        options: [
          'Users must receive them as long as their subscription is active.',
          'They are sent by third-party advertisers rather than CloudBox.',
          'Users are notified 72 hours before each newsletter is sent.',
          'Receiving them is not mandatory and can be turned off by the user.',
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 3 gọi bản tin cập nhật và khuyến mãi là 'optional' (tùy chọn) và người dùng có thể từ chối nhận ('opt out') bất cứ lúc nào trong phần cài đặt tài khoản.",
      },
    ],
  },

  // ===== Workplace Communication =====
  {
    id: 'office-r1',
    topicId: 'office',
    title: 'Follow-up on Client Onboarding Project',
    genre: 'Email',
    level: 'B2',
    minutes: 2,
    paragraphs: [
      "Dear Team, I am writing to follow up on this morning's planning call regarding the GreenLeaf onboarding project. Thank you all for your active contribution and useful ideas. As promised, I have included the meeting minutes and the updated timeline in the attachment to this email. Please review them carefully before starting your assigned tasks.",
      "Before Friday, we need to complete two urgent deliverables: the welcome pack for the client and the training schedule for their staff. Since several team members are also handling the Q3 audit, please prioritise these two items over less urgent tasks so that we stay on track for next Monday's launch.",
      "Could Linh please clarify whether the client prefers an online or in-person training session? Once we have her answer, Minh and I will revise the draft schedule accordingly. Please send me your feedback on the welcome pack by 3:00 p.m. tomorrow, and feel free to forward this message to anyone on the design team who may need the dates.",
      "Finally, please reply briefly to acknowledge receipt of the timeline and confirm your availability for Thursday's check-in call. I will keep our department head in the loop as we finalise the materials this week. Best regards, Nam.",
    ],
    translationVi: [
      "Gửi cả nhóm, tôi viết email này để trao đổi tiếp về cuộc họp lập kế hoạch sáng nay liên quan đến dự án tiếp nhận khách hàng GreenLeaf. Cảm ơn mọi người đã đóng góp tích cực và đưa ra nhiều ý kiến hữu ích. Như đã hứa, tôi đã gửi kèm biên bản cuộc họp và mốc thời gian cập nhật trong tệp đính kèm của email này. Vui lòng xem kỹ trước khi bắt đầu các phần việc được giao.",
      "Trước thứ Sáu, chúng ta cần hoàn thành hai hạng mục bàn giao khẩn cấp: bộ tài liệu chào mừng dành cho khách hàng và lịch đào tạo cho nhân viên của họ. Vì một số thành viên cũng đang xử lý đợt kiểm toán quý 3, mọi người vui lòng ưu tiên hai hạng mục này trước các đầu việc ít gấp hơn để chúng ta đảm bảo tiến độ cho buổi ra mắt vào thứ Hai tới.",
      "Linh có thể làm rõ giúp tôi xem khách hàng muốn buổi đào tạo trực tuyến hay trực tiếp không? Khi có câu trả lời của cô ấy, Minh và tôi sẽ chỉnh sửa lại bản dự thảo lịch trình cho phù hợp. Mọi người vui lòng gửi góp ý về bộ tài liệu chào mừng cho tôi trước 3 giờ chiều mai, và cứ chuyển tiếp tin nhắn này cho bất kỳ ai bên nhóm thiết kế cần nắm các mốc ngày nhé.",
      "Cuối cùng, vui lòng trả lời ngắn gọn để xác nhận đã nhận được bảng tiến độ và xác nhận thời gian tham dự cuộc họp trao đổi nhanh vào thứ Năm. Tôi sẽ luôn cập nhật tình hình cho trưởng bộ phận trong lúc chúng ta hoàn thiện tài liệu tuần này. Trân trọng, Nam.",
    ],
    keywordIds: [
      'office-1',
      'office-2',
      'office-5',
      'office-6',
      'office-7',
      'office-8',
      'office-11',
      'office-14',
      'office-15',
      'office-16',
      'office-20',
    ],
    questions: [
      {
        id: 'office-r1-q1',
        question: 'Why did Nam send this email?',
        options: [
          "To cancel Thursday's check-in call with the design team",
          'To summarise next steps and deadlines after a planning meeting',
          'To complain about delays in the Q3 audit',
          'To introduce a new department head to the team',
        ],
        answerIndex: 1,
        explanation:
          "Email mở đầu bằng việc trao đổi tiếp sau cuộc họp lập kế hoạch sáng nay ('follow up on this morning's planning call'), gửi kèm biên bản và nêu rõ các đầu việc ưu tiên, thời hạn và bước tiếp theo.",
      },
      {
        id: 'office-r1-q2',
        question: 'By when should team members send their comments on the welcome pack?',
        options: [
          'Before Friday morning',
          'By next Monday',
          'By 3:00 p.m. the following day',
          "During Thursday's check-in call",
        ],
        answerIndex: 2,
        explanation:
          "Đoạn 3 nêu rõ: 'Please send me your feedback on the welcome pack by 3:00 p.m. tomorrow'.",
      },
      {
        id: 'office-r1-q3',
        question: 'Why does Nam ask Linh to confirm details about the training session?',
        options: [
          'Linh is leading the Q3 audit for the finance team.',
          'The design team refused to work on the schedule.',
          'The client requested to postpone the launch until next month.',
          'Nam and Minh cannot finalise the schedule without knowing the format.',
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 3 cho biết: 'Once we have her answer, Minh and I will revise the draft schedule accordingly' — tức là Nam và Minh cần biết hình thức đào tạo (trực tuyến hay trực tiếp) thì mới chỉnh sửa hoàn chỉnh lịch trình được.",
      },
      {
        id: 'office-r1-q4',
        question: 'The word "revise" in paragraph 3 is closest in meaning to:',
        options: [
          'update and adjust',
          'delete completely',
          'postpone indefinitely',
          'print and sign',
        ],
        answerIndex: 0,
        explanation:
          "Trong ngữ cảnh 'revise the draft schedule accordingly' (chỉnh sửa bản dự thảo lịch trình cho phù hợp với câu trả lời của khách hàng), 'revise' gần nghĩa nhất với 'update and adjust'.",
      },
    ],
  },
  {
    id: 'office-r2',
    topicId: 'office',
    title: 'Internal Memo: Standardising Weekly Project Reporting',
    genre: 'Memo',
    level: 'B2',
    minutes: 3,
    paragraphs: [
      "I am issuing this memo on behalf of the Operations Committee to announce a new weekly reporting format across all project teams. Following recent feedback from department heads, management has decided to implement a single shared template starting on 1 May. The goal is to reduce unnecessary emails while ensuring that key updates are easy to find.",
      "Previously, project leads sent separate status notes to different managers, which often caused confusion and duplicated effort. Under the new process, each team must consolidate its weekly progress, completed milestones, and upcoming risks into one concise report. This document will then be circulated to all relevant stakeholders every Friday at noon.",
      "Before sending the report, team leads should double-check the list of recipients to verify that confidential client figures are shared only with authorised staff. Any delayed task that could affect a client deadline must be highlighted clearly so that it can be added to Monday's review agenda or escalated to senior leadership without delay.",
      "A short training guide and sample template are available on the company intranet. Using this shared system will keep every team in the loop without adding extra meetings to your calendar. Please contact the Operations Office if you have any questions before the transition begins.",
    ],
    translationVi: [
      "Tôi thay mặt Ủy ban Vận hành ban hành bản thông báo nội bộ này nhằm công bố định dạng báo cáo hàng tuần mới trên tất cả các nhóm dự án. Tiếp thu ý kiến phản hồi gần đây từ các trưởng bộ phận, ban lãnh đạo đã quyết định triển khai một mẫu báo cáo dùng chung duy nhất bắt đầu từ ngày 1 tháng 5. Mục tiêu là giảm bớt các email không cần thiết đồng thời bảo đảm những cập nhật quan trọng luôn dễ tìm.",
      "Trước đây, trưởng nhóm dự án thường gửi các ghi chú tiến độ riêng lẻ cho những quản lý khác nhau, điều này hay gây nhầm lẫn và trùng lặp công việc. Theo quy trình mới, mỗi nhóm phải gộp tiến độ hàng tuần, các cột mốc đã hoàn thành và những rủi ro sắp tới vào một báo cáo súc tích duy nhất. Tài liệu này sau đó sẽ được gửi phổ biến tới tất cả các bên liên quan vào trưa thứ Sáu hàng tuần.",
      "Trước khi gửi báo cáo, trưởng nhóm cần kiểm tra kỹ danh sách người nhận để xác nhận rằng các số liệu bảo mật của khách hàng chỉ được chia sẻ với nhân sự có thẩm quyền. Mọi đầu việc bị trễ có thể ảnh hưởng đến hạn chót của khách hàng phải được làm nổi bật rõ ràng để kịp đưa vào chương trình họp rà soát thứ Hai hoặc chuyển lên ban lãnh đạo cấp cao ngay lập tức.",
      "Hướng dẫn ngắn gọn và mẫu báo cáo minh họa hiện đã có sẵn trên mạng nội bộ công ty. Việc sử dụng hệ thống dùng chung này sẽ giúp mọi nhóm luôn nắm được tình hình mà không cần thêm các cuộc họp mới vào lịch làm việc. Vui lòng liên hệ Văn phòng Vận hành nếu anh/chị có bất kỳ thắc mắc nào trước khi quá trình chuyển đổi bắt đầu.",
    ],
    keywordIds: [
      'office-3',
      'office-4',
      'office-8',
      'office-9',
      'office-10',
      'office-12',
      'office-13',
      'office-16',
      'office-17',
      'office-18',
      'office-19',
    ],
    questions: [
      {
        id: 'office-r2-q1',
        question: 'What is the main purpose of this memo?',
        options: [
          'To introduce a unified weekly reporting process for project teams',
          'To announce the cancellation of Monday review meetings',
          'To ask staff to delete confidential client files from the intranet',
          'To explain why project leads must send separate emails to managers',
        ],
        answerIndex: 0,
        explanation:
          "Thông báo nội bộ (memo) giới thiệu định dạng báo cáo hàng tuần mới dùng chung một mẫu duy nhất ('single shared template') cho tất cả các nhóm dự án từ ngày 1/5.",
      },
      {
        id: 'office-r2-q2',
        question: 'Why should team leads carefully check the recipient list before sending a report?',
        options: [
          'To make sure the Operations Committee receives a printed copy',
          "To confirm that every team member attends Friday's meeting",
          'To ensure sensitive client numbers only reach authorised personnel',
          'To check whether the intranet template has been updated',
        ],
        answerIndex: 2,
        explanation:
          "Đoạn 3 nêu rõ: 'team leads should double-check the list of recipients to verify that confidential client figures are shared only with authorised staff'.",
      },
      {
        id: 'office-r2-q3',
        question: 'The word "consolidate" in paragraph 2 is closest in meaning to:',
        options: ['delay', 'combine', 'separate', 'reject'],
        answerIndex: 1,
        explanation:
          "Trong đoạn 2, 'consolidate its weekly progress, completed milestones, and upcoming risks into one concise report' có nghĩa là gộp các thông tin lại thành một báo cáo duy nhất, gần nghĩa nhất với 'combine'.",
      },
      {
        id: 'office-r2-q4',
        question: 'What problem did the previous reporting method cause?',
        options: [
          'Reports were always sent after Friday noon.',
          'Department heads could not access the company intranet.',
          'Senior leadership refused to read Monday meeting agendas.',
          'Scattered updates led to misunderstandings and repeated work.',
        ],
        answerIndex: 3,
        explanation:
          "Đoạn 2 cho biết trước đây các trưởng nhóm gửi ghi chú riêng lẻ cho nhiều quản lý khác nhau, gây ra 'confusion and duplicated effort' (nhầm lẫn và trùng lặp công việc).",
      },
    ],
  },
];
