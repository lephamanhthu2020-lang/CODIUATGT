import {
  GoOrWaitInput,
  GoOrWaitResult,
  OtherFactorId,
  RuleTestCase,
  TriggeredRule,
} from '../types';

export const EMPTY_GO_OR_WAIT_INPUT: GoOrWaitInput = {
  age: '',
  vehicle: '',
  legal: '',
  brake: '',
  tire: '',
  weather: '',
  visibility: '',
  road: '',
  hazard: '',
  otherFactors: [],
  inTransitContext: false,
};

export const OTHER_FACTOR_LABELS: Record<OtherFactorId, string> = {
  helmet_issue: 'Mũ bảo hiểm chưa đúng loại / chưa cài quai đúng quy cách',
  peer_pressure: 'Áp lực thời gian (sợ muộn học) hoặc bạn bè rủ đi nhanh / đi hàng ngang',
  fatigue: 'Mệt mỏi, buồn ngủ hoặc khó tập trung',
  heavy_traffic: 'Nhiều xe tải lớn, khúc cua hẹp hoặc vật nuôi trên đường',
};

export function evaluateGoOrWait(input: GoOrWaitInput): GoOrWaitResult {
  const redRules: TriggeredRule[] = [];
  const otherRules: TriggeredRule[] = [];
  const missingFields: string[] = [];
  const minorFactors: string[] = [];

  // 1. Check required fields (R07 data)
  if (!input.age) missingFields.push('Nhóm tuổi');
  if (!input.vehicle || input.vehicle === 'unknown') {
    missingFields.push(input.vehicle === 'unknown' ? 'Loại xe (chưa xác định theo hồ sơ)' : 'Loại phương tiện');
  }
  if (!input.legal || input.legal === 'unknown') {
    missingFields.push(input.legal === 'unknown' ? 'Điều kiện pháp lý (chưa kiểm tra rõ)' : 'Điều kiện pháp lý / GPLX');
  }
  if (!input.brake || input.brake === 'unknown') {
    missingFields.push(input.brake === 'unknown' ? 'Tình trạng phanh (chưa kiểm tra)' : 'Tình trạng phanh');
  }
  if (!input.tire || input.tire === 'unknown') {
    missingFields.push(input.tire === 'unknown' ? 'Tình trạng lốp (chưa kiểm tra)' : 'Tình trạng lốp');
  }
  if (!input.weather) missingFields.push('Thời tiết');
  if (!input.visibility) missingFields.push('Tầm nhìn');
  if (!input.road) missingFields.push('Tình trạng mặt đường / địa hình');
  if (!input.hazard) missingFields.push('Dấu hiệu sạt lở / ngập nước');

  // 2. Evaluate R01: Legal ineligibility
  const underageForMoped = input.age === 'under_16' && input.vehicle === 'moped';
  const underageForMoto =
    (input.age === 'under_16' || input.age === 'age_16_17') && input.vehicle === 'motorcycle';
  const explicitIneligible = input.legal === 'ineligible';

  if (underageForMoped || underageForMoto || explicitIneligible) {
    const reasons: string[] = [];
    if (underageForMoped) reasons.push('dưới 16 tuổi không được điều khiển xe gắn máy (Điều 59)');
    if (underageForMoto) reasons.push('dưới 18 tuổi chưa đủ tuổi cấp GPLX A1/A để điều khiển xe mô tô (Điều 59)');
    if (explicitIneligible && !underageForMoped && !underageForMoto) {
      reasons.push('chưa đáp ứng điều kiện pháp lý hoặc thiếu GPLX phù hợp với loại xe');
    }
    redRules.push({
      code: 'R01',
      level: 'red',
      title: 'Chưa đủ điều kiện pháp lý sử dụng phương tiện',
      detail: `Phát hiện ${reasons.join('; ')}. Không điều khiển xe đó; hãy chọn phương án di chuyển hợp pháp và phù hợp.`,
    });
  }

  // 3. Evaluate R02: Brake or tire unsafe
  if (input.brake === 'faulty' || input.tire === 'faulty') {
    const parts: string[] = [];
    if (input.brake === 'faulty') parts.push('phanh có dấu hiệu hỏng/bất thường');
    if (input.tire === 'faulty') parts.push('lốp có dấu hiệu mất an toàn');
    redRules.push({
      code: 'R02',
      level: 'red',
      title: 'Phương tiện chưa bảo đảm an toàn (phanh/lốp)',
      detail: `Ghi nhận ${parts.join(' và ')}. Chưa khởi hành và nhờ kiểm tra, sửa chữa${
        input.inTransitContext
          ? '; vì đang mô phỏng tình huống trên đường, hãy dừng ở nơi phù hợp, tránh vị trí khuất tầm nhìn và nhờ người lớn hỗ trợ'
          : '; nếu đang học về tình huống trên đường, dừng ở nơi phù hợp và nhờ hỗ trợ'
      }.`,
    });
  }

  // 4. Evaluate R03: Landslide, falling rocks, flood, or road blocked
  if (input.hazard === 'landslide' || input.hazard === 'flood' || input.road === 'blocked') {
    const hazards: string[] = [];
    if (input.hazard === 'landslide') hazards.push('sạt lở hoặc đất đá đang rơi');
    if (input.hazard === 'flood') hazards.push('nước ngập nguy hiểm / cầu tràn chảy mạnh');
    if (input.road === 'blocked') hazards.push('đường bị phong tỏa hoặc có rào chắn cảnh báo');
    redRules.push({
      code: 'R03',
      level: 'red',
      title: 'Nguy cơ địa hình nghiêm trọng hoặc đường bị cấm',
      detail: `Phát hiện ${hazards.join(', ')}. Tuyệt đối không đi vào khu vực này, tuân thủ rào chắn và báo ngay cho người lớn hoặc nhà trường.`,
    });
  }

  // 5. Evaluate R04: Severe visibility or severe weather
  if (input.visibility === 'severe' || input.weather === 'severe') {
    const envReasons: string[] = [];
    if (input.visibility === 'severe') envReasons.push('tầm nhìn quá hạn chế (sương mù dày/tối)');
    if (input.weather === 'severe') envReasons.push('thời tiết nghiêm trọng (mưa lớn/giông lốc)');
    redRules.push({
      code: 'R04',
      level: 'red',
      title: 'Thời tiết nghiêm trọng hoặc tầm nhìn quá hạn chế',
      detail: `Ghi nhận ${envReasons.join(' và ')}. Cần trì hoãn hành trình, trao đổi với phụ huynh/nhà trường hoặc đổi phương án an toàn hơn.`,
    });
  }

  // 6. Collect minor adverse factors (for R05 and R06)
  if (input.weather === 'mild') minorFactors.push('Thời tiết mưa nhỏ / ẩm nhẹ');
  if (input.visibility === 'mild') minorFactors.push('Tầm nhìn hạn chế nhẹ (sương nhẹ)');
  if (input.road === 'mild') minorFactors.push('Mặt đường dốc ướt, ẩm trơn hoặc cua hẹp');
  for (const factor of input.otherFactors) {
    minorFactors.push(OTHER_FACTOR_LABELS[factor]);
  }

  // Evaluate R06 (Red - cautious educational rule when >= 2 minor factors)
  if (minorFactors.length >= 2) {
    redRules.push({
      code: 'R06',
      level: 'red',
      title: 'Quy tắc giáo dục thận trọng: Nhiều yếu tố bất lợi cùng lúc',
      detail: `Có ${minorFactors.length} yếu tố bất lợi nhẹ đồng thời (${minorFactors.join('; ')}). Ưu tiên trì hoãn và nhờ người lớn hỗ trợ. Lưu ý: đây là quy tắc giáo dục thận trọng, không phải mô hình dự báo xác suất tai nạn.`,
    });
  }

  // Evaluate R07 (Insufficient information)
  const hasMissing = missingFields.length > 0;
  if (hasMissing) {
    otherRules.push({
      code: 'R07',
      level: 'insufficient',
      title: 'Chưa đủ thông tin để đánh giá đầy đủ',
      detail: `Còn thiếu hoặc chưa kiểm tra rõ ${missingFields.length} mục bắt buộc: ${missingFields.join(', ')}. Cần bổ sung thông tin trước khi cân nhắc khởi hành.`,
    });
  }

  // Evaluate R05 (Yellow - exactly 1 minor factor)
  if (minorFactors.length === 1) {
    otherRules.push({
      code: 'R05',
      level: 'yellow',
      title: 'Có 01 yếu tố bất lợi nhẹ cần cân nhắc',
      detail: `Ghi nhận yếu tố bất lợi nhẹ: ${minorFactors[0]}. Hãy cân nhắc chờ, đổi phương án hoặc nhờ hỗ trợ; điều chỉnh hành vi thận trọng nếu đủ điều kiện khác.`,
    });
  }

  // Priority order: R01–R04 or R06 (Red) -> R07 (Insufficient) -> R05 (Yellow) -> R08 (Green)
  if (redRules.length > 0) {
    const allTriggered = [...redRules, ...otherRules];
    const actions: string[] = [];
    if (redRules.some((r) => r.code === 'R01')) {
      actions.push('Không điều khiển phương tiện chưa đủ điều kiện pháp lý; chọn phương án khác phù hợp độ tuổi.');
    }
    if (redRules.some((r) => r.code === 'R02')) {
      actions.push('Chưa khởi hành; nhờ người lớn hoặc thợ kiểm tra, sửa chữa phanh/lốp trước khi sử dụng.');
      if (input.inTransitContext) {
        actions.push('Nếu đang mô phỏng tình huống trên đường: dừng xe ở vị trí bằng phẳng, dễ quan sát và gọi hỗ trợ.');
      }
    }
    if (redRules.some((r) => r.code === 'R03')) {
      actions.push('Tuyệt đối không đi vào khu vực sạt lở, đất đá rơi, nước ngập mạnh hay rào chắn cấm; báo người lớn/nhà trường.');
    }
    if (redRules.some((r) => r.code === 'R04')) {
      actions.push('Trì hoãn chuyến đi, thông báo cho phụ huynh và giáo viên chủ nhiệm nếu có nguy cơ muộn học.');
    }
    if (redRules.some((r) => r.code === 'R06')) {
      actions.push('Do có từ 2 yếu tố bất lợi nhẹ kết hợp, ưu tiên trì hoãn hoặc nhờ người lớn đưa đón thay vì tự đi.');
    }
    if (hasMissing) {
      actions.push('Đồng thời bổ sung kiểm tra các mục còn thiếu thông tin trước bất kỳ quyết định di chuyển nào về sau.');
    }

    return {
      level: 'red',
      headline: 'MỨC ĐỎ · KHÔNG KHỞI HÀNH HOẶC KHÔNG ĐI VÀO VÙNG NGUY HIỂM',
      summary:
        'Tình huống giả lập kích hoạt quy tắc cảnh báo mức Đỏ. An toàn phải được đặt lên hàng đầu — không đánh đổi an toàn vì sợ muộn giờ hay áp lực xung quanh.',
      actions,
      triggeredRules: allTriggered,
      missingFields,
      minorFactors,
      recommendedScenarioId: pickRecommendedScenario(redRules.map((r) => r.code), input),
    };
  }

  if (hasMissing) {
    return {
      level: 'insufficient',
      headline: 'CHƯA ĐỦ THÔNG TIN · CẦN BỔ SUNG KIỂM TRA',
      summary:
        'Chưa phát hiện quy tắc Đỏ từ dữ liệu đã nhập, nhưng hệ thống không trả kết quả Xanh khi còn thiếu thông tin bắt buộc. Hãy kiểm tra và điền đầy đủ các mục còn thiếu.',
      actions: [
        `Bổ sung kiểm tra các mục còn thiếu: ${missingFields.join(', ')}.`,
        'Không suy đoán tình trạng phanh, lốp hay loại xe bằng cảm giác hoặc tên gọi thương mại.',
        'Nếu chưa chắc chắn, hãy hỏi người lớn trước khi quyết định.',
      ],
      triggeredRules: otherRules,
      missingFields,
      minorFactors,
      recommendedScenarioId: input.vehicle === 'unknown' ? 'T11' : 'T17',
    };
  }

  if (minorFactors.length === 1) {
    return {
      level: 'yellow',
      headline: 'MỨC VÀNG · CÂN NHẮC CHỜ, ĐỔI PHƯƠNG ÁN HOẶC NHỜ HỖ TRỢ',
      summary:
        'Các điều kiện cơ bản đã được nhập đủ và chưa có quy tắc Đỏ, nhưng có 01 yếu tố bất lợi nhẹ. Hãy dừng lại cân nhắc kỹ trước khi đi.',
      actions: [
        `Xử lý hoặc cân nhắc kỹ yếu tố bất lợi: ${minorFactors[0]}.`,
        'Nếu cảm thấy chưa tự tin với điều kiện đường vùng cao, hãy trì hoãn, đổi phương án hoặc nhờ người lớn hỗ trợ.',
        'Nếu tiếp tục sau khi khắc phục/điều chỉnh: giảm tốc độ, giữ khoảng cách an toàn, không vội vàng.',
      ],
      triggeredRules: otherRules,
      missingFields,
      minorFactors,
      recommendedScenarioId: pickRecommendedScenario(['R05'], input),
    };
  }

  // R08: Green (complete data, 0 adverse factors)
  const r08: TriggeredRule = {
    code: 'R08',
    level: 'green',
    title: 'Đầy đủ thông tin giả lập, chưa ghi nhận yếu tố bất lợi đã nhập',
    detail:
      'Tiếp tục kiểm tra điều kiện thực tế tại hiện trường trước khi lăn bánh. Kết quả màu Xanh KHÔNG khẳng định hành trình hay tuyến đường thực tế là an toàn tuyệt đối.',
  };

  return {
    level: 'green',
    headline: 'MỨC XANH · TIẾP TỤC KIỂM TRA ĐIỀU KIỆN THỰC TẾ',
    summary:
      'Dữ liệu mô phỏng đã đầy đủ và không ghi nhận yếu tố bất lợi nào trong các mục đã nhập. Tuy nhiên, ứng dụng không thể thay thế việc quan sát thực tế của bạn.',
    actions: [
      'Kiểm tra lại mũ bảo hiểm cài quai đúng quy cách, phanh, lốp và đèn ngay tại xe trước khi xuất phát.',
      'Luôn quan sát chủ động đường đèo dốc, khúc cua khuất tầm nhìn và tuân thủ hiệu lệnh thực tế.',
      'Cất điện thoại trước khi điều khiển phương tiện; sẵn sàng dừng ở nơi an toàn nếu thời tiết thay đổi.',
    ],
    triggeredRules: [r08],
    missingFields,
    minorFactors,
    recommendedScenarioId: 'T10',
  };
}

function pickRecommendedScenario(codes: string[], input: GoOrWaitInput): string {
  if (codes.includes('R03')) {
    if (input.hazard === 'flood') return 'T14';
    if (input.road === 'blocked') return 'T15';
    return 'T04';
  }
  if (codes.includes('R01')) {
    if (input.age === 'under_16') return 'T12';
    return 'T13';
  }
  if (codes.includes('R02')) {
    return input.tire === 'faulty' && input.brake !== 'faulty' ? 'T16' : 'T06';
  }
  if (codes.includes('R04')) {
    return input.visibility === 'severe' ? 'T01' : 'T09';
  }
  if (codes.includes('R06')) {
    return 'T18';
  }
  if (codes.includes('R05')) {
    if (input.road === 'mild') return 'T02';
    if (input.otherFactors.includes('helmet_issue')) return 'T10';
    if (input.otherFactors.includes('peer_pressure')) return 'T07';
    if (input.otherFactors.includes('heavy_traffic')) return 'T03';
    return 'T02';
  }
  return 'T01';
}

const BASE_COMPLETE_SAFE: GoOrWaitInput = {
  age: 'age_16_17',
  vehicle: 'moped',
  legal: 'eligible',
  brake: 'ok',
  tire: 'ok',
  weather: 'normal',
  visibility: 'clear',
  road: 'normal',
  hazard: 'none',
  otherFactors: [],
  inTransitContext: false,
};

export const MANDATORY_RULE_TEST_CASES: RuleTestCase[] = [
  {
    id: 'C01',
    name: 'Đầy đủ thông tin, không có yếu tố bất lợi',
    expectedLevel: 'green',
    expectedRuleCodes: ['R08'],
    input: { ...BASE_COMPLETE_SAFE },
  },
  {
    id: 'C02',
    name: 'Thiếu nhóm tuổi',
    expectedLevel: 'insufficient',
    expectedRuleCodes: ['R07'],
    input: { ...BASE_COMPLETE_SAFE, age: '' },
  },
  {
    id: 'C03',
    name: 'Thiếu loại xe',
    expectedLevel: 'insufficient',
    expectedRuleCodes: ['R07'],
    input: { ...BASE_COMPLETE_SAFE, vehicle: '' },
  },
  {
    id: 'C04',
    name: 'Dưới 16 tuổi + xe gắn máy',
    expectedLevel: 'red',
    expectedRuleCodes: ['R01'],
    input: { ...BASE_COMPLETE_SAFE, age: 'under_16', vehicle: 'moped', legal: 'ineligible' },
  },
  {
    id: 'C05',
    name: '17 tuổi + xe mô tô',
    expectedLevel: 'red',
    expectedRuleCodes: ['R01'],
    input: { ...BASE_COMPLETE_SAFE, age: 'age_16_17', vehicle: 'motorcycle', legal: 'ineligible' },
  },
  {
    id: 'C06',
    name: 'Phanh hỏng',
    expectedLevel: 'red',
    expectedRuleCodes: ['R02'],
    input: { ...BASE_COMPLETE_SAFE, brake: 'faulty' },
  },
  {
    id: 'C07',
    name: 'Lốp hỏng',
    expectedLevel: 'red',
    expectedRuleCodes: ['R02'],
    input: { ...BASE_COMPLETE_SAFE, tire: 'faulty' },
  },
  {
    id: 'C08',
    name: 'Đất đá đang rơi (sạt lở)',
    expectedLevel: 'red',
    expectedRuleCodes: ['R03'],
    input: { ...BASE_COMPLETE_SAFE, hazard: 'landslide' },
  },
  {
    id: 'C09',
    name: 'Nước ngập nguy hiểm / cầu tràn chảy mạnh',
    expectedLevel: 'red',
    expectedRuleCodes: ['R03'],
    input: { ...BASE_COMPLETE_SAFE, hazard: 'flood' },
  },
  {
    id: 'C10',
    name: 'Tầm nhìn quá hạn chế (sương mù dày)',
    expectedLevel: 'red',
    expectedRuleCodes: ['R04'],
    input: { ...BASE_COMPLETE_SAFE, visibility: 'severe' },
  },
  {
    id: 'C11',
    name: 'Một yếu tố bất lợi nhẹ (dốc ướt)',
    expectedLevel: 'yellow',
    expectedRuleCodes: ['R05'],
    input: { ...BASE_COMPLETE_SAFE, road: 'mild' },
  },
  {
    id: 'C12',
    name: 'Hai yếu tố bất lợi nhẹ (sương nhẹ + đường ẩm trơn)',
    expectedLevel: 'red',
    expectedRuleCodes: ['R06'],
    input: { ...BASE_COMPLETE_SAFE, visibility: 'mild', road: 'mild' },
  },
  {
    id: 'C13',
    name: 'Thiếu tuổi + sạt lở (ưu tiên cảnh báo Đỏ)',
    expectedLevel: 'red',
    expectedRuleCodes: ['R03', 'R07'],
    input: { ...BASE_COMPLETE_SAFE, age: '', hazard: 'landslide' },
  },
  {
    id: 'C14',
    name: 'Phanh hỏng + trời đẹp',
    expectedLevel: 'red',
    expectedRuleCodes: ['R02'],
    input: { ...BASE_COMPLETE_SAFE, brake: 'faulty', weather: 'normal', visibility: 'clear' },
  },
];

export function runAllRuleTests(): {
  testCase: RuleTestCase;
  actualLevel: GoOrWaitResult['level'];
  actualRuleCodes: string[];
  passed: boolean;
}[] {
  return MANDATORY_RULE_TEST_CASES.map((tc) => {
    const result = evaluateGoOrWait(tc.input);
    const actualCodes = result.triggeredRules.map((r) => r.code);
    const levelMatch = result.level === tc.expectedLevel;
    const rulesMatch = tc.expectedRuleCodes.every((code) => actualCodes.includes(code));
    return {
      testCase: tc,
      actualLevel: result.level,
      actualRuleCodes: actualCodes,
      passed: levelMatch && rulesMatch,
    };
  });
}
