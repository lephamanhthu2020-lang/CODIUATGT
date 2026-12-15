import { AgeGroup, ChecklistItemDef, VehicleType } from '../types';

export const DISCLAIMER_TEXT =
  'SafeGo Bắc Hà là công cụ giáo dục và mô phỏng tình huống. Ứng dụng không dự báo tai nạn, không xác nhận điều kiện an toàn giao thông thực tế và không thay thế hướng dẫn của cơ quan chức năng. Không sử dụng điện thoại khi đang điều khiển phương tiện.';

export const LEGAL_SOURCE_NOTE =
  'Nguồn tham chiếu: Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026 (Luật Trật tự, an toàn giao thông đường bộ), Điều 34, Điều 56, Điều 59. Không tự suy diễn quy định. Nội dung cần được giáo viên và chuyên gia rà soát trước khi phát hành.';

export const AGE_OPTIONS: { value: Exclude<AgeGroup, ''>; label: string; note: string }[] = [
  {
    value: 'under_16',
    label: 'Dưới 16 tuổi',
    note: 'Chưa đủ tuổi điều khiển xe gắn máy và chưa đủ tuổi cấp GPLX A1/A.',
  },
  {
    value: 'age_16_17',
    label: 'Từ đủ 16 đến dưới 18 tuổi (16–17 tuổi)',
    note: 'Đủ mốc tuổi tối thiểu với xe gắn máy (kèm điều kiện liên quan); chưa đủ tuổi cấp GPLX A1/A.',
  },
  {
    value: 'age_18_plus',
    label: 'Từ đủ 18 tuổi trở lên',
    note: 'Đủ mốc tuổi tối thiểu để được cấp GPLX hạng A1, A khi đáp ứng đầy đủ điều kiện theo quy định.',
  },
];

export const VEHICLE_LEGAL_OPTIONS: {
  value: Exclude<VehicleType, ''>;
  label: string;
  legalGroup: string;
  verifyHint: string;
}[] = [
  {
    value: 'bicycle_ebike',
    label: 'Xe đạp máy / Xe đạp điện',
    legalGroup: 'Thuộc nhóm xe thô sơ theo định nghĩa pháp luật (Điều 34)',
    verifyHint:
      'Không dựa vào tên gọi quảng cáo; kiểm tra thông số kỹ thuật, hồ sơ phương tiện để phân biệt đúng với xe gắn máy điện.',
  },
  {
    value: 'moped',
    label: 'Xe gắn máy',
    legalGroup: 'Nhóm xe cơ giới có giới hạn dung tích/công suất và vận tốc thiết kế theo Điều 34',
    verifyHint:
      'Kiểm tra giấy tờ đăng ký, thông số động cơ và hồ sơ xe; yêu cầu đủ 16 tuổi trở lên và đáp ứng điều kiện liên quan theo Điều 56, 59.',
  },
  {
    value: 'motorcycle',
    label: 'Xe mô tô',
    legalGroup: 'Xe cơ giới yêu cầu Giấy phép lái xe phù hợp (hạng A1 hoặc A)',
    verifyHint:
      'Chỉ người đủ 18 tuổi trở lên mới được cấp GPLX hạng A1, A (Điều 59) và phải có GPLX phù hợp còn hiệu lực cùng điều kiện theo Điều 56.',
  },
  {
    value: 'unknown',
    label: 'Chưa rõ loại xe',
    legalGroup: 'Chưa đối chiếu hồ sơ, giấy chứng nhận và thông số kỹ thuật',
    verifyHint:
      'Không tự đoán theo tên thương mại hay kiểu dáng bên ngoài. Cần kiểm tra hồ sơ xe và hỏi người lớn, giáo viên hoặc cơ quan chuyên môn.',
  },
];

export interface LegalEvaluation {
  status: 'red' | 'insufficient' | 'caution' | 'guided';
  statusLabel: string;
  title: string;
  explanation: string;
  checkSteps: string[];
  citations: string[];
}

export function evaluateLegalMatch(
  age: AgeGroup,
  vehicle: VehicleType,
  hasValidLicense: '' | 'yes' | 'no' | 'unknown'
): LegalEvaluation | null {
  if (!age || !vehicle) {
    return null;
  }

  if (vehicle === 'unknown') {
    return {
      status: 'insufficient',
      statusLabel: 'Chưa đủ thông tin phân loại xe',
      title: 'Cần xác định đúng loại xe theo hồ sơ và thông số kỹ thuật',
      explanation:
        'Không thể suy loại xe từ tên thương mại, lời quảng cáo hay hình dáng bên ngoài. Cần kiểm tra hồ sơ, giấy chứng nhận chất lượng và thông số kỹ thuật để xác định xe thuộc nhóm xe thô sơ, xe gắn máy hay xe mô tô.',
      checkSteps: [
        'Xem giấy chứng nhận chất lượng, tài liệu kỹ thuật hoặc giấy đăng ký xe (nếu có).',
        'Hỏi phụ huynh, người lớn hoặc giáo viên hướng dẫn để đối chiếu đúng phân loại tại Điều 34.',
        'Chưa tự ý điều khiển phương tiện khi chưa chắc chắn mình có đủ điều kiện pháp lý hay không.',
      ],
      citations: ['Điều 34 – Phân loại phương tiện giao thông đường bộ (55/VBHN-VPQH ngày 23/03/2026)'],
    };
  }

  if (vehicle === 'bicycle_ebike') {
    return {
      status: 'guided',
      statusLabel: 'Xe thô sơ · Cần kiểm tra đúng thông số & trang bị',
      title: 'Xe đạp máy / xe đạp điện thuộc nhóm xe thô sơ theo định nghĩa pháp luật',
      explanation:
        'Pháp luật phân loại xe đạp máy (kể cả xe đạp điện) vào nhóm xe thô sơ nếu đáp ứng đúng tiêu chuẩn kỹ thuật định nghĩa tại Điều 34. Nhiều mẫu xe bán với tên gọi thương mại là "xe điện học sinh" thực tế có thông số thuộc nhóm xe gắn máy hoặc xe mô tô — bắt buộc phải kiểm tra hồ sơ và thông số kỹ thuật trước khi dùng.',
      checkSteps: [
        'Đối chiếu hồ sơ, thông số để chắc chắn phương tiện đúng là xe đạp máy/xe đạp điện thuộc nhóm xe thô sơ.',
        'Đội mũ bảo hiểm đúng quy cách, cài quai chắc chắn và kiểm tra phanh, lốp, đèn trước khi đi.',
        'Tuân thủ quy tắc giao thông, không đi hàng ngang, không sử dụng điện thoại khi đang điều khiển xe.',
      ],
      citations: [
        'Điều 34 – Phân loại xe thô sơ (55/VBHN-VPQH ngày 23/03/2026)',
        'Điều 56 – Điều kiện của người điều khiển phương tiện tham gia giao thông đường bộ',
      ],
    };
  }

  if (vehicle === 'moped') {
    if (age === 'under_16') {
      return {
        status: 'red',
        statusLabel: 'Đỏ · Chưa đủ điều kiện tuổi',
        title: 'Học sinh dưới 16 tuổi KHÔNG được điều khiển xe gắn máy',
        explanation:
          'Theo Điều 59 Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026, người đủ 16 tuổi trở lên mới được điều khiển xe gắn máy. Ở nhóm tuổi dưới 16, không điều khiển xe gắn máy kể cả trên quãng đường ngắn.',
        checkSteps: [
          'Không điều khiển xe gắn máy; lựa chọn phương án đi học phù hợp (đi bộ, xe đạp, xe đưa đón hoặc nhờ phụ huynh chở).',
          'Trao đổi với gia đình để kiểm tra lại loại phương tiện đang sử dụng ở nhà.',
        ],
        citations: [
          'Điều 59 – Tuổi, sức khỏe của người điều khiển phương tiện (55/VBHN-VPQH ngày 23/03/2026)',
          'Điều 56 – Điều kiện của người điều khiển phương tiện',
        ],
      };
    }

    return {
      status: 'guided',
      statusLabel: 'Đủ mốc tuổi tối thiểu · Cần đủ điều kiện liên quan',
      title: 'Đủ mốc tuổi điều khiển xe gắn máy (từ đủ 16 tuổi trở lên)',
      explanation:
        'Người đủ 16 tuổi trở lên đạt mốc tuổi tối thiểu điều khiển xe gắn máy theo Điều 59. Tuy nhiên, việc tham gia giao thông vẫn đòi hỏi đáp ứng đầy đủ điều kiện liên quan theo Điều 56 (hiểu biết quy tắc giao thông, đủ sức khỏe, kỹ năng điều khiển an toàn) và phương tiện đúng thông số xe gắn máy theo hồ sơ.',
      checkSteps: [
        'Kiểm tra hồ sơ xe để chắc chắn đây là xe gắn máy, không phải xe mô tô cần GPLX.',
        'Đáp ứng đầy đủ điều kiện về sức khỏe, hiểu biết quy tắc giao thông và trang bị an toàn (mũ bảo hiểm cài quai đúng quy cách).',
        'Kiểm tra phanh, lốp, đèn và điều kiện thời tiết vùng cao trong mục "Đi hay đợi?" trước khi khởi hành.',
      ],
      citations: [
        'Điều 34 – Phân loại xe gắn máy (55/VBHN-VPQH ngày 23/03/2026)',
        'Điều 56 – Điều kiện người điều khiển phương tiện',
        'Điều 59 – Quy định độ tuổi đủ 16 tuổi đối với xe gắn máy',
      ],
    };
  }

  // vehicle === 'motorcycle'
  if (age === 'under_16' || age === 'age_16_17') {
    return {
      status: 'red',
      statusLabel: 'Đỏ · Chưa đủ tuổi cấp GPLX A1/A',
      title: 'Chưa đủ 18 tuổi — KHÔNG điều khiển xe mô tô',
      explanation:
        'Theo Điều 59 Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026, giấy phép lái xe hạng A1, A được cấp cho người đủ 18 tuổi trở lên. Người dưới 18 tuổi chưa đủ tuổi được cấp GPLX nên không điều khiển xe mô tô trong mọi tình huống (kể cả trong ngõ hay mượn giấy tờ của người khác).',
      checkSteps: [
        'Không điều khiển xe mô tô.',
        'Chọn phương án đi lại phù hợp với độ tuổi và điều kiện pháp lý của bản thân hoặc nhờ người lớn hỗ trợ.',
      ],
      citations: [
        'Điều 59 – Tuổi cấp giấy phép lái xe hạng A1, A (đủ 18 tuổi trở lên)',
        'Điều 56 – Điều kiện có giấy phép lái xe phù hợp khi điều khiển xe cơ giới',
      ],
    };
  }

  // age === 'age_18_plus' && vehicle === 'motorcycle'
  if (hasValidLicense === 'no') {
    return {
      status: 'red',
      statusLabel: 'Đỏ · Thiếu GPLX phù hợp',
      title: 'Từ 18 tuổi nhưng CHƯA có GPLX phù hợp — Không điều khiển xe mô tô',
      explanation:
        'Đủ 18 tuổi là điều kiện tuổi để được dự sát hạch và cấp GPLX hạng A1, A; không tự động cho phép điều khiển xe mô tô khi chưa có giấy phép lái xe phù hợp còn hiệu lực theo Điều 56.',
      checkSteps: [
        'Không điều khiển xe mô tô khi chưa được cấp GPLX hạng phù hợp với loại xe.',
        'Sử dụng phương tiện phù hợp hoặc nhờ người đủ điều kiện chở.',
      ],
      citations: [
        'Điều 56 – Yêu cầu giấy phép lái xe phù hợp với loại xe điều khiển',
        'Điều 59 – Độ tuổi và sức khỏe của người lái xe',
      ],
    };
  }

  if (hasValidLicense === '' || hasValidLicense === 'unknown') {
    return {
      status: 'insufficient',
      statusLabel: 'Chưa đủ thông tin về GPLX',
      title: 'Đủ mốc 18 tuổi — Cần xác nhận có GPLX hạng A1/A phù hợp',
      explanation:
        'Người đủ 18 tuổi trở lên đủ điều kiện tuổi được cấp GPLX hạng A1, A (Điều 59), nhưng khi điều khiển xe mô tô bắt buộc phải có GPLX phù hợp, đủ sức khỏe và mang theo giấy tờ theo quy định (Điều 56).',
      checkSteps: [
        'Chọn rõ tình trạng Giấy phép lái xe ở trên để đối chiếu đầy đủ.',
        'Kiểm tra hạng GPLX (A1 hoặc A) có khớp với dung tích/công suất xe mô tô trong đăng ký xe hay không.',
      ],
      citations: ['Điều 56, Điều 59 – Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026'],
    };
  }

  return {
    status: 'guided',
    statusLabel: 'Đủ mốc tuổi & đã xác nhận có GPLX phù hợp',
    title: 'Đáp ứng điều kiện tuổi và có GPLX phù hợp (cần tiếp tục kiểm tra thực tế)',
    explanation:
      'Bạn đã chọn đủ 18 tuổi và có GPLX phù hợp với loại xe mô tô. Lưu ý luôn bảo đảm giấy tờ hợp lệ, đủ sức khỏe, kiểm tra kỹ phanh, lốp, đèn và điều kiện đường vùng cao trước khi xuất phát.',
    checkSteps: [
      'Mang đầy đủ giấy tờ theo quy định hiện hành.',
      'Chuyển sang mục "30 giây trước khi lăn bánh" và "Đi hay đợi?" để rà soát kỹ phương tiện và thời tiết.',
    ],
    citations: ['Điều 34, Điều 56, Điều 59 – Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026'],
  };
}

export const PRE_RIDE_CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'helmet',
    title: 'Mũ bảo hiểm',
    description: 'Đội mũ bảo hiểm đúng loại, vừa cỡ đầu, không nứt vỡ và cài quai chắc chắn trước khi đi.',
    critical: false,
    topic: 'vehicle',
  },
  {
    id: 'brake',
    title: 'Phanh trước & phanh sau',
    description: 'Bóp thử cả hai phanh: độ ăn tốt, không lỏng dây, không kẹt bó hay phát tiếng lạ.',
    critical: true,
    topic: 'vehicle',
  },
  {
    id: 'tire',
    title: 'Lốp xe & áp suất',
    description: 'Lốp đủ hơi, hoa lốp còn rõ, không mòn trơn, không phồng rộp hay rách nứt.',
    critical: true,
    topic: 'vehicle',
  },
  {
    id: 'lights',
    title: 'Đèn, còi & tín hiệu',
    description: 'Đèn chiếu sáng, đèn hậu, đèn phanh, xi-nhan và còi hoạt động rõ ràng — đặc biệt cần thiết khi có sương mù.',
    critical: false,
    topic: 'vehicle',
  },
  {
    id: 'fuel_battery',
    title: 'Pin / Nhiên liệu',
    description: 'Mức pin hoặc nhiên liệu đủ cho cả quãng đường đi và về, không có dấu hiệu báo lỗi.',
    critical: false,
    topic: 'vehicle',
  },
  {
    id: 'visibility',
    title: 'Tầm nhìn & thời tiết bên ngoài',
    description: 'Quan sát nhanh trời có mưa lớn, sương mù dày, gió mạnh hay mặt đường trơn trượt bất thường không.',
    critical: true,
    topic: 'weather',
  },
  {
    id: 'legal_ready',
    title: 'Điều kiện pháp lý của người lái & xe',
    description: 'Đúng độ tuổi quy định, đúng phân loại xe theo hồ sơ và có GPLX/giấy tờ phù hợp nếu luật yêu cầu.',
    critical: true,
    topic: 'legal',
  },
];
