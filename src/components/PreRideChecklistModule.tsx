import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { ChecklistChoice } from '../types';
import { PRE_RIDE_CHECKLIST_ITEMS } from '../data/legalData';
import { DecisionIconSvg } from './SvgArtwork';
import { DisclaimerBanner } from './DisclaimerBanner';

interface PreRideChecklistModuleProps {
  completedCount: number;
  onRecordChecklistComplete: () => void;
  onGoToDecision: (prefill: {
    brakeFaulty: boolean;
    tireFaulty: boolean;
    brakeUnknown: boolean;
    tireUnknown: boolean;
    legalIssue: boolean;
    legalUnknown: boolean;
    helmetIssue: boolean;
    visibilityIssue: boolean;
  }) => void;
}

export function PreRideChecklistModule({
  completedCount,
  onRecordChecklistComplete,
  onGoToDecision,
}: PreRideChecklistModuleProps) {
  const [choices, setChoices] = useState<Record<string, ChecklistChoice>>(() => {
    const init: Record<string, ChecklistChoice> = {};
    for (const item of PRE_RIDE_CHECKLIST_ITEMS) {
      init[item.id] = 'unset';
    }
    return init;
  });
  const [savedThisSession, setSavedThisSession] = useState(false);

  const setItemChoice = (id: string, value: ChecklistChoice) => {
    setChoices((prev) => ({ ...prev, [id]: value }));
  };

  const resetAll = () => {
    const cleared: Record<string, ChecklistChoice> = {};
    for (const item of PRE_RIDE_CHECKLIST_ITEMS) {
      cleared[item.id] = 'unset';
    }
    setChoices(cleared);
    setSavedThisSession(false);
  };

  const total = PRE_RIDE_CHECKLIST_ITEMS.length;
  const values = Object.values(choices);
  const passCount = values.filter((v) => v === 'pass').length;
  const failCount = values.filter((v) => v === 'fail').length;
  const unknownCount = values.filter((v) => v === 'unknown').length;
  const unsetCount = values.filter((v) => v === 'unset').length;
  const answeredCount = total - unsetCount;

  const criticalFailItems = PRE_RIDE_CHECKLIST_ITEMS.filter(
    (item) => item.critical && choices[item.id] === 'fail'
  );
  const nonCriticalFailItems = PRE_RIDE_CHECKLIST_ITEMS.filter(
    (item) => !item.critical && choices[item.id] === 'fail'
  );
  const unknownItems = PRE_RIDE_CHECKLIST_ITEMS.filter((item) => choices[item.id] === 'unknown');

  const allAnswered = answeredCount === total;

  let summaryLevel: 'red' | 'yellow' | 'insufficient' | 'green' = 'insufficient';
  let summaryTitle = 'Hãy kiểm tra đủ 7 mục trước khi lăn bánh';
  let summaryDetail =
    'Không có đồng hồ đếm ngược — hãy bình tĩnh quan sát từng hạng mục trên xe và môi trường xung quanh.';

  if (criticalFailItems.length > 0) {
    summaryLevel = 'red';
    summaryTitle = 'Mức Đỏ · Chưa khởi hành';
    summaryDetail = `Có hạng mục trọng yếu chưa đạt: ${criticalFailItems
      .map((i) => i.title)
      .join(', ')}. Hãy dừng việc khởi hành và nhờ người lớn kiểm tra hoặc đổi phương án an toàn.`;
  } else if (!allAnswered || unknownCount > 0) {
    summaryLevel = 'insufficient';
    summaryTitle = 'Chưa đủ thông tin kiểm tra';
    summaryDetail =
      unknownCount > 0
        ? `Còn ${unknownCount} mục ở trạng thái "Chưa biết" (${unknownItems
            .map((i) => i.title)
            .join(', ')}). Hãy kiểm tra trực tiếp trước khi quyết định.`
        : `Bạn mới đánh dấu ${answeredCount}/${total} mục. Cần kiểm tra hết các mục còn lại.`;
  } else if (nonCriticalFailItems.length > 0) {
    summaryLevel = 'yellow';
    summaryTitle = 'Mức Vàng · Khắc phục trước khi xuất phát';
    summaryDetail = `Cần xử lý trước khi đi: ${nonCriticalFailItems
      .map((i) => i.title)
      .join(', ')}. Không bỏ qua trang bị bảo vệ hoặc đèn/pin.`;
  } else {
    summaryLevel = 'green';
    summaryTitle = 'Mức Xanh · Đã hoàn tất kiểm tra 7 mục mô phỏng';
    summaryDetail =
      'Các mục kiểm tra ban đầu đã đạt. Tiếp tục quan sát tình hình thời tiết, mặt đường thực tế và đánh giá thêm ở mục "Đi hay đợi?" — danh mục này không khẳng định hành trình an toàn tuyệt đối.';
  }

  const handleSaveSession = () => {
    if (!savedThisSession) {
      setSavedThisSession(true);
      onRecordChecklistComplete();
    }
  };

  const handleTransferToGoOrWait = () => {
    if (allAnswered && !savedThisSession) {
      setSavedThisSession(true);
      onRecordChecklistComplete();
    }
    onGoToDecision({
      brakeFaulty: choices.brake === 'fail',
      tireFaulty: choices.tire === 'fail',
      brakeUnknown: choices.brake === 'unknown' || choices.brake === 'unset',
      tireUnknown: choices.tire === 'unknown' || choices.tire === 'unset',
      legalIssue: choices.legal_ready === 'fail',
      legalUnknown: choices.legal_ready === 'unknown' || choices.legal_ready === 'unset',
      helmetIssue: choices.helmet === 'fail',
      visibilityIssue: choices.visibility === 'fail',
    });
  };

  const summaryBoxClass =
    summaryLevel === 'red'
      ? 'bg-[#A63632]/[0.07] border-[#A63632]/35'
      : summaryLevel === 'yellow'
        ? 'bg-[#B57A14]/[0.08] border-[#B57A14]/35'
        : summaryLevel === 'green'
          ? 'bg-[#145849]/[0.07] border-[#145849]/35'
          : 'bg-[#235A79]/[0.07] border-[#235A79]/30';

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-base font-medium text-[#145849]">
          Phân hệ 02 · Kiểm tra chủ động, không đồng hồ đếm ngược · Đã hoàn thành {completedCount} lượt
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172621]">
          30 giây trước khi lăn bánh
        </h1>
        <p className="text-base text-[#465952] max-w-3xl">
          Tên gọi nhắc về thói quen ngắn gọn nhưng đều đặn trước mỗi chuyến đi. Ứng dụng cố ý{' '}
          <strong>không đặt đồng hồ đếm ngược</strong> để bạn không bị áp lực bỏ sót bước kiểm tra.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {PRE_RIDE_CHECKLIST_ITEMS.map((item, idx) => {
            const current = choices[item.id];
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-[#172621]">
                      {idx + 1}. {item.title}
                    </h2>
                    {item.critical && (
                      <span className="text-base font-medium text-[#A63632]">
                        Hạng mục trọng yếu
                      </span>
                    )}
                  </div>
                  <p className="text-base text-[#465952]">{item.description}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="group" aria-label={item.title}>
                  <button
                    type="button"
                    onClick={() => setItemChoice(item.id, 'pass')}
                    aria-pressed={current === 'pass'}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      current === 'pass'
                        ? 'bg-[#145849] border-[#145849] text-white'
                        : 'bg-white border-[#145849]/25 text-[#145849] hover:bg-[#145849]/[0.06]'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Đạt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setItemChoice(item.id, 'fail')}
                    aria-pressed={current === 'fail'}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      current === 'fail'
                        ? 'bg-[#A63632] border-[#A63632] text-white'
                        : 'bg-white border-[#A63632]/30 text-[#A63632] hover:bg-[#A63632]/[0.06]'
                    }`}
                  >
                    <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Chưa đạt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setItemChoice(item.id, 'unknown')}
                    aria-pressed={current === 'unknown'}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      current === 'unknown'
                        ? 'bg-[#235A79] border-[#235A79] text-white'
                        : 'bg-white border-[#235A79]/30 text-[#235A79] hover:bg-[#235A79]/[0.06]'
                    }`}
                  >
                    <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Chưa biết</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Panel */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <section
            aria-live="polite"
            className={`rounded-2xl border p-6 space-y-4 ${summaryBoxClass}`}
          >
            <div className="flex items-start gap-3">
              <DecisionIconSvg level={summaryLevel} />
              <div>
                <h2 className="text-xl font-bold text-[#172621]">{summaryTitle}</h2>
              </div>
            </div>

            <p className="text-base text-[#172621] leading-relaxed">{summaryDetail}</p>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-black/10 text-center tabular-nums">
              <div className="bg-white/80 rounded-xl p-2.5">
                <div className="text-xl font-bold text-[#145849]">{passCount}</div>
                <div className="text-sm text-[#364A43]">Đạt</div>
              </div>
              <div className="bg-white/80 rounded-xl p-2.5">
                <div className="text-xl font-bold text-[#A63632]">{failCount}</div>
                <div className="text-sm text-[#364A43]">Chưa đạt</div>
              </div>
              <div className="bg-white/80 rounded-xl p-2.5">
                <div className="text-xl font-bold text-[#235A79]">{unknownCount}</div>
                <div className="text-sm text-[#364A43]">Chưa biết</div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {allAnswered && (
                <button
                  type="button"
                  onClick={handleSaveSession}
                  disabled={savedThisSession}
                  className={`min-h-[46px] w-full px-4 py-2.5 rounded-xl text-base font-semibold transition-colors cursor-pointer ${
                    savedThisSession
                      ? 'bg-[#145849]/20 text-[#145849] cursor-default'
                      : 'bg-[#145849] text-white hover:bg-[#0E4035]'
                  }`}
                >
                  {savedThisSession
                    ? 'Đã ghi nhận vào Hộ chiếu học tập'
                    : 'Ghi nhận hoàn thành lượt kiểm tra'}
                </button>
              )}

              <button
                type="button"
                onClick={handleTransferToGoOrWait}
                className="min-h-[46px] w-full px-4 py-2.5 rounded-xl bg-[#235A79] text-white text-base font-semibold hover:bg-[#1B4760] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Chuyển sang Đi hay đợi?</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={resetAll}
                className="min-h-[44px] w-full px-4 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-[#364A43] text-base font-medium hover:bg-[#F6F8F4] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Làm mới danh mục</span>
              </button>
            </div>
          </section>

          <DisclaimerBanner compact />
        </div>
      </div>
    </div>
  );
}
