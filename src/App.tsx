import React, { useCallback, useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import {
  AgeGroup,
  GoOrWaitInput,
  ModuleId,
  SafeGoProgress,
  SkillTopic,
  VehicleType,
} from './types';
import { clearProgress, loadProgress, saveProgress } from './logic/storage';
import { EMPTY_GO_OR_WAIT_INPUT } from './logic/ruleEngine';
import { SafeGoLogoMark } from './components/SvgArtwork';
import { HomeView } from './components/HomeView';
import { LegalCheckModule } from './components/LegalCheckModule';
import { PreRideChecklistModule } from './components/PreRideChecklistModule';
import { GoOrWaitModule } from './components/GoOrWaitModule';
import { HighlandDecodeModule } from './components/HighlandDecodeModule';
import { ChallengeQuizModule } from './components/ChallengeQuizModule';
import { SkillPassportModule } from './components/SkillPassportModule';

const DESKTOP_NAV_ITEMS: { id: ModuleId; label: string }[] = [
  { id: 'legal', label: 'Đúng tuổi' },
  { id: 'checklist', label: '30 giây' },
  { id: 'scenarios', label: 'Giải mã' },
  { id: 'quiz', label: 'Thử thách' },
  { id: 'passport', label: 'Hộ chiếu' },
];

const MOBILE_NAV_ITEMS: { id: ModuleId; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'legal', label: '01. Đúng tuổi – Đúng xe' },
  { id: 'checklist', label: '02. 30 giây trước khi lăn bánh' },
  { id: 'go-or-wait', label: '03. Đi hay đợi?' },
  { id: 'scenarios', label: '04. Giải mã đường vùng cao' },
  { id: 'quiz', label: '05. Thử thách ATGT' },
  { id: 'passport', label: '06. Hộ chiếu kỹ năng' },
];

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [progress, setProgress] = useState<SafeGoProgress>(() => loadProgress());
  const [pendingGoOrWaitInput, setPendingGoOrWaitInput] = useState<GoOrWaitInput | null>(null);
  const [focusScenarioId, setFocusScenarioId] = useState<string | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const navigateTo = useCallback((mod: ModuleId) => {
    setActiveModule(mod);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const recordScenarioAttempt = useCallback(
    (scenarioId: string, topic: SkillTopic, isCorrect: boolean) => {
      setProgress((prev) => {
        const existing = prev.scenarios[scenarioId];
        return {
          ...prev,
          scenarios: {
            ...prev.scenarios,
            [scenarioId]: {
              id: scenarioId,
              topic,
              firstAttemptCorrect: existing ? existing.firstAttemptCorrect : isCorrect,
              latestCorrect: isCorrect,
              attempts: (existing?.attempts ?? 0) + 1,
            },
          },
        };
      });
    },
    []
  );

  const recordQuizAttempt = useCallback(
    (questionId: string, topic: SkillTopic, isCorrect: boolean) => {
      setProgress((prev) => {
        const existing = prev.quiz[questionId];
        return {
          ...prev,
          quiz: {
            ...prev.quiz,
            [questionId]: {
              id: questionId,
              topic,
              firstAttemptCorrect: existing ? existing.firstAttemptCorrect : isCorrect,
              latestCorrect: isCorrect,
              attempts: (existing?.attempts ?? 0) + 1,
            },
          },
        };
      });
    },
    []
  );

  const recordChecklistComplete = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      checklistCompletedCount: prev.checklistCompletedCount + 1,
    }));
  }, []);

  const recordGoOrWaitRun = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      goOrWaitRunCount: prev.goOrWaitRunCount + 1,
    }));
  }, []);

  const recordLegalCheck = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      legalCheckCount: prev.legalCheckCount + 1,
    }));
  }, []);

  const handleClearAllProgress = useCallback(() => {
    const fresh = clearProgress();
    setProgress(fresh);
  }, []);

  const handleLegalToGoOrWait = useCallback(
    (age: AgeGroup, vehicle: VehicleType) => {
      const underage =
        (age === 'under_16' && (vehicle === 'moped' || vehicle === 'motorcycle')) ||
        (age === 'age_16_17' && vehicle === 'motorcycle');

      setPendingGoOrWaitInput({
        ...EMPTY_GO_OR_WAIT_INPUT,
        age,
        vehicle,
        legal: underage ? 'ineligible' : vehicle === 'unknown' ? 'unknown' : '',
      });
      navigateTo('go-or-wait');
    },
    [navigateTo]
  );

  const handleChecklistToGoOrWait = useCallback(
    (prefill: {
      brakeFaulty: boolean;
      tireFaulty: boolean;
      brakeUnknown: boolean;
      tireUnknown: boolean;
      legalIssue: boolean;
      legalUnknown: boolean;
      helmetIssue: boolean;
      visibilityIssue: boolean;
    }) => {
      setPendingGoOrWaitInput({
        ...EMPTY_GO_OR_WAIT_INPUT,
        brake: prefill.brakeFaulty ? 'faulty' : prefill.brakeUnknown ? 'unknown' : 'ok',
        tire: prefill.tireFaulty ? 'faulty' : prefill.tireUnknown ? 'unknown' : 'ok',
        legal: prefill.legalIssue ? 'ineligible' : prefill.legalUnknown ? 'unknown' : 'eligible',
        visibility: prefill.visibilityIssue ? 'severe' : 'clear',
        otherFactors: prefill.helmetIssue ? ['helmet_issue'] : [],
      });
      navigateTo('go-or-wait');
    },
    [navigateTo]
  );

  const handlePracticeSimilarScenario = useCallback(
    (scenarioId: string) => {
      setFocusScenarioId(scenarioId);
      navigateTo('scenarios');
    },
    [navigateTo]
  );

  const handleInspectTestCase = useCallback(
    (testInput: GoOrWaitInput) => {
      setPendingGoOrWaitInput({
        ...testInput,
        otherFactors: [...testInput.otherFactors],
      });
      navigateTo('go-or-wait');
    },
    [navigateTo]
  );

  const consumePendingInput = useCallback(() => {
    setPendingGoOrWaitInput(null);
  }, []);

  const consumeFocusScenario = useCallback(() => {
    setFocusScenarioId(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F4] text-[#172621]">
      {/* Strict 3-zone Top Bar (<= 56px mobile height, single row) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#145849]/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#145849] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SafeGoLogoMark className="w-8 h-8 shrink-0" />
            <span>SafeGo Bắc Hà</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links on desktop */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-6 text-base font-medium text-[#364A43]"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    active
                      ? 'text-[#145849] font-semibold border-[#145849]'
                      : 'border-transparent hover:text-[#145849]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA (desktop) / Menu button (mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('go-or-wait')}
              className={`hidden sm:inline-flex min-h-[42px] px-4 py-2 rounded-xl text-base font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeModule === 'go-or-wait'
                  ? 'bg-[#0E4035] text-white'
                  : 'bg-[#145849] text-white hover:bg-[#0E4035]'
              }`}
            >
              Đi hay đợi?
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Đóng danh mục điều hướng' : 'Mở danh mục điều hướng'}
              className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#145849]/20 text-[#145849] hover:bg-[#F6F8F4] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="lg:hidden border-t border-[#145849]/15 bg-white px-4 py-3 space-y-1"
          >
            {MOBILE_NAV_ITEMS.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[46px] w-full text-left px-4 py-2.5 rounded-xl text-base font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#145849] text-white'
                      : 'text-[#172621] hover:bg-[#F6F8F4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeModule === 'home' && (
          <HomeView progress={progress} onNavigate={navigateTo} />
        )}

        {activeModule === 'legal' && (
          <LegalCheckModule
            onRecordLegalCheck={recordLegalCheck}
            onSendToGoOrWait={handleLegalToGoOrWait}
          />
        )}

        {activeModule === 'checklist' && (
          <PreRideChecklistModule
            completedCount={progress.checklistCompletedCount}
            onRecordChecklistComplete={recordChecklistComplete}
            onGoToDecision={handleChecklistToGoOrWait}
          />
        )}

        {activeModule === 'go-or-wait' && (
          <GoOrWaitModule
            initialInput={pendingGoOrWaitInput}
            onConsumeInitialInput={consumePendingInput}
            onRecordRun={recordGoOrWaitRun}
            onPracticeSimilarScenario={handlePracticeSimilarScenario}
          />
        )}

        {activeModule === 'scenarios' && (
          <HighlandDecodeModule
            records={progress.scenarios}
            focusScenarioId={focusScenarioId}
            onConsumeFocusScenario={consumeFocusScenario}
            onRecordScenarioAttempt={recordScenarioAttempt}
          />
        )}

        {activeModule === 'quiz' && (
          <ChallengeQuizModule
            records={progress.quiz}
            onRecordQuizAttempt={recordQuizAttempt}
            onNavigateModule={navigateTo}
          />
        )}

        {activeModule === 'passport' && (
          <SkillPassportModule
            progress={progress}
            onClearProgress={handleClearAllProgress}
            onInspectTestCase={handleInspectTestCase}
          />
        )}
      </main>

      {/* Quiet Footer with Attribution & Reference Links */}
      <footer className="border-t border-[#145849]/15 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5 text-base text-[#465952]">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <div className="font-bold text-[#145849] text-lg">
                SafeGo Bắc Hà · Một phút cân nhắc – An toàn cả hành trình
              </div>
              <p>
                Tác giả: Trần Thị Dịu · Trường THPT số 1 Bắc Hà, tỉnh Lào Cai.
              </p>
              <p className="text-sm">
                Nội dung pháp luật và học liệu cần được giáo viên và chuyên gia rà soát trước khi sử dụng rộng rãi với học sinh.
              </p>
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="font-semibold text-[#172621] text-base">Nguồn tham chiếu</div>
              <ul className="space-y-1">
                <li>
                  <a
                    href="https://vanban.chinhphu.vn/?docid=217295&pageid=27160"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#235A79] hover:underline"
                  >
                    Văn bản hợp nhất 55/VBHN-VPQH ngày 23/03/2026 (Cổng TTĐT Chính phủ)
                  </a>
                </li>
                <li>
                  <a
                    href="https://sangkienatgt.dantri.com.vn/the-le"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#235A79] hover:underline"
                  >
                    Thể lệ Sáng kiến An toàn giao thông (Báo Dân trí)
                  </a>
                </li>
                <li>
                  <a
                    href="https://aistudio.google.com/docs/aistudio-build-mode"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#235A79] hover:underline"
                  >
                    Tài liệu hướng dẫn Google AI Studio Build Mode
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
