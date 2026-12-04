(function(root) {
  'use strict';

  var STORAGE_OFFICIAL_URLS = 'ln_portal_party_official_urls_v1';
  var STORAGE_NOTEBOOK_URL = 'ln_portal_notebooklm_url_v1';
  var SESSION_GEMINI_KEY = 'ln_portal_gemini_free_key_session';
  var SESSION_GEMINI_MODEL = 'ln_portal_gemini_model_session';

  var DISCLAIMER =
    'Lưu ý nghiệp vụ: Thông tin tra cứu chỉ mang tính tham khảo nhanh. Trước khi tham mưu ban hành văn bản hoặc thực hiện quy trình tổ chức, kiểm tra, kỷ luật, cán bộ bắt buộc đối chiếu lại nguyên văn văn bản gốc hiện hành hoặc Sổ tài liệu NotebookLM của Văn phòng Đảng ủy xã.';

  var BASE_OFFICIAL_SOURCES = [
    {
      id: 'tulieu',
      name: 'Hệ thống Tư liệu – Văn kiện Đảng',
      url: 'https://tulieuvankien.dangcongsan.vn',
      domain: 'tulieuvankien.dangcongsan.vn',
      desc: 'Văn kiện Đại hội, Nghị quyết, Chỉ thị, Quy định, Kết luận của Đảng qua các thời kỳ'
    },
    {
      id: 'dcsvn',
      name: 'Cổng TTĐT Đảng Cộng sản Việt Nam',
      url: 'https://dangcongsan.vn',
      domain: 'dangcongsan.vn',
      desc: 'Thông tin chỉ đạo điều hành, văn bản mới ban hành của Trung ương, Bộ Chính trị, Ban Bí thư'
    },
    {
      id: 'xdd',
      name: 'Tạp chí Xây dựng Đảng (Ban Tổ chức TW)',
      url: 'https://www.xaydungdang.org.vn',
      domain: 'xaydungdang.org.vn',
      desc: 'Nghiệp vụ công tác tổ chức, đảng viên, sinh hoạt chi bộ, bảo vệ chính trị nội bộ'
    },
    {
      id: 'ubkt',
      name: 'Cổng TTĐT Ủy ban Kiểm tra Trung ương',
      url: 'https://ubkttw.vn',
      domain: 'ubkttw.vn',
      desc: 'Quy định, hướng dẫn công tác kiểm tra, giám sát, thi hành kỷ luật Đảng, giải quyết tố cáo'
    },
    {
      id: 'tuyengiao',
      name: 'Trang TTĐT Ban Tuyên giáo Trung ương',
      url: 'https://tuyengiao.vn',
      domain: 'tuyengiao.vn',
      desc: 'Công tác tư tưởng, lý luận chính trị, tuyên truyền và học tập Nghị quyết'
    },
    {
      id: 'noichinh',
      name: 'Trang TTĐT Ban Nội chính Trung ương',
      url: 'https://noichinh.vn',
      domain: 'noichinh.vn',
      desc: 'Công tác nội chính, phòng chống tham nhũng, lãng phí, tiêu cực'
    }
  ];

  var TOPICS = [
    { id: 'ALL', label: 'Tất cả nghiệp vụ' },
    { id: 'VAN_BAN_THE_THUC', label: 'Thể thức 399 & 05-HD' },
    { id: 'DANG_VIEN_CHI_BO', label: 'Đảng viên & Chi bộ' },
    { id: 'KIEM_TRA_KY_LUAT', label: 'Kiểm tra & Kỷ luật' },
    { id: 'VAN_THU_BMNN', label: 'Văn thư & BMNN' },
    { id: 'HOI_NGHI_6RO', label: 'Hội nghị & 6 rõ' },
    { id: 'TAI_CHINH_DANG', label: 'Tài chính & Đảng phí' }
  ];

  var QUICK_PROMPTS = [
    {
      topic: 'DANG_VIEN_CHI_BO',
      label: 'Sinh hoạt chi bộ ngày nào?',
      question: 'Sinh hoạt chi bộ định kỳ hằng tháng họp vào ngày nào, thời lượng và quy trình theo Chỉ thị 50-CT/TW?'
    },
    {
      topic: 'DANG_VIEN_CHI_BO',
      label: 'Kết nạp đảng viên (232-QĐ/TW)',
      question: 'Độ tuổi, hồ sơ, trình tự xét kết nạp đảng viên mới và công nhận chính thức theo Quy định 232-QĐ/TW?'
    },
    {
      topic: 'VAN_BAN_THE_THUC',
      label: 'Thể thức & lề 05-HD/VPTW',
      question: 'Kiểm tra thể thức, phông chữ, căn lề, chữ ký số văn bản Đảng theo Hướng dẫn 05-HD/VPTW'
    },
    {
      topic: 'VAN_BAN_THE_THUC',
      label: 'Thẩm quyền văn bản (399-QĐ/TW)',
      question: 'Đảng ủy xã, BTV Đảng ủy xã và Chi bộ được ban hành những thể loại văn bản nào theo Quy định 399-QĐ/TW?'
    },
    {
      topic: 'HOI_NGHI_6RO',
      label: 'Họp BTV/BCH & 6 rõ',
      question: 'Quy trình chuẩn bị hồ sơ hội nghị BTV/BCH Đảng bộ xã và Thông báo kết luận giao nhiệm vụ theo 6 rõ'
    },
    {
      topic: 'KIEM_TRA_KY_LUAT',
      label: 'Kiểm tra & Kỷ luật (296-QĐ/TW)',
      question: 'Thẩm quyền và quy trình kiểm tra, giám sát, thi hành kỷ luật đảng viên theo Quy định 296-QĐ/TW?'
    },
    {
      topic: 'VAN_THU_BMNN',
      label: 'Văn thư & Bảo mật BMNN',
      question: 'Quy trình quản lý văn bản đi/đến, sao văn bản điện tử và nguyên tắc bảo vệ bí mật nhà nước'
    },
    {
      topic: 'TAI_CHINH_DANG',
      label: 'Đảng phí (342-QĐ/TW)',
      question: 'Quy định mức đóng đảng phí, tỷ lệ trích giữ lại ở chi bộ/Đảng ủy xã và quyết toán tài chính Đảng'
    }
  ];

  var INTENT_LABELS = {
    DOC_NUMBER: 'Tra cứu số hiệu & căn cứ văn bản',
    FORMAT: 'Thể thức & kỹ thuật trình bày',
    AUTHORITY: 'Thẩm quyền & điều kiện xử lý',
    SCHEDULE: 'Thời gian, định kỳ & thời lượng',
    FINANCE_RATE: 'Mức đóng, tỷ lệ & tài chính',
    PROCEDURE: 'Trình tự, quy trình & hồ sơ',
    SECURITY: 'Bảo mật & bí mật nhà nước',
    GENERAL: 'Tổng hợp nghiệp vụ'
  };

  var STOPWORDS = {
    cua: 1, va: 1, la: 1, co: 1, cac: 1, tai: 1, theo: 1, ve: 1, cho: 1,
    trong: 1, khi: 1, xa: 1, dang: 1, uy: 1, van: 1, ban: 1, quy: 1, dinh: 1,
    huong: 1, dan: 1, nhung: 1, nao: 1, noi: 1, gi: 1, nay: 1, mot: 1, duoc: 1,
    can: 1, lam: 1, xem: 1, giup: 1, hoi: 1, tra: 1, cuu: 1, bo: 1, tinh: 1,
    so: 1, may: 1, viec: 1, the: 1, con: 1, nhu: 1, bao: 1, nhieu: 1
  };

  var KB = [
    {
      id: 'KB_399_THE_LOAI',
      topic: 'VAN_BAN_THE_THUC',
      topicLabel: 'Thể thức 399 & 05-HD',
      title: 'Thể loại và thẩm quyền ban hành văn bản của Đảng theo Quy định số 399-QĐ/TW (09/01/2026)',
      docRefs: [
        'Quy định số 399-QĐ/TW ngày 09/01/2026 của Ban Bí thư về thể loại, thẩm quyền ban hành và thể thức văn bản của Đảng'
      ],
      keywords: [
        '399', '399-qd/tw', '399-qd', 'the loai van ban', 'the loai',
        'tham quyen ban hanh', '25 the loai', '8 giay to', 'giay to hanh chinh', 'ky hieu van ban'
      ],
      summary: 'Quy định số 399-QĐ/TW ngày 09/01/2026 của Ban Bí thư chuẩn hóa hệ thống thể loại văn bản và phân cấp thẩm quyền ban hành từ Trung ương đến chi bộ.',
      bullets: [
        {
          intentTag: 'DOC_NUMBER',
          text: 'Văn bản gốc: Quy định số 399-QĐ/TW ngày 09/01/2026 của Ban Bí thư quy định 25 thể loại văn bản chung (Điều 5), 08 giấy tờ hành chính (Điều 6), văn bản chuyên ngành (Điều 7) và thẩm quyền ban hành từng cấp (Điều 8–13).'
        },
        {
          intentTag: 'FORMAT',
          text: '25 thể loại văn bản chung (Điều 5) & 08 giấy tờ hành chính (Điều 6): Nghị quyết, quyết định, chỉ thị, kết luận, quy chế, quy định, thông tri, hướng dẫn, thông báo, báo cáo, kế hoạch, chương trình, đề án, phương án, tờ trình, công văn, biên bản...; giấy giới thiệu, giấy chứng nhận, giấy đi đường, giấy nghỉ phép, giấy mời, phiếu chuyển, phiếu gửi, thư công.'
        },
        {
          intentTag: 'AUTHORITY',
          text: 'Thẩm quyền ở Đảng bộ xã (Điều 8–13): Đại hội, Ban Chấp hành (Đảng ủy xã), Ban Thường vụ Đảng ủy xã, Thường trực Đảng ủy, các cơ quan tham mưu giúp việc, UBKT Đảng ủy xã và Chi bộ chỉ ban hành đúng thể loại văn bản thuộc thẩm quyền cấp mình.'
        },
        {
          intentTag: 'FORMAT',
          text: 'Ký hiệu văn bản phải phản ánh đúng thể loại + tên viết tắt cơ quan ban hành (VD: -NQ/ĐU, -QĐ/ĐU, -KL/ĐU, -KH/ĐU, -BC/ĐU, -CV/VPĐU).'
        }
      ],
      citations: [
        { label: 'Quy định 399-QĐ/TW (09/01/2026) — Tư liệu Văn kiện', url: 'https://tulieuvankien.dangcongsan.vn' },
        { label: 'Cổng TTĐT Đảng Cộng sản Việt Nam', url: 'https://dangcongsan.vn' }
      ]
    },
    {
      id: 'KB_05_THE_THUC',
      topic: 'VAN_BAN_THE_THUC',
      topicLabel: 'Thể thức 399 & 05-HD',
      title: 'Thể thức, kỹ thuật trình bày văn bản giấy & điện tử theo Hướng dẫn số 05-HD/VPTW (27/5/2026)',
      docRefs: [
        'Hướng dẫn số 05-HD/VPTW ngày 27/5/2026 của Văn phòng Trung ương Đảng (thay thế Hướng dẫn số 36-HD/VPTW ngày 04/3/2018)'
      ],
      keywords: [
        '05-hd', '05-hd/vptw', 'vptw', 'van ban dang', 'the thuc', 'ky thuat trinh bay',
        'le trang', 'times new roman', 'font', 'chu ky so', 'con dau', 'sao van ban',
        '36-hd', 'tcvn 6909', 'can le', 'a4', 'gian dong'
      ],
      summary: 'Hướng dẫn số 05-HD/VPTW ngày 27/5/2026 của Văn phòng Trung ương Đảng (thay thế Hướng dẫn 36-HD/VPTW ngày 04/3/2018) quy định thống nhất thể thức và kỹ thuật trình bày văn bản giấy và văn bản điện tử của Đảng.',
      bullets: [
        {
          intentTag: 'DOC_NUMBER',
          text: 'Văn bản hiện hành: Hướng dẫn số 05-HD/VPTW ngày 27/5/2026 của Văn phòng Trung ương Đảng (thay thế Hướng dẫn số 36-HD/VPTW ngày 04/3/2018).'
        },
        {
          intentTag: 'FORMAT',
          text: 'Phông chữ, khổ giấy & căn lề A4: Phông Times New Roman tiếng Việt (Unicode TCVN 6909:2001), màu đen; khổ A4 (210 × 297 mm). Lề trên 20 mm, lề dưới 20 mm, lề trái 30 mm, lề phải 15 mm; giãn dòng 18pt–22pt (Exactly), cách đoạn tối thiểu 6pt, thụt đầu dòng 10 mm.'
        },
        {
          intentTag: 'FORMAT',
          text: 'Chữ ký số & Văn bản điện tử: Chữ ký số cá nhân dùng ảnh .png màu xanh nền trong suốt, căn giữa chức vụ và họ tên người ký; chữ ký số cơ quan hiển thị con dấu đỏ đúng kích thước, nền trong suốt; hỗ trợ sao văn bản điện tử.'
        },
        {
          intentTag: 'AUTHORITY',
          text: 'Trách nhiệm thẩm định: Chánh Văn phòng (hoặc người phụ trách Văn phòng cấp ủy) chịu trách nhiệm thẩm định thể thức, kỹ thuật trình bày trước khi trình ký; văn thư kiểm tra trước khi phát hành.'
        }
      ],
      citations: [
        { label: 'Hướng dẫn 05-HD/VPTW (27/5/2026) — Đảng CSVN', url: 'https://dangcongsan.vn' },
        { label: 'Hệ thống Tư liệu – Văn kiện Đảng', url: 'https://tulieuvankien.dangcongsan.vn' }
      ]
    },
    {
      id: 'KB_HOI_NGHI_6RO',
      topic: 'HOI_NGHI_6RO',
      topicLabel: 'Hội nghị & 6 rõ',
      title: 'Tham mưu tổ chức hội nghị BTV, BCH Đảng bộ xã & giao nhiệm vụ chuẩn 6 rõ',
      docRefs: [
        'Quy chế làm việc của Đảng ủy xã Lệ Ninh',
        'Thông báo kết luận / Nghị quyết giao nhiệm vụ bảo đảm nguyên tắc 6 rõ'
      ],
      keywords: [
        'hoi nghi', 'btv', 'bch', 'ban thuong vu', 'ban chap hanh', 'thuong truc',
        'giay moi', 'bien ban', 'thong bao ket luan', '6 ro', 'giao nhiem vu', 'hop cap uy'
      ],
      summary: 'Văn phòng Đảng ủy xã là đầu mối tham mưu chuẩn bị nội dung, hồ sơ họp BTV/BCH và dự thảo Thông báo kết luận theo nguyên tắc 6 rõ.',
      bullets: [
        {
          intentTag: 'PROCEDURE',
          text: 'Trước hội nghị: Tổng hợp tờ trình/dự thảo báo cáo từ các cơ quan tham mưu (đúng thể thức 05-HD/VPTW); rà soát tiến độ nhiệm vụ kỳ trước; phát hành giấy mời đúng thành phần và gửi tài liệu trước để đại biểu nghiên cứu.'
        },
        {
          intentTag: 'PROCEDURE',
          text: 'Trong & sau hội nghị: Ghi biên bản đầy đủ ý kiến phát biểu, kết quả biểu quyết, kết luận chủ trì; dự thảo Thông báo kết luận giao nhiệm vụ bảo đảm "6 rõ": (1) Rõ việc, (2) Rõ chủ trì & phối hợp, (3) Rõ trách nhiệm, (4) Rõ thẩm quyền quyết định, (5) Rõ thời hạn hoàn thành (dd/mm/yyyy), (6) Rõ sản phẩm đầu ra.'
        },
        {
          intentTag: 'AUTHORITY',
          text: 'Thẩm quyền ký ban hành: Thường trực / Ban Thường vụ / Ban Chấp hành Đảng bộ xã quyết định và ký ban hành theo quy chế làm việc; Văn phòng cập nhật lên Phân hệ 1 để theo dõi.'
        }
      ],
      citations: [
        { label: 'Tạp chí Xây dựng Đảng — Nghiệp vụ cấp ủy', url: 'https://www.xaydungdang.org.vn' },
        { label: 'Cổng TTĐT Đảng Cộng sản Việt Nam', url: 'https://dangcongsan.vn' }
      ]
    },
    {
      id: 'KB_SINH_HOAT_CHI_BO',
      topic: 'DANG_VIEN_CHI_BO',
      topicLabel: 'Đảng viên & Chi bộ',
      title: 'Sinh hoạt chi bộ định kỳ & chuyên đề theo Chỉ thị 50-CT/TW (23/7/2025) và Hướng dẫn 42-HD/BTCTW (28/10/2025)',
      docRefs: [
        'Chỉ thị số 50-CT/TW ngày 23/7/2025 của Ban Bí thư về tiếp tục đổi mới và nâng cao chất lượng sinh hoạt chi bộ trong giai đoạn mới (thay thế Chỉ thị số 10-CT/TW năm 2007)',
        'Hướng dẫn số 42-HD/BTCTW ngày 28/10/2025 của Ban Tổ chức Trung ương thực hiện Chỉ thị 50-CT/TW'
      ],
      keywords: [
        'sinh hoat chi bo', 'chi bo', 'chuyen de', 'dinh ky', 'hang thang',
        'bien ban sinh hoat', 'so tay dang vien', 'hop chi uy', 'bi thu chi bo',
        '50-ct/tw', 'chi thi 50', '42-hd/btctw', 'chi thi 10', 'ngay 03', 'ngay 3',
        'thoi luong sinh hoat', '120 phut'
      ],
      summary: 'Chỉ thị số 50-CT/TW ngày 23/7/2025 của Ban Bí thư (thay thế Chỉ thị 10-CT/TW) và Hướng dẫn số 42-HD/BTCTW ngày 28/10/2025 thống nhất tổ chức sinh hoạt chi bộ toàn Đảng vào ngày 03 hằng tháng.',
      bullets: [
        {
          intentTag: 'DOC_NUMBER',
          text: 'Số hiệu văn bản quy định: Chỉ thị số 50-CT/TW ngày 23/7/2025 của Ban Bí thư về tiếp tục đổi mới và nâng cao chất lượng sinh hoạt chi bộ trong giai đoạn mới (thay thế Chỉ thị số 10-CT/TW năm 2007) và Hướng dẫn số 42-HD/BTCTW ngày 28/10/2025 của Ban Tổ chức Trung ương.'
        },
        {
          intentTag: 'SCHEDULE',
          text: 'Thời gian & thời lượng họp chi bộ: Thống nhất sinh hoạt chi bộ định kỳ toàn Đảng vào ngày 03 hằng tháng (nếu trùng ngày nghỉ hoặc trường hợp đặc biệt chuyển vào tuần đầu tiên của tháng); tuyệt đối không họp chi bộ kết hợp với các cuộc họp khác. Sinh hoạt chuyên đề ít nhất mỗi quý một lần; nếu tháng nào kết hợp thường kỳ và chuyên đề cùng buổi thì thời lượng tối thiểu 120 phút (chi bộ ít đảng viên thực hiện linh hoạt theo hướng dẫn cấp ủy cấp trên).'
        },
        {
          intentTag: 'PROCEDURE',
          text: 'Quy trình chuẩn bị & điều hành: Chi ủy (hoặc Bí thư/Phó Bí thư) chuẩn bị nội dung, tài liệu và thông báo trước; buổi họp thông báo số đảng viên dự/vắng, phổ biến văn bản mới, đánh giá tư tưởng và công tác tháng qua, thảo luận dân chủ theo tập trung dân chủ, tự phê bình & phê bình, kết luận phân công và biểu quyết thông qua nghị quyết chi bộ vào sổ biên bản.'
        }
      ],
      citations: [
        { label: 'Chỉ thị 50-CT/TW (23/7/2025) & Hướng dẫn 42-HD/BTCTW — Xây dựng Đảng', url: 'https://www.xaydungdang.org.vn' },
        { label: 'Hệ thống Tư liệu – Văn kiện Đảng', url: 'https://tulieuvankien.dangcongsan.vn' }
      ]
    },
    {
      id: 'KB_KET_NAP_DANG_VIEN',
      topic: 'DANG_VIEN_CHI_BO',
      topicLabel: 'Đảng viên & Chi bộ',
      title: 'Kết nạp đảng viên & thi hành Điều lệ Đảng theo Quy định số 232-QĐ/TW (20/01/2025)',
      docRefs: [
        'Quy định số 232-QĐ/TW ngày 20/01/2025 của Ban Chấp hành Trung ương về thi hành Điều lệ Đảng (thay thế Quy định số 24-QĐ/TW ngày 30/7/2021)',
        'Điều lệ Đảng Cộng sản Việt Nam (Điều 4, Điều 5)'
      ],
      keywords: [
        'ket nap', 'dang vien moi', 'du bi', 'chuyen chinh thuc', 'ho so dang vien',
        'ly lich', 'tham tra', 'xac minh', 'chuyen sinh hoat dang', 'the dang vien',
        'xep loai', '232-qd/tw', '232', '24-qd/tw', 'thi hanh dieu le', 'do tuoi ket nap', 'ket nap lai'
      ],
      summary: 'Quy định số 232-QĐ/TW ngày 20/01/2025 của Ban Chấp hành Trung ương về thi hành Điều lệ Đảng (thay thế Quy định 24-QĐ/TW ngày 30/7/2021) quy định cụ thể điều kiện, hồ sơ, thời hạn kết nạp và sinh hoạt đảng viên.',
      bullets: [
        {
          intentTag: 'DOC_NUMBER',
          text: 'Số hiệu văn bản hiện hành: Quy định số 232-QĐ/TW ngày 20/01/2025 của Ban Chấp hành Trung ương về thi hành Điều lệ Đảng (có hiệu lực từ 20/01/2025, thay thế Quy định số 24-QĐ/TW ngày 30/7/2021).'
        },
        {
          intentTag: 'AUTHORITY',
          text: 'Điều kiện độ tuổi & học vấn: Tại thời điểm chi bộ xét kết nạp, người vào Đảng từ đủ 18 tuổi đến hết 60 tuổi (tính theo tháng; trên 60 tuổi do cấp ủy trực thuộc Trung ương xem xét, quyết định); có bằng tốt nghiệp THCS trở lên (trừ vùng đặc biệt khó khăn theo hướng dẫn riêng của Ban Bí thư).'
        },
        {
          intentTag: 'PROCEDURE',
          text: 'Hồ sơ & trình tự kết nạp / chuyển chính thức: Đơn xin vào Đảng, lý lịch tự khai, giấy giới thiệu của đảng viên chính thức, nghị quyết giới thiệu của Đoàn/Công đoàn, văn bản thẩm tra xác minh lý lịch, nhận xét nơi cư trú/công tác, nghị quyết đề nghị của chi bộ và quyết định chuẩn y. Hết 12 tháng dự bị kể từ ngày chi bộ tổ chức lễ kết nạp, xét công nhận chính thức.'
        },
        {
          intentTag: 'SCHEDULE',
          text: 'Thời hạn dự bị & kết nạp lại: Thời gian dự bị 12 tháng. Người xin kết nạp lại phải qua ít nhất 36 tháng kể từ ngày ra khỏi Đảng (hoặc 60 tháng sau xóa án tích với tội ít nghiêm trọng) và được BTV tỉnh ủy (hoặc tương đương) đồng ý bằng văn bản.'
        }
      ],
      citations: [
        { label: 'Quy định 232-QĐ/TW (20/01/2025) — Tư liệu Văn kiện', url: 'https://tulieuvankien.dangcongsan.vn' },
        { label: 'Chuyên mục Công tác Đảng viên — Xây dựng Đảng', url: 'https://www.xaydungdang.org.vn' }
      ]
    },
    {
      id: 'KB_KIEM_TRA_KY_LUAT',
      topic: 'KIEM_TRA_KY_LUAT',
      topicLabel: 'Kiểm tra & Kỷ luật',
      title: 'Kiểm tra, giám sát & kỷ luật Đảng theo Quy định 296-QĐ/TW (30/05/2025) và Quy định 69-QĐ/TW',
      docRefs: [
        'Quy định số 296-QĐ/TW ngày 30/05/2025 của Ban Chấp hành Trung ương về công tác kiểm tra, giám sát và kỷ luật của Đảng (kèm Hướng dẫn 08-HD/TW năm 2025)',
        'Quy định số 69-QĐ/TW về kỷ luật tổ chức đảng, đảng viên vi phạm'
      ],
      keywords: [
        'kiem tra', 'giam sat', 'ky luat', 'ubkt', 'uy ban kiem tra', 'to cao', 'khieu nai',
        'dau hieu vi pham', '296-qd/tw', 'quy dinh 296', '08-hd/tw', 'quy dinh 22', 'quy dinh 69',
        'khien trach', 'canh cao', 'thoi hieu ky luat'
      ],
      summary: 'Công tác kiểm tra, giám sát và thi hành kỷ luật Đảng cấp xã thực hiện theo Quy định số 296-QĐ/TW ngày 30/05/2025 của Ban Chấp hành Trung ương, Hướng dẫn 08-HD/TW năm 2025 và Quy định 69-QĐ/TW.',
      bullets: [
        {
          intentTag: 'DOC_NUMBER',
          text: 'Căn cứ văn bản hiện hành: Quy định số 296-QĐ/TW ngày 30/05/2025 của Ban Chấp hành Trung ương về công tác kiểm tra, giám sát và kỷ luật của Đảng, Hướng dẫn số 08-HD/TW năm 2025 và Quy định số 69-QĐ/TW về kỷ luật tổ chức đảng, đảng viên vi phạm.'
        },
        {
          intentTag: 'AUTHORITY',
          text: 'Thẩm quyền tại cấp xã: Đảng ủy xã, BTV Đảng ủy xã, UBKT Đảng ủy xã và Chi bộ tiến hành kiểm tra định kỳ/đột xuất, giám sát thường xuyên và chuyên đề; thẩm quyền biểu quyết kỷ luật (khiển trách, cảnh cáo, cách chức, khai trừ) phân cấp chặt chẽ theo hình thức kỷ luật và chức danh.'
        },
        {
          intentTag: 'PROCEDURE',
          text: 'Quy trình xử lý khi có dấu hiệu vi phạm / giải quyết tố cáo: Lập đoàn/tổ kiểm tra, thẩm tra xác minh khách quan, yêu cầu giải trình bằng văn bản, nghe tự kiểm điểm trước khi kết luận; bảo đảm công minh, chính xác, kịp thời và đúng thời hiệu theo Hướng dẫn 08-HD/TW.'
        }
      ],
      citations: [
        { label: 'Cổng TTĐT Ủy ban Kiểm tra Trung ương', url: 'https://ubkttw.vn' },
        { label: 'Quy định 296-QĐ/TW (30/05/2025) — Tư liệu Văn kiện', url: 'https://tulieuvankien.dangcongsan.vn' }
      ]
    },
    {
      id: 'KB_VAN_THU_BMNN',
      topic: 'VAN_THU_BMNN',
      topicLabel: 'Văn thư & BMNN',
      title: 'Công tác văn thư, lưu trữ, sao văn bản điện tử & bảo vệ bí mật nhà nước',
      docRefs: [
        'Hướng dẫn số 05-HD/VPTW ngày 27/5/2026 của Văn phòng Trung ương Đảng (sao văn bản & phát hành điện tử)',
        'Luật Bảo vệ bí mật nhà nước và các quy chế bảo mật trong cơ quan Đảng'
      ],
      keywords: [
        'van thu', 'luu tru', 'van ban di', 'van ban den', 'ho so cong viec',
        'bi mat nha nuoc', 'tai lieu mat', 'bao mat', 'so ky hieu', 'dong dau', 'sao y', 'trich sao'
      ],
      summary: 'Văn phòng Đảng ủy xã quản lý thống nhất văn bản đi/đến, lập hồ sơ lưu trữ điện tử/giấy và chấp hành nghiêm quy định bảo vệ bí mật nhà nước.',
      bullets: [
        {
          intentTag: 'PROCEDURE',
          text: 'Quản lý văn bản đi & đến: Đăng ký đầy đủ vào sổ/hệ thống theo ngày (dd/mm/yyyy), trình Thường trực cho ý kiến xử lý; kiểm tra thể thức 05-HD/VPTW trước khi cấp số và phát hành văn bản đi.'
        },
        {
          intentTag: 'FORMAT',
          text: 'Sao văn bản trên môi trường số: Thực hiện đúng quy trình sao y bản chính, sao lục hoặc trích sao điện tử theo Hướng dẫn 05-HD/VPTW (27/5/2026) và Quy định 399-QĐ/TW (09/01/2026).'
        },
        {
          intentTag: 'SECURITY',
          text: 'Bảo vệ bí mật nhà nước: Tài liệu độ Mật, Tối mật, Tuyệt mật phải quản lý, giao nhận, sao chụp, lưu giữ theo chế độ riêng; TUYỆT ĐỐI KHÔNG đưa lên AI trực tuyến, KHÔNG gửi qua tin nhắn Zalo hoặc lưu trên kho công khai.'
        }
      ],
      citations: [
        { label: 'Cổng TTĐT Đảng Cộng sản Việt Nam', url: 'https://dangcongsan.vn' },
        { label: 'Ban Nội chính Trung ương — Pháp luật & Nội chính', url: 'https://noichinh.vn' }
      ]
    },
    {
      id: 'KB_TAI_CHINH_DANG',
      topic: 'TAI_CHINH_DANG',
      topicLabel: 'Tài chính & Đảng phí',
      title: 'Thu, nộp, trích giữ lại đảng phí & quyết toán tài chính theo Quyết định 342-QĐ/TW',
      docRefs: [
        'Quyết định số 342-QĐ/TW ngày 28/12/2010 của Bộ Chính trị về chế độ đảng phí',
        'Hướng dẫn thực hiện chế độ đảng phí và quản lý tài chính cơ sở đảng của Văn phòng Trung ương Đảng'
      ],
      keywords: [
        'tai chinh dang', 'dang phi', 'thu chi', 'trich giu lai', 'du toan',
        'quyet toan', 'chung tu', 'kinh phi', '342-qd/tw', '342', 'muc dong dang phi'
      ],
      summary: 'Quản lý thu nộp đảng phí và kinh phí hoạt động Đảng bộ xã thực hiện theo Quyết định số 342-QĐ/TW ngày 28/12/2010 và các hướng dẫn của Văn phòng Trung ương Đảng.',
      bullets: [
        {
          intentTag: 'DOC_NUMBER',
          text: 'Văn bản căn cứ: Quyết định số 342-QĐ/TW ngày 28/12/2010 về chế độ đảng phí và các văn bản hướng dẫn của Văn phòng Trung ương Đảng (như Hướng dẫn 03-HD/VPTW) cùng định mức của Tỉnh ủy.'
        },
        {
          intentTag: 'FINANCE_RATE',
          text: 'Mức đóng & trích giữ lại: Đảng viên đóng đảng phí hằng tháng căn cứ thu nhập/tiền lương/phụ cấp (hoặc mức quy định đối với khu vực nông thôn, hưu trí không hưởng lương). Chi bộ và Đảng ủy cơ sở lập sổ thu, trích giữ lại đúng tỷ lệ quy định để chi hoạt động sinh hoạt chi bộ, khen thưởng; phần còn lại nộp cấp ủy cấp trên đúng hạn.'
        },
        {
          intentTag: 'PROCEDURE',
          text: 'Dự toán & Quyết toán: Lập dự toán đầu năm, bảo đảm hóa đơn chứng từ hội nghị, văn phòng phẩm hợp lệ, hợp pháp và quyết toán công khai minh bạch theo đúng niên độ tài chính.'
        }
      ],
      citations: [
        { label: 'Hệ thống Tư liệu – Văn kiện Đảng', url: 'https://tulieuvankien.dangcongsan.vn' },
        { label: 'Cổng TTĐT Đảng Cộng sản Việt Nam', url: 'https://dangcongsan.vn' }
      ]
    }
  ];

  function normalizeText(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    try {
      if (typeof s.normalize === 'function') {
        s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      }
    } catch (e) {}
    return s
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9\/\-\s]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function validateAndNormalizeOfficialUrls(rawText) {
    var raw = String(rawText || '').trim();
    if (!raw) return '';
    var lines = raw.split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
    if (lines.length > 20) {
      throw new Error('Chỉ hỗ trợ lưu tối đa 20 liên kết website chính thống.');
    }
    var seen = {};
    var normalized = [];
    lines.forEach(function(line, idx) {
      var name = '';
      var url = line;
      var pipe = line.indexOf('|');
      if (pipe !== -1) {
        name = line.substring(0, pipe).trim();
        url = line.substring(pipe + 1).trim();
      }
      if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(url)) {
        throw new Error('Dòng #' + (idx + 1) + ': URL "' + url + '" không hợp lệ. Chỉ chấp nhận liên kết https:// chuẩn (VD: Tỉnh ủy Quảng Trị | https://quangtri.dcs.vn).');
      }
      var key = url.replace(/\/+$/, '').toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      normalized.push(name ? (name + ' | ' + url) : url);
    });
    return normalized.join('\n');
  }

  function validateNotebookLmUrl(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    if (!/^https:\/\/notebooklm\.google\.com(\/|$)/i.test(s)) {
      throw new Error('URL Sổ tài liệu NotebookLM phải bắt đầu bằng https://notebooklm.google.com/ (hoặc để trống).');
    }
    return s;
  }

  function parseCustomOfficialSources(rawText) {
    var raw = String(rawText || '').trim();
    if (!raw) return [];
    var out = [];
    var seen = {};
    raw.split(/\r?\n/).forEach(function(line, idx) {
      var s = line.trim();
      if (!s) return;
      var name = '';
      var url = s;
      var pipe = s.indexOf('|');
      if (pipe !== -1) {
        name = s.substring(0, pipe).trim();
        url = s.substring(pipe + 1).trim();
      }
      if (!/^https:\/\/[^\s]+$/i.test(url)) return;
      var clean = url.replace(/\/+$/, '');
      var m = clean.match(/^https:\/\/([^\/?#]+)/i);
      var domain = m ? m[1].replace(/^www\./i, '') : clean;
      var k = clean.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      out.push({
        id: 'custom_' + (idx + 1),
        name: name || domain,
        url: url,
        domain: domain,
        desc: 'Website chính thống do Quản trị bổ sung (' + domain + ')',
        isCustom: true
      });
    });
    return out;
  }

  function getEffectiveOfficialSources(customRaw) {
    var list = BASE_OFFICIAL_SOURCES.slice();
    var seen = {};
    list.forEach(function(s) {
      seen[String(s.url || '').replace(/\/+$/, '').toLowerCase()] = true;
    });
    parseCustomOfficialSources(customRaw).forEach(function(c) {
      var k = String(c.url || '').replace(/\/+$/, '').toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        list.push(c);
      }
    });
    return list;
  }

  function inspectSafety(rawText) {
    var text = String(rawText || '').trim();
    var norm = normalizeText(text);
    var hasApiKeyPattern = /AIza[0-9A-Za-z_-]{20,}/.test(text) || /Bearer\s+[A-Za-z0-9._-]{20,}/i.test(text);
    var hasExplicitMark = /(^|\n)\s*(MẬT|TỐI MẬT|TUYỆT MẬT)\s*($|\n|[-–:])/.test(text);
    var hasClassifiedPhrase = /(tuyet\s*mat|toi\s*mat|do\s*mat|dong\s*dau\s*mat|ho\s*so\s*bao\s*ve\s*chinh\s*tri\s*noi\s*bo)/.test(norm);
    var hasTaiLieuMat = /(tai\s*lieu\s*mat|van\s*ban\s*mat)/.test(norm);
    var isGeneralRule = /(quy\s*trinh|quy\s*dinh|nguyen\s*tac|cach\s*quan\s*ly|huong\s*dan)/.test(norm) && text.length < 180;

    var isHardBlocked = hasApiKeyPattern || hasExplicitMark || hasClassifiedPhrase || (hasTaiLieuMat && !isGeneralRule);
    var hasSecretTerm = isHardBlocked || /(mat|bi\s*mat\s*nha\s*nuoc)/.test(norm);
    return { isHardBlocked: isHardBlocked, hasSecretTerm: hasSecretTerm };
  }

  function sanitizeHistory(rawHistory) {
    if (!Array.isArray(rawHistory)) return [];
    var out = [];
    rawHistory.slice(-6).forEach(function(item) {
      if (!item || typeof item !== 'object') return;
      var role = item.role === 'bot' ? 'bot' : 'user';
      var text = String(item.text || '').trim().substring(0, 420);
      if (!text || inspectSafety(text).isHardBlocked) return;
      var matchedIds = Array.isArray(item.matchedIds)
        ? item.matchedIds.map(function(x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 3)
        : [];
      out.push({ role: role, text: text, matchedIds: matchedIds });
    });
    return out;
  }

  function classifyIntent(question) {
    var norm = normalizeText(question);
    var intent = 'GENERAL';
    if (/(so\s*may|chi\s*thi\s*nao|quy\s*dinh\s*nao|van\s*ban\s*nao|can\s*cu\s*nao|huong\s*dan\s*nao|so\s*hieu|ban\s*hanh\s*ngay\s*nao|thay\s*the\s*van\s*ban|thay\s*the\s*chi\s*thi|thay\s*the\s*quy\s*dinh)/.test(norm)) {
      intent = 'DOC_NUMBER';
    } else if (/(the\s*thuc|le\s*trang|can\s*le|phong\s*chu|font|times\s*new\s*roman|gian\s*dong|kho\s*giay|chu\s*ky\s*so|con\s*dau|sao\s*van\s*ban|the\s*loai|ky\s*hieu)/.test(norm)) {
      intent = 'FORMAT';
    } else if (/(tham\s*quyen|ai\s*ky|cap\s*nao|duoc\s*ban\s*hanh|co\s*quyen|ai\s*duyet|do\s*tuoi|dieu\s*kien)/.test(norm)) {
      intent = 'AUTHORITY';
    } else if (/(ngay\s*nao|ngay\s*may|khi\s*nao|bao\s*lau|thoi\s*han|thoi\s*luong|bao\s*nhieu\s*phut|hang\s*thang|dinh\s*ky\s*vao|moi\s*quy)/.test(norm)) {
      intent = 'SCHEDULE';
    } else if (/(muc\s*dong|ty\s*le|bao\s*nhieu\s*phan\s*tram|dang\s*phi|trich\s*giu|dinh\s*muc|quyet\s*toan|kinh\s*phi)/.test(norm)) {
      intent = 'FINANCE_RATE';
    } else if (/(bi\s*mat|tai\s*lieu\s*mat|bao\s*mat|bmnn)/.test(norm)) {
      intent = 'SECURITY';
    } else if (/(quy\s*trinh|trinh\s*tu|cac\s*buoc|ho\s*so|thu\s*tuc|chuan\s*bi|dieu\s*hanh|bien\s*ban)/.test(norm)) {
      intent = 'PROCEDURE';
    }
    return { intent: intent, intentLabel: INTENT_LABELS[intent] || INTENT_LABELS.GENERAL };
  }

  function resolveContext(question, history) {
    var q = String(question || '').trim();
    var normQ = normalizeText(q);
    var hist = Array.isArray(history) ? history : [];
    if (!hist.length) return { usedContext: false, effectiveQuery: q, carryIds: [], contextHint: '' };

    var wordCount = normQ ? normQ.split(' ').length : 0;
    var hasDeictic = /(viec\s*nay|noi\s*dung\s*nay|van\s*de\s*nay|quy\s*dinh\s*do|chi\s*thi\s*do|van\s*ban\s*do|so\s*may|chi\s*thi\s*nao|van\s*ban\s*nao|the\s*con|con\s*neu|cu\s*the\s*hon|chi\s*tiet\s*hon|bao\s*lau|ngay\s*nao|dieu\s*may|ai\s*ky|cap\s*nao)/.test(normQ);
    var hasDirectAnchor = false;
    KB.forEach(function(entry) {
      (entry.keywords || []).forEach(function(kw) {
        var nkw = normalizeText(kw);
        if (nkw && normQ.indexOf(nkw) !== -1) hasDirectAnchor = true;
      });
    });

    if (hasDirectAnchor && !hasDeictic) {
      return { usedContext: false, effectiveQuery: q, carryIds: [], contextHint: '' };
    }

    if (hasDeictic || wordCount <= 9 || !hasDirectAnchor) {
      var prevUserText = '';
      var carryIds = [];
      for (var i = hist.length - 1; i >= 0; i--) {
        if (!carryIds.length && hist[i].role === 'bot' && Array.isArray(hist[i].matchedIds) && hist[i].matchedIds.length) {
          carryIds = hist[i].matchedIds.slice();
        }
        if (!prevUserText && hist[i].role === 'user' && hist[i].text !== q) {
          prevUserText = hist[i].text;
        }
        if (prevUserText && carryIds.length) break;
      }
      if (prevUserText || carryIds.length) {
        return {
          usedContext: true,
          effectiveQuery: [prevUserText, q].filter(Boolean).join(' — '),
          prevQuestion: prevUserText,
          carryIds: carryIds,
          contextHint: prevUserText ? ('Nối tiếp ngữ cảnh: "' + prevUserText.substring(0, 75) + (prevUserText.length > 75 ? '...' : '') + '"') : 'Nối tiếp lượt hỏi trước'
        };
      }
    }
    return { usedContext: false, effectiveQuery: q, carryIds: [], contextHint: '' };
  }

  function searchKnowledge(question, topicFilter, contextInfo) {
    var rawQ = String(question || '').trim();
    var ctx = contextInfo || { usedContext: false, effectiveQuery: rawQ, carryIds: [] };
    var normCurrent = normalizeText(rawQ);
    var normEffective = normalizeText(ctx.effectiveQuery || rawQ);
    var tokens = normEffective.split(' ').filter(function(w) { return w.length >= 2 && !STOPWORDS[w]; });
    var cleanTopic = String(topicFilter || 'ALL').trim().toUpperCase();
    var currentAllows399 = /(399|the\s*loai|giay\s*to\s*hanh\s*chinh|ky\s*hieu\s*van\s*ban|tham\s*quyen\s*ban\s*hanh)/.test(normCurrent);

    var scored = KB.map(function(entry) {
      var score = 0;
      var currentMatched = false;
      var ctxMatched = false;
      var body = entry.title + ' ' + entry.summary + ' ' + (entry.docRefs || []).join(' ') + ' ' +
        (entry.bullets || []).map(function(b) { return b.text; }).join(' ');
      var normBody = normalizeText(body);

      if (cleanTopic && cleanTopic !== 'ALL' && entry.topic === cleanTopic) score += 4;
      if (ctx.usedContext && Array.isArray(ctx.carryIds) && ctx.carryIds.indexOf(entry.id) !== -1) {
        score += 9;
        ctxMatched = true;
      }

      (entry.keywords || []).forEach(function(kw) {
        var nkw = normalizeText(kw);
        if (!nkw) return;
        if (normCurrent.indexOf(nkw) !== -1) {
          currentMatched = true;
          score += nkw.indexOf(' ') !== -1 ? 12 : 7;
        } else if (normEffective.indexOf(nkw) !== -1) {
          ctxMatched = true;
          score += nkw.indexOf(' ') !== -1 ? 8 : 5;
        }
      });

      tokens.forEach(function(tok) {
        if (normBody.indexOf(tok) !== -1) score += 1;
      });

      return { entry: entry, score: score, keywordMatched: currentMatched || ctxMatched, currentMatched: currentMatched };
    });

    scored.sort(function(a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(a.entry.id).localeCompare(String(b.entry.id));
    });

    var positive = scored.filter(function(x) { return x.score >= 7 || (x.keywordMatched && x.score >= 5); });
    var picked = [];
    var topScore = 0;
    if (positive.length > 0) {
      picked.push(positive[0].entry);
      topScore = positive[0].score;
      if (
        positive.length > 1 &&
        positive[1].entry.id !== 'KB_399_THE_LOAI' &&
        positive[1].currentMatched &&
        positive[1].score >= 12 &&
        positive[1].score >= positive[0].score * 0.78
      ) {
        picked.push(positive[1].entry);
      } else if (
        positive.length > 1 &&
        positive[1].entry.id === 'KB_399_THE_LOAI' &&
        currentAllows399 &&
        positive[1].currentMatched &&
        positive[1].score >= 12 &&
        positive[1].score >= positive[0].score * 0.78
      ) {
        picked.push(positive[1].entry);
      }
    } else if (cleanTopic && cleanTopic !== 'ALL') {
      var byTopic = scored.filter(function(x) { return x.entry.topic === cleanTopic; });
      if (byTopic.length > 0) {
        picked.push(byTopic[0].entry);
        topScore = byTopic[0].score;
      }
    }

    return { entries: picked, topScore: topScore, usedContext: !!ctx.usedContext };
  }

  function pickBullets(entry, question, intentInfo) {
    var bullets = Array.isArray(entry.bullets) ? entry.bullets : [];
    if (bullets.length <= 1) return bullets.map(function(b) { return b.text; });

    var intent = (intentInfo && intentInfo.intent) || 'GENERAL';
    var qTokens = normalizeText(question).split(' ').filter(function(w) { return w.length >= 2 && !STOPWORDS[w]; });

    var ranked = bullets.map(function(b, idx) {
      var normB = normalizeText(b.text);
      var s = 0;
      if (intent !== 'GENERAL' && b.intentTag === intent) s += 10;
      qTokens.forEach(function(t) {
        if (normB.indexOf(t) !== -1) s += 2;
      });
      return { text: b.text, score: s, idx: idx };
    });

    ranked.sort(function(a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.idx - b.idx;
    });

    var selected = ranked.filter(function(r) { return r.score >= 4; }).slice(0, 2);
    if (selected.length === 0) selected = ranked.slice(0, intent === 'GENERAL' ? 3 : 2);
    return selected.map(function(r) { return r.text; });
  }

  function formatLocalAnswer(question, matchedEntries, hasNotebookUrl, intentInfo, ctxInfo) {
    var intentObj = intentInfo || classifyIntent(question);
    var ctx = ctxInfo || { usedContext: false };

    if (!matchedEntries || matchedEntries.length === 0) {
      return [
        'Chưa đủ căn cứ xác thực trong kho quy chuẩn tại chỗ cho câu hỏi: "' + question + '".',
        '• Hệ thống TUYỆT ĐỐI KHÔNG tự suy đoán hay bịa đặt số hiệu chỉ thị, quy định hoặc ngày ban hành.',
        '• Gợi ý tra cứu chính xác (0 đồng): Bấm "Mở Sổ NotebookLM" / "Sao chép Prompt NotebookLM" hoặc chọn liên kết tìm trực tiếp trên các Cổng thông tin chính thống của Đảng ở bên dưới.'
      ].join('\n');
    }

    var sections = matchedEntries.map(function(e, idx) {
      var lines = [(matchedEntries.length > 1 ? ('[' + (idx + 1) + '] ') : '') + e.title];
      if (intentObj.intent === 'DOC_NUMBER' && Array.isArray(e.docRefs) && e.docRefs.length) {
        lines.push('Căn cứ văn bản chính thức: ' + e.docRefs.join('; ') + '.');
      } else if (intentObj.intent === 'GENERAL' && e.summary) {
        lines.push(e.summary);
      }
      pickBullets(e, question, intentObj).forEach(function(txt) {
        lines.push('• ' + txt);
      });
      if (intentObj.intent !== 'DOC_NUMBER' && Array.isArray(e.docRefs) && e.docRefs.length) {
        lines.push('Căn cứ: ' + e.docRefs[0] + '.');
      }
      return lines.join('\n');
    });

    if (ctx.usedContext && ctx.contextHint) sections.unshift('(' + ctx.contextHint + ')');
    if (hasNotebookUrl) {
      sections.push('Tra sâu nguyên văn: Bấm "Mở Sổ NotebookLM" + "Sao chép Prompt NotebookLM" để kiểm tra chi tiết Điều/Khoản.');
    }
    return sections.join('\n\n');
  }

  function buildSearchLinks(question, sources) {
    var q = String(question || '').trim().substring(0, 120);
    if (!q) return [];
    var srcs = Array.isArray(sources) && sources.length ? sources : BASE_OFFICIAL_SOURCES;
    var customs = srcs.filter(function(s) { return s && s.isCustom && s.domain; });
    var defaults = srcs.filter(function(s) { return s && !s.isCustom && s.domain; });
    return customs.slice(0, 2).concat(defaults).slice(0, 5).map(function(s) {
      return {
        label: 'Tìm trên ' + s.name,
        url: 'https://www.google.com/search?q=' + encodeURIComponent('site:' + s.domain + ' ' + q)
      };
    });
  }

  function buildNotebookPrompt(question, matchedEntries, ctxInfo) {
    var hints = (matchedEntries || []).map(function(e) { return e.title; }).join('; ');
    var effectiveQ = (ctxInfo && ctxInfo.usedContext && ctxInfo.effectiveQuery) ? ctxInfo.effectiveQuery : question;
    return [
      'Đóng vai Trợ lý nghiên cứu văn kiện tại Văn phòng Đảng ủy xã Lệ Ninh.',
      'Hãy trả lời câu hỏi nghiệp vụ công tác Đảng dưới đây CHỈ dựa trên tài liệu chính thống trong Sổ tài liệu NotebookLM.',
      hints ? ('Chủ đề gợi ý liên quan: ' + hints) : '',
      'Yêu cầu trích rõ Tên văn bản, Số ký hiệu, Ngày ban hành (dd/mm/yyyy), Điều/Khoản/Mục. TUYỆT ĐỐI KHÔNG bịa số hiệu văn bản; nếu không có căn cứ, nói rõ "Chưa tìm thấy căn cứ trong sổ tài liệu".',
      '',
      'CÂU HỎI: ' + effectiveQ
    ].filter(Boolean).join('\n');
  }

  function nowVnDateTime() {
    var d = new Date();
    var p = function(n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function answerQuestionSync(params) {
    var p = params || {};
    var question = String(p.question || '').trim().substring(0, 1500);
    if (!question) throw new Error('Vui lòng nhập câu hỏi nghiệp vụ công tác Đảng.');
    var topic = String(p.topic || 'ALL').trim().toUpperCase();
    var customUrls = String(p.customOfficialUrls || '');
    var notebookLmUrl = String(p.notebookLmUrl || '').trim();
    var effectiveSources = getEffectiveOfficialSources(customUrls);
    var safety = inspectSafety(question);
    var answeredAt = nowVnDateTime();

    if (safety.isHardBlocked) {
      return {
        ok: true,
        isClassifiedBlocked: true,
        shouldCallAi: false,
        answerMode: 'SECURITY_BLOCKED',
        modeLabel: 'Cảnh báo bảo mật',
        intent: 'SECURITY',
        intentLabel: INTENT_LABELS.SECURITY,
        usedContext: false,
        answerText: 'Hệ thống đã chặn xử lý truy vấn này vì phát hiện dấu hiệu tài liệu Mật / Bí mật nhà nước hoặc khóa bảo mật.\n\n• Tuyệt đối KHÔNG dán văn bản độ Mật, Tối mật, Tuyệt mật, hồ sơ bảo vệ chính trị nội bộ hay mật khẩu/API Key vào trợ lý trực tuyến.\n• Đề nghị tra cứu trực tiếp trên hồ sơ lưu trữ nội bộ đúng quy chế bảo vệ bí mật nhà nước.',
        matchedEntries: [],
        citations: [{ label: 'Ban Nội chính Trung ương — Bảo vệ BMNN', url: 'https://noichinh.vn' }],
        officialSearchLinks: [],
        notebookLmUrl: notebookLmUrl,
        notebookLmPrompt: '',
        warningText: DISCLAIMER,
        answeredAt: answeredAt
      };
    }

    var history = sanitizeHistory(p.history);
    var intentInfo = classifyIntent(question);
    var ctxInfo = resolveContext(question, history);
    var searchRes = searchKnowledge(question, topic, ctxInfo);
    var matched = searchRes.entries || [];

    var citations = [];
    var seenUrl = {};
    matched.forEach(function(e) {
      (e.citations || []).forEach(function(c) {
        if (c && c.url && !seenUrl[c.url]) {
          seenUrl[c.url] = true;
          citations.push(c);
        }
      });
    });
    effectiveSources.forEach(function(s) {
      if (s.isCustom && s.url && !seenUrl[s.url] && citations.length < 4) {
        seenUrl[s.url] = true;
        citations.push({ label: s.name, url: s.url });
      }
    });
    if (!citations.length) {
      citations = effectiveSources.slice(0, 3).map(function(s) { return { label: s.name, url: s.url }; });
    }

    var queryForLinks = ctxInfo.usedContext && ctxInfo.effectiveQuery ? ctxInfo.effectiveQuery : question;
    var hasExplicitDocRef = matched.some(function(e) { return Array.isArray(e.docRefs) && e.docRefs.length > 0; });
    var shouldCallAi = !safety.hasSecretTerm && (
      p.forceAi === true ||
      matched.length === 0 ||
      searchRes.topScore < 15 ||
      (intentInfo.intent === 'DOC_NUMBER' && !hasExplicitDocRef) ||
      (ctxInfo.usedContext && p.allowAi !== false)
    );

    return {
      ok: true,
      isClassifiedBlocked: false,
      shouldCallAi: shouldCallAi,
      effectiveQuery: ctxInfo.effectiveQuery,
      intent: intentInfo.intent,
      intentLabel: intentInfo.intentLabel,
      usedContext: !!ctxInfo.usedContext,
      answerMode: matched.length ? 'LOCAL_KB_0D' : 'OFFICIAL_SEARCH_0D',
      modeLabel: matched.length ? 'Kho chuẩn hóa 0đ' : 'Gợi ý NotebookLM & Nguồn Đảng (0đ)',
      answerText: formatLocalAnswer(question, matched, !!notebookLmUrl, intentInfo, ctxInfo),
      matchedEntries: matched.map(function(e) { return { id: e.id, topicLabel: e.topicLabel, title: e.title, summary: e.summary, docRefs: e.docRefs, bullets: e.bullets }; }),
      citations: citations,
      officialSearchLinks: buildSearchLinks(queryForLinks, effectiveSources),
      notebookLmUrl: notebookLmUrl,
      notebookLmPrompt: buildNotebookPrompt(question, matched, ctxInfo),
      warningText: DISCLAIMER,
      answeredAt: answeredAt,
      historySnapshot: history,
      officialSources: effectiveSources
    };
  }

  var engine = {
    BASE_OFFICIAL_SOURCES: BASE_OFFICIAL_SOURCES,
    TOPICS: TOPICS,
    QUICK_PROMPTS: QUICK_PROMPTS,
    DISCLAIMER: DISCLAIMER,
    validateAndNormalizeOfficialUrls: validateAndNormalizeOfficialUrls,
    validateNotebookLmUrl: validateNotebookLmUrl,
    getEffectiveOfficialSources: getEffectiveOfficialSources,
    classifyIntent: classifyIntent,
    resolveContext: resolveContext,
    answerQuestionSync: answerQuestionSync
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engine;
  }
  if (typeof window !== 'undefined') {
    window.PartyGuidePortalEngine = engine;
  }

  // Browser UI bootstrap only when DOM elements of tra-cuu-nghiep-vu-dang.html exist
  if (typeof document === 'undefined') return;
  document.addEventListener('DOMContentLoaded', function() {
    var msgBox = document.getElementById('pgMessages');
    if (!msgBox) return;

    var tabButtons = document.querySelectorAll('[data-pg-tab]');
    var tabPanels = document.querySelectorAll('[data-pg-panel]');
    var topicBox = document.getElementById('pgTopicPills');
    var promptBox = document.getElementById('pgQuickPrompts');
    var inputEl = document.getElementById('pgInput');
    var sendBtn = document.getElementById('pgSendBtn');
    var resetBtn = document.getElementById('pgResetBtn');
    var headerNbBtn = document.getElementById('pgHeaderNotebookBtn');
    var sourcesGrid = document.getElementById('pgSourcesGrid');
    var notebookBanner = document.getElementById('pgNotebookBanner');
    var statusBadge = document.getElementById('pgModeStatus');

    var adminUrlsEl = document.getElementById('pgAdminOfficialUrls');
    var adminNbEl = document.getElementById('pgAdminNotebookUrl');
    var adminKeyEl = document.getElementById('pgAdminGeminiKey');
    var adminModelEl = document.getElementById('pgAdminGeminiModel');
    var adminFeedbackEl = document.getElementById('pgAdminFeedback');

    var sessionCache = {};
    var chatState = {
      topic: 'ALL',
      loading: false,
      messages: []
    };

    function esc(s) {
      return String(s === null || s === undefined ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function readConfig() {
      var urls = '';
      var nb = '';
      var gemKey = '';
      var gemModel = 'gemini-2.5-flash';
      try {
        urls = localStorage.getItem(STORAGE_OFFICIAL_URLS) || '';
        nb = localStorage.getItem(STORAGE_NOTEBOOK_URL) || '';
      } catch (e1) {}
      try {
        gemKey = sessionStorage.getItem(SESSION_GEMINI_KEY) || '';
        gemModel = sessionStorage.getItem(SESSION_GEMINI_MODEL) || 'gemini-2.5-flash';
      } catch (e2) {}
      return { officialUrls: urls, notebookUrl: nb, geminiKey: gemKey, geminiModel: gemModel };
    }

    function switchTab(tabId) {
      tabButtons.forEach(function(b) {
        var active = b.getAttribute('data-pg-tab') === tabId;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      tabPanels.forEach(function(p) {
        p.classList.toggle('hidden', p.getAttribute('data-pg-panel') !== tabId);
      });
      if (tabId === 'sources') renderSourcesTab();
    }

    tabButtons.forEach(function(b) {
      b.addEventListener('click', function() {
        switchTab(b.getAttribute('data-pg-tab'));
      });
    });

    function syncTopStatus() {
      var cfg = readConfig();
      var effCount = getEffectiveOfficialSources(cfg.officialUrls).length;
      if (headerNbBtn) {
        if (cfg.notebookUrl) {
          headerNbBtn.href = cfg.notebookUrl;
          headerNbBtn.classList.remove('hidden');
        } else {
          headerNbBtn.classList.add('hidden');
        }
      }
      if (statusBadge) {
        statusBadge.textContent = cfg.geminiKey
          ? ('0đ • Kho chuẩn + ' + effCount + ' nguồn + Gemini Free')
          : ('0đ • Kho chuẩn + ' + effCount + ' nguồn Đảng');
      }
    }

    function renderTopicsAndPrompts() {
      if (topicBox) {
        topicBox.innerHTML = TOPICS.map(function(tp) {
          return '<button type="button" class="pg-topic-pill' + (tp.id === chatState.topic ? ' active' : '') + '" data-topic="' + esc(tp.id) + '">' + esc(tp.label) + '</button>';
        }).join('');
        topicBox.querySelectorAll('[data-topic]').forEach(function(btn) {
          btn.addEventListener('click', function() {
            chatState.topic = btn.getAttribute('data-topic') || 'ALL';
            renderTopicsAndPrompts();
          });
        });
      }
      if (promptBox) {
        var filtered = chatState.topic === 'ALL'
          ? QUICK_PROMPTS
          : QUICK_PROMPTS.filter(function(q) { return q.topic === chatState.topic; });
        if (!filtered.length) filtered = QUICK_PROMPTS;
        promptBox.innerHTML = filtered.map(function(q, idx) {
          return '<button type="button" class="pg-prompt-chip" data-qidx="' + idx + '" title="' + esc(q.question) + '">' + esc(q.label) + '</button>';
        }).join('');
        promptBox.querySelectorAll('[data-qidx]').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var item = filtered[Number(btn.getAttribute('data-qidx'))];
            if (item && item.question) handleSend(item.question);
          });
        });
      }
    }

    function renderSourcesTab() {
      var cfg = readConfig();
      var sources = getEffectiveOfficialSources(cfg.officialUrls);
      if (notebookBanner) {
        if (cfg.notebookUrl) {
          notebookBanner.innerHTML =
            '<div><strong>Sổ tài liệu NotebookLM Văn phòng Đảng ủy</strong><p>Đã cấu hình trên trình duyệt này (0 đồng). Bấm để mở trực tiếp hoặc dùng nút "Sao chép Prompt NotebookLM" ngay dưới mỗi câu trả lời.</p></div>' +
            '<a class="pg-btn pg-btn-gold" href="' + esc(cfg.notebookUrl) + '" target="_blank" rel="noopener noreferrer">Mở Sổ NotebookLM ↗</a>';
        } else {
          notebookBanner.innerHTML =
            '<div><strong>Chưa dán URL Sổ tài liệu NotebookLM</strong><p>Vào tab <strong>Cấu hình nguồn &amp; AI</strong> để dán liên kết NotebookLM của Văn phòng Đảng ủy xã (lưu riêng trên trình duyệt, không đẩy lên kho công khai).</p></div>' +
            '<button type="button" class="pg-btn pg-btn-outline" id="pgGoAdminBtn">Cấu hình ngay</button>';
          var goBtn = document.getElementById('pgGoAdminBtn');
          if (goBtn) goBtn.addEventListener('click', function() { switchTab('admin'); });
        }
      }
      if (sourcesGrid) {
        sourcesGrid.innerHTML = sources.map(function(s) {
          return '<div class="pg-source-card">' +
            '<div class="pg-source-head"><strong>' + esc(s.name) + '</strong>' +
            (s.isCustom ? '<span class="pg-badge pg-badge-gold">Quản trị thêm</span>' : '<span class="pg-badge">Cổng chuẩn</span>') +
            '</div>' +
            '<p>' + esc(s.desc) + '</p>' +
            '<div class="pg-source-foot"><code>' + esc(s.domain) + '</code><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" class="pg-btn pg-btn-sm">Mở trang ↗</a></div>' +
          '</div>';
        }).join('');
      }
    }

    function copyTextSafe(txt, btn) {
      if (!txt) return;
      var doneLabel = function() {
        if (!btn) return;
        var old = btn.textContent;
        btn.textContent = 'Đã sao chép ✓';
        setTimeout(function() { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(doneLabel).catch(function() {});
      }
    }

    function renderMessages() {
      var msgs = chatState.messages;
      if (!msgs.length) {
        msgBox.innerHTML =
          '<div class="pg-msg pg-msg-bot">' +
            '<div class="pg-msg-head"><span class="pg-badge pg-badge-done">Sẵn sàng • 0 đồng</span><span>Kho chuẩn + Ngữ cảnh đa lượt</span></div>' +
            '<div class="pg-msg-body">Xin chào! Hãy chọn gợi ý nhanh hoặc nhập câu hỏi tra cứu nghiệp vụ công tác Đảng.\n• Sinh hoạt chi bộ (Chỉ thị 50-CT/TW, Hướng dẫn 42-HD/BTCTW)\n• Kết nạp đảng viên &amp; Điều lệ Đảng (Quy định 232-QĐ/TW)\n• Kiểm tra, giám sát, kỷ luật (Quy định 296-QĐ/TW, 69-QĐ/TW)\n• Thể loại, thẩm quyền &amp; thể thức văn bản (Quy định 399-QĐ/TW, Hướng dẫn 05-HD/VPTW)\n• Hội nghị 6 rõ, Văn thư BMNN &amp; Đảng phí (Quyết định 342-QĐ/TW).</div>' +
            '<div class="pg-warn">' + esc(DISCLAIMER) + '</div>' +
          '</div>';
        return;
      }

      msgBox.innerHTML = msgs.map(function(m, idx) {
        if (m.role === 'user') {
          return '<div class="pg-msg pg-msg-user">' + esc(m.text) + '</div>';
        }
        var cits = Array.isArray(m.citations) ? m.citations : [];
        var srch = Array.isArray(m.officialSearchLinks) ? m.officialSearchLinks : [];
        var citHtml = (cits.length || srch.length)
          ? ('<div class="pg-cits">' +
              cits.map(function(c) {
                return '<a class="pg-cit-link" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' + esc(c.label) + ' ↗</a>';
              }).join('') +
              srch.slice(0, 2).map(function(s) {
                return '<a class="pg-cit-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + ' ↗</a>';
              }).join('') +
            '</div>')
          : '';
        var actionsHtml = !m.isClassifiedBlocked && (m.notebookLmUrl || m.notebookLmPrompt)
          ? ('<div class="pg-msg-actions">' +
              (m.notebookLmUrl ? '<a class="pg-btn pg-btn-gold pg-btn-sm" href="' + esc(m.notebookLmUrl) + '" target="_blank" rel="noopener noreferrer">Mở Sổ NotebookLM ↗</a>' : '') +
              (m.notebookLmPrompt ? '<button type="button" class="pg-btn pg-btn-outline pg-btn-sm" data-copy-nb="' + idx + '">Sao chép Prompt NotebookLM</button>' : '') +
            '</div>')
          : '';

        return '<div class="pg-msg pg-msg-bot' + (m.isClassifiedBlocked ? ' is-blocked' : '') + '">' +
          '<div class="pg-msg-head">' +
            '<div class="pg-badges">' +
              '<span class="pg-badge ' + (m.isClassifiedBlocked ? 'pg-badge-err' : 'pg-badge-done') + '">' + esc(m.modeLabel || 'Kho chuẩn hóa 0đ') + '</span>' +
              (m.intentLabel ? '<span class="pg-badge">' + esc(m.intentLabel) + '</span>' : '') +
              (m.usedContext ? '<span class="pg-badge pg-badge-gold">Theo ngữ cảnh</span>' : '') +
            '</div>' +
            '<span class="pg-time">' + esc(m.answeredAt || '') + '</span>' +
          '</div>' +
          '<div class="pg-msg-body">' + esc(m.text) + '</div>' +
          citHtml +
          actionsHtml +
          (m.warningText ? '<div class="pg-warn">' + esc(m.warningText) + '</div>' : '') +
        '</div>';
      }).join('');

      msgBox.querySelectorAll('[data-copy-nb]').forEach(function(b) {
        b.addEventListener('click', function() {
          var item = chatState.messages[Number(b.getAttribute('data-copy-nb'))];
          if (item && item.notebookLmPrompt) copyTextSafe(item.notebookLmPrompt, b);
        });
      });

      if (chatState.loading) {
        var ld = document.createElement('div');
        ld.className = 'pg-msg pg-msg-bot';
        ld.innerHTML = '<div style="font-size:12.5px;color:#78646a;">Đang phân tích câu hỏi &amp; trích xuất căn cứ...</div>';
        msgBox.appendChild(ld);
      }

      msgBox.scrollTop = msgBox.scrollHeight;
    }

    async function callBrowserGeminiFree(question, baseRes, cfg) {
      var apiKey = String(cfg.geminiKey || '').trim();
      if (!apiKey || !baseRes.shouldCallAi || baseRes.isClassifiedBlocked) return null;

      var cKey = baseRes.intent + '::' + normalizeText(baseRes.effectiveQuery || question);
      if (sessionCache[cKey]) {
        return { answerText: sessionCache[cKey].answerText, modelUsed: sessionCache[cKey].modelUsed, fromCache: true };
      }

      var kbContext = (baseRes.matchedEntries || []).map(function(e) {
        return e.title + '\nCăn cứ: ' + (e.docRefs || []).join('; ') + '\n' +
          (e.bullets || []).map(function(b) { return b.text; }).join('\n');
      }).join('\n---\n');
      var histLines = (baseRes.historySnapshot || []).slice(-4).map(function(h) {
        return (h.role === 'bot' ? 'Trợ lý: ' : 'Cán bộ: ') + h.text;
      }).join('\n');
      var srcTxt = (baseRes.officialSources || []).map(function(s) { return s.name + ' (' + s.url + ')'; }).join('; ');

      var prompt = [
        'Bạn là Trợ lý tra cứu nghiệp vụ công tác Đảng của Văn phòng Đảng ủy xã Lệ Ninh, tỉnh Quảng Trị.',
        'Ý ĐỊNH CÂU HỎI: ' + baseRes.intentLabel + ' (' + baseRes.intent + ').',
        'NGUYÊN TẮC BẮT BUỘC:',
        '1. Trả lời thẳng trọng tâm đúng câu hỏi (nối tiếp ngữ cảnh nếu là câu hỏi nối tiếp), ngắn gọn, rõ ý.',
        '2. KHÔNG lặp thừa Quy định 399-QĐ/TW nếu câu hỏi KHÔNG hỏi về thể loại/thẩm quyền/ký hiệu văn bản.',
        '3. TUYỆT ĐỐI KHÔNG BỊA ĐẶT số hiệu chỉ thị, quy định hay ngày ban hành nếu không chắc chắn 100%. Nếu thiếu căn cứ xác thực, nói rõ "Chưa đủ căn cứ xác thực số hiệu văn bản cụ thể".',
        '4. Ngày tháng viết chuẩn dd/mm/yyyy; kết thúc bằng nhắc đối chiếu văn bản gốc.',
        kbContext ? ('KHO TRI THỨC THAM CHIẾU:\n' + kbContext) : '',
        srcTxt ? ('NGUỒN CHÍNH THỐNG: ' + srcTxt) : '',
        histLines ? ('NGỮ CẢNH TRƯỚC ĐÓ:\n' + histLines) : '',
        'CÂU HỎI: ' + question
      ].filter(Boolean).join('\n');

      var models = [cfg.geminiModel || 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
      for (var i = 0; i < models.length; i++) {
        var m = models[i];
        try {
          var resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(apiKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.1 }
            })
          });
          if (!resp.ok) continue;
          var data = await resp.json();
          var text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
            ? data.candidates[0].content.parts.map(function(pt) { return pt.text || ''; }).join('\n').trim()
            : '';
          if (text) {
            sessionCache[cKey] = { answerText: text, modelUsed: m };
            return { answerText: text, modelUsed: m, fromCache: false };
          }
        } catch (eNet) {}
      }
      return null;
    }

    async function handleSend(rawQ) {
      var q = String(rawQ !== undefined ? rawQ : (inputEl ? inputEl.value : '')).trim();
      if (!q || chatState.loading) return;
      if (inputEl && rawQ === undefined) inputEl.value = '';

      var histPayload = chatState.messages
        .filter(function(m) { return m && !m.isClassifiedBlocked && m.text; })
        .slice(-6)
        .map(function(m) {
          return { role: m.role, text: String(m.text).substring(0, 400), matchedIds: m.matchedIds || [] };
        });

      chatState.messages.push({ role: 'user', text: q });
      chatState.loading = true;
      if (sendBtn) sendBtn.disabled = true;
      renderMessages();

      var cfg = readConfig();
      try {
        var res = answerQuestionSync({
          question: q,
          topic: chatState.topic,
          history: histPayload,
          customOfficialUrls: cfg.officialUrls,
          notebookLmUrl: cfg.notebookUrl
        });

        var finalText = res.answerText;
        var finalMode = res.modeLabel;
        if (cfg.geminiKey && res.shouldCallAi && !res.isClassifiedBlocked) {
          var aiRes = await callBrowserGeminiFree(q, res, cfg);
          if (aiRes && aiRes.answerText) {
            finalText = aiRes.answerText;
            finalMode = 'Gemini Free (' + aiRes.modelUsed + ')' + (aiRes.fromCache ? ' • Cache 0đ' : ' • 0đ');
          }
        }

        chatState.loading = false;
        if (sendBtn) sendBtn.disabled = false;
        chatState.messages.push({
          role: 'bot',
          text: finalText,
          modeLabel: finalMode,
          intentLabel: res.intentLabel,
          usedContext: res.usedContext,
          matchedIds: (res.matchedEntries || []).map(function(e) { return e.id; }),
          citations: res.citations || [],
          officialSearchLinks: res.officialSearchLinks || [],
          notebookLmUrl: res.notebookLmUrl || '',
          notebookLmPrompt: res.notebookLmPrompt || '',
          warningText: res.warningText || DISCLAIMER,
          isClassifiedBlocked: !!res.isClassifiedBlocked,
          answeredAt: res.answeredAt
        });
        renderMessages();
      } catch (err) {
        chatState.loading = false;
        if (sendBtn) sendBtn.disabled = false;
        chatState.messages.push({
          role: 'bot',
          text: 'Lỗi xử lý câu hỏi: ' + (err && err.message ? err.message : 'Không xác định'),
          modeLabel: 'Cảnh báo',
          warningText: DISCLAIMER
        });
        renderMessages();
      }
    }

    function loadAdminInputs() {
      var cfg = readConfig();
      if (adminUrlsEl) adminUrlsEl.value = cfg.officialUrls;
      if (adminNbEl) adminNbEl.value = cfg.notebookUrl;
      if (adminKeyEl) adminKeyEl.value = cfg.geminiKey;
      if (adminModelEl) adminModelEl.value = cfg.geminiModel || 'gemini-2.5-flash';
    }

    function showAdminFeedback(msg, isError) {
      if (!adminFeedbackEl) return;
      adminFeedbackEl.textContent = msg;
      adminFeedbackEl.className = 'pg-feedback ' + (isError ? 'is-err' : 'is-ok');
      adminFeedbackEl.classList.remove('hidden');
    }

    var saveSourcesBtn = document.getElementById('pgSaveAdminBtn');
    if (saveSourcesBtn) {
      saveSourcesBtn.addEventListener('click', function() {
        try {
          var normUrls = validateAndNormalizeOfficialUrls(adminUrlsEl ? adminUrlsEl.value : '');
          var normNb = validateNotebookLmUrl(adminNbEl ? adminNbEl.value : '');
          localStorage.setItem(STORAGE_OFFICIAL_URLS, normUrls);
          localStorage.setItem(STORAGE_NOTEBOOK_URL, normNb);
          if (adminKeyEl && adminKeyEl.value.trim()) {
            sessionStorage.setItem(SESSION_GEMINI_KEY, adminKeyEl.value.trim());
          } else {
            sessionStorage.removeItem(SESSION_GEMINI_KEY);
          }
          if (adminModelEl && adminModelEl.value.trim()) {
            sessionStorage.setItem(SESSION_GEMINI_MODEL, adminModelEl.value.trim());
          }
          loadAdminInputs();
          syncTopStatus();
          renderSourcesTab();
          showAdminFeedback('Đã lưu cấu hình nguồn website chính thống của Đảng, NotebookLM và chế độ AI 0 đồng!', false);
        } catch (e) {
          showAdminFeedback(e.message || String(e), true);
        }
      });
    }

    var resetAdminBtn = document.getElementById('pgResetAdminBtn');
    if (resetAdminBtn) {
      resetAdminBtn.addEventListener('click', function() {
        try {
          localStorage.removeItem(STORAGE_OFFICIAL_URLS);
          localStorage.removeItem(STORAGE_NOTEBOOK_URL);
          sessionStorage.removeItem(SESSION_GEMINI_KEY);
        } catch (e) {}
        loadAdminInputs();
        syncTopStatus();
        renderSourcesTab();
        showAdminFeedback('Đã khôi phục danh sách 6 cổng chính thống mặc định và xóa khóa phiên tạm.', false);
      });
    }

    if (sendBtn) sendBtn.addEventListener('click', function() { handleSend(); });
    if (inputEl) {
      inputEl.addEventListener('keydown', function(ev) {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault();
          handleSend();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function() {
        chatState.messages = [];
        renderMessages();
      });
    }

    loadAdminInputs();
    syncTopStatus();
    renderTopicsAndPrompts();
    renderSourcesTab();
    renderMessages();
  });
})(typeof window !== 'undefined' ? window : globalThis);
