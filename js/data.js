/* ==========================================================================
   PFitness — Domain Data, Pricing, Trainers, Schedule, FAQ & Risk Matrix
   ========================================================================== */

(function (global) {
  'use strict';

  const CANCELLATION_POLICY_HOURS = 4;
  const HOLD_DURATION_SECONDS = 600; // 10 phút

  const PACKAGES = [
    // GÓI TRẢI NGHIỆM
    {
      id: 'trial-1',
      category: 'Trải nghiệm',
      filterGroup: 'Gym + Yoga',
      name: 'Gói Trải Nghiệm Toàn Diện',
      durationMonths: 1,
      durationLabel: '1 tháng',
      price: 299000,
      ptSessions: 2,
      recommended: false,
      isTrial: true,
      freezeDays: 0,
      summary: 'Dành cho hội viên mới trải nghiệm đầy đủ Gym & Yoga trong 30 ngày.',
      perks: [
        'Tập không giới hạn khu Gym & lớp Yoga cơ bản (6:30–22:00, T2–T7)',
        'Tặng 2 buổi PT 1:1 kèm riêng sửa kỹ thuật',
        '1 lần đo chỉ số cơ thể InBody 770 miễn phí',
        'Không tự động gia hạn sau tháng đầu'
      ]
    },

    // GYM (1 / 3 / 6 / 12 / 24 tháng)
    {
      id: 'gym-1',
      category: 'Gym',
      filterGroup: 'Gym',
      name: 'Gym 1 Tháng',
      durationMonths: 1,
      durationLabel: '1 tháng',
      price: 1100000,
      ptSessions: 0,
      recommended: false,
      freezeDays: 0,
      summary: 'Linh hoạt ngắn hạn, toàn quyền sử dụng khu máy tập & tạ tự do.',
      perks: [
        'Không giới hạn giờ tập Gym (6:30–22:00, T2–T7)',
        'Đo InBody đầu kỳ & tư vấn lộ trình cơ bản',
        'Tủ đồ thông minh & phòng xông hơi',
        'Hỗ trợ đổi/hủy lịch miễn phí trước 4 giờ'
      ]
    },
    {
      id: 'gym-3',
      category: 'Gym',
      filterGroup: 'Gym',
      name: 'Gym 3 Tháng',
      durationMonths: 3,
      durationLabel: '3 tháng',
      price: 2420000,
      ptSessions: 0,
      recommended: false,
      freezeDays: 14,
      summary: 'Tiết kiệm 27% so với gói tháng, đủ chu kỳ hình thành thói quen.',
      perks: [
        'Toàn quyền khu Gym tiêu chuẩn quốc tế',
        'Đo InBody định kỳ mỗi tháng',
        'Bảo lưu gói tối đa 14 ngày',
        'Tặng 1 buổi đánh giá kỹ thuật với HLV'
      ]
    },
    {
      id: 'gym-6',
      category: 'Gym',
      filterGroup: 'Gym',
      name: 'Gym 6 Tháng',
      durationMonths: 6,
      durationLabel: '6 tháng',
      price: 3300000,
      ptSessions: 1,
      recommended: false,
      freezeDays: 30,
      summary: 'Tối ưu cho mục tiêu giảm mỡ hoặc tăng cơ rõ rệt sau 24 tuần.',
      perks: [
        'Toàn quyền khu Gym & khu Functional',
        'Tặng 1 buổi PT 1:1 + đo InBody mỗi tháng',
        'Bảo lưu gói tối đa 30 ngày',
        'Ưu tiên đặt khung giờ cao điểm'
      ]
    },
    {
      id: 'gym-12',
      category: 'Gym',
      filterGroup: 'Gym',
      name: 'Gym 12 Tháng',
      durationMonths: 12,
      durationLabel: '12 tháng',
      price: 5445000,
      ptSessions: 2,
      recommended: false,
      freezeDays: 45,
      summary: 'Chỉ ~454.000đ/tháng, ổn định phong độ quanh năm.',
      perks: [
        'Toàn quyền khu Gym & phòng xông hơi',
        'Tặng 2 buổi PT 1:1 + InBody không giới hạn',
        'Bảo lưu gói tối đa 45 ngày',
        'Ưu đãi 10% khi mua thêm gói PT 1:1'
      ]
    },
    {
      id: 'gym-24',
      category: 'Gym',
      filterGroup: 'Gym',
      name: 'Gym 24 Tháng',
      durationMonths: 24,
      durationLabel: '24 tháng',
      price: 9790000,
      ptSessions: 4,
      recommended: false,
      freezeDays: 90,
      summary: 'Mức phí/tháng thấp nhất nhóm Gym (~408.000đ/tháng).',
      perks: [
        'Toàn quyền khu Gym 2 năm không tăng giá',
        'Tặng 4 buổi PT 1:1 + InBody định kỳ',
        'Bảo lưu linh hoạt lên tới 90 ngày',
        '2 vé khách mời miễn phí mỗi quý'
      ]
    },

    // YOGA (1 / 3 / 6 / 12 / 24 tháng)
    {
      id: 'yoga-1',
      category: 'Yoga',
      filterGroup: 'Yoga',
      name: 'Yoga 1 Tháng',
      durationMonths: 1,
      durationLabel: '1 tháng',
      price: 1100000,
      ptSessions: 0,
      recommended: false,
      freezeDays: 0,
      summary: 'Tham gia toàn bộ lớp Hatha, Vinyasa, Ashtanga và Yoga trị liệu.',
      perks: [
        'Không giới hạn lớp Yoga nhóm (sáng/trưa/tối)',
        'Thảm tập & dụng cụ vệ sinh chuẩn y tế',
        'Đặt chỗ trước qua web, giữ chỗ 10 phút',
        'Phòng thay đồ & xông hơi thư giãn'
      ]
    },
    {
      id: 'yoga-3',
      category: 'Yoga',
      filterGroup: 'Yoga',
      name: 'Yoga 3 Tháng',
      durationMonths: 3,
      durationLabel: '3 tháng',
      price: 2420000,
      ptSessions: 0,
      recommended: false,
      freezeDays: 14,
      summary: 'Cải thiện độ linh hoạt, tư thế cột sống và giấc ngủ sâu.',
      perks: [
        'Không giới hạn lớp Yoga mọi cấp độ',
        'Bảo lưu gói tối đa 14 ngày',
        'Đo InBody & đánh giá tư thế 1 lần/tháng',
        'Tặng 1 buổi Yoga thở & thiền cuối tuần'
      ]
    },
    {
      id: 'yoga-6',
      category: 'Yoga',
      filterGroup: 'Yoga',
      name: 'Yoga 6 Tháng',
      durationMonths: 6,
      durationLabel: '6 tháng',
      price: 4345000,
      ptSessions: 1,
      recommended: false,
      freezeDays: 30,
      summary: 'Lộ trình Yoga chuyên sâu cùng HLV chứng chỉ quốc tế RYT-500.',
      perks: [
        'Toàn bộ lớp Yoga cơ bản, nâng cao & bóng',
        'Tặng 1 buổi Yoga 1:1 chỉnh tư thế',
        'Bảo lưu gói tối đa 30 ngày',
        'Ưu tiên giữ thảm vị trí đẹp khi đặt sớm'
      ]
    },
    {
      id: 'yoga-12',
      category: 'Yoga',
      filterGroup: 'Yoga',
      name: 'Yoga 12 Tháng',
      durationMonths: 12,
      durationLabel: '12 tháng',
      price: 7150000,
      ptSessions: 2,
      recommended: false,
      freezeDays: 45,
      summary: 'Duy trì năng lượng cân bằng trọn năm chỉ ~596.000đ/tháng.',
      perks: [
        'Không giới hạn tất cả lớp Yoga & Workshop',
        'Tặng 2 buổi Yoga 1:1 cá nhân hóa',
        'Bảo lưu gói tối đa 45 ngày',
        'Miễn phí khăn tập & tủ đồ riêng theo buổi'
      ]
    },
    {
      id: 'yoga-24',
      category: 'Yoga',
      filterGroup: 'Yoga',
      name: 'Yoga 24 Tháng',
      durationMonths: 24,
      durationLabel: '24 tháng',
      price: 12100000,
      ptSessions: 4,
      recommended: false,
      freezeDays: 90,
      summary: 'Đồng hành bền bỉ 2 năm chỉ ~504.000đ/tháng.',
      perks: [
        'Không giới hạn lớp Yoga + Workshop chuyên đề',
        'Tặng 4 buổi chỉnh tư thế 1:1',
        'Bảo lưu linh hoạt lên tới 90 ngày',
        '2 vé mời bạn bè tập cùng mỗi quý'
      ]
    },

    // GYM + YOGA (1 / 3 / 6 / 12 / 24 tháng)
    {
      id: 'gym-yoga-1',
      category: 'Gym + Yoga',
      filterGroup: 'Gym + Yoga',
      name: 'Gym + Yoga 1 Tháng',
      durationMonths: 1,
      durationLabel: '1 tháng',
      price: 1500000,
      ptSessions: 0,
      recommended: false,
      freezeDays: 0,
      summary: 'Kết hợp sức mạnh thể lực Gym và dẻo dai phục hồi Yoga.',
      perks: [
        'Tập không giới hạn cả Gym & tất cả lớp Yoga',
        'Đo InBody 770 đầu kỳ',
        'Xông hơi khô/ướt & tủ khóa điện tử',
        'Chuyển đổi lịch linh hoạt trước 4 giờ'
      ]
    },
    {
      id: 'gym-yoga-3',
      category: 'Gym + Yoga',
      filterGroup: 'Gym + Yoga',
      name: 'Gym + Yoga 3 Tháng',
      durationMonths: 3,
      durationLabel: '3 tháng',
      price: 3620000,
      ptSessions: 1,
      recommended: false,
      freezeDays: 14,
      summary: 'Phối hợp tăng cơ — giãn cơ khoa học trong 90 ngày.',
      perks: [
        'Toàn quyền Gym + toàn bộ lớp Yoga',
        'Tặng 1 buổi PT 1:1 thiết kế giáo án',
        'Bảo lưu gói tối đa 14 ngày',
        'Đo InBody hàng tháng theo dõi tiến độ'
      ]
    },
    {
      id: 'gym-yoga-6',
      category: 'Gym + Yoga',
      filterGroup: 'Gym + Yoga',
      name: 'Gym + Yoga 6 Tháng',
      durationMonths: 6,
      durationLabel: '6 tháng',
      price: 5390000,
      ptSessions: 2,
      recommended: false,
      freezeDays: 30,
      summary: 'Cân bằng hoàn hảo giữa sức bền, vóc dáng và phục hồi tinh thần.',
      perks: [
        'Toàn quyền Gym + tất cả lớp Yoga nhóm',
        'Tặng 2 buổi PT 1:1 & giáo án dinh dưỡng cơ bản',
        'Bảo lưu gói tối đa 30 ngày',
        'Ưu tiên danh sách chờ lớp Yoga giờ vàng'
      ]
    },
    {
      id: 'gym-yoga-12',
      category: 'Gym + Yoga',
      filterGroup: 'Gym + Yoga',
      name: 'Gym + Yoga 12 Tháng',
      durationMonths: 12,
      durationLabel: '12 tháng',
      price: 7590000,
      ptSessions: 3,
      recommended: true,
      freezeDays: 60,
      summary: 'Gói được chọn nhiều nhất tại PFitness — chỉ 632.500đ/tháng cho toàn bộ đặc quyền.',
      perks: [
        'Toàn quyền Gym + tất cả lớp Yoga & Workshop',
        'Tặng 3 buổi PT 1:1 + đo InBody không giới hạn',
        'Bảo lưu gói linh hoạt tối đa 60 ngày',
        'Nhắc lịch & ưu tiên giữ chỗ lớp cao điểm + giảm 15% PT 1:1'
      ]
    },
    {
      id: 'gym-yoga-24',
      category: 'Gym + Yoga',
      filterGroup: 'Gym + Yoga',
      name: 'Gym + Yoga 24 Tháng',
      durationMonths: 24,
      durationLabel: '24 tháng',
      price: 12980000,
      ptSessions: 6,
      recommended: false,
      freezeDays: 120,
      summary: 'Đặc quyền hội viên thân thiết 2 năm chỉ ~541.000đ/tháng.',
      perks: [
        'Toàn quyền Gym + Yoga 24 tháng không tăng giá',
        'Tặng 6 buổi PT 1:1 + theo dõi InBody định kỳ',
        'Bảo lưu gói tối đa 120 ngày',
        'Tủ đồ VIP & 4 vé mời người thân mỗi năm'
      ]
    },

    // PT 1:1
    {
      id: 'pt-1',
      category: 'PT 1:1',
      filterGroup: 'PT 1:1',
      name: 'PT 1:1 — Buổi lẻ kèm riêng',
      durationMonths: 1,
      durationLabel: '1 buổi',
      price: 500000,
      ptSessions: 1,
      recommended: false,
      freezeDays: 0,
      summary: 'Chỉnh form kỹ thuật, kiểm tra điểm yếu cơ thể hoặc trải nghiệm PT 1:1.',
      perks: [
        '60 phút kèm riêng 1:1 cùng HLV chuyên môn',
        'Đo InBody 770 & phân tích tỷ lệ cơ–mỡ',
        'Gửi lộ trình tự tập 2 tuần sau buổi tập',
        'Đổi/hủy lịch miễn phí trước 4 giờ'
      ]
    },
    {
      id: 'pt-10',
      category: 'PT 1:1',
      filterGroup: 'PT 1:1',
      name: 'PT 1:1 — Gói 10 Buổi',
      durationMonths: 2,
      durationLabel: '10 buổi (hạn 2T)',
      price: 4500000,
      ptSessions: 10,
      recommended: false,
      freezeDays: 14,
      summary: '450.000đ/buổi — Xây nền tảng kỹ thuật an toàn, giảm nguy cơ chấn thương.',
      perks: [
        '10 buổi tập 1:1 cá nhân hóa (60 phút/buổi)',
        'Giáo án tập luyện + gợi ý dinh dưỡng theo mục tiêu',
        'Đo InBody đầu kỳ & cuối kỳ',
        'Bảo lưu tối đa 14 ngày khi đi công tác'
      ]
    },
    {
      id: 'pt-20',
      category: 'PT 1:1',
      filterGroup: 'PT 1:1',
      name: 'PT 1:1 — Gói 20 Buổi',
      durationMonths: 4,
      durationLabel: '20 buổi (hạn 4T)',
      price: 8400000,
      ptSessions: 20,
      recommended: false,
      freezeDays: 30,
      summary: '420.000đ/buổi — Lộ trình thay đổi hình thể rõ rệt trong 8–12 tuần.',
      perks: [
        '20 buổi tập 1:1 kèm sát tiến độ mỗi tuần',
        'Đo InBody miễn phí 2 tuần/lần',
        'Hỗ trợ điều chỉnh chế độ ăn hàng ngày',
        'Bảo lưu tối đa 30 ngày'
      ]
    },
    {
      id: 'pt-36',
      category: 'PT 1:1',
      filterGroup: 'PT 1:1',
      name: 'PT 1:1 — Gói 36 Buổi',
      durationMonths: 6,
      durationLabel: '36 buổi (hạn 6T)',
      price: 14040000,
      ptSessions: 36,
      recommended: false,
      freezeDays: 45,
      summary: '390.000đ/buổi — Tối ưu chi phí cho mục tiêu chuyển hóa hình thể toàn diện.',
      perks: [
        '36 buổi kèm 1:1 + tặng 2 buổi giãn cơ phục hồi',
        'Theo dõi InBody & nhật ký chỉ số sức mạnh',
        'Ưu tiên chọn khung giờ cố định cùng HLV yêu thích',
        'Bảo lưu tối đa 45 ngày'
      ]
    }
  ];

  const PACKAGE_MEDIA_BY_ID = {
    'trial-1': { image: 'assets/pkg-trial.jpg', imageAlt: 'Tập thử toàn diện và đánh giá thể trạng tại PFitness' },

    'gym-1': { image: 'assets/pkg-gym.jpg', imageAlt: 'Khu tạ tự do hiện đại tại PFitness' },
    'gym-3': { image: 'assets/pkg-gym-2.jpg', imageAlt: 'Phòng tập máy sức mạnh và cardio tại PFitness' },
    'gym-6': { image: 'assets/pkg-gym-3.jpg', imageAlt: 'Luyện tập tăng cơ chuyên sâu cùng tạ đơn' },
    'gym-12': { image: 'assets/pkg-gym-4.jpg', imageAlt: 'Huấn luyện sức mạnh toàn thân 12 tháng tại PFitness' },
    'gym-24': { image: 'assets/pkg-gym-5.jpg', imageAlt: 'Dụng cụ tập Gym và thể lực chuyên nghiệp' },

    'yoga-1': { image: 'assets/pkg-yoga-4.jpg', imageAlt: 'Lớp Yoga nhóm trong studio tràn ngập ánh sáng' },
    'yoga-3': { image: 'assets/pkg-yoga-3.jpg', imageAlt: 'Tập luyện Yoga tăng độ dẻo dai và cân bằng' },
    'yoga-6': { image: 'assets/pkg-yoga-5.jpg', imageAlt: 'Thực hành tư thế Yoga trị liệu chuyên sâu' },
    'yoga-12': { image: 'assets/pkg-yoga.jpg', imageAlt: 'Lớp Yoga thăng bằng và hít thở chuẩn quốc tế' },
    'yoga-24': { image: 'assets/pkg-yoga-2.jpg', imageAlt: 'Yoga thư giãn, phục hồi tinh thần và cột sống' },

    'gym-yoga-1': { image: 'assets/pkg-gym-yoga-2.jpg', imageAlt: 'Tập luyện Functional kết hợp dẻo dai tại PFitness' },
    'gym-yoga-3': { image: 'assets/pkg-gym-yoga-3.jpg', imageAlt: 'Tăng sức bền tim mạch kết hợp phục hồi Yoga' },
    'gym-yoga-6': { image: 'assets/pkg-gym-2.jpg', imageAlt: 'Không gian Gym & Yoga hiện đại trọn gói 6 tháng' },
    'gym-yoga-12': { image: 'assets/pkg-gym-yoga.jpg', imageAlt: 'Gói Gym + Yoga 12 tháng khuyên dùng tại PFitness' },
    'gym-yoga-24': { image: 'assets/pkg-gym.jpg', imageAlt: 'Đặc quyền hội viên thân thiết Gym + Yoga 24 tháng' },

    'pt-1': { image: 'assets/pkg-pt.jpg', imageAlt: 'Huấn luyện viên PT 1:1 hướng dẫn kỹ thuật trực tiếp' },
    'pt-10': { image: 'assets/pkg-pt-2.jpg', imageAlt: 'Buổi tập kèm riêng 1:1 chỉnh form tạ an toàn' },
    'pt-20': { image: 'assets/pkg-pt-3.jpg', imageAlt: 'Lộ trình PT 1:1 chuyển hóa hình thể 20 buổi' },
    'pt-36': { image: 'assets/pkg-pt-4.jpg', imageAlt: 'Chương trình PT 1:1 chuyên sâu 36 buổi tại PFitness' }
  };

  PACKAGES.forEach(function (pkg) {
    const media = PACKAGE_MEDIA_BY_ID[pkg.id] || PACKAGE_MEDIA_BY_ID['gym-1'];
    pkg.image = media.image;
    pkg.imageAlt = media.imageAlt;
  });

  const TRAINERS = [
    {
      id: 'hlv-khoa',
      name: 'Trần Đăng Khoa',
      role: 'Trưởng nhóm PT Gym & Tăng cơ',
      services: ['Gym', 'PT 1:1', 'Tư vấn / InBody'],
      cert: 'NASM-CPT • 8 năm kinh nghiệm',
      specialty: 'Tăng cơ, sức mạnh nền tảng, chỉnh kỹ thuật tạ tự do'
    },
    {
      id: 'hlv-linh',
      name: 'Nguyễn Ngọc Linh',
      role: 'HLV Yoga trị liệu & Vinyasa',
      services: ['Yoga', 'Tư vấn / InBody'],
      cert: 'Yoga Alliance RYT-500 • 7 năm kinh nghiệm',
      specialty: 'Giải tỏa căng cứng cổ–vai–gáy, cân bằng hơi thở'
    },
    {
      id: 'hlv-huy',
      name: 'Lê Quốc Huy',
      role: 'Chuyên gia Giảm mỡ & Functional',
      services: ['Gym', 'PT 1:1', 'Tư vấn / InBody'],
      cert: 'ACE-CPT • Dinh dưỡng thể thao cấp 1',
      specialty: 'Giảm mỡ bền vững cho dân văn phòng bận rộn'
    },
    {
      id: 'hlv-thao',
      name: 'Phạm Phương Thảo',
      role: 'HLV Yoga Hatha & Dẻo dai',
      services: ['Yoga'],
      cert: 'RYT-300 • Phục hồi vận động cơ bản',
      specialty: 'Yoga cho người mới bắt đầu, cải thiện tư thế'
    },
    {
      id: 'hlv-nam',
      name: 'Võ Hoàng Nam',
      role: 'HLV PT 1:1 Phục hồi & Sức bền',
      services: ['PT 1:1', 'Gym', 'Tư vấn / InBody'],
      cert: 'NSCA-CSCS • 6 năm kinh nghiệm',
      specialty: 'Tăng sức bền tim mạch, phục hồi vận động an toàn'
    }
  ];

  // Generate 7-day rolling schedule starting from today (Mon-Sat open 6:30-22:00, Sun closed)
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toDateIso(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  const DAY_NAMES = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

  function buildUpcomingDays() {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      days.push({
        dateIso: toDateIso(d),
        dayOfWeek: d.getDay(),
        dayLabel: DAY_NAMES[d.getDay()],
        shortDate: pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1),
        isClosed: d.getDay() === 0 // Off Chủ nhật
      });
    }
    return days;
  }

  const SLOT_TEMPLATES = [
    { code: '0630', start: '06:30', end: '07:30', service: 'Yoga', title: 'Yoga Buổi Sáng — Khởi động năng lượng', trainerId: 'hlv-linh', capacity: 12, booked: 7, room: 'Studio Yoga A' },
    { code: '0700', start: '07:00', end: '08:00', service: 'Gym', title: 'Gym Toàn Thân — Khu máy & tạ tự do', trainerId: 'hlv-khoa', capacity: 16, booked: 9, room: 'Khu Gym Tầng 2' },
    { code: '0830', start: '08:30', end: '09:30', service: 'PT 1:1', title: 'PT 1:1 Kèm riêng — Tăng cơ & chỉnh form', trainerId: 'hlv-khoa', capacity: 1, booked: 0, room: 'Khu PT Zone 1' },
    { code: '1000', start: '10:00', end: '11:00', service: 'Tư vấn / InBody', title: 'Tư vấn liệu trình & Đo InBody 770', trainerId: 'hlv-huy', capacity: 3, booked: 1, room: 'Phòng Đánh Giá' },
    { code: '1200', start: '12:00', end: '13:00', service: 'Yoga', title: 'Yoga Giữa Trưa — Giảm mỏi cổ vai gáy', trainerId: 'hlv-thao', capacity: 10, booked: 8, room: 'Studio Yoga B' }, // Sắp đầy
    { code: '1430', start: '14:30', end: '15:30', service: 'PT 1:1', title: 'PT 1:1 Giảm mỡ & Sức bền', trainerId: 'hlv-huy', capacity: 1, booked: 1, room: 'Khu PT Zone 2' }, // Hết chỗ (Waitlist)
    { code: '1730', start: '17:30', end: '18:30', service: 'Gym', title: 'Gym Giờ Vàng — Functional & Cardio', trainerId: 'hlv-nam', capacity: 14, booked: 12, room: 'Khu Gym Tầng 2' }, // Sắp đầy
    { code: '1800', start: '18:00', end: '19:00', service: 'Yoga', title: 'Vinyasa Flow — Đốt năng lượng sau giờ làm', trainerId: 'hlv-linh', capacity: 12, booked: 12, room: 'Studio Yoga A' }, // Hết chỗ (Waitlist)
    { code: '1930', start: '19:30', end: '20:30', service: 'PT 1:1', title: 'PT 1:1 Phục hồi & Tăng sức mạnh', trainerId: 'hlv-nam', capacity: 2, booked: 1, room: 'Khu PT Zone 1' },
    { code: '2030', start: '20:30', end: '21:30', service: 'Gym', title: 'Gym Buổi Tối — Tập tự do có HLV trực sàn', trainerId: 'hlv-huy', capacity: 16, booked: 6, room: 'Khu Gym Tầng 2' }
  ];

  function buildInitialSchedule() {
    const days = buildUpcomingDays();
    const slots = [];
    days.forEach(function (day, dayIdx) {
      if (day.isClosed) return;
      SLOT_TEMPLATES.forEach(function (tpl, tplIdx) {
        // Vary occupancy slightly across days while ensuring Available, Low, and Full always appear on every open day
        let booked = tpl.booked;
        if (dayIdx > 0 && tpl.booked < tpl.capacity && tpl.capacity > 3) {
          booked = Math.max(2, Math.min(tpl.capacity - 1, tpl.booked + ((dayIdx + tplIdx) % 3) - 1));
        }
        slots.push({
          id: 'slot-' + day.dateIso + '-' + tpl.code + '-' + tpl.service.replace(/[^a-zA-Z0-9]/g, '').toLowerCase(),
          dateIso: day.dateIso,
          dayLabel: day.dayLabel,
          shortDate: day.shortDate,
          start: tpl.start,
          end: tpl.end,
          timeRange: tpl.start + ' – ' + tpl.end,
          service: tpl.service,
          title: tpl.title,
          trainerId: tpl.trainerId,
          capacity: tpl.capacity,
          baseBooked: booked,
          room: tpl.room
        });
      });
    });
    return { days: days, slots: slots };
  }

  const MEMBER_STORIES = [
    {
      name: 'Chị Trần Khánh Linh (29 tuổi, Nhân viên kiểm toán)',
      packageUsed: 'Gym + Yoga 12 tháng',
      result: 'Giảm 6,5 kg mỡ thừa & hết đau vai gáy sau 5 tháng',
      quote: 'Mình thích nhất là đặt lịch lớp Yoga trước trên web, có nhắc Zalo trước 2 giờ nên không bị quên. Khi đăng ký gia hạn định kỳ cũng rất yên tâm vì thanh toán chuyển sang cổng ngân hàng chứ web không đòi nhập số thẻ.'
    },
    {
      name: 'Anh Phạm Gia Bảo (35 tuổi, Quản lý sản phẩm)',
      packageUsed: 'PT 1:1 — Gói 20 buổi + Gym 6 tháng',
      result: 'Tăng 3,2 kg cơ nạc, chạy bền 10km nhẹ nhàng',
      quote: 'Lịch tập từ 6:30 sáng cực kỳ hợp với người đi làm. Có hôm mình bận họp đột xuất, đổi lịch trước 4 tiếng ngay trong tài khoản hội viên chỉ mất 30 giây, không cần gọi điện rườm rà.'
    },
    {
      name: 'Chị Lê Thảo Vy (26 tuổi, Thiết kế đồ họa)',
      packageUsed: 'Gói trải nghiệm 299k → nâng cấp Yoga 12 tháng',
      result: 'Cải thiện tư thế cột sống và ngủ sâu giấc hơn',
      quote: 'Bắt đầu bằng gói 299.000đ kèm 2 buổi PT 1:1 và đo InBody giúp mình hiểu rõ thể trạng. Lần đầu thử thanh toán bằng VietQR bị ngân hàng duyệt chậm, Live Chat gắn sẵn mã đơn và xử lý rất minh bạch.'
    }
  ];

  const FAQS = [
    {
      q: 'PFitness mở cửa khung giờ nào? Có hoạt động Chủ nhật không?',
      a: 'PFitness mở cửa từ 6:30 đến 22:00 các ngày từ Thứ 2 đến Thứ 7. Trung tâm nghỉ định kỳ vào Chủ nhật hàng tuần để bảo trì thiết bị và khử khuẩn toàn bộ phòng tập.'
    },
    {
      q: 'Chính sách đổi lịch và hủy lịch tập tại PFitness như thế nào?',
      a: 'Hội viên được miễn phí đổi hoặc hủy lịch tập trước giờ bắt đầu tối thiểu 4 giờ ngay tại mục Tài khoản hội viên. Nếu hủy muộn hơn 4 giờ hoặc không đến tập, hệ thống sẽ ghi nhận đã sử dụng 1 buổi (đối với PT 1:1) hoặc áp dụng phí giữ chỗ theo quy định.'
    },
    {
      q: 'Website PFitness có lưu số thẻ ngân hàng hay mã CVV của tôi không?',
      a: 'Tuyệt đối KHÔNG. Khi chọn thanh toán bằng thẻ, trình duyệt chuyển hướng (redirect) thẳng sang trang thanh toán được cấp phép chuẩn PCI DSS. Website PFitness không chứa ô nhập số thẻ, ngày hết hạn, CVV hay OTP. Với hội viên định kỳ, hệ thống chỉ lưu mã đại diện (token đã mã hóa), loại thẻ và 4 số cuối.'
    },
    {
      q: 'Tôi có thể hủy tự động gia hạn gói định kỳ bất cứ lúc nào không?',
      a: 'Có. Ô đồng ý tự động gia hạn không bao giờ tích sẵn. Khi bạn chủ động bật gia hạn, PFitness gửi thông báo trước 3 ngày trước mỗi kỳ trừ tiền và bạn có thể tắt gia hạn hoặc xóa phương thức thanh toán đã liên kết ngay trong Tài khoản hội viên mà không mất phí ẩn.'
    },
    {
      q: 'Điều gì xảy ra nếu giao dịch trừ tiền định kỳ bị thất bại?',
      a: 'Nếu thẻ hết hạn hoặc không đủ số dư, hệ thống không khóa thẻ đột ngột mà kích hoạt thời gian ân hạn 7 ngày, thử thu lại vào ngày D+1, D+3, D+5 và gửi thông báo qua Email/SMS/Zalo kèm đường dẫn an toàn để bạn cập nhật thẻ tại cổng thanh toán.'
    },
    {
      q: 'Gói tập có được bảo lưu khi tôi đi công tác hoặc nghỉ ốm không?',
      a: 'Tất cả gói từ 3 tháng trở lên đều hỗ trợ bảo lưu miễn phí (14 đến 120 ngày tùy gói) trực tiếp trong mục Tài khoản hội viên → Bảo lưu gói.'
    }
  ];

  const RISK_MATRIX = [
    {
      id: 'R1',
      risk: 'Mã độc đánh cắp thẻ (e-skimming / Magecart)',
      scenario: 'Kẻ tấn công tiêm mã JavaScript độc hại vào trang checkout để đọc phím gõ số thẻ, CVV và gửi về máy chủ ngoài.',
      prevention: 'Áp dụng kiến trúc Hosted Redirect (PCI DSS SAQ A): website KHÔNG có ô nhập thẻ/CVV/OTP. Bật CSP nghiêm ngặt (nonce/hash), Subresource Integrity (SRI), HTTPS/TLS 1.2+, HSTS; cấm quảng cáo và script bên thứ ba ở trang thanh toán.',
      detection: 'Triển khai CSP violation reporting, giám sát thay đổi DOM/HTTP header định kỳ (PCI DSS 4.0.1 Req 6.4.3 & 11.6.1), kiểm tra toàn vẹn tệp tĩnh CI/CD.',
      owner: 'Trưởng nhóm Kỹ thuật Web & Chuyên viên Bảo mật (AppSec)'
    },
    {
      id: 'R2',
      risk: 'Trang thanh toán giả / Tin nhắn lừa đảo (Phishing / Fake VietQR)',
      scenario: 'Đối tượng gửi SMS/Zalo mạo danh PFitness yêu cầu nhập thẻ/OTP hoặc dán mã QR giả tại quầy/web để chiếm đoạt tiền.',
      prevention: 'Xác thực tên miền gửi email (SPF, DKIM, DMARC), sử dụng ZNS/SMS Brandname chính chủ, hiển thị rõ tên miền cổng thanh toán hợp lệ & mã đơn động trên VietQR; đào tạo nhân viên kiểm tra QR vật lý mỗi ca.',
      detection: 'Giám sát tên miền giả mạo (brand monitoring), tiếp nhận báo cáo lừa đảo qua Live Chat/security@pfitness.vn, đối soát giao dịch bất thường theo mã đơn.',
      owner: 'Bộ phận An ninh thông tin & Vận hành CSKH'
    },
    {
      id: 'R3',
      risk: 'Chiếm tài khoản hội viên / nhân viên (Account Takeover)',
      scenario: 'Kẻ xấu dùng mật khẩu lộ từ nơi khác (credential stuffing) hoặc đánh cắp phiên đăng nhập để đổi phương thức thanh toán, đặt dịch vụ trái phép hoặc xem dữ liệu khách hàng.',
      prevention: 'Bắt buộc MFA cho toàn bộ tài khoản quản trị/nhân viên và khi hội viên đổi/xóa phương thức thanh toán; băm mật khẩu Argon2id, cookie HttpOnly/Secure/SameSite, khóa tạm thời & rate-limit đăng nhập.',
      detection: 'Cảnh báo đăng nhập từ thiết bị/IP lạ, giám sát tỷ lệ lỗi đăng nhập tăng đột biến qua SIEM, gửi email/Zalo thông báo ngay khi có thay đổi bảo mật tài khoản.',
      owner: 'Kỹ sư Hệ thống (IAM) & Bộ phận SOC'
    },
    {
      id: 'R4',
      risk: 'Lộ token thanh toán định kỳ (Token Compromise)',
      scenario: 'Token lưu trong cơ sở dữ liệu hoặc bản sao lưu bị rò rỉ và kẻ xấu tìm cách dùng lại để trừ tiền trái phép.',
      prevention: 'Sử dụng token khóa theo từng đơn vị chấp nhận thanh toán (merchant-scoped token) do cổng thanh toán cấp, mã hóa tầng ứng dụng AES-256-GCM với khóa tách biệt lưu trong KMS/HSM, không bao giờ xuất token nguyên bản ra giao diện hay log.',
      detection: 'Kiểm soát truy cập KMS, cảnh báo truy vấn hàng loạt bảng payment_tokens, đối chiếu giao dịch định kỳ bất thường ngoài lịch chu kỳ.',
      owner: 'Kiến trúc sư Backend & Quản trị Cơ sở dữ liệu (DBA)'
    },
    {
      id: 'R5',
      risk: 'Lộ dữ liệu thẻ qua log ứng dụng hoặc Live Chat',
      scenario: 'Khách hàng vô tình gõ 16 số thẻ/CVV/OTP vào khung chat hỗ trợ, hoặc lỗi hệ thống ghi toàn bộ payload nhạy cảm vào tệp nhật ký (log).',
      prevention: 'Bộ lọc DLP che tự động chuỗi giống số thẻ (13–19 chữ số, Luhn/regex) và CVV/OTP ngay tại client & server trước khi gửi/lưu; hiển thị cảnh báo cố định "Chúng tôi không bao giờ hỏi số thẻ, CVV hay OTP"; bộ lọc log masking bắt buộc ở backend.',
      detection: 'Quét định kỳ kho log và cơ sở dữ liệu chat bằng trình phát hiện PAN (PAN scanner), sinh cảnh báo ngay khi bộ lọc DLP được kích hoạt.',
      owner: 'Kỹ sư Backend & Trưởng nhóm Hỗ trợ khách hàng'
    },
    {
      id: 'R6',
      risk: 'Giả mạo Webhook / IPN hoặc gửi lặp (Webhook Spoofing & Replay)',
      scenario: 'Kẻ tấn công gửi gói tin HTTP giả mạo "đã thanh toán" để kích hoạt gói tập miễn phí, hoặc cổng thanh toán gửi lặp IPN gây kích hoạt/cộng dồn 2 lần.',
      prevention: 'Chỉ xác nhận trạng thái đã thanh toán từ IPN/Webhook máy chủ-tới-máy chủ có kiểm tra chữ ký số (HMAC-SHA256/RSA), kiểm tra dấu thời gian (chống replay), whitelist IP cổng thanh toán, đối chiếu đúng số tiền & mã đơn, dùng khóa chống trùng (idempotency key) trong giao dịch DB.',
      detection: 'Ghi nhật ký mọi webhook sai chữ ký hoặc trùng khóa idempotency, cảnh báo tức thời khi xuất hiện gói tin IPN bất thường.',
      owner: 'Kỹ sư Tích hợp Thanh toán (Payment Backend)'
    },
    {
      id: 'R7',
      risk: 'Nhân viên lạm quyền (Insider Threat)',
      scenario: 'Nhân viên lễ tân hoặc CSKH truy cập danh sách hội viên ngoài phạm vi công việc để trích xuất thông tin cá nhân, hủy/hoàn tiền gian lận hoặc trục lợi.',
      prevention: 'Áp dụng phân quyền tối thiểu (RBAC), tách biệt nhiệm vụ (người tạo lệnh hoàn tiền khác người duyệt), chỉ hiển thị 4 số cuối thẻ, cấm xuất CSV không phê duyệt, ký cam kết bảo mật NDA và thu hồi quyền ngay khi nghỉ việc.',
      detection: 'Nhật ký kiểm toán bất biến (immutable audit log) ghi rõ ai xem/sửa dữ liệu nào, cảnh báo hành vi tra cứu hàng loạt ngoài giờ làm việc (6:30–22:00).',
      owner: 'Quản lý Vận hành & Cán bộ Bảo vệ Dữ liệu (DPO)'
    },
    {
      id: 'R8',
      risk: 'Lỗ hổng XSS / SQL Injection',
      scenario: 'Kẻ tấn công chèn mã độc qua ô ghi chú đặt lịch/hồ sơ (XSS) để đánh cắp phiên người dùng, hoặc khai thác truy vấn cơ sở dữ liệu (SQLi) để đánh cắp toàn bộ dữ liệu hội viên.',
      prevention: 'Escape/encode đầu ra HTML nghiêm ngặt (không dùng innerHTML với dữ liệu chưa lọc), dùng Prepared Statements / Parameterized Queries 100%, kiểm tra dữ liệu đầu vào theo whitelist ở cả client và server, bật WAF & CSP.',
      detection: 'Quét SAST/DAST tự động trong CI/CD, kiểm thử xâm nhập (Pentest) tối thiểu 1 lần/năm, cảnh báo chữ ký tấn công SQLi/XSS trên WAF.',
      owner: 'Đội Phát triển Phần mềm & Chuyên viên AppSec'
    },
    {
      id: 'R9',
      risk: 'Script bên thứ ba bị xâm nhập (Third-party Supply-Chain)',
      scenario: 'Tiện ích chat, công cụ phân tích (analytics), pixel quảng cáo hoặc thư viện CDN bị kẻ xấu chiếm quyền và chèn mã theo dõi vào trang đặt lịch/thanh toán.',
      prevention: 'Loại bỏ hoàn toàn script quảng cáo/tracking và widget bên thứ ba khỏi trang Thanh toán; chat ở trang checkout chỉ dùng giải pháp cùng tên miền (same-origin) hoặc chuyển sang trang Hỗ trợ; ghim phiên bản, bật SRI và lập danh mục kiểm soát script (PCI DSS 4.0.1 Req 6.4.3).',
      detection: 'Giám sát tự động danh sách script tải trên trình duyệt, cảnh báo CSP khi có tên miền kết nối mới chưa được phê duyệt.',
      owner: 'Trưởng nhóm Frontend & Chuyên viên Bảo mật'
    }
  ];

  const COMPLIANCE_MAPPING = [
    {
      standard: 'PCI DSS v4.0.1 (SAQ A)',
      scope: 'Bảo mật dữ liệu thẻ thanh toán (Cardholder Data Environment)',
      controls: [
        'Không thu thập, xử lý hay lưu trữ PAN/CVV/OTP trên hệ thống PFitness; chuyển hướng hoàn toàn sang cổng thanh toán đạt chuẩn PCI DSS Level 1.',
        'Req 6.4.3 & 11.6.1: Quản lý danh sách script thanh toán, kiểm tra toàn vẹn (SRI/CSP) và phát hiện sửa đổi trái phép trang checkout.',
        'Req 3.5 & 3.6: Chỉ lưu token được mã hóa (AES-256-GCM) kèm 4 số cuối để phục vụ hội viên định kỳ.',
        'Req 8.4 & 10: Bắt buộc MFA cho truy cập quản trị/đổi thẻ; ghi và bảo vệ nhật ký truy cập không chứa số thẻ.',
        'Req 12.10: Quy trình ứng cứu sự cố an ninh thẻ & phối hợp cổng thanh toán/tổ chức thẻ.'
      ]
    },
    {
      standard: 'Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15',
      scope: 'Quyền chủ thể dữ liệu, đồng ý hợp lệ & bảo vệ dữ liệu nhạy cảm (hiệu lực từ 01/01/2026)',
      controls: [
        'Phân tách dữ liệu cá nhân cơ bản (họ tên, SĐT, email) và dữ liệu cá nhân nhạy cảm (tình trạng sức khỏe khi tư vấn liệu trình, thông tin tài chính/thanh toán).',
        'Đồng ý rõ ràng, tự nguyện, không tích sẵn (opt-in) cho cả mục Thông tin sức khỏe tùy chọn và Tự động gia hạn thanh toán.',
        'Tối thiểu hóa dữ liệu (chỉ thu thập thông tin cần thiết để đặt lịch/xuất hóa đơn) và cung cấp nút rút lại đồng ý / xóa phương thức thanh toán ngay trong tài khoản.',
        'Nghĩa vụ thông báo vi phạm bảo vệ dữ liệu cá nhân trong thời hạn 72 giờ tới cơ quan chuyên trách.'
      ]
    },
    {
      standard: 'Nghị định 356/2025/NĐ-CP',
      scope: 'Quy định chi tiết thi hành một số điều của Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15',
      controls: [
        'Lập và cập nhật Hồ sơ đánh giá tác động xử lý dữ liệu cá nhân (DPIA) cho quy trình đặt lịch, lưu token thanh toán và hồ sơ sức khỏe hội viên.',
        'Áp dụng biện pháp kỹ thuật mã hóa, ẩn danh/che dữ liệu (data masking) trên nhật ký hệ thống và kênh chăm sóc khách hàng (Live Chat).',
        'Chỉ định nhân sự/bộ phận bảo vệ dữ liệu cá nhân (DPO), quy chuẩn hóa biểu mẫu thông báo sự cố gửi Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (A05 — Bộ Công an) và thông báo kịp thời cho hội viên bị ảnh hưởng.'
      ]
    }
  ];

  const INCIDENT_RESPONSE_STEPS = [
    {
      phase: '1. Phát hiện & Phân loại (0–30 phút)',
      detail: 'Tiếp nhận cảnh báo từ SIEM/CSP/DLP chat hoặc báo cáo hội viên. Đánh giá mức độ nghiêm trọng (P1 nếu nghi ngờ lộ dữ liệu thẻ/token/tài khoản).'
    },
    {
      phase: '2. Cô lập & Ngăn chặn (30 phút – 2 giờ)',
      detail: 'Tạm vô hiệu hóa tài khoản/token bị ảnh hưởng, khóa phiên đăng nhập, chuyển trang thanh toán về chế độ kiểm tra hoặc tạm ngưng tính năng lỗi mà không xóa bằng chứng log.'
    },
    {
      phase: '3. Điều tra pháp chứng & Phối hợp Cổng thanh toán (2–24 giờ)',
      detail: 'Thu thập nhật ký bất biến, phối hợp nhà cung cấp cổng thanh toán thu hồi token (revoke) và rà soát giao dịch bất thường; vá lỗ hổng gốc rễ.'
    },
    {
      phase: '4. Thông báo Cơ quan chức năng & Khách hàng (≤ 72 giờ)',
      detail: 'Gửi báo cáo sự cố tới cơ quan chuyên trách bảo vệ dữ liệu cá nhân (Cục A05 — Bộ Công an theo Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP), cổng thanh toán và thông báo minh bạch cho hội viên kèm hướng dẫn bảo vệ (đổi mật khẩu, theo dõi sao kê, không cung cấp OTP).'
    },
    {
      phase: '5. Khắc phục & Rút kinh nghiệm (Sau 72 giờ)',
      detail: 'Khôi phục dịch vụ có giám sát tăng cường, kiểm thử bảo mật lại (re-pentest), cập nhật quy trình kiểm soát và đào tạo lại nhân sự.'
    }
  ];

  global.PFData = {
    CANCELLATION_POLICY_HOURS: CANCELLATION_POLICY_HOURS,
    HOLD_DURATION_SECONDS: HOLD_DURATION_SECONDS,
    PACKAGES: PACKAGES,
    TRAINERS: TRAINERS,
    MEMBER_STORIES: MEMBER_STORIES,
    FAQS: FAQS,
    RISK_MATRIX: RISK_MATRIX,
    COMPLIANCE_MAPPING: COMPLIANCE_MAPPING,
    INCIDENT_RESPONSE_STEPS: INCIDENT_RESPONSE_STEPS,
    buildInitialSchedule: buildInitialSchedule,
    getPackageById: function (id) {
      return PACKAGES.find(function (p) { return p.id === id; }) || null;
    },
    getTrainerById: function (id) {
      return TRAINERS.find(function (t) { return t.id === id; }) || null;
    }
  };
})(window);
