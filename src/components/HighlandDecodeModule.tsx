import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { AttemptRecord, SkillTopic } from '../types';
import { HIGHLAND_SCENARIOS, TOPIC_LABELS } from '../data/scenarios';
import { buildShuffledChoices } from '../logic/storage';
import { DisclaimerBanner } from './DisclaimerBanner';

interface HighlandDecodeModuleProps {
  records: Record<string, AttemptRecord>;
  focusScenarioId: string | null;
  onConsumeFocusScenario: () => void;
  onRecordScenarioAttempt: (scenarioId: string, topic: SkillTopic, isCorrect: boolean) => void;
}

export function HighlandDecodeModule({
  records,
  focusScenarioId,
  onConsumeFocusScenario,
  onRecordScenarioAttempt,
}: HighlandDecodeModuleProps) {
  const [topicFilter, setTopicFilter] = useState<'all' | SkillTopic>('all');
  const [activeId, setActiveId] = useState<string>(HIGHLAND_SCENARIOS[0].id);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [shuffleSalt, setShuffleSalt] = useState<number>(() => Math.floor(Date.now() % 100000));

  useEffect(() => {
    if (focusScenarioId) {
      const exists = HIGHLAND_SCENARIOS.some((s) => s.id === focusScenarioId);
      if (exists) {
        setTopicFilter('all');
        setActiveId(focusScenarioId);
        setSelectedKey(null);
      }
      onConsumeFocusScenario();
    }
  }, [focusScenarioId, onConsumeFocusScenario]);

  const filteredScenarios = useMemo(() => {
    if (topicFilter === 'all') return HIGHLAND_SCENARIOS;
    return HIGHLAND_SCENARIOS.filter((s) => s.topic === topicFilter);
  }, [topicFilter]);

  const currentIndex = Math.max(
    0,
    filteredScenarios.findIndex((s) => s.id === activeId)
  );
  const currentScenario = filteredScenarios[currentIndex] ?? filteredScenarios[0];

  useEffect(() => {
    if (currentScenario && currentScenario.id !== activeId) {
      setActiveId(currentScenario.id);
      setSelectedKey(null);
    }
  }, [currentScenario, activeId]);

  const shuffledChoices = useMemo(() => {
    if (!currentScenario) return [];
    return buildShuffledChoices(
      currentScenario.id,
      currentScenario.correctOption,
      currentScenario.wrongOption1,
      currentScenario.wrongOption2,
      shuffleSalt
    );
  }, [currentScenario, shuffleSalt]);

  const selectedChoice = shuffledChoices.find((c) => c.key === selectedKey) ?? null;
  const hasAnswered = selectedChoice !== null;
  const savedRecord = currentScenario ? records[currentScenario.id] : undefined;

  const uniqueDoneCount = Object.keys(records).length;
  const firstCorrectCount = Object.values(records).filter((r) => r.firstAttemptCorrect).length;

  const handleChooseOption = (choiceKey: string, isCorrect: boolean) => {
    if (hasAnswered || !currentScenario) return;
    setSelectedKey(choiceKey);
    onRecordScenarioAttempt(currentScenario.id, currentScenario.topic, isCorrect);
  };

  const goToScenario = (id: string) => {
    setActiveId(id);
    setSelectedKey(null);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      goToScenario(filteredScenarios[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredScenarios.length - 1) {
      goToScenario(filteredScenarios[currentIndex + 1].id);
    }
  };

  const handleRetryCurrent = () => {
    setSelectedKey(null);
    setShuffleSalt((prev) => prev + 17);
  };

  const handleReshuffleAll = () => {
    setSelectedKey(null);
    setShuffleSalt((prev) => prev + 31);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-base font-medium text-[#B57A14]">
          Phân hệ 04 · 20 tình huống đường vùng cao (T01–T20) · Không tính thưởng tốc độ
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172621]">
          Giải mã đường vùng cao
        </h1>
        <p className="text-base text-[#465952] max-w-3xl">
          Đọc kỹ tình huống và chọn phương án xử lý phù hợp. Thứ tự 3 lựa chọn được đảo ngẫu nhiên nhưng luôn bảo toàn đáp án đúng; đáp án và giải thích chỉ hiển thị sau khi bạn chọn.
        </p>
      </header>

      {/* Progress & Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-base tabular-nums">
          <div className="flex flex-wrap items-center gap-2 text-[#172621]">
            <span>
              Đã giải mã (không đếm trùng):{' '}
              <strong className="text-[#145849]">
                {uniqueDoneCount}/{HIGHLAND_SCENARIOS.length}
              </strong>
            </span>
            <span aria-hidden="true" className="text-black/25">
              ·
            </span>
            <span>
              Đúng ngay lần đầu:{' '}
              <strong className="text-[#235A79]">{firstCorrectCount}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleReshuffleAll}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#145849]/25 text-sm font-semibold text-[#145849] hover:bg-[#145849]/[0.06] inline-flex items-center gap-2 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" aria-hidden="true" />
            <span>Đảo thứ tự lựa chọn</span>
          </button>
        </div>

        {/* Topic Filter Buttons */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo chủ đề">
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            aria-pressed={topicFilter === 'all'}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              topicFilter === 'all'
                ? 'bg-[#145849] text-white'
                : 'bg-[#F6F8F4] text-[#364A43] hover:bg-[#E7EFE9]'
            }`}
          >
            Tất cả (20)
          </button>
          {(Object.keys(TOPIC_LABELS) as SkillTopic[]).map((topic) => {
            const count = HIGHLAND_SCENARIOS.filter((s) => s.topic === topic).length;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setTopicFilter(topic)}
                aria-pressed={topicFilter === topic}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  topicFilter === topic
                    ? 'bg-[#145849] text-white'
                    : 'bg-[#F6F8F4] text-[#364A43] hover:bg-[#E7EFE9]'
                }`}
              >
                {TOPIC_LABELS[topic]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace */}
      {currentScenario && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Scenario Card */}
          <section className="lg:col-span-8 bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-base text-[#465952]">
              <span className="font-mono font-semibold text-[#235A79]">
                Tình huống {currentScenario.id} · {TOPIC_LABELS[currentScenario.topic]}
              </span>
              <span className="tabular-nums">
                Câu {currentIndex + 1}/{filteredScenarios.length}
              </span>
            </div>

            <div className="rounded-xl bg-[#F6F8F4] border border-[#145849]/15 p-5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#172621] leading-snug">
                {currentScenario.situation}
              </h2>
              <p className="text-base text-[#465952] mt-2">
                Bạn chọn phương án xử lý nào để bảo đảm an toàn?
              </p>
            </div>

            <div className="space-y-3" role="group" aria-label="Các phương án lựa chọn">
              {shuffledChoices.map((choice, idx) => {
                const letter = ['A', 'B', 'C'][idx] ?? String(idx + 1);
                const isSelected = selectedKey === choice.key;

                let btnStyle =
                  'border-[#145849]/20 bg-white text-[#172621] hover:border-[#145849] hover:bg-[#145849]/[0.04]';
                if (hasAnswered) {
                  if (choice.isCorrect) {
                    btnStyle = 'border-[#145849] bg-[#145849]/[0.1] text-[#172621]';
                  } else if (isSelected && !choice.isCorrect) {
                    btnStyle = 'border-[#A63632] bg-[#A63632]/[0.09] text-[#172621]';
                  } else {
                    btnStyle = 'border-[#145849]/10 bg-[#F6F8F4]/70 text-[#465952]';
                  }
                }

                return (
                  <button
                    key={choice.key}
                    type="button"
                    disabled={hasAnswered}
                    onClick={() => handleChooseOption(choice.key, choice.isCorrect)}
                    className={`min-h-[56px] w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                      hasAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${btnStyle}`}
                  >
                    <span className="font-mono font-bold text-base text-[#235A79] shrink-0 mt-0.5">
                      {letter}.
                    </span>
                    <span className="text-base font-medium leading-relaxed flex-1">
                      {choice.text}
                    </span>
                    {hasAnswered && choice.isCorrect && (
                      <CheckCircle2
                        className="w-6 h-6 text-[#145849] shrink-0"
                        aria-label="Đáp án phù hợp"
                      />
                    )}
                    {hasAnswered && isSelected && !choice.isCorrect && (
                      <XCircle
                        className="w-6 h-6 text-[#A63632] shrink-0"
                        aria-label="Lựa chọn chưa phù hợp"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feedback revealed ONLY after learner selects */}
            {hasAnswered && (
              <div
                aria-live="polite"
                className={`rounded-xl border p-5 space-y-3 ${
                  selectedChoice.isCorrect
                    ? 'border-[#145849]/35 bg-[#145849]/[0.07]'
                    : 'border-[#A63632]/35 bg-[#A63632]/[0.07]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {selectedChoice.isCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-[#145849] shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#A63632] shrink-0" aria-hidden="true" />
                  )}
                  <h3
                    className={`text-lg font-bold ${
                      selectedChoice.isCorrect ? 'text-[#145849]' : 'text-[#A63632]'
                    }`}
                  >
                    {selectedChoice.isCorrect
                      ? 'Lựa chọn phù hợp'
                      : 'Chưa phù hợp — Cần cân nhắc phương án an toàn hơn'}
                  </h3>
                </div>

                <p className="text-base text-[#172621]">
                  <strong>Phương án phù hợp:</strong> {currentScenario.correctOption}
                </p>
                <p className="text-base text-[#1E332C]">
                  <strong>Lý do:</strong> {currentScenario.explanation}
                </p>
                <p className="text-sm text-[#465952]">
                  Quy tắc liên quan: {currentScenario.relatedRules.join(', ')}
                  {savedRecord && (
                    <>
                      {' · '}
                      Ghi nhận lần đầu:{' '}
                      {savedRecord.firstAttemptCorrect ? 'Đúng lần đầu' : 'Cần ôn thêm'} (đã thử{' '}
                      {savedRecord.attempts} lần)
                    </>
                  )}
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleRetryCurrent}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-[#145849]/25 bg-white text-[#172621] text-base font-medium hover:bg-[#F6F8F4] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Làm lại tình huống này (đảo đáp án)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="pt-4 border-t border-[#145849]/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#145849]/25 text-base font-semibold text-[#172621] disabled:opacity-40 hover:bg-[#F6F8F4] inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                <span>Tình huống trước</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex >= filteredScenarios.length - 1}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#145849] text-white text-base font-semibold disabled:opacity-40 hover:bg-[#0E4035] inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Tình huống tiếp</span>
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Scenario Index Grid */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-2xl border border-[#145849]/15 p-5 space-y-3">
              <h2 className="text-lg font-bold text-[#172621]">
                Danh sách tình huống ({filteredScenarios.length})
              </h2>
              <div className="grid grid-cols-5 gap-2">
                {filteredScenarios.map((sc) => {
                  const rec = records[sc.id];
                  const isCurrent = sc.id === currentScenario.id;
                  let cellClass = 'border-[#145849]/20 bg-white text-[#172621] hover:border-[#145849]';
                  if (isCurrent) {
                    cellClass = 'border-[#235A79] bg-[#235A79] text-white';
                  } else if (rec?.firstAttemptCorrect) {
                    cellClass = 'border-[#145849]/40 bg-[#145849]/12 text-[#145849]';
                  } else if (rec) {
                    cellClass = 'border-[#B57A14]/45 bg-[#B57A14]/12 text-[#8C5C0A]';
                  }

                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => goToScenario(sc.id)}
                      className={`min-h-[44px] rounded-lg border font-mono text-sm font-semibold transition-colors cursor-pointer ${cellClass}`}
                      title={`${sc.id}: ${sc.situation}`}
                    >
                      {sc.id}
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-[#465952] pt-2 border-t border-[#145849]/10">
                Xanh dương: đang xem · Xanh rừng: đúng lần đầu · Vàng: đã làm, nên ôn lại.
              </p>
            </div>

            <DisclaimerBanner compact />
          </aside>
        </div>
      )}
    </div>
  );
}
