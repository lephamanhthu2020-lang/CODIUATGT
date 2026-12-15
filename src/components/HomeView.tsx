import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckSquare,
  Compass,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { ModuleId, SafeGoProgress } from '../types';
import { computePassportStats } from '../logic/storage';
import { HighlandRoadHeroSvg } from './SvgArtwork';
import { DisclaimerBanner } from './DisclaimerBanner';

interface HomeViewProps {
  progress: SafeGoProgress;
  onNavigate: (module: ModuleId) => void;
}

const MODULE_CARDS: {
  id: ModuleId;
  order: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  accentClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'legal',
    order: '01',
    title: 'Đúng tuổi – Đúng xe',
    subtitle:
      'Đối chiếu nhóm tuổi và phân loại xe theo hồ sơ, thông số kỹ thuật (Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026).',
    actionLabel: 'Tra cứu điều kiện',
    accentClass: 'text-[#235A79]',
    Icon: Scale,
  },
  {
    id: 'checklist',
    order: '02',
    title: '30 giây trước khi lăn bánh',
    subtitle:
      'Rà soát 7 mục an toàn cốt lõi: mũ bảo hiểm, phanh, lốp, đèn, pin/nhiên liệu, tầm nhìn và điều kiện pháp lý.',
    actionLabel: 'Mở danh mục kiểm tra',
    accentClass: 'text-[#145849]',
    Icon: CheckSquare,
  },
  {
    id: 'go-or-wait',
    order: '03',
    title: 'Đi hay đợi?',
    subtitle:
      'Nhập tình huống giả lập theo thời tiết, địa hình vùng cao và xe để nhận phân tích quy tắc R01–R08 và hướng xử lý.',
    actionLabel: 'Phân tích tình huống',
    accentClass: 'text-[#A63632]',
    Icon: Compass,
  },
  {
    id: 'scenarios',
    order: '04',
    title: 'Giải mã đường vùng cao',
    subtitle:
      '20 tình huống đặc thù đường đèo dốc, sương mù, sạt lở, cầu tràn và áp lực hành vi với giải thích chi tiết.',
    actionLabel: 'Luyện 20 tình huống',
    accentClass: 'text-[#B57A14]',
    Icon: BookOpen,
  },
  {
    id: 'quiz',
    order: '05',
    title: 'Thử thách ATGT',
    subtitle:
      '3 cấp độ với 30 câu hỏi trắc nghiệm (10 điểm/câu đúng lần đầu), tự động gợi ý nhóm kỹ năng cần ôn tập.',
    actionLabel: 'Vào thử thách',
    accentClass: 'text-[#145849]',
    Icon: ShieldCheck,
  },
  {
    id: 'passport',
    order: '06',
    title: 'Hộ chiếu kỹ năng',
    subtitle:
      'Theo dõi tiến trình ẩn danh trên máy, huy hiệu học tập, xuất JSON/CSV và kiểm thử 15 ca quy tắc chuẩn.',
    actionLabel: 'Xem hộ chiếu học tập',
    accentClass: 'text-[#235A79]',
    Icon: Award,
  },
];

export function HomeView({ progress, onNavigate }: HomeViewProps) {
  const stats = computePassportStats(progress);

  return (
    <div className="space-y-10">
      {/* Hero section: Balanced 2-column desktop split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white rounded-2xl border border-[#145849]/15 p-6 sm:p-8">
          <div className="space-y-4">
            <p className="text-base font-medium text-[#235A79]">
              Trường THPT số 1 Bắc Hà · Tỉnh Lào Cai · Tác giả Trần Thị Dịu
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#172621] leading-tight">
              Một phút cân nhắc – An toàn cả hành trình
            </h1>
            <p className="text-base text-[#364A43] leading-relaxed">
              Sáng kiến{' '}
              <strong className="font-semibold text-[#172621]">
                “ĐI HAY ĐỢI? – Xây dựng ứng dụng số hỗ trợ nhận diện nguy cơ và lựa chọn phương án tham gia giao thông an toàn cho học sinh THPT vùng cao Bắc Hà, tỉnh Lào Cai”
              </strong>
              . Hoạt động ngoại tuyến bằng dữ liệu giáo dục tĩnh, không đăng nhập và không thu thập thông tin cá nhân.
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-[#145849]/10 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onNavigate('go-or-wait')}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#145849] text-white text-base font-semibold hover:bg-[#0E4035] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Thực hành Đi hay đợi?</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('legal')}
              className="min-h-[48px] px-6 py-3 rounded-xl border border-[#235A79] text-[#235A79] bg-white text-base font-semibold hover:bg-[#235A79]/5 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Kiểm tra Đúng tuổi – Đúng xe</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#145849]/15 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <HighlandRoadHeroSvg className="w-full h-auto rounded-xl" />
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-base text-[#364A43] tabular-nums">
            <span>
              Tình huống:{' '}
              <strong className="text-[#145849]">
                {stats.uniqueScenariosDone}/{stats.totalScenarios}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#145849]/30">
              ·
            </span>
            <span>
              Thử thách:{' '}
              <strong className="text-[#235A79]">
                {stats.uniqueQuizDone}/{stats.totalQuiz}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#145849]/30">
              ·
            </span>
            <span>
              Đúng lần đầu:{' '}
              <strong className="text-[#172621]">{stats.firstAttemptAccuracyPercent}%</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Mandatory safety disclaimer on home page */}
      <DisclaimerBanner />

      {/* 6 Learning Modules Hub */}
      <section aria-labelledby="modules-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="modules-heading" className="text-2xl font-bold text-[#172621]">
              Sáu phân hệ học tập & thực hành
            </h2>
            <p className="text-base text-[#465952] mt-1">
              Sử dụng trong giờ học, sinh hoạt lớp hoặc trước khi xuất phát — tuyệt đối không dùng khi đang điều khiển xe.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MODULE_CARDS.map(({ id, order, title, subtitle, actionLabel, accentClass, Icon }) => (
            <article
              key={id}
              className="bg-white rounded-2xl border border-[#145849]/15 p-6 flex flex-col justify-between gap-5 hover:border-[#145849]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className={`font-mono text-base font-semibold tabular-nums ${accentClass}`}>
                    Phân hệ {order}
                  </span>
                  <Icon className={`w-6 h-6 shrink-0 ${accentClass}`} />
                </div>
                <h3 className="text-xl font-bold text-[#172621]">{title}</h3>
                <p className="text-base text-[#465952] leading-relaxed">{subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(id)}
                className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-[#145849]/25 text-[#145849] font-semibold text-base hover:bg-[#145849] hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{actionLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
