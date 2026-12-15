import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Trash2,
} from 'lucide-react';
import { GoOrWaitInput, SafeGoProgress } from '../types';
import {
  computePassportStats,
  exportProgressAsCsv,
  exportProgressAsJson,
} from '../logic/storage';
import { runAllRuleTests } from '../logic/ruleEngine';
import { BadgeMedalSvg } from './SvgArtwork';
import { DisclaimerBanner } from './DisclaimerBanner';

interface SkillPassportModuleProps {
  progress: SafeGoProgress;
  onClearProgress: () => void;
  onInspectTestCase: (input: GoOrWaitInput) => void;
}

const LEVEL_VI_LABEL: Record<string, string> = {
  red: 'Đỏ',
  yellow: 'Vàng',
  green: 'Xanh',
  insufficient: 'Chưa đủ thông tin',
};

export function SkillPassportModule({
  progress,
  onClearProgress,
  onInspectTestCase,
}: SkillPassportModuleProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [showTestSuite, setShowTestSuite] = useState(false);

  const stats = useMemo(() => computePassportStats(progress), [progress]);
  const ruleTests = useMemo(() => runAllRuleTests(), []);
  const passedRuleCount = ruleTests.filter((t) => t.passed).length;

  const handleExportJson = () => {
    exportProgressAsJson(progress);
    setFeedbackNotice('Đã tải xuống tệp JSON tiến trình học tập ẩn danh.');
  };

  const handleExportCsv = () => {
    exportProgressAsCsv(progress);
    setFeedbackNotice('Đã tải xuống tệp CSV tiến trình học tập ẩn danh.');
  };

  const handleConfirmDelete = () => {
    onClearProgress();
    setConfirmClearOpen(false);
    setFeedbackNotice('Đã xóa toàn bộ dữ liệu học tập ẩn danh khỏi trình duyệt.');
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-base font-medium text-[#235A79]">
          Phân hệ 06 · Lưu trữ ẩn danh trên trình duyệt (LocalStorage)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172621]">
          Hộ chiếu kỹ năng học tập
        </h1>
        <p className="text-base text-[#465952] max-w-3xl">
          Ghi nhận số tình huống đã làm (không đếm trùng), tỷ lệ đúng lần đầu, tiến trình theo chủ đề và huy hiệu học tập. Ứng dụng không thu thập họ tên, địa chỉ, số điện thoại hay tuyến đường cá nhân.
        </p>
      </header>

      {/* Explicit Legal Distinction Notice */}
      <div className="rounded-2xl border border-[#A63632]/30 bg-[#A63632]/[0.06] p-5 flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-[#A63632] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-base font-semibold text-[#172621] leading-relaxed">
          Hộ chiếu kỹ năng SafeGo Bắc Hà chỉ là sổ ghi nhận quá trình học tập mô phỏng —{' '}
          <span className="text-[#A63632]">
            KHÔNG phải Giấy phép lái xe và KHÔNG phải giấy chứng nhận đủ điều kiện điều khiển phương tiện giao thông.
          </span>
        </p>
      </div>

      {feedbackNotice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#145849]/35 bg-[#145849]/[0.08] px-4 py-3 text-base font-medium text-[#145849] flex items-center justify-between gap-3"
        >
          <span>{feedbackNotice}</span>
          <button
            type="button"
            onClick={() => setFeedbackNotice(null)}
            className="text-sm underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Key Metrics Grid */}
      <section aria-label="Chỉ số học tập tổng hợp" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-1">
          <div className="text-base text-[#465952]">Tình huống vùng cao đã làm</div>
          <div className="text-3xl font-bold text-[#145849]">
            {stats.uniqueScenariosDone}/{stats.totalScenarios}
          </div>
          <div className="text-sm text-[#465952]">
            Không đếm trùng · Đúng lần đầu: {stats.scenariosFirstCorrect}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-1">
          <div className="text-base text-[#465952]">Thử thách ATGT</div>
          <div className="text-3xl font-bold text-[#235A79]">
            {stats.quizFirstScore}/{stats.quizMaxScore} đ
          </div>
          <div className="text-sm text-[#465952]">
            Đã làm {stats.uniqueQuizDone}/{stats.totalQuiz} câu (10đ/câu đúng lần đầu)
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-1">
          <div className="text-base text-[#465952]">Tỷ lệ đúng ngay lần đầu</div>
          <div className="text-3xl font-bold text-[#172621]">
            {stats.firstAttemptAccuracyPercent}%
          </div>
          <div className="text-sm text-[#465952]">
            {stats.combinedFirstCorrect}/{stats.combinedDone} lượt đầu tiên
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-1">
          <div className="text-base text-[#465952]">Lượt thực hành công cụ</div>
          <div className="text-3xl font-bold text-[#B57A14]">
            {progress.checklistCompletedCount + progress.goOrWaitRunCount}
          </div>
          <div className="text-sm text-[#465952]">
            30 giây: {progress.checklistCompletedCount} · Đi hay đợi?: {progress.goOrWaitRunCount}
          </div>
        </div>
      </section>

      {/* Topic Breakdown & Learning Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-6 bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-5">
          <h2 className="text-xl font-bold text-[#172621]">Kết quả theo 5 chủ đề kỹ năng</h2>
          <div className="space-y-4">
            {stats.topicStats.map((t) => {
              const completionPct = Math.round((t.done / t.total) * 100);
              return (
                <div key={t.topic} className="space-y-1.5 tabular-nums">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                    <span className="font-semibold text-[#172621]">{t.label}</span>
                    <span className="text-[#465952]">
                      {t.done}/{t.total} mục · Đúng lần đầu: {t.firstCorrect} ({t.accuracyPercent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#E6EEE8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#145849]"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#172621]">Huy hiệu học tập</h2>
            <span className="text-base font-semibold text-[#145849] tabular-nums">
              {stats.badges.filter((b) => b.earned).length}/{stats.badges.length} đạt được
            </span>
          </div>

          <div className="space-y-3">
            {stats.badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 flex items-start gap-3.5 ${
                  badge.earned
                    ? 'border-[#145849]/35 bg-[#145849]/[0.06]'
                    : 'border-[#145849]/10 bg-[#F6F8F4]/70'
                }`}
              >
                <BadgeMedalSvg earned={badge.earned} />
                <div className="space-y-0.5">
                  <div className="font-bold text-base text-[#172621]">
                    {badge.title}{' '}
                    <span
                      className={`font-medium text-sm ${
                        badge.earned ? 'text-[#145849]' : 'text-[#465952]'
                      }`}
                    >
                      · {badge.earned ? 'Đã đạt' : 'Chưa đạt'}
                    </span>
                  </div>
                  <p className="text-sm text-[#465952]">{badge.criterion}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Data Export & Delete Controls */}
      <section className="bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-4">
        <h2 className="text-xl font-bold text-[#172621]">
          Xuất và quản lý dữ liệu ẩn danh trên máy
        </h2>
        <p className="text-base text-[#465952]">
          Dữ liệu chỉ lưu cục bộ trong LocalStorage của trình duyệt hiện tại. Bạn có thể xuất báo cáo ẩn danh dạng JSON/CSV hoặc xóa sạch dữ liệu bất cứ lúc nào.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#145849] text-white text-base font-semibold hover:bg-[#0E4035] inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-5 h-5" aria-hidden="true" />
            <span>Xuất JSON ẩn danh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#235A79] text-white text-base font-semibold hover:bg-[#1B4760] inline-flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
            <span>Xuất CSV ẩn danh</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#A63632] text-[#A63632] bg-white text-base font-semibold hover:bg-[#A63632]/[0.07] inline-flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-5 h-5" aria-hidden="true" />
            <span>Xóa dữ liệu học tập</span>
          </button>
        </div>
      </section>

      {/* Live 15 Mandatory Test Cases Verification Panel (C01-C15) */}
      <section className="bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#172621]">
              Bảng kiểm thử 15 ca bắt buộc (C01–C15)
            </h2>
            <p className="text-base text-[#465952] mt-1">
              Dùng dữ liệu giả lập để kiểm tra tính chính xác của bộ quy tắc R01–R08 (không phải kết quả khảo sát học sinh).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTestSuite((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#235A79]/30 text-[#235A79] font-semibold text-base hover:bg-[#235A79]/[0.06] cursor-pointer"
          >
            {showTestSuite ? 'Thu gọn bảng kiểm thử' : `Xem kết quả kiểm thử (${passedRuleCount}/14 ca quy tắc)`}
          </button>
        </div>

        {showTestSuite && (
          <div className="space-y-4 pt-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-base tabular-nums">
                <thead>
                  <tr className="border-b border-[#145849]/20 text-[#364A43]">
                    <th className="py-3 pr-3 font-semibold">Mã</th>
                    <th className="py-3 pr-3 font-semibold">Ca kiểm thử giả lập</th>
                    <th className="py-3 pr-3 font-semibold">Kỳ vọng</th>
                    <th className="py-3 pr-3 font-semibold">Thực tế & Quy tắc</th>
                    <th className="py-3 pr-3 font-semibold">Kết quả</th>
                    <th className="py-3 font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#145849]/10">
                  {ruleTests.map(({ testCase, actualLevel, actualRuleCodes, passed }) => (
                    <tr key={testCase.id}>
                      <td className="py-3 pr-3 font-mono font-semibold text-[#235A79]">
                        {testCase.id}
                      </td>
                      <td className="py-3 pr-3 text-[#172621]">{testCase.name}</td>
                      <td className="py-3 pr-3 text-[#465952]">
                        {LEVEL_VI_LABEL[testCase.expectedLevel]}
                      </td>
                      <td className="py-3 pr-3 text-[#172621]">
                        {LEVEL_VI_LABEL[actualLevel]} ({actualRuleCodes.join(', ')})
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            passed ? 'text-[#145849]' : 'text-[#A63632]'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{passed ? 'Đạt' : 'Chưa đạt'}</span>
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => onInspectTestCase(testCase.input)}
                          className="text-sm font-semibold text-[#235A79] hover:text-[#145849] inline-flex items-center gap-1 underline cursor-pointer"
                        >
                          <span>Mở thử</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-3 pr-3 font-mono font-semibold text-[#235A79]">C15</td>
                    <td className="py-3 pr-3 text-[#172621]">
                      Làm bài, tải lại trang, xuất JSON/CSV và xóa LocalStorage
                    </td>
                    <td className="py-3 pr-3 text-[#465952]">Lưu bền vững, xuất & xóa được</td>
                    <td className="py-3 pr-3 text-[#172621]">
                      Đã lưu {stats.combinedDone} mục trên LocalStorage
                    </td>
                    <td className="py-3 pr-3 text-[#145849] font-semibold">Sẵn sàng kiểm thử tay</td>
                    <td className="py-3 text-sm text-[#465952]">Dùng nút Xuất/Xóa ở trên</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <DisclaimerBanner />

      {/* Confirmation Modal for Deleting Data (never window.confirm) */}
      {confirmClearOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#145849]/20 max-w-md w-full p-6 space-y-5">
            <div className="space-y-2">
              <h2 id="confirm-delete-title" className="text-xl font-bold text-[#A63632]">
                Xác nhận xóa dữ liệu học tập?
              </h2>
              <p className="text-base text-[#172621] leading-relaxed">
                Thao tác này sẽ xóa toàn bộ tiến trình 20 tình huống, điểm 30 câu Thử thách ATGT và số lượt thực hành đang lưu trong trình duyệt. Bạn có thể xuất JSON/CSV trước khi xóa.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#145849]/25 text-[#172621] text-base font-semibold hover:bg-[#F6F8F4] cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#A63632] text-white text-base font-semibold hover:bg-[#892A26] cursor-pointer"
              >
                Xác nhận xóa sạch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
