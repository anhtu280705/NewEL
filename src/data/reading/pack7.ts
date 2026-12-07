import { ReadingPassage } from '../../types';

export const READING_PACK_7: ReadingPassage[] = [
  // ===== Customer Service & Negotiation =====
  {
    id: "customer-r1",
    topicId: "customer",
    title: "Re: Delivery Delay and Damaged Printers — Order #4829",
    genre: "Email",
    level: "B2",
    minutes: 3,
    paragraphs: [
      "Dear Ms Nguyen, Thank you for your enquiry yesterday regarding Order #4829. We were concerned to learn of your dissatisfaction after two of the three laser printers arrived three days late and one unit had a cracked paper tray. Please accept our sincere apologies for the inconvenience this disruption has caused your office.",
      "Our logistics team has already inspected the courier report so we can rectify the mistake promptly. A replacement printer has been dispatched from our regional warehouse this morning on a guaranteed next-day turnaround, and we have decided to waive all express shipping charges on this shipment.",
      "Regarding the second machine, which is showing an intermittent network error, our senior technician David Tran can call your IT coordinator at 2:00 p.m. today to troubleshoot the connection remotely. If the fault cannot be resolved during that call, we will include a second replacement unit at no extra cost.",
      "As a gesture of goodwill, we are also happy to reimburse the emergency printing expenses your team paid at a local copy shop this week. Simply reply with a photo of the receipt so our accounts desk can settle the amount and remain as responsive as possible to your needs."
    ],
    translationVi: [
      "Kính gửi chị Nguyễn, Cảm ơn chị đã gửi phản hồi hôm qua về Đơn hàng #4829. Chúng tôi rất lấy làm tiếc khi biết chị không hài lòng sau khi hai trong số ba máy in laser đến muộn ba ngày và một máy bị nứt khay giấy. Mong chị thông cảm và nhận lời xin lỗi chân thành của chúng tôi vì sự bất tiện mà sự cố này gây ra cho văn phòng của chị.",
      "Đội ngũ hậu cần của chúng tôi đã kiểm tra biên bản của đơn vị vận chuyển để có thể khắc phục sai sót một cách kịp thời. Một máy in thay thế đã được xuất kho khu vực sáng nay với thời gian giao hàng cam kết vào ngày hôm sau, và chúng tôi quyết định miễn toàn bộ phí giao hàng hỏa tốc cho chuyến hàng này.",
      "Về chiếc máy thứ hai đang gặp lỗi mạng chập chờn, kỹ thuật viên cao cấp David Trần của chúng tôi có thể gọi cho điều phối viên CNTT của chị lúc 14:00 hôm nay để kiểm tra và xử lý kết nối từ xa. Nếu lỗi không thể giải quyết dứt điểm trong cuộc gọi đó, chúng tôi sẽ gửi kèm thêm một máy thay thế thứ hai hoàn toàn miễn phí.",
      "Như một cử chỉ thiện chí, chúng tôi cũng sẵn sàng hoàn trả chi phí in ấn khẩn cấp mà nhóm của chị đã thanh toán tại cửa hàng photocopy địa phương trong tuần này. Chị chỉ cần trả lời email kèm ảnh chụp hóa đơn để bộ phận kế toán thanh toán và luôn phản hồi nhanh nhất có thể với nhu cầu của chị."
    ],
    keywordIds: [
      "customer-11",
      "customer-10",
      "customer-9",
      "customer-7",
      "customer-20",
      "customer-17",
      "customer-16",
      "customer-18",
      "customer-6",
      "customer-13",
      "customer-8",
      "customer-12"
    ],
    questions: [
      {
        id: "customer-r1-q1",
        question: "Why did the sender write this email?",
        options: [
          "To remind the client to pay an overdue invoice for three printers",
          "To apologise for delivery problems and explain how the supplier will fix them",
          "To announce a new price list for regional warehouse shipments",
          "To inform the client that her warranty claim has been rejected"
        ],
        answerIndex: 1,
        explanation: "Đáp án đúng là B. Trong đoạn 1, người gửi xin lỗi về việc giao hàng trễ và máy bị nứt khay giấy (\"sincere apologies for the inconvenience\"), rồi ở các đoạn 2–4 trình bày các biện pháp khắc phục như đổi máy, hỗ trợ kỹ thuật từ xa và hoàn tiền."
      },
      {
        id: "customer-r1-q2",
        question: "What does Ms Nguyen need to do to receive payment for her local printing costs?",
        options: [
          "Return the broken paper tray to the courier",
          "Schedule a call with the logistics team tomorrow",
          "Sign a new maintenance agreement with the supplier",
          "Send a photograph of the receipt by replying to the email"
        ],
        answerIndex: 3,
        explanation: "Đáp án đúng là D. Đoạn 4 nêu rõ: \"Simply reply with a photo of the receipt so our accounts desk can settle the amount\" (Chỉ cần trả lời email kèm ảnh chụp hóa đơn để kế toán thanh toán)."
      },
      {
        id: "customer-r1-q3",
        question: "The word \"rectify\" in paragraph 2 is closest in meaning to ____.",
        options: [
          "correct",
          "delay",
          "ignore",
          "cancel"
        ],
        answerIndex: 0,
        explanation: "Đáp án đúng là A. Cụm \"rectify the mistake promptly\" trong đoạn 2 mang nghĩa sửa chữa, khắc phục sai sót một cách nhanh chóng, đồng nghĩa với \"correct\"."
      },
      {
        id: "customer-r1-q4",
        question: "What can be inferred about the printer that has a network error?",
        options: [
          "It arrived in the same damaged box as the first unit.",
          "It cannot be repaired under any circumstances.",
          "The supplier hopes it can be fixed without needing a physical replacement.",
          "Ms Nguyen's IT coordinator has already replaced its cables."
        ],
        answerIndex: 2,
        explanation: "Đáp án đúng là C. Đoạn 3 cho biết kỹ thuật viên sẽ gọi để xử lý sự cố từ xa (\"troubleshoot the connection remotely\"), và chỉ khi không giải quyết được trong cuộc gọi đó mới gửi thêm máy thay thế thứ hai."
      }
    ]
  },
  {
    id: "customer-r2",
    topicId: "customer",
    title: "Negotiation Brief: Annual Packaging Supplier Renewal",
    genre: "Memo",
    level: "C1",
    minutes: 4,
    paragraphs: [
      "TO: Operations Director | FROM: Procurement Lead | SUBJECT: GreenPack Renewal Talks. Ahead of Friday's final meeting with GreenPack Solutions, this memo outlines our current position. Last month, GreenPack submitted a new quotation proposing a 9% price increase across all cardboard shipping boxes for the coming year.",
      "Because we purchase packaging materials in bulk—nearly 400,000 units annually—our team judged that increase excessive. We therefore sent a counter-offer asking GreenPack to limit the adjustment to 3% and introduce a 4% year-end rebate if our order volume exceeds 450,000 boxes.",
      "Initial talks stalled into a brief commercial dispute after GreenPack cited rising paper-pulp and fuel costs. However, when we continued to negotiate earlier this week, their commercial director offered a meaningful concession: GreenPack will freeze unit prices for 18 months at a 5% increase and guarantee a 48-hour turnaround on urgent restock requests.",
      "Although this compromise falls slightly short of our initial target, it shields our annual budget from unpredictable inflation next year and avoids the risk of switching suppliers before the peak shipping season. I recommend accepting this settlement promptly on one condition: GreenPack must provide written assurance that any late delivery will automatically trigger a 2% credit on the affected invoice."
    ],
    translationVi: [
      "GỬI: Giám đốc Vận hành | TỪ: Trưởng nhóm Mua hàng | CHỦ ĐỀ: Đàm phán gia hạn với GreenPack. Trước buổi họp chốt phương án vào thứ Sáu với GreenPack Solutions, bản ghi nhớ này tóm tắt lập trường hiện tại của chúng ta. Tháng trước, GreenPack đã gửi bản báo giá mới đề xuất tăng giá 9% đối với toàn bộ thùng carton giao hàng cho năm tới.",
      "Do chúng ta mua vật tư đóng gói với số lượng lớn — gần 400.000 thùng mỗi năm — nhóm đánh giá mức tăng đó là quá cao. Vì vậy, chúng tôi đã gửi một đề nghị trả giá lại yêu cầu GreenPack giới hạn mức điều chỉnh ở 3% và áp dụng khoản chiết khấu hoàn lại 4% vào cuối năm nếu sản lượng đặt hàng vượt 450.000 thùng.",
      "Các cuộc trao đổi ban đầu bị chững lại thành một bất đồng thương mại ngắn sau khi GreenPack viện dẫn chi phí bột giấy và nhiên liệu tăng cao. Tuy nhiên, khi chúng tôi tiếp tục đàm phán đầu tuần này, giám đốc thương mại của họ đã đưa ra một nhượng bộ đáng kể: GreenPack sẽ giữ nguyên đơn giá trong 18 tháng ở mức tăng 5% và cam kết thời gian xử lý 48 giờ cho các yêu cầu bổ sung hàng khẩn cấp.",
      "Mặc dù phương án dung hòa này vẫn thấp hơn một chút so với mục tiêu ban đầu, nó bảo vệ ngân sách hằng năm của chúng ta khỏi lạm phát khó lường trong năm tới và tránh được rủi ro thay đổi nhà cung cấp trước mùa cao điểm giao hàng. Tôi đề xuất chấp nhận thỏa thuận dàn xếp này kịp thời với một điều kiện: GreenPack phải cung cấp cam kết bằng văn bản rằng bất kỳ lần giao hàng trễ nào cũng sẽ tự động kích hoạt khoản khấu trừ 2% trên hóa đơn bị ảnh hưởng."
    ],
    keywordIds: [
      "customer-1",
      "customer-15",
      "customer-4",
      "customer-14",
      "customer-5",
      "customer-2",
      "customer-3",
      "customer-17",
      "customer-19",
      "customer-20"
    ],
    questions: [
      {
        id: "customer-r2-q1",
        question: "What is the main purpose of this memo?",
        options: [
          "To announce that GreenPack Solutions has been replaced by a cheaper vendor",
          "To complain about damaged cardboard boxes delivered last month",
          "To brief the Operations Director on supplier negotiations and recommend a deal",
          "To request extra warehouse space for 450,000 shipping boxes"
        ],
        answerIndex: 2,
        explanation: "Đáp án đúng là C. Đoạn 1 nêu bản memo tóm tắt lập trường đàm phán trước buổi họp thứ Sáu (\"outlines our current position\") và đoạn 4 đưa ra khuyến nghị chấp nhận thỏa thuận kèm điều kiện."
      },
      {
        id: "customer-r2-q2",
        question: "Under the procurement team's counter-offer, when would the company receive a 4% rebate?",
        options: [
          "If annual orders rise above 450,000 boxes",
          "If GreenPack delivers orders within 48 hours",
          "If paper-pulp prices drop below last year's level",
          "If the Operations Director signs the contract before Friday"
        ],
        answerIndex: 0,
        explanation: "Đáp án đúng là A. Đoạn 2 ghi rõ: \"introduce a 4% year-end rebate if our order volume exceeds 450,000 boxes\" (hoàn chiết khấu 4% cuối năm nếu sản lượng đặt hàng vượt 450.000 thùng)."
      },
      {
        id: "customer-r2-q3",
        question: "The word \"concession\" in paragraph 3 is closest in meaning to ____.",
        options: [
          "a penalty fee",
          "a cancellation notice",
          "a secret complaint",
          "a compromise offered"
        ],
        answerIndex: 3,
        explanation: "Đáp án đúng là D. Trong bối cảnh đàm phán ở đoạn 3, GreenPack đồng ý giữ giá 18 tháng ở mức tăng 5% và đảm bảo xử lý 48 giờ — đây là một sự nhượng bộ/thỏa hiệp đưa ra cho phía đối tác (\"a compromise offered\")."
      },
      {
        id: "customer-r2-q4",
        question: "What can be inferred about the Procurement Lead's recommendation in paragraph 4?",
        options: [
          "The company expects paper prices to fall sharply over the next 18 months.",
          "The company should not finalise the deal unless delivery reliability is guaranteed in writing.",
          "GreenPack has already paid a 2% credit for last month's late shipment.",
          "The Operations Director prefers to switch to a 9% price increase."
        ],
        answerIndex: 1,
        explanation: "Đáp án đúng là B. Đoạn 4 nhấn mạnh đề xuất chấp nhận thỏa thuận \"on one condition\" (với một điều kiện duy nhất) là GreenPack phải cam kết bằng văn bản việc bồi hoàn 2% nếu giao hàng trễ."
      }
    ]
  },

  // ===== Policies, Legal & Compliance =====
  {
    id: "policy-r1",
    topicId: "policy",
    title: "Updated Warehouse Safety and Incident Reporting Notice",
    genre: "Notice",
    level: "B2",
    minutes: 3,
    paragraphs: [
      "Following a minor forklift incident in Bay 3 last Thursday afternoon, the Health and Safety Committee has carefully reviewed our warehouse operating procedure. Although no staff member was injured and no stock was damaged, the internal investigation showed that several everyday safety rules were being overlooked during busy dispatch hours.",
      "With immediate effect, wearing steel-toe boots and high-visibility vests is mandatory for all personnel entering loading bays, including visiting delivery drivers and maintenance contractors. In addition, the company strictly prohibits the use of handheld mobile phones or personal earphones while operating forklifts, pallet trucks, or lifting equipment.",
      "Supervisors also remind staff to stay alert to common workplace hazards such as spilled liquids, loose packaging straps, and cardboard boxes blocking emergency fire exits. As a basic precaution, drivers must reduce speed at every junction, sound their horn, and check overhead mirrors before reversing out of any storage aisle.",
      "Under national workplace safety regulations, management has a duty to strictly enforce these rules across all shifts. Supervisors will carry out unannounced weekly checks in the loading area, and any repeated violation may lead to formal disciplinary action or a personal safety penalty. Please report all hazards or near misses to the duty manager immediately."
    ],
    translationVi: [
      "Sau một sự cố xe nâng nhỏ tại Khoang số 3 vào chiều thứ Năm tuần trước, Ủy ban An toàn và Sức khỏe Lao động đã rà soát kỹ lưỡng quy trình vận hành kho hàng của chúng ta. Dù không có nhân viên nào bị thương và không có hàng hóa nào bị hư hỏng, cuộc điều tra nội bộ cho thấy một số quy tắc an toàn thường ngày đã bị bỏ qua trong các giờ cao điểm xuất hàng.",
      "Có hiệu lực ngay lập tức, việc mang giày bảo hộ mũi thép và áo phản quang là bắt buộc đối với toàn bộ nhân sự bước vào khu vực bốc dỡ hàng, bao gồm cả tài xế giao nhận bên ngoài và nhà thầu bảo trì. Ngoài ra, công ty nghiêm cấm việc sử dụng điện thoại di động cầm tay hoặc tai nghe cá nhân khi đang vận hành xe nâng, xe kéo hàng hay thiết bị nâng hạ.",
      "Các giám sát viên cũng nhắc nhở nhân viên cảnh giác với những mối nguy hiểm phổ biến tại nơi làm việc như chất lỏng bị đổ, dây đai đóng gói bung lỏng và thùng carton chắn lối thoát hiểm chữa cháy. Như một biện pháp phòng ngừa cơ bản, tài xế phải giảm tốc độ tại mọi ngã rẽ, bấm còi và kiểm tra gương cầu lồi trên cao trước khi lùi ra khỏi bất kỳ lối đi chứa hàng nào.",
      "Theo các quy định an toàn lao động quốc gia, ban quản lý có trách nhiệm thực thi nghiêm những quy tắc này trong mọi ca làm việc. Giám sát viên sẽ tiến hành kiểm tra đột xuất hằng tuần tại khu vực bốc dỡ, và bất kỳ hành vi vi phạm lặp lại nào đều có thể dẫn đến hình thức kỷ luật chính thức hoặc mức phạt về an toàn cá nhân. Vui lòng báo ngay mọi mối nguy hoặc tình huống suýt xảy ra tai nạn cho quản lý trực ca."
    ],
    keywordIds: [
      "policy-19",
      "policy-4",
      "policy-11",
      "policy-12",
      "policy-17",
      "policy-18",
      "policy-2",
      "policy-15",
      "policy-13",
      "policy-14"
    ],
    questions: [
      {
        id: "policy-r1-q1",
        question: "Why was this notice issued?",
        options: [
          "To tighten warehouse safety rules after a recent forklift incident",
          "To announce the construction of a new loading area in Bay 3",
          "To inform drivers about new overtime pay rates during busy hours",
          "To invite staff to apply for a position on the Safety Committee"
        ],
        answerIndex: 0,
        explanation: "Đáp án đúng là A. Đoạn 1 cho biết thông báo được đưa ra sau sự cố xe nâng nhỏ ở Khoang số 3 (\"Following a minor forklift incident in Bay 3\") và cuộc điều tra phát hiện một số quy tắc an toàn đang bị lơ là."
      },
      {
        id: "policy-r1-q2",
        question: "Which behaviour is completely banned according to paragraph 2?",
        options: [
          "Entering the warehouse during busy dispatch hours",
          "Asking visiting drivers to wear high-visibility vests",
          "Using a handheld phone while driving a forklift or pallet truck",
          "Reversing out of an aisle after sounding the horn"
        ],
        answerIndex: 2,
        explanation: "Đáp án đúng là C. Đoạn 2 ghi: \"the company strictly prohibits the use of handheld mobile phones while operating forklifts or pallet trucks\" (cấm tuyệt đối dùng điện thoại cầm tay khi vận hành xe nâng)."
      },
      {
        id: "policy-r1-q3",
        question: "The word \"mandatory\" in paragraph 2 is closest in meaning to ____.",
        options: [
          "optional",
          "compulsory",
          "temporary",
          "convenient"
        ],
        answerIndex: 1,
        explanation: "Đáp án đúng là B. \"Mandatory\" có nghĩa là bắt buộc phải thực hiện theo quy định, đồng nghĩa với \"compulsory\"."
      },
      {
        id: "policy-r1-q4",
        question: "What does the notice suggest about the unannounced weekly checks?",
        options: [
          "They will only apply to visiting delivery drivers.",
          "They will replace the need to report near misses to managers.",
          "They are conducted solely to test warehouse lighting.",
          "They are intended to ensure staff consistently follow safety rules."
        ],
        answerIndex: 3,
        explanation: "Đáp án đúng là D. Đoạn 4 nêu việc kiểm tra đột xuất hằng tuần nằm trong trách nhiệm thực thi nghiêm các quy tắc (\"strictly enforce these rules\") và xử lý nếu tái phạm."
      }
    ]
  },
  {
    id: "policy-r2",
    topicId: "policy",
    title: "Employee Data Privacy and Compliance Policy (2026 Revision)",
    genre: "Policy",
    level: "C1",
    minutes: 4,
    paragraphs: [
      "This document sets out our updated Data Privacy and Compliance Policy, incorporating the March 2026 amendment approved by the Legal Department. All permanent employees, interns, and external contractors must adhere to these guidelines whenever handling customer, supplier, or staff records.",
      "Personal details—including national ID numbers, bank accounts, and health certificates—are classified as strictly confidential. To protect data privacy, the IT team will restrict access to human-resources and billing folders so that staff view only records required for their specific duties. Exporting client spreadsheets to unapproved cloud drives is prohibited unless written authorisation is obtained from a department head.",
      "Every employee has a clear obligation to report any lost company device, misdirected email, or suspected system leak within two hours of discovery. Employment agreements also contain a post-employment clause reminding departing staff that sensitive commercial information may never be shared with competitors.",
      "These standards align closely with national data-protection regulations, under which corporate liability for careless data handling or unapproved disclosure can reach substantial sums. Internal compliance specialists will conduct a formal audit across all regional departments this October, and team managers are instructed to enforce every provision consistently and without exception."
    ],
    translationVi: [
      "Tài liệu này quy định Chính sách Quyền riêng tư Dữ liệu và Tuân thủ mới cập nhật của chúng tôi, bao gồm phần sửa đổi tháng 3 năm 2026 đã được Phòng Pháp chế phê duyệt. Toàn bộ nhân viên chính thức, thực tập sinh và nhà thầu bên ngoài phải tuân thủ các hướng dẫn này bất cứ khi nào xử lý hồ sơ khách hàng, nhà cung cấp hoặc nhân viên.",
      "Thông tin cá nhân — bao gồm số căn cước, tài khoản ngân hàng và giấy khám sức khỏe — được phân loại là thông tin bảo mật tuyệt đối. Để bảo vệ quyền riêng tư dữ liệu, phòng CNTT sẽ hạn chế quyền truy cập các thư mục nhân sự và thanh toán sao cho nhân viên chỉ xem được những hồ sơ phục vụ đúng nhiệm vụ của mình. Việc xuất bảng tính khách hàng lên các ổ lưu trữ đám mây chưa được phê duyệt bị nghiêm cấm trừ khi có văn bản cho phép từ trưởng bộ phận.",
      "Mỗi nhân viên có nghĩa vụ rõ ràng phải báo cáo mọi thiết bị công ty bị thất lạc, email gửi nhầm địa chỉ hoặc nghi ngờ rò rỉ hệ thống trong vòng hai giờ kể từ khi phát hiện. Hợp đồng lao động cũng có điều khoản sau nghỉ việc nhắc nhở nhân viên đã rời công ty rằng thông tin thương mại nhạy cảm không bao giờ được phép chia sẻ cho đối thủ cạnh tranh.",
      "Các tiêu chuẩn này phù hợp chặt chẽ với quy định bảo vệ dữ liệu quốc gia, theo đó trách nhiệm pháp lý của doanh nghiệp đối với việc xử lý dữ liệu bất cẩn hoặc tiết lộ trái phép có thể lên tới số tiền rất lớn. Các chuyên viên tuân thủ nội bộ sẽ tiến hành cuộc kiểm tra đánh giá chính thức trên tất cả các phòng ban khu vực vào tháng 10 tới, và các trưởng nhóm được yêu cầu thực thi nhất quán mọi điều khoản không có ngoại lệ."
    ],
    keywordIds: [
      "policy-9",
      "policy-1",
      "policy-16",
      "policy-3",
      "policy-8",
      "policy-10",
      "policy-12",
      "policy-6",
      "policy-5",
      "policy-2",
      "policy-7",
      "policy-20",
      "policy-15"
    ],
    questions: [
      {
        id: "policy-r2-q1",
        question: "What is the main subject of this policy document?",
        options: [
          "Procedures for calculating annual bonuses for contractors",
          "Rules for ordering new laptops through the IT department",
          "Guidelines for scheduling October staff holidays",
          "Company rules and legal obligations for protecting sensitive data"
        ],
        answerIndex: 3,
        explanation: "Đáp án đúng là D. Toàn văn bản trình bày chính sách cập nhật về quyền riêng tư dữ liệu, phân loại thông tin mật, nghĩa vụ báo cáo sự cố, điều khoản bảo mật và trách nhiệm pháp lý."
      },
      {
        id: "policy-r2-q2",
        question: "According to paragraph 2, when may an employee export client spreadsheets to an unapproved cloud drive?",
        options: [
          "Whenever the employee is working outside the office",
          "Only after receiving written permission from a department head",
          "After deleting bank account numbers from the file",
          "During the annual October compliance audit"
        ],
        answerIndex: 1,
        explanation: "Đáp án đúng là B. Đoạn 2 nêu rõ: \"Exporting client spreadsheets to unapproved cloud drives is prohibited unless written authorisation is obtained from a department head\" (bị cấm trừ khi có văn bản cho phép của trưởng bộ phận)."
      },
      {
        id: "policy-r2-q3",
        question: "The word \"amendment\" in paragraph 1 is closest in meaning to ____.",
        options: [
          "a penalty",
          "a complaint",
          "a revision",
          "a prediction"
        ],
        answerIndex: 2,
        explanation: "Đáp án đúng là C. \"Amendment\" là sự sửa đổi, bổ sung đối với một chính sách hoặc văn bản (phù hợp với tiêu đề \"2026 Revision\"), gần nghĩa nhất với \"a revision\"."
      },
      {
        id: "policy-r2-q4",
        question: "What does the policy imply about employees who leave the company?",
        options: [
          "They remain bound by confidentiality rules even after their employment ends.",
          "They are exempt from reporting lost laptops once they hand in their notice.",
          "They are allowed to keep copies of supplier folders for personal reference.",
          "They must attend the October internal audit in person."
        ],
        answerIndex: 0,
        explanation: "Đáp án đúng là A. Đoạn 3 nhắc đến \"a post-employment clause reminding departing staff that sensitive commercial information may never be shared with competitors\", ngụ ý nghĩa vụ bảo mật vẫn tiếp tục có hiệu lực sau khi nghỉ việc."
      }
    ]
  }
];
