import { ReadingPassage } from "../../types";

export const READING_PACK_2: ReadingPassage[] = [
  {
    id: "housing-r1",
    topicId: "housing",
    title: "End-of-Tenancy Checklist for Flat 4B",
    genre: "Email",
    level: "B2",
    minutes: 2,
    paragraphs: [
      "Dear Priya, Thank you for confirming that you intend to move out of Flat 4B at the end of next month. As your tenancy officially ends on 30 June, please treat this email as a reminder that your one-month notice period began on 1 June. Before returning your keys to our office, we kindly ask you to complete a few practical steps so everything goes smoothly.",
      "First, please check the move-in inventory you signed last year and make sure all items are clean and in their original places. Normal wear and tear, such as small marks on the walls or slightly faded curtains, will not affect your deposit. However, we may deduct cleaning or repair fees if any furniture is missing or damaged beyond ordinary use, or if rubbish is left in the communal hallway.",
      "Second, remember to take a final meter reading for both electricity and gas on the morning you leave, and send us clear photos of the displays. Doing so ensures that your utilities providers send you an accurate final bill rather than an estimated charge.",
      "Finally, please let your landlord or our maintenance team know immediately if you spot a dripping tap or a small leak under the sink before vacating. Prompt reporting helps us fix minor issues before the next resident arrives. Best regards, Sarah Jenkins, Property Manager."
    ],
    translationVi: [
      "Priya thân mến, cảm ơn bạn đã xác nhận dự định chuyển khỏi căn hộ 4B vào cuối tháng tới. Vì thời hạn thuê nhà của bạn chính thức kết thúc vào ngày 30 tháng 6, vui lòng xem email này như một lời nhắc rằng thời hạn báo trước một tháng của bạn đã bắt đầu từ ngày 1 tháng 6. Trước khi trả chìa khóa cho văn phòng chúng tôi, chúng tôi mong bạn hoàn tất một vài bước thực tế để mọi việc diễn ra suôn sẻ.",
      "Trước hết, vui lòng kiểm tra bản kê khai đồ đạc lúc nhận nhà mà bạn đã ký năm ngoái và đảm bảo mọi vật dụng đều sạch sẽ và ở đúng vị trí ban đầu. Hao mòn tự nhiên thông thường, chẳng hạn như các vết xước nhỏ trên tường hay rèm cửa hơi phai màu, sẽ không ảnh hưởng đến tiền đặt cọc của bạn. Tuy nhiên, chúng tôi có thể khấu trừ phí dọn dẹp hoặc sửa chữa nếu có đồ nội thất bị mất hoặc hư hỏng vượt quá mức sử dụng thông thường, hoặc nếu có rác bị bỏ lại ở hành lang dùng chung.",
      "Thứ hai, hãy nhớ ghi lại chỉ số đồng hồ cuối cùng cho cả điện và ga vào buổi sáng bạn rời đi, và gửi cho chúng tôi ảnh chụp rõ màn hình hiển thị. Việc này giúp đảm bảo các nhà cung cấp dịch vụ tiện ích gửi cho bạn hóa đơn cuối cùng chính xác thay vì mức phí ước tính.",
      "Cuối cùng, vui lòng báo ngay cho chủ nhà hoặc đội bảo trì của chúng tôi nếu bạn phát hiện vòi nước bị nhỏ giọt hoặc một chỗ rò rỉ nhỏ dưới bồn rửa trước khi dọn đi. Việc báo cáo kịp thời giúp chúng tôi khắc phục các sự cố nhỏ trước khi cư dân tiếp theo chuyển đến. Trân trọng, Sarah Jenkins, Quản lý bất động sản."
    ],
    keywordIds: [
      "housing-1",
      "housing-2",
      "housing-4",
      "housing-6",
      "housing-7",
      "housing-8",
      "housing-13",
      "housing-14",
      "housing-16",
      "housing-17",
      "housing-18",
      "housing-20"
    ],
    questions: [
      {
        id: "housing-r1-q1",
        question: "What is the main purpose of this email?",
        options: [
          "To inform a tenant that her monthly rent will increase soon",
          "To explain what a tenant needs to do before moving out",
          "To complain about furniture damaged inside Flat 4B",
          "To invite a tenant to renew her contract for another year"
        ],
        answerIndex: 1,
        explanation: "Trong đoạn 1, người quản lý cảm ơn Priya đã xác nhận chuyển đi vào cuối tháng tới và đề nghị cô hoàn tất một vài bước thực tế trước khi trả chìa khóa (\"complete a few practical steps\" trước khi kết thúc hợp đồng thuê)."
      },
      {
        id: "housing-r1-q2",
        question: "According to paragraph 2, when might money be taken from Priya's deposit?",
        options: [
          "If the curtains look slightly faded from sunlight",
          "If there are small marks caused by everyday living",
          "If furniture is missing or rubbish is left in shared spaces",
          "If she returns the apartment keys before 30 June"
        ],
        answerIndex: 2,
        explanation: "Đoạn 2 nêu rõ: hao mòn thông thường không ảnh hưởng đến tiền cọc, nhưng công ty có thể khấu trừ phí nếu đồ nội thất bị mất/hỏng quá mức hoặc rác bị bỏ lại ở hành lang dùng chung (\"if any furniture is missing or damaged beyond ordinary use, or if rubbish is left in the communal hallway\")."
      },
      {
        id: "housing-r1-q3",
        question: "The word \"vacating\" in paragraph 4 is closest in meaning to:",
        options: [
          "leaving",
          "cleaning",
          "renting",
          "redecorating"
        ],
        answerIndex: 0,
        explanation: "Trong đoạn 4, \"before vacating\" (trước khi rời đi/dọn ra khỏi căn hộ) nằm trong ngữ cảnh kiểm tra rò rỉ nước trước khi cư dân tiếp theo chuyển vào, nên \"vacating\" gần nghĩa nhất với \"leaving\"."
      },
      {
        id: "housing-r1-q4",
        question: "Why does the property manager ask for photos of the gas and electricity meters?",
        options: [
          "To prove that the kitchen appliances still work properly",
          "To calculate how much cleaning fee should be charged",
          "To check whether the landlord paid the previous bill",
          "To prevent energy companies from charging an estimated amount"
        ],
        answerIndex: 3,
        explanation: "Đoạn 3 giải thích việc gửi ảnh chỉ số đồng hồ cuối cùng giúp các nhà cung cấp tiện ích gửi hóa đơn cuối cùng chính xác thay vì mức phí ước tính (\"an accurate final bill rather than an estimated charge\")."
      }
    ]
  },
  {
    id: "housing-r2",
    topicId: "housing",
    title: "Residential Lease Agreement: Key Obligations and Termination",
    genre: "Contract clause",
    level: "C1",
    minutes: 3,
    paragraphs: [
      "Clause 4: Use of Premises and Subletting. This lease grants the tenant exclusive residential use of the furnished apartment described in Schedule A. The tenant shall keep the premises clean, avoid causing nuisance to neighbours in communal areas, and refrain from altering locks or internal fixtures without prior written consent. Under no circumstances may the tenant sublet the property, take in paying lodgers, or list any room on short-term holiday rental platforms.",
      "Clause 5: Repairs and Utilities. The landlord remains responsible for structural repairs, heating equipment, and essential building maintenance, provided that any water leak or electrical fault is reported promptly. Unless stated otherwise in the tenancy summary, the tenant is responsible for setting up and paying all utilities, including water, electricity, internet, and local council charges, throughout the fixed term.",
      "Clause 6: Rent Arrears and Termination. Rent is payable in advance on the first day of each calendar month. Should payments fall into arrears for more than fourteen days, the landlord will issue a formal written reminder outlining a repayment schedule. If the unpaid balance remains unresolved after twenty-eight days, the landlord reserves the right to terminate the agreement and begin legal eviction proceedings in accordance with local housing law.",
      "Clause 7: Ending the Agreement Early. Either party wishing to end the contract after the initial six-month break point must serve a written notice period of at least two calendar months."
    ],
    translationVi: [
      "Điều 4: Sử dụng khu nhà và cho thuê lại. Hợp đồng thuê này trao cho người thuê quyền cư trú riêng biệt đối với căn hộ có sẵn nội thất được mô tả trong Phụ lục A. Người thuê phải giữ gìn khu nhà sạch sẽ, tránh gây phiền hà cho hàng xóm ở các khu vực dùng chung, và không tự ý thay đổi ổ khóa hay thiết bị gắn cố định bên trong khi chưa có sự đồng ý bằng văn bản trước. Trong mọi trường hợp, người thuê không được cho thuê lại tài sản, nhận người ở trọ trả tiền, hay đăng bất kỳ phòng nào lên các nền tảng cho thuê nghỉ dưỡng ngắn hạn.",
      "Điều 5: Sửa chữa và tiện ích. Chủ nhà vẫn chịu trách nhiệm sửa chữa kết cấu, thiết bị sưởi và bảo trì thiết yếu của tòa nhà, với điều kiện mọi chỗ rò rỉ nước hoặc sự cố điện đều được báo cáo kịp thời. Trừ khi có quy định khác trong bản tóm tắt hợp đồng thuê, người thuê có trách nhiệm đăng ký và thanh toán tất cả các dịch vụ tiện ích, bao gồm nước, điện, internet và các khoản phí hội đồng địa phương, trong suốt thời hạn cố định.",
      "Điều 6: Nợ tiền thuê quá hạn và chấm dứt hợp đồng. Tiền thuê phải được thanh toán trước vào ngày đầu tiên của mỗi tháng dương lịch. Nếu việc thanh toán bị quá hạn hơn mười bốn ngày, chủ nhà sẽ gửi thông báo nhắc nhở chính thức bằng văn bản nêu rõ lịch trả nợ. Nếu khoản tiền chưa thanh toán vẫn chưa được giải quyết sau hai mươi tám ngày, chủ nhà bảo lưu quyền chấm dứt thỏa thuận và bắt đầu thủ tục pháp lý trục xuất khỏi nhà theo luật nhà ở địa phương.",
      "Điều 7: Chấm dứt thỏa thuận sớm. Bất kỳ bên nào muốn kết thúc hợp đồng sau mốc sáu tháng đầu tiên đều phải gửi thông báo báo trước bằng văn bản ít nhất hai tháng dương lịch."
    ],
    keywordIds: [
      "housing-1",
      "housing-2",
      "housing-3",
      "housing-5",
      "housing-6",
      "housing-7",
      "housing-9",
      "housing-10",
      "housing-11",
      "housing-12",
      "housing-15",
      "housing-16",
      "housing-17",
      "housing-18",
      "housing-19"
    ],
    questions: [
      {
        id: "housing-r2-q1",
        question: "According to Clause 4, what is the tenant strictly forbidden to do?",
        options: [
          "Use the furniture listed in Schedule A",
          "Ask the landlord for written permission to change locks",
          "Rent out a room to visitors or sublet the flat",
          "Walk through the communal areas of the building"
        ],
        answerIndex: 2,
        explanation: "Điều 4 khẳng định rõ người thuê tuyệt đối không được cho thuê lại tài sản, nhận người ở trọ trả tiền hoặc đăng phòng lên nền tảng cho thuê nghỉ dưỡng ngắn hạn (\"Under no circumstances may the tenant sublet the property, take in paying lodgers, or list any room on short-term holiday rental platforms\")."
      },
      {
        id: "housing-r2-q2",
        question: "What can be inferred from Clause 5 about the landlord's repair duties?",
        options: [
          "They depend on the tenant reporting leaks or faults without delay",
          "They only apply if the tenant pays extra maintenance fees",
          "They include paying the tenant's monthly internet and water bills",
          "They end automatically after the first six months of the lease"
        ],
        answerIndex: 0,
        explanation: "Điều 5 dùng cụm \"provided that any water leak or electrical fault is reported promptly\" (với điều kiện mọi sự cố rò rỉ nước hay điện được báo kịp thời), cho thấy nghĩa vụ sửa chữa của chủ nhà gắn liền với việc người thuê báo cáo sớm."
      },
      {
        id: "housing-r2-q3",
        question: "The word \"refrain\" in paragraph 1 is closest in meaning to:",
        options: [
          "ask someone else to do something",
          "pay an extra fee for something",
          "complain politely about something",
          "choose not to do something"
        ],
        answerIndex: 3,
        explanation: "Cụm \"refrain from altering locks or internal fixtures\" có nghĩa là kiềm chế/không làm việc thay đổi ổ khóa hoặc thiết bị cố định, nên \"refrain\" gần nghĩa nhất với \"choose not to do something\"."
      },
      {
        id: "housing-r2-q4",
        question: "What is the main focus of Clause 6 and Clause 7?",
        options: [
          "How tenants can negotiate lower monthly utility charges",
          "The procedures for unpaid rent and ending the contract",
          "Which appliances are covered under Schedule A",
          "How to register for local council charges after moving in"
        ],
        answerIndex: 1,
        explanation: "Điều 6 quy định về nợ tiền thuê quá hạn và quyền chấm dứt/trục xuất, còn Điều 7 quy định thời hạn báo trước để chấm dứt hợp đồng sớm; cả hai điều đều nói về xử lý nợ tiền thuê và chấm dứt hợp đồng."
      }
    ]
  },
  {
    id: "consumer-r1",
    topicId: "consumer",
    title: "NordicHome Store: Returns, Exchanges & Care Guide",
    genre: "Leaflet",
    level: "B1",
    minutes: 2,
    paragraphs: [
      "Thank you for shopping with NordicHome. If you change your mind about an item, we are happy to offer a full refund or an exchange within 30 days of delivery, provided the product is unused and in its original packaging. Please bring your paper receipt or show your digital order confirmation as proof of purchase at any branch.",
      "Items bought with a seasonal discount or in our clearance section are also eligible for return within 14 days, although sale accessories can only be swapped for another size or a store voucher rather than cash. Gift cards and personalised mugs are excluded from standard returns, as set out in our full terms and conditions on our website.",
      "If an appliance turns out to be faulty within the first year, please do not try to open or repair it yourself, as doing so will make your two-year warranty void. Instead, contact our customer care desk so we can arrange a free repair or replacement.",
      "Need to alter a furniture delivery slot? You can make a free cancellation up to 48 hours before your scheduled time. If you have a complaint about our service, speak to a store manager first; if we cannot solve the issue, you may submit a formal claim online."
    ],
    translationVi: [
      "Cảm ơn bạn đã mua sắm tại NordicHome. Nếu bạn đổi ý về một sản phẩm, chúng tôi sẵn lòng hoàn tiền đầy đủ hoặc đổi hàng trong vòng 30 ngày kể từ ngày giao hàng, với điều kiện sản phẩm chưa qua sử dụng và còn nguyên bao bì gốc. Vui lòng mang theo hóa đơn giấy hoặc xuất trình xác nhận đơn hàng điện tử làm bằng chứng mua hàng tại bất kỳ chi nhánh nào.",
      "Các mặt hàng mua theo chương trình giảm giá theo mùa hoặc trong khu vực xả hàng cũng đủ điều kiện trả lại trong vòng 14 ngày, dù phụ kiện giảm giá chỉ có thể đổi sang kích cỡ khác hoặc phiếu mua hàng tại cửa hàng chứ không hoàn tiền mặt. Thẻ quà tặng và cốc khắc tên riêng không nằm trong chính sách trả hàng tiêu chuẩn, như được nêu trong các điều khoản và điều kiện đầy đủ trên trang web của chúng tôi.",
      "Nếu một thiết bị gia dụng bị lỗi trong năm đầu tiên, xin vui lòng đừng tự mở hoặc tự sửa chữa vì làm vậy sẽ khiến giấy bảo hành hai năm của bạn bị vô hiệu. Thay vào đó, hãy liên hệ quầy chăm sóc khách hàng để chúng tôi sắp xếp sửa chữa hoặc thay thế miễn phí.",
      "Bạn cần thay đổi khung giờ giao đồ nội thất? Bạn có thể hủy miễn phí tối đa 48 giờ trước thời gian đã hẹn. Nếu bạn có khiếu nại về dịch vụ của chúng tôi, hãy trao đổi với quản lý cửa hàng trước; nếu chúng tôi không thể giải quyết vấn đề, bạn có thể gửi yêu cầu chính thức trực tuyến."
    ],
    keywordIds: [
      "consumer-1",
      "consumer-2",
      "consumer-3",
      "consumer-4",
      "consumer-5",
      "consumer-6",
      "consumer-7",
      "consumer-8",
      "consumer-10",
      "consumer-13",
      "consumer-14",
      "consumer-16",
      "consumer-17",
      "consumer-20"
    ],
    questions: [
      {
        id: "consumer-r1-q1",
        question: "What must a customer show when returning an item to a NordicHome branch?",
        options: [
          "A paper receipt or digital order confirmation",
          "A bank statement from the previous month",
          "A signed note from the delivery driver",
          "A photo of the unopened delivery box"
        ],
        answerIndex: 0,
        explanation: "Đoạn 1 hướng dẫn rõ khách hàng cần mang theo hóa đơn giấy hoặc xuất trình xác nhận đơn hàng điện tử làm bằng chứng mua hàng (\"bring your paper receipt or show your digital order confirmation as proof of purchase\")."
      },
      {
        id: "consumer-r1-q2",
        question: "What happens if a customer returns a clearance sale accessory within two weeks?",
        options: [
          "They receive a full cash refund within 30 days",
          "They are charged a fee for opening the packaging",
          "They must wait 48 hours for a manager's approval",
          "They can swap it for another size or get a store voucher"
        ],
        answerIndex: 3,
        explanation: "Đoạn 2 cho biết hàng mua trong mục xả hàng được trả trong vòng 14 ngày (hai tuần), nhưng phụ kiện giảm giá chỉ có thể đổi sang kích cỡ khác hoặc nhận phiếu mua hàng thay vì tiền mặt (\"swapped for another size or a store voucher rather than cash\")."
      },
      {
        id: "consumer-r1-q3",
        question: "The word \"excluded\" in paragraph 2 is closest in meaning to:",
        options: [
          "checked carefully",
          "left out",
          "sold cheaply",
          "wrapped separately"
        ],
        answerIndex: 1,
        explanation: "Câu \"Gift cards and personalised mugs are excluded from standard returns\" nghĩa là thẻ quà tặng và cốc cá nhân hóa bị loại trừ khỏi quy định trả hàng tiêu chuẩn, nên \"excluded\" gần nghĩa nhất với \"left out\"."
      },
      {
        id: "consumer-r1-q4",
        question: "Why does the leaflet advise customers not to open a faulty appliance themselves?",
        options: [
          "The internal parts are not stocked in local branches",
          "The store charges an extra cancellation fee for repairs",
          "Doing so cancels the two-year warranty protection",
          "Only delivery drivers are allowed to inspect appliances"
        ],
        answerIndex: 2,
        explanation: "Đoạn 3 cảnh báo không tự mở hay sửa thiết bị bị lỗi vì làm vậy sẽ khiến bảo hành hai năm bị vô hiệu (\"doing so will make your two-year warranty void\")."
      }
    ]
  },
  {
    id: "consumer-r2",
    topicId: "consumer",
    title: "Watchdog Urges Online Shoppers to Know Their Refund Rights",
    genre: "News article",
    level: "B2",
    minutes: 3,
    paragraphs: [
      "Consumer advocacy groups are warning shoppers not to give up when a retailer refuses to fix or replace a broken product. Under national consumer law, goods sold online or in shops must be of satisfactory quality and free from any hidden defect. When a newly bought phone or kitchen appliance stops working properly, customers are legally entitled to ask the seller—not just the manufacturer—for a repair, replacement, or refund.",
      "A recent survey found that nearly a third of buyers abandon a warranty claim after receiving an automated rejection email. Legal adviser Claire Bennett notes that many shoppers mistakenly accept a store credit voucher when they actually qualify for their money back. She advises keeping screenshots of product descriptions, payment records, and all messages sent to customer service as evidence.",
      "The report also highlights growing concern over counterfeit goods sold through third-party marketplace listings. Although platforms promise strict checks, some fake chargers and cosmetics still slip through. If an unsafe item causes damage or injury, buyers may be eligible for financial compensation in addition to a full reimbursement.",
      "When a seller ignores a formal complaint for more than eight weeks, consumers should escalate the dispute to an independent retail ombudsman, whose service is free to use. Reading a seller's cancellation rules and terms and conditions before checkout can also prevent costly surprises."
    ],
    translationVi: [
      "Các nhóm bảo vệ người tiêu dùng đang cảnh báo người mua sắm đừng bỏ cuộc khi một nhà bán lẻ từ chối sửa chữa hoặc thay thế sản phẩm bị hỏng. Theo luật tiêu dùng quốc gia, hàng hóa bán trực tuyến hay tại cửa hàng phải đạt chất lượng thỏa đáng và không có lỗi ẩn nào. Khi điện thoại hoặc thiết bị nhà bếp mới mua ngừng hoạt động bình thường, khách hàng có quyền hợp pháp yêu cầu người bán—chứ không chỉ nhà sản xuất—sửa chữa, đổi mới hoặc hoàn tiền.",
      "Một khảo sát gần đây cho thấy gần một phần ba người mua từ bỏ yêu cầu bảo hành sau khi nhận được email từ chối tự động. Cố vấn pháp lý Claire Bennett lưu ý rằng nhiều người mua nhầm lẫn chấp nhận phiếu tín dụng cửa hàng trong khi họ thực chất đủ điều kiện nhận lại tiền mặt. Bà khuyên nên lưu ảnh chụp màn hình mô tả sản phẩm, hồ sơ thanh toán và toàn bộ tin nhắn gửi bộ phận chăm sóc khách hàng làm bằng chứng.",
      "Báo cáo cũng nhấn mạnh mối lo ngại ngày càng tăng về hàng giả được bán qua các gian hàng bên thứ ba trên sàn thương mại điện tử. Dù các nền tảng cam kết kiểm tra nghiêm ngặt, một số bộ sạc và mỹ phẩm giả vẫn lọt qua. Nếu một món đồ không an toàn gây thiệt hại hoặc thương tích, người mua có thể đủ điều kiện nhận tiền bồi thường tài chính bên cạnh việc được hoàn lại toàn bộ tiền hàng.",
      "Khi người bán phớt lờ đơn khiếu nại chính thức quá tám tuần, người tiêu dùng nên chuyển vụ tranh chấp lên cơ quan thanh tra bán lẻ độc lập với dịch vụ hoàn toàn miễn phí. Việc đọc quy định hủy bỏ cùng các điều khoản và điều kiện của người bán trước khi thanh toán cũng giúp tránh những bất ngờ tốn kém."
    ],
    keywordIds: [
      "consumer-1",
      "consumer-2",
      "consumer-6",
      "consumer-7",
      "consumer-9",
      "consumer-10",
      "consumer-11",
      "consumer-12",
      "consumer-13",
      "consumer-15",
      "consumer-17",
      "consumer-18",
      "consumer-19",
      "consumer-20"
    ],
    questions: [
      {
        id: "consumer-r2-q1",
        question: "What is the main message of this news article?",
        options: [
          "Online marketplaces plan to ban all third-party sellers soon",
          "Manufacturers are solely responsible for repairing broken electronics",
          "Extended warranties are the only way to protect online purchases",
          "Shoppers have clear legal rights and should pursue unresolved claims"
        ],
        answerIndex: 3,
        explanation: "Xuyên suốt bài báo (từ đoạn 1 đến đoạn 4), các nhóm bảo vệ người tiêu dùng khuyên người mua không bỏ cuộc khi bị từ chối, nắm rõ quyền được sửa/đổi/hoàn tiền từ người bán, lưu bằng chứng và đưa khiếu nại lên cơ quan thanh tra nếu chưa được giải quyết."
      },
      {
        id: "consumer-r2-q2",
        question: "According to Claire Bennett in paragraph 2, what mistake do many shoppers make?",
        options: [
          "They delete their payment records immediately after delivery",
          "They accept store credit even when they have a right to a cash refund",
          "They fail to read automated emails within eight weeks",
          "They contact the manufacturer instead of saving product photos"
        ],
        answerIndex: 1,
        explanation: "Đoạn 2 dẫn lời Claire Bennett rằng nhiều người mua nhầm lẫn chấp nhận phiếu mua hàng/tín dụng của cửa hàng trong khi họ đủ điều kiện nhận lại tiền mặt (\"mistakenly accept a store credit voucher when they actually qualify for their money back\")."
      },
      {
        id: "consumer-r2-q3",
        question: "The word \"reimbursement\" in paragraph 3 is closest in meaning to:",
        options: [
          "paying back money spent",
          "checking product safety",
          "replacing a lost receipt",
          "banning a dishonest seller"
        ],
        answerIndex: 0,
        explanation: "Trong đoạn 3, \"financial compensation in addition to a full reimbursement\" chỉ việc bồi thường thiệt hại ngoài khoản hoàn trả toàn bộ số tiền đã mua hàng, nên \"reimbursement\" gần nghĩa nhất với \"paying back money spent\"."
      },
      {
        id: "consumer-r2-q4",
        question: "What can be inferred about the retail ombudsman mentioned in paragraph 4?",
        options: [
          "It charges consumers a small fee before reviewing complaints",
          "It only investigates disputes involving counterfeit chargers",
          "It steps in when a buyer and a seller cannot resolve a dispute directly",
          "It writes the cancellation rules for major online retailers"
        ],
        answerIndex: 2,
        explanation: "Đoạn 4 nêu rằng khi người bán phớt lờ khiếu nại quá 8 tuần, người tiêu dùng nên chuyển tranh chấp lên thanh tra bán lẻ độc lập (\"escalate the dispute to an independent retail ombudsman\"), cho thấy cơ quan này can thiệp khi hai bên không tự giải quyết được."
      }
    ]
  }
];
