import React, { useState } from 'react';
import { ArrowRight, BookMarked, RotateCcw } from 'lucide-react';
import { AgeGroup, VehicleType } from '../types';
import {
  AGE_OPTIONS,
  LEGAL_SOURCE_NOTE,
  VEHICLE_LEGAL_OPTIONS,
  evaluateLegalMatch,
} from '../data/legalData';
import { DecisionIconSvg } from './SvgArtwork';
import { DisclaimerBanner } from './DisclaimerBanner';

interface LegalCheckModuleProps {
  onRecordLegalCheck: () => void;
  onSendToGoOrWait: (age: AgeGroup, vehicle: VehicleType) => void;
}

export function LegalCheckModule({
  onRecordLegalCheck,
  onSendToGoOrWait,
}: LegalCheckModuleProps) {
  const [age, setAge] = useState<AgeGroup>('');
  const [vehicle, setVehicle] = useState<VehicleType>('');
  const [hasValidLicense, setHasValidLicense] = useState<'' | 'yes' | 'no' | 'unknown'>('');
  const [checkedOnce, setCheckedOnce] = useState(false);

  const evaluation = evaluateLegalMatch(age, vehicle, hasValidLicense);

  const handleSelectAge = (nextAge: Exclude<AgeGroup, ''>) => {
    setAge(nextAge);
    if (vehicle && !checkedOnce) {
      setCheckedOnce(true);
      onRecordLegalCheck();
    }
  };

  const handleSelectVehicle = (nextVehicle: Exclude<VehicleType, ''>) => {
    setVehicle(nextVehicle);
    if (nextVehicle !== 'motorcycle') {
      setHasValidLicense('');
    }
    if (age && !checkedOnce) {
      setCheckedOnce(true);
      onRecordLegalCheck();
    }
  };

  const handleReset = () => {
    setAge('');
    setVehicle('');
    setHasValidLicense('');
    setCheckedOnce(false);
  };

  const statusStyle =
    evaluation?.status === 'red'
      ? {
          container: 'bg-[#A63632]/[0.07] border-[#A63632]/35',
          labelColor: 'text-[#A63632]',
          iconLevel: 'red' as const,
        }
      : evaluation?.status === 'insufficient'
        ? {
            container: 'bg-[#235A79]/[0.07] border-[#235A79]/35',
            labelColor: 'text-[#235A79]',
            iconLevel: 'insufficient' as const,
          }
        : {
            container: 'bg-[#145849]/[0.07] border-[#145849]/35',
            labelColor: 'text-[#145849]',
            iconLevel: 'green' as const,
          };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-base font-medium text-[#235A79]">
          Phân hệ 01 · Tra cứu điều kiện pháp lý mô phỏng
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172621]">
          Đúng tuổi – Đúng xe
        </h1>
        <p className="text-base text-[#465952] max-w-3xl">
          Không suy đoán loại xe theo tên gọi thương mại hay quảng cáo. Hãy đối chiếu theo nhóm tuổi, hồ sơ và thông số kỹ thuật của phương tiện.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Selection */}
        <div className="lg:col-span-7 space-y-6 bg-white rounded-2xl border border-[#145849]/15 p-6">
          <fieldset className="space-y-3">
            <legend className="text-lg font-bold text-[#172621]">
              1. Chọn nhóm tuổi của người điều khiển
            </legend>
            <div className="grid grid-cols-1 gap-3">
              {AGE_OPTIONS.map((opt) => {
                const selected = age === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectAge(opt.value)}
                    aria-pressed={selected}
                    className={`min-h-[52px] text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#145849] bg-[#145849]/[0.08] text-[#172621]'
                        : 'border-[#145849]/15 bg-white hover:border-[#145849]/40 text-[#172621]'
                    }`}
                  >
                    <div className="font-semibold text-base">{opt.label}</div>
                    <div className="text-base text-[#465952] mt-1">{opt.note}</div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-3 pt-4 border-t border-[#145849]/10">
            <legend className="text-lg font-bold text-[#172621]">
              2. Chọn loại xe theo phân loại pháp lý (từ hồ sơ & thông số)
            </legend>
            <div className="grid grid-cols-1 gap-3">
              {VEHICLE_LEGAL_OPTIONS.map((opt) => {
                const selected = vehicle === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectVehicle(opt.value)}
                    aria-pressed={selected}
                    className={`min-h-[52px] text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#235A79] bg-[#235A79]/[0.08] text-[#172621]'
                        : 'border-[#145849]/15 bg-white hover:border-[#235A79]/40 text-[#172621]'
                    }`}
                  >
                    <div className="font-semibold text-base">{opt.label}</div>
                    <div className="text-base text-[#235A79] mt-0.5">{opt.legalGroup}</div>
                    <div className="text-base text-[#465952] mt-1">{opt.verifyHint}</div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {age === 'age_18_plus' && vehicle === 'motorcycle' && (
            <fieldset className="space-y-3 pt-4 border-t border-[#145849]/10">
              <legend className="text-lg font-bold text-[#172621]">
                3. Tình trạng Giấy phép lái xe (hạng A1 hoặc A phù hợp với xe)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: 'yes' as const, label: 'Đã có GPLX phù hợp' },
                  { value: 'no' as const, label: 'Chưa có GPLX' },
                  { value: 'unknown' as const, label: 'Chưa rõ hạng GPLX' },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setHasValidLicense(item.value)}
                    aria-pressed={hasValidLicense === item.value}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-base font-semibold transition-colors cursor-pointer ${
                      hasValidLicense === item.value
                        ? 'border-[#145849] bg-[#145849] text-white'
                        : 'border-[#145849]/20 bg-white text-[#172621] hover:border-[#145849]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#145849]/25 text-[#364A43] text-base font-medium hover:bg-[#F6F8F4] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Chọn lại</span>
            </button>
          </div>
        </div>

        {/* Right: Evaluation Result & Legal Citations */}
        <div className="lg:col-span-5 space-y-5">
          {evaluation ? (
            <section
              aria-live="polite"
              className={`rounded-2xl border p-6 space-y-4 ${statusStyle.container}`}
            >
              <div className="flex items-start gap-3">
                <DecisionIconSvg level={statusStyle.iconLevel} />
                <div>
                  <p className={`text-base font-bold ${statusStyle.labelColor}`}>
                    {evaluation.statusLabel}
                  </p>
                  <h2 className="text-xl font-bold text-[#172621] mt-1">
                    {evaluation.title}
                  </h2>
                </div>
              </div>

              <p className="text-base text-[#172621] leading-relaxed">
                {evaluation.explanation}
              </p>

              <div className="space-y-2 pt-2 border-t border-black/10">
                <h3 className="text-base font-bold text-[#172621]">
                  Việc cần thực hiện:
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-base text-[#1E332C]">
                  {evaluation.checkSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-black/10">
                <h3 className="text-base font-semibold text-[#235A79] inline-flex items-center gap-2">
                  <BookMarked className="w-4 h-4" aria-hidden="true" />
                  <span>Căn cứ tham chiếu</span>
                </h3>
                <ul className="space-y-1 text-base text-[#364A43]">
                  {evaluation.citations.map((cite, idx) => (
                    <li key={idx}>• {cite}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSendToGoOrWait(age, vehicle)}
                className="min-h-[48px] w-full px-5 py-3 rounded-xl bg-[#145849] text-white text-base font-semibold hover:bg-[#0E4035] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Chuyển sang phân tích Đi hay đợi?</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </section>
          ) : (
            <div className="rounded-2xl border border-[#145849]/15 bg-white p-6 space-y-3">
              <h2 className="text-xl font-bold text-[#172621]">
                Kết quả đối chiếu sẽ hiện tại đây
              </h2>
              <p className="text-base text-[#465952]">
                Hãy chọn cả <strong>Nhóm tuổi</strong> và <strong>Loại phương tiện theo phân loại pháp lý</strong> để xem hướng dẫn cụ thể theo Điều 34, 56, 59.
              </p>
            </div>
          )}

          {/* Legal note card */}
          <div className="rounded-2xl border border-[#B57A14]/30 bg-[#B57A14]/[0.07] p-5 space-y-2">
            <h3 className="text-base font-bold text-[#8A5B0B]">
              Nguyên tắc trích dẫn pháp luật
            </h3>
            <p className="text-base text-[#172621] leading-relaxed">
              {LEGAL_SOURCE_NOTE}
            </p>
          </div>

          <DisclaimerBanner compact />
        </div>
      </div>
    </div>
  );
}
