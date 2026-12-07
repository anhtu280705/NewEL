import { ReadingPassage } from '../../types';

export const READING_PACK_1: ReadingPassage[] = [
  {
    id: "health-r1",
    topicId: "health",
    title: "ClearRelief Nasal Spray: Patient Information Leaflet",
    genre: "Leaflet",
    level: "B2",
    minutes: 3,
    paragraphs: [
      "ClearRelief Nasal Spray is an over-the-counter remedy designed to alleviate congestion, sneezing, and sinus pressure caused by seasonal allergies or mild colds. Unlike oral antihistamines, this fast-acting spray works directly inside the nasal passages, providing targeted relief within minutes without affecting your entire body. It is intended for short-term use rather than chronic respiratory conditions.",
      "Adults and children over twelve should administer one spray into each nostril up to twice daily. Before each dosage, gently blow your nose and shake the bottle well. Do not exceed four sprays per nostril in twenty-four hours. If symptoms persist beyond seven consecutive days, consult a pharmacist or physician, as you may require a medical prescription.",
      "As a standard precaution, read all safety warnings before use. Although uncommon, mild drowsiness or temporary nasal dryness may occur after application. Discontinue use immediately and seek prompt medical advice if you experience nosebleeds, vision changes, or any other adverse reaction such as severe facial swelling or difficulty breathing.",
      "Store the bottle upright at room temperature below 25°C and keep it out of reach of children. Do not use the spray past the expiry date printed on the carton, and discard any remaining solution six months after first opening."
    ],
    translationVi: [
      "Thuốc xịt mũi ClearRelief là thuốc không kê đơn được thiết kế để làm giảm nghẹt mũi, hắt hơi và áp lực xoang do dị ứng theo mùa hoặc cảm lạnh nhẹ. Không giống thuốc kháng histamin đường uống, loại xịt tác dụng nhanh này hoạt động trực tiếp bên trong khoang mũi, giúp giảm triệu chứng tại chỗ trong vài phút mà không ảnh hưởng toàn thân. Sản phẩm dành cho việc sử dụng ngắn hạn chứ không phải cho các bệnh hô hấp mãn tính.",
      "Người lớn và trẻ em trên mười hai tuổi nên xịt một lần vào mỗi bên mũi tối đa hai lần mỗi ngày. Trước mỗi liều dùng, hãy xì mũi nhẹ nhàng và lắc kỹ chai thuốc. Không dùng vượt quá bốn lần xịt cho mỗi bên mũi trong hai mươi bốn giờ. Nếu các triệu chứng kéo dài quá bảy ngày liên tiếp, hãy tham khảo ý kiến dược sĩ hoặc bác sĩ vì bạn có thể cần một đơn thuốc y tế.",
      "Như một biện pháp phòng ngừa tiêu chuẩn, hãy đọc kỹ mọi cảnh báo an toàn trước khi dùng. Dù ít gặp, tình trạng buồn ngủ nhẹ hoặc khô mũi tạm thời có thể xảy ra sau khi xịt. Ngừng sử dụng ngay lập tức và tìm tư vấn y tế kịp thời nếu bạn bị chảy máu cam, thay đổi thị lực hoặc bất kỳ phản ứng bất lợi nào khác như sưng mặt nghiêm trọng hay khó thở.",
      "Bảo quản chai thẳng đứng ở nhiệt độ phòng dưới 25°C và để xa tầm tay trẻ em. Không sử dụng thuốc xịt sau hạn sử dụng in trên vỏ hộp, và vứt bỏ phần dung dịch còn lại sau sáu tháng kể từ lần mở nắp đầu tiên."
    ],
    keywordIds: [
      "health-1",
      "health-2",
      "health-3",
      "health-4",
      "health-5",
      "health-6",
      "health-7",
      "health-8",
      "health-9",
      "health-10",
      "health-11",
      "health-18",
      "health-19",
      "health-20"
    ],
    questions: [
      {
        id: "health-r1-q1",
        question: "What is the main purpose of this leaflet?",
        options: [
          "To compare oral antihistamines with prescription antibiotics",
          "To explain the safe use, dosage, and warnings for a nasal spray",
          "To announce a hospital recall of expired allergy medicine",
          "To instruct doctors on treating chronic respiratory diseases"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng vì cả tờ hướng dẫn cung cấp công dụng (đoạn 1), liều lượng và cách dùng (đoạn 2), biện pháp phòng ngừa/tác dụng phụ (đoạn 3) và cách bảo quản (đoạn 4) cho thuốc xịt mũi ClearRelief."
      },
      {
        id: "health-r1-q2",
        question: "According to the leaflet, what should a patient do if nosebleeds or vision changes occur?",
        options: [
          "Reduce the dosage to once a day",
          "Wait seven days to see if the symptoms disappear",
          "Shake the bottle well before the next spray",
          "Stop using the product right away and seek medical help"
        ],
        answerIndex: 3,
        explanation: "Đáp án D đúng. Đoạn 3 nêu rõ: \"Discontinue use immediately and seek prompt medical advice if you experience nosebleeds, vision changes, or any other adverse reaction...\" (Ngừng sử dụng ngay lập tức và tìm tư vấn y tế kịp thời)."
      },
      {
        id: "health-r1-q3",
        question: "The word \"exceed\" in paragraph 2 is closest in meaning to:",
        options: [
          "go beyond",
          "write down",
          "divide up",
          "leave out"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng. Trong câu \"Do not exceed four sprays per nostril in twenty-four hours\", \"exceed\" có nghĩa là vượt quá (go beyond) giới hạn bốn lần xịt."
      },
      {
        id: "health-r1-q4",
        question: "What can be inferred about using ClearRelief for long-term breathing problems?",
        options: [
          "It works better than all prescription medications",
          "It can safely be used past the printed expiry date",
          "A doctor or pharmacist should be consulted instead of relying on this spray alone",
          "Children under twelve need double the adult dosage"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng. Đoạn 1 ghi sản phẩm dành cho \"short-term use rather than chronic respiratory conditions\", và đoạn 2 khuyên nếu triệu chứng kéo dài quá 7 ngày thì phải \"consult a pharmacist or physician\"."
      }
    ]
  },
  {
    id: "health-r2",
    topicId: "health",
    title: "Updated Outpatient Referral and Insurance Reimbursement Policy",
    genre: "Policy",
    level: "B2",
    minutes: 4,
    paragraphs: [
      "Effective 1 May, Greenfield Medical Centre is updating its administrative rules for outpatient visits and specialist consultations. Patients seeking care from cardiology, dermatology, or orthopaedics must now submit a valid referral letter from a general practitioner before booking an appointment, unless they are returning for an approved follow-up check.",
      "Upon arrival at reception, please present both photo identification and your current health insurance card so staff can verify your policy coverage. Our system connects directly with major insurers; however, incomplete paperwork may delay registration. Patients whose plans do not include specialist visits should consult our billing desk before undergoing diagnostic tests.",
      "Policyholders enrolled in partner networks are eligible for cashless direct billing for standard consultations and laboratory work. If your insurer is outside our partner list, you will be asked to settle the invoice at the clinic and request your provider to reimburse eligible expenses afterwards. Note that patients managing chronic illnesses must renew their specialist referrals annually.",
      "When collecting medication from our on-site pharmacy, please double-check your prescription details and ask the pharmacist about any possible adverse interactions with existing treatments. Further assistance regarding claims or coverage limits is available from Patient Services Monday through Friday, 8:00 a.m. to 5:00 p.m."
    ],
    translationVi: [
      "Từ ngày 1 tháng 5, Trung tâm Y tế Greenfield cập nhật quy định hành chính đối với các lượt khám ngoại trú và hội chẩn chuyên khoa. Bệnh nhân muốn khám tim mạch, da liễu hoặc chỉnh hình giờ đây phải nộp giấy giới thiệu hợp lệ từ bác sĩ đa khoa trước khi đặt lịch hẹn, trừ trường hợp tái khám theo lịch đã được duyệt.",
      "Khi đến quầy lễ tân, vui lòng xuất trình cả giấy tờ tùy thân có ảnh và thẻ bảo hiểm y tế còn hiệu lực để nhân viên xác minh phạm vi bảo hiểm của bạn. Hệ thống của chúng tôi kết nối trực tiếp với các hãng bảo hiểm lớn; tuy nhiên, hồ sơ thiếu sót có thể làm chậm quá trình đăng ký. Bệnh nhân có gói bảo hiểm không bao gồm khám chuyên khoa nên hỏi quầy thu ngân trước khi thực hiện các xét nghiệm chẩn đoán.",
      "Người tham gia bảo hiểm thuộc mạng lưới đối tác đủ điều kiện thanh toán trực tiếp không dùng tiền mặt cho các buổi khám tiêu chuẩn và xét nghiệm. Nếu hãng bảo hiểm của bạn không nằm trong danh sách đối tác, bạn sẽ được yêu cầu thanh toán hóa đơn tại phòng khám và sau đó đề nghị nhà cung cấp hoàn trả các chi phí hợp lệ. Lưu ý rằng bệnh nhân đang điều trị bệnh mãn tính phải gia hạn giấy giới thiệu chuyên khoa hằng năm.",
      "Khi nhận thuốc tại nhà thuốc trong khuôn viên trung tâm, vui lòng kiểm tra kỹ thông tin đơn thuốc và hỏi dược sĩ về bất kỳ tương tác bất lợi nào có thể xảy ra với các phương pháp điều trị hiện tại. Hỗ trợ thêm về yêu cầu bồi thường hoặc hạn mức chi trả luôn sẵn sàng tại bộ phận Dịch vụ Bệnh nhân từ thứ Hai đến thứ Sáu, 8:00 sáng đến 5:00 chiều."
    ],
    keywordIds: [
      "health-1",
      "health-4",
      "health-5",
      "health-12",
      "health-13",
      "health-14",
      "health-15",
      "health-16",
      "health-17",
      "health-18"
    ],
    questions: [
      {
        id: "health-r2-q1",
        question: "Why has Greenfield Medical Centre issued this policy update?",
        options: [
          "To announce the closure of its on-site pharmacy",
          "To introduce free vaccinations for all local residents",
          "To clarify new referral, insurance verification, and billing procedures for outpatients",
          "To cancel all existing specialist appointments after 1 May"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng. Chính sách nêu các quy định cập nhật về giấy giới thiệu khám ngoại trú (đoạn 1), xác minh thẻ bảo hiểm (đoạn 2) và thanh toán trực tiếp hoặc hoàn trả (đoạn 3)."
      },
      {
        id: "health-r2-q2",
        question: "Under what condition must a patient pay the invoice directly at the clinic?",
        options: [
          "When their insurance company is not on the centre's partner list",
          "Whenever they visit for a scheduled follow-up appointment",
          "If they arrive after 5:00 p.m. on a weekday",
          "When they request medication from a general practitioner"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng. Đoạn 3 ghi: \"If your insurer is outside our partner list, you will be asked to settle the invoice at the clinic and request your provider to reimburse eligible expenses afterwards.\""
      },
      {
        id: "health-r2-q3",
        question: "The word \"eligible\" in paragraph 3 is closest in meaning to:",
        options: [
          "cancelled",
          "temporary",
          "optional",
          "qualified"
        ],
        answerIndex: 3,
        explanation: "Đáp án D đúng. Trong cụm \"eligible for cashless direct billing\" (đoạn 3), \"eligible\" có nghĩa là đủ điều kiện/đáp ứng tiêu chuẩn (qualified)."
      },
      {
        id: "health-r2-q4",
        question: "What is implied about patients managing long-term illnesses?",
        options: [
          "They do not need photo identification at reception",
          "Their initial specialist referral does not remain valid indefinitely",
          "They are excluded from all cashless billing programmes",
          "They must consult the billing desk before every pharmacy pickup"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng. Đoạn 3 cho biết: \"patients managing chronic illnesses must renew their specialist referrals annually\", nghĩa là giấy giới thiệu ban đầu không có hiệu lực vĩnh viễn mà cần gia hạn mỗi năm."
      }
    ]
  },
  {
    id: "money-r1",
    topicId: "money",
    title: "Your Monthly Account Summary & Security Reminder",
    genre: "Email",
    level: "B2",
    minutes: 3,
    paragraphs: [
      "Dear Valued Customer, your electronic bank statement for March is now ready in the mobile app. Please take a few minutes to review your closing balance and confirm that every listed transaction matches your personal receipts. Keeping track of regular spending helps you spot billing errors early.",
      "This month, you may notice a small surcharge if you made an international cash withdrawal at a non-partner ATM. As a reminder, the £10 monthly account fee will continue to be waived as long as you maintain an average balance of £1,000 or keep at least two active direct debits linked to your current account.",
      "We also encourage you to monitor your spending near month-end to avoid slipping into an unarranged overdraft. Spending beyond your available funds may incur daily interest and administration charges. Any negative balance that remains overdue for more than fourteen days could temporarily restrict your debit card privileges.",
      "Finally, never share one-time security codes by phone or email. If you suspect any fraudulent activity on your account, freeze your card immediately in the app and contact our support team to dispute the unrecognised charge within sixty days of your statement date."
    ],
    translationVi: [
      "Kính gửi Quý khách, bản sao kê ngân hàng điện tử tháng Ba của Quý khách hiện đã sẵn sàng trên ứng dụng di động. Vui lòng dành ít phút kiểm tra số dư cuối kỳ và xác nhận rằng mọi giao dịch được liệt kê đều khớp với hóa đơn cá nhân của bạn. Theo dõi chi tiêu thường xuyên giúp bạn phát hiện sớm các sai sót thanh toán.",
      "Trong tháng này, bạn có thể thấy một khoản phụ phí nhỏ nếu đã thực hiện rút tiền mặt quốc tế tại cây ATM ngoài hệ thống đối tác. Xin lưu ý rằng phí tài khoản 10 bảng mỗi tháng sẽ tiếp tục được miễn nếu bạn duy trì số dư trung bình từ 1.000 bảng trở lên hoặc giữ ít nhất hai ủy nhiệm chi tự động đang hoạt động liên kết với tài khoản thanh toán.",
      "Chúng tôi cũng khuyến khích bạn theo dõi chi tiêu vào cuối tháng để tránh rơi vào tình trạng thấu chi không thỏa thuận trước. Chi tiêu vượt quá số tiền hiện có có thể phát sinh lãi suất và phí quản lý hằng ngày. Bất kỳ số dư âm nào quá hạn hơn mười bốn ngày có thể khiến quyền sử dụng thẻ ghi nợ của bạn bị hạn chế tạm thời.",
      "Cuối cùng, tuyệt đối không chia sẻ mã bảo mật dùng một lần qua điện thoại hoặc email. Nếu bạn nghi ngờ có hoạt động gian lận nào trên tài khoản, hãy khóa thẻ ngay lập tức trên ứng dụng và liên hệ đội ngũ hỗ trợ của chúng tôi để khiếu nại khoản phí lạ trong vòng sáu mươi ngày kể từ ngày sao kê."
    ],
    keywordIds: [
      "money-1",
      "money-2",
      "money-3",
      "money-4",
      "money-5",
      "money-6",
      "money-7",
      "money-10",
      "money-13",
      "money-14",
      "money-15",
      "money-16",
      "money-18"
    ],
    questions: [
      {
        id: "money-r1-q1",
        question: "What is the primary purpose of this email?",
        options: [
          "To notify the customer about their statement, fee rules, and account security",
          "To offer a new fixed-rate mortgage with lower monthly instalments",
          "To inform the customer that their debit card has already been cancelled",
          "To announce the closure of all partner ATM locations abroad"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng vì email thông báo sao kê tháng Ba đã sẵn sàng (đoạn 1), nhắc về phụ phí và điều kiện miễn phí duy trì (đoạn 2), cảnh báo thấu chi (đoạn 3) và hướng dẫn bảo mật (đoạn 4)."
      },
      {
        id: "money-r1-q2",
        question: "How can an account holder avoid paying the £10 monthly account fee?",
        options: [
          "By withdrawing cash only from non-partner ATMs",
          "By freezing their debit card at the end of every month",
          "By keeping a £1,000 average balance or having two active direct debits",
          "By disputing at least one transaction within sixty days"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng. Đoạn 2 nêu: \"the £10 monthly account fee will continue to be waived as long as you maintain an average balance of £1,000 or keep at least two active direct debits linked to your current account.\""
      },
      {
        id: "money-r1-q3",
        question: "The word \"dispute\" in paragraph 4 is closest in meaning to:",
        options: [
          "approve",
          "challenge",
          "transfer",
          "calculate"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng. Trong cụm \"dispute the unrecognised charge\", \"dispute\" có nghĩa là khiếu nại, phản đối hoặc tranh chấp (challenge) một khoản tiền đáng ngờ."
      },
      {
        id: "money-r1-q4",
        question: "What will likely happen if a customer ignores a negative balance for three weeks?",
        options: [
          "The bank will automatically upgrade their account tier",
          "Their monthly £10 maintenance fee will be waived",
          "All direct debits will receive a cash reward",
          "Their debit card access may be temporarily restricted"
        ],
        answerIndex: 3,
        explanation: "Đáp án D đúng. Đoạn 3 viết rằng số dư âm quá hạn hơn 14 ngày (ba tuần là 21 ngày, tức lớn hơn 14 ngày) \"could temporarily restrict your debit card privileges\"."
      }
    ]
  },
  {
    id: "money-r2",
    topicId: "money",
    title: "Standard Terms for Fixed and Variable Home Loans",
    genre: "Contract clause",
    level: "C1",
    minutes: 4,
    paragraphs: [
      "Section 4.1 — Scheduled Repayments: Under this mortgage agreement, the borrower agrees to repay the principal and accrued charges in equal monthly instalments over the agreed loan term. Each scheduled repayment will be deducted automatically via direct debit from the nominated checking account on the fifth business day of every calendar month.",
      "Section 4.2 — Interest Calculation: Interest accrues daily on the outstanding loan balance and is compounded at the end of each billing cycle. Borrowers on a fixed-rate option enjoy predictable payments for the initial three years, after which the loan automatically transitions to a variable rate linked to the central bank benchmark plus a 1.8% margin.",
      "Section 4.3 — Early Settlement: Borrowers may make voluntary extra payments or pay off the remaining debt in full at any time. However, settling more than 10% of the principal in a single year during a fixed-rate period will incur an early-repayment surcharge equal to two months of standard interest.",
      "Section 4.4 — Missed Payments: Should a scheduled collection fail due to insufficient funds, the missed instalment becomes overdue immediately. Unpaid balances continue to generate daily interest and may trigger a £25 late-administration fee, unless the lender agrees to waive the charge under documented financial hardship provisions."
    ],
    translationVi: [
      "Mục 4.1 — Thanh toán theo lịch: Theo hợp đồng vay thế chấp mua nhà này, bên vay đồng ý hoàn trả tiền gốc và các khoản phí tích lũy thành các kỳ trả góp hằng tháng bằng nhau trong suốt thời hạn vay đã thỏa thuận. Mỗi khoản hoàn trả định kỳ sẽ được khấu trừ tự động qua ủy nhiệm chi từ tài khoản thanh toán chỉ định vào ngày làm việc thứ năm của mỗi tháng dương lịch.",
      "Mục 4.2 — Cách tính lãi suất: Tiền lãi được tính tích lũy hằng ngày trên số dư nợ còn lại và được nhập gốc vào cuối mỗi chu kỳ thanh toán. Khách hàng chọn gói lãi suất cố định sẽ được hưởng mức trả góp ổn định trong ba năm đầu tiên, sau đó khoản vay tự động chuyển sang lãi suất thả nổi gắn với lãi suất tham chiếu của ngân hàng trung ương cộng biên độ 1,8%.",
      "Mục 4.3 — Tất toán sớm: Bên vay có thể tự nguyện trả thêm hoặc trả hết toàn bộ khoản nợ còn lại bất cứ lúc nào. Tuy nhiên, việc thanh toán vượt quá 10% tiền gốc trong một năm trong giai đoạn lãi suất cố định sẽ phát sinh phụ phí trả nợ trước hạn tương đương hai tháng tiền lãi tiêu chuẩn.",
      "Mục 4.4 — Thanh toán trễ hạn: Nếu một đợt thu nợ định kỳ thất bại do không đủ số dư, kỳ trả góp bị lỡ sẽ lập tức chuyển sang trạng thái quá hạn. Số dư chưa thanh toán tiếp tục phát sinh lãi hằng ngày và có thể kéo theo phí quản lý trễ hạn 25 bảng, trừ khi bên cho vay đồng ý miễn khoản phí này theo các quy định về khó khăn tài chính có chứng từ."
    ],
    keywordIds: [
      "money-3",
      "money-4",
      "money-7",
      "money-8",
      "money-9",
      "money-10",
      "money-11",
      "money-12",
      "money-13",
      "money-16",
      "money-17",
      "money-18",
      "money-19",
      "money-20"
    ],
    questions: [
      {
        id: "money-r2-q1",
        question: "What do these contract clauses mainly outline?",
        options: [
          "Eligibility rules for opening a business checking account",
          "Steps for disputing fraudulent credit card transactions",
          "Tax exemptions available to first-time property buyers",
          "Repayment, interest, early settlement, and late-fee rules for a home loan"
        ],
        answerIndex: 3,
        explanation: "Đáp án D đúng vì bốn mục lần lượt quy định về lịch trả nợ (4.1), cách tính lãi cố định và thả nổi (4.2), phí tất toán sớm (4.3) và xử lý khi thanh toán trễ hạn (4.4) cho khoản vay thế chấp mua nhà."
      },
      {
        id: "money-r2-q2",
        question: "According to Section 4.2, how does interest accumulate on the loan?",
        options: [
          "It is charged only once at the end of the three-year fixed period",
          "It builds up every day on the remaining balance and compounds each cycle",
          "It stays fixed at 1.8% for the entire duration of the mortgage",
          "It is waived whenever the central bank adjusts its benchmark"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng. Mục 4.2 nêu rõ: \"Interest accrues daily on the outstanding loan balance and is compounded at the end of each billing cycle.\""
      },
      {
        id: "money-r2-q3",
        question: "The word \"deducted\" in Section 4.1 is closest in meaning to:",
        options: [
          "postponed",
          "borrowed",
          "subtracted",
          "refunded"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng. Trong câu \"Each scheduled repayment will be deducted automatically via direct debit from the nominated checking account\", \"deducted\" có nghĩa là được khấu trừ/trừ đi (subtracted) khỏi tài khoản."
      },
      {
        id: "money-r2-q4",
        question: "What can be inferred about paying off a mortgage early during the first three years?",
        options: [
          "Paying off the entire loan at once during the fixed period will trigger an extra fee",
          "Borrowers are strictly prohibited from making any extra payments",
          "No surcharge applies if the borrower settles 50% of the principal in one year",
          "Early settlement automatically extends the direct debit date"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng. Theo mục 4.2, giai đoạn lãi suất cố định kéo dài 3 năm đầu; theo mục 4.3, trả vượt quá 10% tiền gốc trong một năm ở giai đoạn cố định (bao gồm trả hết toàn bộ) sẽ chịu phụ phí bằng 2 tháng tiền lãi."
      }
    ]
  }
];
