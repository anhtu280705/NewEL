import { ReadingPassage } from '../../types';

export const READING_PACK_1: ReadingPassage[] = [
  {
    id: "daily-r1",
    topicId: "daily",
    title: "Building Notice: Water & Electricity Check",
    genre: "Notice",
    level: "A2",
    minutes: 2,
    paragraphs: [
      "Dear residents, please read this important notice about our building maintenance this Thursday morning. Our team needs to repair the main power line on the second floor, so the electricity will be off from 9:00 a.m. to 11:30 a.m.",
      "We want to remind everyone to charge your phones and laptops before 9:00 a.m. During this time, the lift will not work, and the repair work may be a little noisy for people living on the lower floors. Please let your neighbours know if they are away.",
      "In addition, our garbage collection schedule will change slightly this week. Trucks will come at 7:00 a.m. on Friday instead of Thursday afternoon. Please keep your rubbish bags tied and leave the shared hallway tidy and clear.",
      "A building manager will be available at the ground-floor office from 8:00 a.m. if you need help or a spare lift card for the stairs door. Thank you for your patience and cooperation."
    ],
    translationVi: [
      "Thân gửi cư dân, vui lòng đọc thông báo quan trọng này về việc bảo trì tòa nhà vào sáng thứ Năm tuần này. Đội ngũ của chúng tôi cần sửa chữa đường dây điện chính ở tầng hai, vì vậy điện sẽ bị cắt từ 9:00 sáng đến 11:30 trưa.",
      "Chúng tôi muốn nhắc mọi người sạc điện thoại và máy tính xách tay trước 9:00 sáng. Trong thời gian này, thang máy sẽ không hoạt động và việc sửa chữa có thể hơi ồn ào đối với những người sống ở các tầng thấp. Vui lòng báo cho hàng xóm của bạn biết nếu họ đang đi vắng.",
      "Ngoài ra, lịch trình thu gom rác tuần này sẽ thay đổi một chút. Xe rác sẽ đến lúc 7:00 sáng thứ Sáu thay vì chiều thứ Năm. Vui lòng buộc kín túi rác và giữ cho hành lang chung gọn gàng, thông thoáng.",
      "Quản lý tòa nhà sẽ có mặt tại văn phòng tầng trệt từ 8:00 sáng nếu bạn cần hỗ trợ hoặc cần thẻ dự phòng để mở cửa cầu thang bộ. Cảm ơn sự kiên nhẫn và hợp tác của quý vị."
    ],
    keywordIds: [
      "daily-1",
      "daily-5",
      "daily-6",
      "daily-9",
      "daily-10",
      "daily-11",
      "daily-12",
      "daily-13",
      "daily-14",
      "daily-18",
      "daily-20"
    ],
    questions: [
      {
        id: "daily-r1-q1",
        question: "What is the main purpose of this notice?",
        options: [
          "To tell residents about a power repair and a new garbage pickup time",
          "To invite residents to a building meeting on Friday afternoon",
          "To announce higher monthly rent for apartments on the second floor",
          "To explain how to use the new lift card in the hallway"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng vì thông báo báo cho cư dân biết về việc cắt điện để sửa đường dây vào sáng thứ Năm và sự thay đổi giờ thu gom rác tuần này."
      },
      {
        id: "daily-r1-q2",
        question: "When will the garbage trucks arrive this week?",
        options: [
          "At 9:00 a.m. on Thursday",
          "At 11:30 a.m. on Thursday",
          "At 7:00 a.m. on Friday",
          "At 8:00 a.m. on Friday"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng vì đoạn 3 nêu rõ: 'Trucks will come at 7:00 a.m. on Friday instead of Thursday afternoon.'"
      },
      {
        id: "daily-r1-q3",
        question: "In paragraph 3, the word 'tidy' is closest in meaning to:",
        options: [
          "dark",
          "clean and neat",
          "crowded",
          "locked"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng vì 'tidy' nghĩa là gọn gàng, sạch sẽ, ngăn nắp, phù hợp với ngữ cảnh giữ hành lang chung thông thoáng."
      },
      {
        id: "daily-r1-q4",
        question: "What can we guess about people living on the fourth floor during the repair?",
        options: [
          "They will have to use the stairs between 9:00 a.m. and 11:30 a.m.",
          "They will not hear any noise at all during the morning.",
          "Their electricity will stay on because the repair is on the second floor.",
          "They must move their rubbish bags to the ground-floor office."
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng vì đoạn 2 cho biết thang máy sẽ không hoạt động ('the lift will not work') trong thời gian mất điện, nên cư dân tầng cao sẽ phải đi cầu thang bộ."
      }
    ]
  },
  {
    id: "daily-r2",
    topicId: "daily",
    title: "My New Routine in a Shared Flat",
    genre: "Blog ngắn",
    level: "B1",
    minutes: 3,
    paragraphs: [
      "Last month, I moved into a small two-bedroom flat with my friend Minh. At first, everything felt strange, and our old furniture barely fit in the living room. However, after one week of unpacking, the place started to feel warm and comfortable.",
      "The flat is very convenient because the bus stop and a mini-mart are just downstairs. The main street outside gets quite crowded in the evening, so we usually keep the balcony door closed while cooking dinner or studying.",
      "To avoid stress, we agreed on a simple weekly routine for our household chores. I take care of the kitchen and sweep the floor, while Minh does the laundry on Sunday mornings. Sharing tasks helps keep our home clean without taking too much time.",
      "We also share a phone note to track the monthly rent and utility bills, including water and internet. Splitting expenses clearly from the start has made living together easy, calm, and much cheaper than renting alone."
    ],
    translationVi: [
      "Tháng trước, tôi chuyển vào một căn hộ hai phòng ngủ nhỏ cùng người bạn tên Minh. Ban đầu mọi thứ có vẻ lạ lẫm, và đồ đạc cũ của chúng tôi vừa khít trong phòng khách. Tuy nhiên, sau một tuần dỡ đồ, căn nhà bắt đầu mang lại cảm giác ấm áp và thoải mái.",
      "Căn hộ rất thuận tiện vì trạm xe buýt và cửa hàng tiện lợi nằm ngay dưới nhà. Con đường lớn bên ngoài khá đông đúc vào buổi tối, nên chúng tôi thường đóng cửa ban công khi nấu bữa tối hoặc học bài.",
      "Để tránh căng thẳng, chúng tôi thống nhất một lịch sinh hoạt hằng tuần đơn giản cho các việc nhà. Tôi phụ trách nhà bếp và quét sàn, còn Minh giặt giũ vào các sáng Chủ nhật. Chia sẻ công việc giúp giữ nhà cửa sạch sẽ mà không tốn quá nhiều thời gian.",
      "Chúng tôi cũng dùng chung một ghi chú trên điện thoại để theo dõi tiền thuê nhà hằng tháng và các hóa đơn điện nước, internet. Việc chia rõ chi phí ngay từ đầu giúp cuộc sống chung trở nên nhẹ nhàng, thoải mái và tiết kiệm hơn nhiều so với thuê nhà một mình."
    ],
    keywordIds: [
      "daily-2",
      "daily-3",
      "daily-4",
      "daily-7",
      "daily-8",
      "daily-15",
      "daily-16",
      "daily-17",
      "daily-19"
    ],
    questions: [
      {
        id: "daily-r2-q1",
        question: "What is the blog post mainly about?",
        options: [
          "How two friends manage daily life and costs in a shared flat",
          "Why renting an apartment alone is better than sharing",
          "Problems with buying second-hand furniture online",
          "A bad experience with noisy street traffic at night"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng vì bài blog kể về việc tác giả chuyển vào ở ghép với bạn, chia việc nhà và quản lý tiền thuê nhà, hóa đơn."
      },
      {
        id: "daily-r2-q2",
        question: "Which chore is Minh responsible for?",
        options: [
          "Cleaning the kitchen",
          "Sweeping the living room floor",
          "Doing the laundry on Sundays",
          "Paying the bus fare"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng vì đoạn 3 viết: 'while Minh does the laundry on Sunday mornings.'"
      },
      {
        id: "daily-r2-q3",
        question: "In paragraph 2, why does the writer say the flat is 'convenient'?",
        options: [
          "It has two large bedrooms and a big balcony.",
          "Public transport and a small shop are very close by.",
          "The street outside is always quiet and empty.",
          "The furniture was already inside the flat."
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng vì đoạn 2 giải thích căn hộ 'convenient' (thuận tiện) là do trạm xe buýt và cửa hàng mini nằm ngay tầng dưới."
      },
      {
        id: "daily-r2-q4",
        question: "Why do the roommates use a shared phone note?",
        options: [
          "To write down shopping lists for dinner",
          "To remind each other to close the balcony door",
          "To keep a clear record of rent and monthly bills",
          "To check when the bus arrives downstairs"
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng vì đoạn 4 nêu rõ họ dùng ghi chú chung trên điện thoại để theo dõi tiền thuê nhà và các hóa đơn hằng tháng."
      }
    ]
  },
  {
    id: "food-shop-r1",
    topicId: "food-shop",
    title: "Weekend Market Chat",
    genre: "Tin nhắn / Chat",
    level: "A2",
    minutes: 2,
    paragraphs: [
      "Lan: Hey Nam, I'm at the grocery shop near our street right now. Do you still want to cook noodle soup tonight? I've already picked up some fresh herbs, tomatoes, and chicken.",
      "Nam: Yes, please! Could you check if they have coconut milk and garlic? Those are the last two ingredients we need. Also, grab a light snack for tomorrow morning if you see anything nice.",
      "Lan: Bad news—the small cans of coconut milk are out of stock today. Only the big bottles are left, and the price tag says 45,000 dong. Wait, there's a 20% discount on fruit juice too!",
      "Nam: That's fine, get the big bottle. Just a quick tip: the card machine was broken yesterday, so bring enough cash. Is there a long queue at the checkout? I can walk over and help you carry the bags."
    ],
    translationVi: [
      "Lan: Này Nam, mình đang ở cửa hàng tạp hóa gần phố mình đây. Tối nay bạn vẫn muốn nấu bún/phở chứ? Mình đã chọn ít rau thơm tươi, cà chua và thịt gà rồi.",
      "Nam: Có chứ! Bạn xem giúp mình họ có nước cốt dừa với tỏi không nhé? Đó là hai nguyên liệu cuối cùng chúng ta cần. Với lại, lấy thêm ít đồ ăn nhẹ cho sáng mai nếu thấy món nào ngon nhé.",
      "Lan: Tin buồn là lon nước cốt dừa nhỏ hôm nay hết hàng rồi. Chỉ còn chai lớn thôi, và nhãn giá ghi 45.000 đồng. À, nước ép trái cây cũng đang được giảm giá 20% đấy!",
      "Nam: Không sao đâu, lấy chai lớn đi. Nhắc nhanh bạn là máy quẹt thẻ hôm qua bị hỏng nên nhớ mang đủ tiền mặt nhé. Ở quầy thanh toán có xếp hàng dài không? Mình có thể đi bộ sang phụ bạn xách túi đồ."
    ],
    keywordIds: [
      "food-shop-1",
      "food-shop-3",
      "food-shop-6",
      "food-shop-7",
      "food-shop-12",
      "food-shop-13",
      "food-shop-15",
      "food-shop-18",
      "food-shop-20"
    ],
    questions: [
      {
        id: "food-shop-r1-q1",
        question: "Why are Lan and Nam messaging each other?",
        options: [
          "To plan a restaurant dinner with friends",
          "To coordinate buying items for tonight's meal and tomorrow morning",
          "To complain about high prices at the supermarket",
          "To ask for directions to a new fruit shop"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng vì Lan đang ở cửa hàng mua đồ nấu bữa tối và hỏi Nam xem cần mua thêm nguyên liệu và đồ ăn nhẹ nào nữa."
      },
      {
        id: "food-shop-r1-q2",
        question: "What problem does Lan find at the grocery shop?",
        options: [
          "All the fresh tomatoes are gone.",
          "The fruit juice has expired.",
          "The small cans of coconut milk are not available.",
          "The shop does not accept cash."
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng vì Lan nhắn: 'the small cans of coconut milk are out of stock today.'"
      },
      {
        id: "food-shop-r1-q3",
        question: "In the chat, what does 'out of stock' mean?",
        options: [
          "Sold out for now",
          "On special sale",
          "Hidden in the back",
          "Too expensive to buy"
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng vì 'out of stock' có nghĩa là tạm thời hết hàng để bán."
      },
      {
        id: "food-shop-r1-q4",
        question: "Why does Nam advise Lan to bring enough cash?",
        options: [
          "Because cash customers receive a 20% discount",
          "Because the card machine may still not be working",
          "Because big bottles cost more than 100,000 dong",
          "Because the queue for card payment is too slow"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng vì Nam nói hôm qua máy quẹt thẻ bị hỏng ('the card machine was broken yesterday'), nên khuyên Lan mang đủ tiền mặt."
      }
    ]
  },
  {
    id: "food-shop-r2",
    topicId: "food-shop",
    title: "Café & Lunch Box Review: Sunny Kitchen",
    genre: "Review",
    level: "B1",
    minutes: 3,
    paragraphs: [
      "I tried Sunny Kitchen for the first time this Tuesday after seeing their new lunch menu online. Their grilled chicken rice box and iced peach tea looked great, so I decided to order a meal through their app.",
      "The delivery arrived in twenty minutes, and the food was still hot. I loved the light, sweet taste of the sauce and the overall quality of the vegetables. At 65,000 dong for both a main dish and a cold beverage, the lunch combo is a real bargain.",
      "There was only one small mistake: they packed orange juice instead of peach tea. I checked my paper receipt and sent a quick photo to their support chat.",
      "Their customer service team replied within five minutes. They offered to exchange the drink right away or give me a partial refund, and they even apologized politely. I will definitely eat there again."
    ],
    translationVi: [
      "Tôi đã thử quán Sunny Kitchen lần đầu tiên vào thứ Ba tuần này sau khi xem thực đơn bữa trưa mới của họ trên mạng. Phần cơm gà nướng và trà đào đá trông rất hấp dẫn, nên tôi quyết định đặt một suất qua ứng dụng của quán.",
      "Đơn hàng được giao đến sau hai mươi phút và đồ ăn vẫn còn nóng hổi. Tôi rất thích vị ngọt nhẹ của nước sốt cũng như chất lượng rau ăn kèm. Với giá 65.000 đồng cho cả món chính lẫn đồ uống lạnh, phần cơm trưa này thực sự rất hời.",
      "Chỉ có một lỗi nhỏ là quán đã đóng gói nước cam thay vì trà đào. Tôi kiểm tra lại hóa đơn giấy và gửi nhanh một tấm ảnh vào mục chat hỗ trợ của quán.",
      "Đội ngũ chăm sóc khách hàng phản hồi chỉ trong năm phút. Họ đề nghị đổi lại đồ uống ngay lập tức hoặc hoàn lại một phần tiền, thậm chí còn xin lỗi rất lịch sự. Chắc chắn tôi sẽ ủng hộ quán lần nữa."
    ],
    keywordIds: [
      "food-shop-2",
      "food-shop-4",
      "food-shop-5",
      "food-shop-8",
      "food-shop-9",
      "food-shop-10",
      "food-shop-11",
      "food-shop-14",
      "food-shop-16",
      "food-shop-17",
      "food-shop-19"
    ],
    questions: [
      {
        id: "food-shop-r2-q1",
        question: "How does the reviewer feel about Sunny Kitchen overall?",
        options: [
          "Disappointed by the slow delivery time",
          "Very satisfied with the food, price, and service",
          "Unhappy because the vegetables were cold",
          "Angry that the orange juice cost extra money"
        ],
        answerIndex: 1,
        explanation: "Đáp án B đúng vì người viết khen đồ ăn giao nhanh còn nóng, hương vị ngon, giá hời và dịch vụ hỗ trợ rất tốt, đồng thời khẳng định sẽ quay lại."
      },
      {
        id: "food-shop-r2-q2",
        question: "What mistake happened with the reviewer's order?",
        options: [
          "The grilled chicken was missing from the box.",
          "The delivery took more than forty minutes.",
          "The wrong drink was sent with the meal.",
          "The receipt showed the wrong price."
        ],
        answerIndex: 2,
        explanation: "Đáp án C đúng vì đoạn 3 cho biết quán đã giao nhầm nước cam thay cho trà đào ('packed orange juice instead of peach tea')."
      },
      {
        id: "food-shop-r2-q3",
        question: "In paragraph 2, calling the lunch combo 'a real bargain' means it is:",
        options: [
          "too sweet to finish",
          "only sold on Tuesdays",
          "difficult to order online",
          "very good value for the price"
        ],
        answerIndex: 3,
        explanation: "Đáp án D đúng vì 'a real bargain' chỉ một món hàng/suất ăn có giá rất rẻ, rất đáng tiền so với chất lượng."
      },
      {
        id: "food-shop-r2-q4",
        question: "What can we infer about Sunny Kitchen's support team?",
        options: [
          "They handle customer problems quickly and politely.",
          "They only answer messages by phone call.",
          "They never give refunds for wrong drinks.",
          "They ask customers to come to the shop to complain."
        ],
        answerIndex: 0,
        explanation: "Đáp án A đúng vì đoạn 4 cho thấy đội ngũ hỗ trợ trả lời trong vòng 5 phút, đề xuất đổi đồ uống hoặc hoàn tiền và xin lỗi lịch sự."
      }
    ]
  }
];
