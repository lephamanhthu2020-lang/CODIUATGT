import React, { useEffect, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { GoOrWaitInput, GoOrWaitResult, OtherFactorId } from '../types';
import {
  EMPTY_GO_OR_WAIT_INPUT,
  MANDATORY_RULE_TEST_CASES,
  OTHER_FACTOR_LABELS,
  evaluateGoOrWait,
} from '../logic/ruleEngine';
import { DecisionIconSvg } from './SvgArtwork';
import { DisclaimerBanner } from './DisclaimerBanner';

interface GoOrWaitModuleProps {
  initialInput: GoOrWaitInput | null;
  onConsumeInitialInput: () => void;
  onRecordRun: () => void;
  onPracticeSimilarScenario: (scenarioId: string) => void;
}

export function GoOrWaitModule({
  initialInput,
  onConsumeInitialInput,
  onRecordRun,
  onPracticeSimilarScenario,
}: GoOrWaitModuleProps) {
  const [input, setInput] = useState<GoOrWaitInput>(EMPTY_GO_OR_WAIT_INPUT);
  const [result, setResult] = useState<GoOrWaitResult | null>(null);

  useEffect(() => {
    if (initialInput) {
      setInput(initialInput);
      setResult(evaluateGoOrWait(initialInput));
      onConsumeInitialInput();
    }
  }, [initialInput, onConsumeInitialInput]);

  const updateField = <K extends keyof GoOrWaitInput>(key: K, value: GoOrWaitInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const toggleOtherFactor = (factor: OtherFactorId) => {
    setInput((prev) => {
      const exists = prev.otherFactors.includes(factor);
      return {
        ...prev,
        otherFactors: exists
          ? prev.otherFactors.filter((f) => f !== factor)
          : [...prev.otherFactors, factor],
      };
    });
  };

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluated = evaluateGoOrWait(input);
    setResult(evaluated);
    onRecordRun();
  };

  const handleReset = () => {
    setInput(EMPTY_GO_OR_WAIT_INPUT);
    setResult(null);
  };

  const handleLoadTestCase = (caseId: string) => {
    const found = MANDATORY_RULE_TEST_CASES.find((tc) => tc.id === caseId);
    if (!found) return;
    setInput({ ...found.input, otherFactors: [...found.input.otherFactors] });
    setResult(evaluateGoOrWait(found.input));
    onRecordRun();
  };

  const resultPalette =
    result?.level === 'red'
      ? {
          box: 'bg-[#A63632]/[0.08] border-[#A63632]/40',
          heading: 'text-[#A63632]',
          ruleTag: 'text-[#A63632]',
        }
      : result?.level === 'yellow'
        ? {
            box: 'bg-[#B57A14]/[0.09] border-[#B57A14]/40',
            heading: 'text-[#8C5C0A]',
            ruleTag: 'text-[#8C5C0A]',
          }
        : result?.level === 'green'
          ? {
              box: 'bg-[#145849]/[0.08] border-[#145849]/40',
              heading: 'text-[#145849]',
              ruleTag: 'text-[#145849]',
            }
          : {
              box: 'bg-[#235A79]/[0.08] border-[#235A79]/40',
              heading: 'text-[#235A79]',
              ruleTag: 'text-[#235A79]',
            };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-base font-medium text-[#A63632]">
          Phân hệ 03 · Bộ quy tắc giáo dục R01–R08
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172621]">
          Đi hay đợi?
        </h1>
        <p className="text-base text-[#465952] max-w-3xl">
          Nhập thông tin tình huống giả lập để đối chiếu bộ quy tắc ưu tiên (Đỏ → Chưa đủ thông tin → Vàng → Xanh). Hệ thống không trả kết quả Xanh khi còn thiếu dữ liệu bắt buộc.
        </p>
      </header>

      {/* Quick sample preset selector (for classroom demo & testing C01–C14) */}
      <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#172621]">
            Nạp nhanh tình huống giả lập mẫu (C01–C14) để thực hành
          </h2>
          <span className="text-sm text-[#465952]">Dữ liệu giả lập kiểm thử quy tắc</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {MANDATORY_RULE_TEST_CASES.map((tc) => (
            <button
              key={tc.id}
              type="button"
              onClick={() => handleLoadTestCase(tc.id)}
              title={tc.name}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#235A79]/25 bg-[#F6F8F4] text-[#235A79] text-sm font-semibold hover:bg-[#235A79] hover:text-white transition-colors cursor-pointer"
            >
              {tc.id}: {tc.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleEvaluate}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-5"
        >
          <h2 className="text-xl font-bold text-[#172621]">
            Thông tin tình huống giả lập
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                1. Nhóm tuổi <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.age}
                onChange={(e) => updateField('age', e.target.value as GoOrWaitInput['age'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="under_16">Dưới 16 tuổi</option>
                <option value="age_16_17">Từ đủ 16 đến dưới 18 tuổi</option>
                <option value="age_18_plus">Từ đủ 18 tuổi trở lên</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                2. Loại phương tiện <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.vehicle}
                onChange={(e) => updateField('vehicle', e.target.value as GoOrWaitInput['vehicle'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="bicycle_ebike">Xe đạp máy / xe đạp điện (xe thô sơ)</option>
                <option value="moped">Xe gắn máy (theo hồ sơ pháp lý)</option>
                <option value="motorcycle">Xe mô tô (cần GPLX A1/A)</option>
                <option value="unknown">Chưa rõ loại xe (chưa xem hồ sơ)</option>
              </select>
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-base font-semibold text-[#172621]">
                3. Điều kiện pháp lý & GPLX <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.legal}
                onChange={(e) => updateField('legal', e.target.value as GoOrWaitInput['legal'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="eligible">Đã đối chiếu đủ điều kiện tuổi, xe và GPLX phù hợp</option>
                <option value="ineligible">Chưa đủ điều kiện pháp lý / chưa có GPLX phù hợp</option>
                <option value="unknown">Chưa rõ / chưa kiểm tra hồ sơ</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                4. Tình trạng phanh <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.brake}
                onChange={(e) => updateField('brake', e.target.value as GoOrWaitInput['brake'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="ok">Đã kiểm tra, hoạt động bình thường</option>
                <option value="faulty">Có dấu hiệu hỏng / không ăn / bất thường</option>
                <option value="unknown">Chưa kiểm tra phanh</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                5. Tình trạng lốp <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.tire}
                onChange={(e) => updateField('tire', e.target.value as GoOrWaitInput['tire'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="ok">Đã kiểm tra, đủ hơi và còn độ bám</option>
                <option value="faulty">Mòn trơn / rách / non hơi nặng / dấu hiệu hỏng</option>
                <option value="unknown">Chưa kiểm tra lốp</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                6. Thời tiết <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.weather}
                onChange={(e) => updateField('weather', e.target.value as GoOrWaitInput['weather'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="normal">Khô ráo, thuận lợi</option>
                <option value="mild">Mưa nhỏ / ẩm nhẹ (bất lợi nhẹ)</option>
                <option value="severe">Mưa lớn / giông lốc nghiêm trọng</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                7. Tầm nhìn <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.visibility}
                onChange={(e) =>
                  updateField('visibility', e.target.value as GoOrWaitInput['visibility'])
                }
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="clear">Rõ ràng, quan sát tốt</option>
                <option value="mild">Sương nhẹ / hạn chế nhẹ (bất lợi nhẹ)</option>
                <option value="severe">Sương mù dày / tầm nhìn quá hạn chế</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                8. Mặt đường & địa hình <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.road}
                onChange={(e) => updateField('road', e.target.value as GoOrWaitInput['road'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="normal">Thông thoáng, mặt đường bình thường</option>
                <option value="mild">Dốc ướt / ẩm trơn / khúc cua hẹp (bất lợi nhẹ)</option>
                <option value="blocked">Đường bị phong tỏa / có rào chắn cảnh báo</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-base font-semibold text-[#172621]">
                9. Dấu hiệu sạt lở / ngập nước <span className="text-[#A63632]">*</span>
              </span>
              <select
                value={input.hazard}
                onChange={(e) => updateField('hazard', e.target.value as GoOrWaitInput['hazard'])}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-base text-[#172621]"
              >
                <option value="">-- Chưa chọn --</option>
                <option value="none">Không ghi nhận dấu hiệu sạt lở hay ngập</option>
                <option value="landslide">Có sạt lở hoặc đất đá đang rơi</option>
                <option value="flood">Nước ngập nguy hiểm / cầu tràn chảy mạnh</option>
              </select>
            </label>
          </div>

          <fieldset className="space-y-2.5 pt-4 border-t border-[#145849]/10">
            <legend className="text-base font-bold text-[#172621]">
              10. Các yếu tố bất lợi nhẹ khác (tùy chọn, có thể chọn nhiều)
            </legend>
            <div className="space-y-2">
              {(Object.keys(OTHER_FACTOR_LABELS) as OtherFactorId[]).map((factorId) => {
                const checked = input.otherFactors.includes(factorId);
                return (
                  <label
                    key={factorId}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#B57A14] bg-[#B57A14]/[0.07]'
                        : 'border-[#145849]/15 hover:border-[#145849]/35'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOtherFactor(factorId)}
                      className="w-5 h-5 mt-0.5 accent-[#145849] shrink-0"
                    />
                    <span className="text-base text-[#172621]">{OTHER_FACTOR_LABELS[factorId]}</span>
                  </label>
                );
              })}

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#145849]/15 cursor-pointer hover:border-[#145849]/35">
                <input
                  type="checkbox"
                  checked={input.inTransitContext}
                  onChange={(e) => updateField('inTransitContext', e.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-[#235A79] shrink-0"
                />
                <span className="text-base text-[#364A43]">
                  Bối cảnh học tập: Đang mô phỏng tình huống xảy ra trên đường (không dùng điện thoại thực tế khi lái xe)
                </span>
              </label>
            </div>
          </fieldset>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="min-h-[48px] flex-1 px-6 py-3 rounded-xl bg-[#145849] text-white text-base font-semibold hover:bg-[#0E4035] transition-colors cursor-pointer"
            >
              Phân tích Đi hay đợi?
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#145849]/25 bg-white text-[#364A43] text-base font-medium hover:bg-[#F6F8F4] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Xóa biểu mẫu</span>
            </button>
          </div>
        </form>

        {/* Evaluation Output */}
        <div className="lg:col-span-5 space-y-5">
          {result ? (
            <section
              aria-live="polite"
              className={`rounded-2xl border p-6 space-y-5 ${resultPalette.box}`}
            >
              <div className="flex items-start gap-3">
                <DecisionIconSvg level={result.level} className="w-8 h-8 shrink-0 mt-0.5" />
                <div>
                  <h2 className={`text-lg font-bold leading-snug ${resultPalette.heading}`}>
                    {result.headline}
                  </h2>
                  <p className="text-base text-[#172621] mt-2 leading-relaxed">
                    {result.summary}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-black/10">
                <h3 className="text-base font-bold text-[#172621]">
                  Tất cả quy tắc kích hoạt ({result.triggeredRules.length})
                </h3>
                <ul className="space-y-3">
                  {result.triggeredRules.map((rule) => (
                    <li
                      key={rule.code}
                      className="rounded-xl bg-white/90 border border-black/10 p-4 space-y-1"
                    >
                      <div className="flex items-center gap-2 font-bold text-base">
                        <span
                          className={`font-mono ${
                            rule.level === 'red'
                              ? 'text-[#A63632]'
                              : rule.level === 'yellow'
                                ? 'text-[#8C5C0A]'
                                : rule.level === 'green'
                                  ? 'text-[#145849]'
                                  : 'text-[#235A79]'
                          }`}
                        >
                          {rule.code}
                        </span>
                        <span aria-hidden="true" className="text-black/25">
                          ·
                        </span>
                        <span className="text-[#172621]">{rule.title}</span>
                      </div>
                      <p className="text-base text-[#364A43] leading-relaxed">{rule.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-4 border-t border-black/10">
                <h3 className="text-base font-bold text-[#172621]">Hướng xử lý đề xuất</h3>
                <ul className="list-disc pl-5 space-y-1.5 text-base text-[#172621]">
                  {result.actions.map((act, idx) => (
                    <li key={idx}>{act}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onPracticeSimilarScenario(result.recommendedScenarioId)}
                className="min-h-[48px] w-full px-5 py-3 rounded-xl bg-[#235A79] text-white text-base font-semibold hover:bg-[#1B4760] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Luyện tình huống tương tự ({result.recommendedScenarioId})</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </section>
          ) : (
            <div className="rounded-2xl border border-[#145849]/15 bg-white p-6 space-y-3">
              <h2 className="text-xl font-bold text-[#172621]">
                Kết quả phân tích quy tắc R01–R08
              </h2>
              <p className="text-base text-[#465952] leading-relaxed">
                Chọn các điều kiện giả lập bên trái hoặc bấm một ca kiểm thử mẫu (C01–C14), sau đó nhấn{' '}
                <strong>“Phân tích Đi hay đợi?”</strong> để xem mức cảnh báo, lý do chi tiết và hướng xử lý.
              </p>
              <div className="pt-2 space-y-1.5 text-base text-[#364A43]">
                <p>
                  <strong className="text-[#A63632]">Thứ tự ưu tiên:</strong> Quy tắc Đỏ (R01–R04, R06) → Chưa đủ thông tin (R07) → Vàng (R05) → Xanh (R08).
                </p>
              </div>
            </div>
          )}

          {/* Mandatory disclaimer on result screen */}
          <DisclaimerBanner compact />
        </div>
      </div>
    </div>
  );
}
