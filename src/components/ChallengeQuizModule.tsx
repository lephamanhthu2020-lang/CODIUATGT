import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AttemptRecord, ModuleId, SkillTopic } from '../types';
import { QUIZ_LEVELS, QUIZ_QUESTIONS } from '../data/quiz';
import { TOPIC_LABELS } from '../data/scenarios';
import { buildShuffledChoices } from '../logic/storage';
import { DisclaimerBanner } from './DisclaimerBanner';

interface ChallengeQuizModuleProps {
  records: Record<string, AttemptRecord>;
  onRecordQuizAttempt: (questionId: string, topic: SkillTopic, isCorrect: boolean) => void;
  onNavigateModule: (module: ModuleId) => void;
}

export function ChallengeQuizModule({
  records,
  onRecordQuizAttempt,
  onNavigateModule,
}: ChallengeQuizModuleProps) {
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(1);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, string>>({});
  const [showLevelSummary, setShowLevelSummary] = useState<boolean>(false);
  const [shuffleSalt, setShuffleSalt] = useState<number>(() => Math.floor(Date.now() % 100000));

  const levelQuestions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.level === selectedLevel),
    [selectedLevel]
  );

  const currentQuestion = levelQuestions[questionIndex];

  const shuffledChoices = useMemo(() => {
    if (!currentQuestion) return [];
    return buildShuffledChoices(
      currentQuestion.id,
      currentQuestion.correctOption,
      currentQuestion.wrongOption1,
      currentQuestion.wrongOption2,
      shuffleSalt
    );
  }, [currentQuestion, shuffleSalt]);

  const currentSelectedKey = currentQuestion ? sessionAnswers[currentQuestion.id] ?? null : null;
  const currentSelectedChoice =
    shuffledChoices.find((c) => c.key === currentSelectedKey) ?? null;

  const totalFirstScore =
    Object.values(records).filter((r) => r.firstAttemptCorrect).length * 10;

  const handleSelectLevel = (lvl: 1 | 2 | 3) => {
    setSelectedLevel(lvl);
    setQuestionIndex(0);
    setSessionAnswers({});
    setShowLevelSummary(false);
    setShuffleSalt((prev) => prev + 13);
  };

  const handleChoose = (choiceKey: string, isCorrect: boolean) => {
    if (!currentQuestion || currentSelectedKey) return;
    setSessionAnswers((prev) => ({ ...prev, [currentQuestion.id]: choiceKey }));
    onRecordQuizAttempt(currentQuestion.id, currentQuestion.topic, isCorrect);
  };

  const handleNextQuestion = () => {
    if (questionIndex < levelQuestions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setShowLevelSummary(true);
    }
  };

  const handleRetryLevel = () => {
    setQuestionIndex(0);
    setSessionAnswers({});
    setShowLevelSummary(false);
    setShuffleSalt((prev) => prev + 29);
  };

  // Compute level summary stats & skill review recommendations
  const levelStats = useMemo(() => {
    const firstAttemptRight = levelQuestions.filter(
      (q) => records[q.id]?.firstAttemptCorrect
    ).length;
    const sessionRight = levelQuestions.filter((q) => {
      const chosenKey = sessionAnswers[q.id];
      return chosenKey === `${q.id}-correct`;
    }).length;

    const weakTopicsMap: Partial<Record<SkillTopic, number>> = {};
    for (const q of levelQuestions) {
      const rec = records[q.id];
      const chosenKey = sessionAnswers[q.id];
      const missedThisRun = chosenKey && chosenKey !== `${q.id}-correct`;
      const missedFirst = rec && !rec.firstAttemptCorrect;
      if (missedThisRun || missedFirst) {
        weakTopicsMap[q.topic] = (weakTopicsMap[q.topic] ?? 0) + 1;
      }
    }

    const weakTopics = (Object.entries(weakTopicsMap) as [SkillTopic, number][]).sort(
      (a, b) => b[1] - a[1]
    );

    return {
      firstAttemptRight,
      firstAttemptPoints: firstAttemptRight * 10,
      sessionRight,
      weakTopics,
    };
  }, [levelQuestions, records, sessionAnswers]);

  const answeredInLevel = Object.keys(sessionAnswers).length;
  const progressPercent = Math.round((answeredInLevel / levelQuestions.length) * 100);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-base font-medium text-[#145849]">
          Phân hệ 05 · 3 cấp độ (30 câu hỏi Q01–Q30) · Tổng điểm lần đầu: {totalFirstScore}/300
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172621]">
          Thử thách ATGT
        </h1>
        <p className="text-base text-[#465952] max-w-3xl">
          Mỗi câu trả lời đúng ngay lần đầu được <strong>10 điểm</strong>. Bạn có thể làm lại để củng cố kiến thức; điểm chính thức ghi nhận theo kết quả lần đầu và gợi ý nhóm kỹ năng cần ôn.
        </p>
      </header>

      {/* Level Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="tablist" aria-label="Chọn cấp độ thử thách">
        {QUIZ_LEVELS.map((lvl) => {
          const isSelected = selectedLevel === lvl.level;
          const doneInLvl = lvl.questionIds.filter((id) => Boolean(records[id])).length;
          const pointsInLvl =
            lvl.questionIds.filter((id) => records[id]?.firstAttemptCorrect).length * 10;

          return (
            <button
              key={lvl.level}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectLevel(lvl.level)}
              className={`min-h-[96px] text-left p-5 rounded-2xl border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'border-[#145849] bg-[#145849] text-white'
                  : 'border-[#145849]/20 bg-white text-[#172621] hover:border-[#145849]'
              }`}
            >
              <div className="font-bold text-lg leading-snug">{lvl.title}</div>
              <div
                className={`text-sm tabular-nums ${
                  isSelected ? 'text-white/90' : 'text-[#465952]'
                }`}
              >
                Đã làm: {doneInLvl}/10 · Điểm lần đầu: {pointsInLvl}/100
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Quiz Area or Level Summary */}
      {!showLevelSummary && currentQuestion ? (
        <section className="bg-white rounded-2xl border border-[#145849]/15 p-6 space-y-6">
          {/* Progress header */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-base tabular-nums">
              <span className="font-mono font-semibold text-[#235A79]">
                {currentQuestion.id} · {TOPIC_LABELS[currentQuestion.topic]}
              </span>
              <span className="text-[#465952]">
                Câu {questionIndex + 1}/{levelQuestions.length} ({progressPercent}%)
              </span>
            </div>
            <div
              className="w-full h-2.5 bg-[#E6EEE8] rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#145849] transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#172621] leading-snug">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {shuffledChoices.map((choice, idx) => {
              const letter = ['A', 'B', 'C'][idx] ?? String(idx + 1);
              const isSelected = currentSelectedKey === choice.key;
              const locked = Boolean(currentSelectedKey);

              let btnClass =
                'border-[#145849]/20 bg-white text-[#172621] hover:border-[#145849] hover:bg-[#145849]/[0.04]';
              if (locked) {
                if (choice.isCorrect) {
                  btnClass = 'border-[#145849] bg-[#145849]/[0.1] text-[#172621]';
                } else if (isSelected && !choice.isCorrect) {
                  btnClass = 'border-[#A63632] bg-[#A63632]/[0.09] text-[#172621]';
                } else {
                  btnClass = 'border-[#145849]/10 bg-[#F6F8F4]/70 text-[#465952]';
                }
              }

              return (
                <button
                  key={choice.key}
                  type="button"
                  disabled={locked}
                  onClick={() => handleChoose(choice.key, choice.isCorrect)}
                  className={`min-h-[56px] w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                    locked ? 'cursor-default' : 'cursor-pointer'
                  } ${btnClass}`}
                >
                  <span className="font-mono font-bold text-base text-[#235A79] shrink-0 mt-0.5">
                    {letter}.
                  </span>
                  <span className="text-base font-medium leading-relaxed flex-1">
                    {choice.text}
                  </span>
                  {locked && choice.isCorrect && (
                    <CheckCircle2 className="w-6 h-6 text-[#145849] shrink-0" aria-label="Đúng" />
                  )}
                  {locked && isSelected && !choice.isCorrect && (
                    <XCircle className="w-6 h-6 text-[#A63632] shrink-0" aria-label="Chưa đúng" />
                  )}
                </button>
              );
            })}
          </div>

          {currentSelectedChoice && (
            <div
              aria-live="polite"
              className={`rounded-xl border p-5 space-y-2 ${
                currentSelectedChoice.isCorrect
                  ? 'border-[#145849]/35 bg-[#145849]/[0.07]'
                  : 'border-[#A63632]/35 bg-[#A63632]/[0.07]'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-lg">
                {currentSelectedChoice.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-[#145849]" aria-hidden="true" />
                    <span className="text-[#145849]">Chính xác!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-[#A63632]" aria-hidden="true" />
                    <span className="text-[#A63632]">Chưa chính xác</span>
                  </>
                )}
              </div>
              <p className="text-base text-[#172621]">
                <strong>Đáp án đúng:</strong> {currentQuestion.correctOption}
              </p>
              <p className="text-base text-[#1E332C]">
                <strong>Giải thích ngắn:</strong> {currentQuestion.explanation}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#145849]/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRetryLevel}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#145849]/25 text-base font-medium text-[#364A43] hover:bg-[#F6F8F4] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Làm lại cấp độ {selectedLevel}</span>
            </button>

            <button
              type="button"
              disabled={!currentSelectedKey}
              onClick={handleNextQuestion}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#145849] text-white text-base font-semibold hover:bg-[#0E4035] disabled:opacity-40 inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>
                {questionIndex < levelQuestions.length - 1
                  ? 'Câu tiếp theo'
                  : 'Xem kết quả cấp độ'}
              </span>
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        /* Level Summary Screen */
        <section className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#145849]/20 p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-base font-semibold text-[#145849]">
                Hoàn thành Cấp độ {selectedLevel}
              </p>
              <h2 className="text-2xl font-bold text-[#172621]">
                Kết quả lượt luyện tập & điểm lần đầu
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
              <div className="rounded-xl bg-[#F6F8F4] border border-[#145849]/15 p-4">
                <div className="text-sm text-[#465952]">Điểm lần đầu (10đ/câu)</div>
                <div className="text-3xl font-bold text-[#145849] mt-1">
                  {levelStats.firstAttemptPoints}/100
                </div>
              </div>
              <div className="rounded-xl bg-[#F6F8F4] border border-[#145849]/15 p-4">
                <div className="text-sm text-[#465952]">Đúng ở lượt vừa làm</div>
                <div className="text-3xl font-bold text-[#235A79] mt-1">
                  {levelStats.sessionRight}/{levelQuestions.length}
                </div>
              </div>
              <div className="rounded-xl bg-[#F6F8F4] border border-[#145849]/15 p-4">
                <div className="text-sm text-[#465952]">Tổng điểm 3 cấp độ</div>
                <div className="text-3xl font-bold text-[#172621] mt-1">
                  {totalFirstScore}/300
                </div>
              </div>
            </div>

            {/* Skill Review Recommendations */}
            <div className="space-y-3 pt-4 border-t border-[#145849]/10">
              <h3 className="text-lg font-bold text-[#172621]">
                Gợi ý nhóm kỹ năng cần ôn tập
              </h3>
              {levelStats.weakTopics.length > 0 ? (
                <ul className="space-y-2 text-base text-[#172621]">
                  {levelStats.weakTopics.map(([topic, missCount]) => (
                    <li
                      key={topic}
                      className="rounded-xl bg-[#B57A14]/[0.08] border border-[#B57A14]/30 p-3.5 flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>
                        <strong>{TOPIC_LABELS[topic]}</strong>: có {missCount} câu cần ôn lại.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateModule(topic === 'legal' ? 'legal' : 'scenarios')
                        }
                        className="text-sm font-semibold text-[#235A79] underline hover:text-[#145849] cursor-pointer"
                      >
                        Ôn ngay trong phân hệ liên quan
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-base text-[#145849]">
                  Bạn đã trả lời đúng toàn bộ các câu hỏi ở cấp độ này. Tiếp tục rèn luyện ở cấp độ kế tiếp hoặc trong Hộ chiếu kỹ năng.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleRetryLevel}
                className="min-h-[46px] px-5 py-2.5 rounded-xl border border-[#145849]/25 bg-white text-[#172621] text-base font-semibold hover:bg-[#F6F8F4] inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Làm lại cấp độ {selectedLevel}</span>
              </button>

              {selectedLevel < 3 ? (
                <button
                  type="button"
                  onClick={() => handleSelectLevel((selectedLevel + 1) as 2 | 3)}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#145849] text-white text-base font-semibold hover:bg-[#0E4035] inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Sang Cấp độ {selectedLevel + 1}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigateModule('passport')}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#235A79] text-white text-base font-semibold hover:bg-[#1B4760] inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Xem Hộ chiếu kỹ năng</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <DisclaimerBanner />
        </section>
      )}
    </div>
  );
}
