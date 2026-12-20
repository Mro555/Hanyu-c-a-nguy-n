import { useState } from 'react';
import {
  Armchair,
  Award,
  Banana,
  Bath,
  Bike,
  BookOpen,
  Briefcase,
  Building2,
  CakeSlice,
  Calculator,
  Camera,
  CheckCircle2,
  CircleDot,
  Citrus,
  CloudRain,
  Coins,
  Compass,
  CupSoda,
  Drumstick,
  Dumbbell,
  Ear,
  FileCheck2,
  Flag,
  Flower2,
  Footprints,
  Gamepad2,
  Gift,
  GraduationCap,
  Headphones,
  HeartPulse,
  Home,
  Hospital,
  IceCreamBowl,
  Lamp,
  Laptop,
  Leaf,
  Library,
  Luggage,
  Mail,
  Moon,
  Mountain,
  Music,
  Newspaper,
  Palette,
  PawPrint,
  PlaneLanding,
  Presentation,
  Refrigerator,
  RotateCcw,
  Ruler,
  Scale,
  ShieldCheck,
  Ship,
  Shirt,
  ShoppingBag,
  Signpost,
  Snowflake,
  Sun,
  Tablet,
  Target,
  Thermometer,
  TicketCheck,
  TrafficCone,
  TrainFront,
  Trees,
  Trophy,
  Umbrella,
  UserRound,
  Users,
  Utensils,
  Volume2,
  WashingMachine,
  Waves,
  Wind,
} from 'lucide-react';
import {
  DictionaryEntry,
  LessonData,
  PinyinDisplayMode,
  WarmupMatchItem,
} from '../../types/lesson';
import { InteractiveChineseText } from '../shared/InteractiveChineseText';
import { speakChinese } from '../../utils/speech';

interface WarmupSlideProps {
  lesson: LessonData;
  dict: Record<string, DictionaryEntry>;
  vocabSet: Set<string>;
  pinyinMode: PinyinDisplayMode;
  showTranslation: boolean;
  teacherMode: boolean;
  speechRate: number;
  isMobileMode?: boolean;
  onWordClick: (
    word: string,
    entry: DictionaryEntry,
    rect: { top: number; left: number; width: number; height: number }
  ) => void;
}

function WarmupIcon({ name }: { name: WarmupMatchItem['iconName'] }) {
  const cls = 'w-5 h-5 text-[#2E7D32]';
  switch (name) {
    case 'camera':
      return <Camera className={cls} />;
    case 'luggage':
      return <Luggage className={cls} />;
    case 'user':
      return <UserRound className={cls} />;
    case 'ruler':
      return <Ruler className={cls} />;
    case 'passport':
      return <ShieldCheck className={cls} />;
    case 'utensils':
      return <Utensils className={cls} />;
    case 'cup':
      return <CupSoda className={cls} />;
    case 'leaf':
      return <Leaf className={cls} />;
    case 'cake':
      return <CakeSlice className={cls} />;
    case 'drumstick':
      return <Drumstick className={cls} />;
    case 'icecream':
      return <IceCreamBowl className={cls} />;
    case 'bath':
      return <Bath className={cls} />;
    case 'wind':
      return <Wind className={cls} />;
    case 'refrigerator':
      return <Refrigerator className={cls} />;
    case 'washingMachine':
      return <WashingMachine className={cls} />;
    case 'lamp':
      return <Lamp className={cls} />;
    case 'flower':
      return <Flower2 className={cls} />;
    case 'hotel':
      return <Building2 className={cls} />;
    case 'moon':
      return <Moon className={cls} />;
    case 'waves':
      return <Waves className={cls} />;
    case 'sheep':
      return <PawPrint className={cls} />;
    case 'horse':
      return <Compass className={cls} />;
    case 'sun':
      return <Sun className={cls} />;
    case 'mountain':
      return <Mountain className={cls} />;
    case 'shoe':
      return <Footprints className={cls} />;
    case 'music':
      return <Music className={cls} />;
    case 'tree':
      return <Trees className={cls} />;
    case 'train':
      return <TrainFront className={cls} />;
    case 'ticket':
      return <TicketCheck className={cls} />;
    case 'headphones':
      return <Headphones className={cls} />;
    case 'crossroad':
      return <Signpost className={cls} />;
    case 'trafficLight':
      return <TrafficCone className={cls} />;
    case 'sofa':
      return <Armchair className={cls} />;
    case 'watermelon':
      return <Citrus className={cls} />;
    case 'banana':
      return <Banana className={cls} />;
    case 'bike':
      return <Bike className={cls} />;
    case 'skirt':
      return <Shirt className={cls} />;
    case 'coins':
      return <Coins className={cls} />;
    case 'shorts':
      return <ShoppingBag className={cls} />;
    case 'ear':
      return <Ear className={cls} />;
    case 'thermometer':
      return <Thermometer className={cls} />;
    case 'hospital':
      return <Hospital className={cls} />;
    case 'heartPulse':
      return <HeartPulse className={cls} />;
    case 'scale':
      return <Scale className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
    case 'target':
      return <Target className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'dumbbell':
      return <Dumbbell className={cls} />;
    case 'flag':
      return <Flag className={cls} />;
    case 'circleDot':
      return <CircleDot className={cls} />;
    case 'briefcase':
      return <Briefcase className={cls} />;
    case 'presentation':
      return <Presentation className={cls} />;
    case 'calculator':
      return <Calculator className={cls} />;
    case 'fileCheck':
      return <FileCheck2 className={cls} />;
    case 'bookOpen':
      return <BookOpen className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'laptop':
      return <Laptop className={cls} />;
    case 'mail':
      return <Mail className={cls} />;
    case 'snowflake':
      return <Snowflake className={cls} />;
    case 'cloudRain':
      return <CloudRain className={cls} />;
    case 'ship':
      return <Ship className={cls} />;
    case 'umbrella':
      return <Umbrella className={cls} />;
    case 'gift':
      return <Gift className={cls} />;
    case 'home':
      return <Home className={cls} />;
    case 'palette':
      return <Palette className={cls} />;
    case 'newspaper':
      return <Newspaper className={cls} />;
    case 'library':
      return <Library className={cls} />;
    case 'tablet':
      return <Tablet className={cls} />;
    case 'graduationCap':
      return <GraduationCap className={cls} />;
    case 'gamepad2':
      return <Gamepad2 className={cls} />;
    case 'plane':
    default:
      return <PlaneLanding className={cls} />;
  }
}

export function WarmupSlide({
  lesson,
  dict,
  vocabSet,
  pinyinMode,
  showTranslation,
  teacherMode,
  speechRate,
  isMobileMode = false,
  onWordClick,
}: WarmupSlideProps) {
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlashId, setWrongFlashId] = useState<string | null>(null);

  // Shuffled deterministic order for right column icons
  const rightColumnOrder = [2, 5, 0, 4, 1, 3]
    .map((idx) => lesson.warmupMatches[idx])
    .filter(Boolean);

  const handleMatchIconClick = (targetId: string) => {
    if (!selectedWordId || matchedIds.includes(targetId)) return;
    if (selectedWordId === targetId) {
      setMatchedIds((prev) => [...prev, targetId]);
      setSelectedWordId(null);
      setWrongFlashId(null);
    } else {
      setWrongFlashId(targetId);
      setTimeout(() => setWrongFlashId(null), 650);
    }
  };

  const resetMatching = () => {
    setSelectedWordId(null);
    setMatchedIds([]);
    setWrongFlashId(null);
  };

  const allMatched =
    lesson.warmupMatches.length > 0 &&
    (matchedIds.length === lesson.warmupMatches.length || teacherMode);

  const isUpdatingPlaceholder =
    !lesson.isFullContent &&
    lesson.warmupMatches.length === 0 &&
    lesson.warmupQuestions.length === 0;

  if (isUpdatingPlaceholder) {
    return (
      <div
        className={`w-full h-full flex flex-col overflow-y-auto slide-scroll ${
          isMobileMode ? 'px-4 pt-3.5 pb-4' : 'px-6 sm:px-8 pt-4 pb-3'
        }`}
      >
        <div className={`flex items-center justify-between ${isMobileMode ? 'pr-12 mb-3' : 'pr-16 mb-3'}`}>
          <div
            className={`inline-flex items-center gap-2 bg-[#8CC63F] text-white rounded-full shadow-xs ${
              isMobileMode ? 'px-4 py-1' : 'px-5 py-1.5'
            }`}
          >
            <span className={`font-cn font-extrabold tracking-wide ${isMobileMode ? 'text-base' : 'text-lg sm:text-xl'}`}>
              一、热身
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white/95">
              Mục tiêu & Khởi động
            </span>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-lg w-full rounded-2xl border border-[#8CC63F]/60 bg-[#F7FBF4] dark:bg-[#1a2722] p-6 text-center space-y-2.5 shadow-xs">
            <p className="font-kaiti text-xl font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
              {lesson.lessonNumberCn} · {lesson.titleCn}
            </p>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {lesson.titleVn}
            </p>
            <p className="text-sm font-bold text-[#B45309] dark:text-[#FCD34D] pt-1">
              Nội dung bài học đang được cập nhật...
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Mục tiêu, phần nối từ khởi động và câu hỏi thảo luận của bài này sẽ sớm được bổ sung đầy đủ.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col overflow-y-auto slide-scroll ${
        isMobileMode ? 'px-4 pt-3.5 pb-4' : 'px-6 sm:px-8 pt-4 pb-3'
      }`}
    >
      {/* Top Green Rounded Header */}
      <div className={`flex items-center justify-between ${isMobileMode ? 'pr-12 mb-3' : 'pr-16 mb-3'}`}>
        <div
          className={`inline-flex items-center gap-2 bg-[#8CC63F] text-white rounded-full shadow-xs ${
            isMobileMode ? 'px-4 py-1' : 'px-5 py-1.5'
          }`}
        >
          <span className={`font-cn font-extrabold tracking-wide ${isMobileMode ? 'text-base' : 'text-lg sm:text-xl'}`}>
            一、热身
          </span>
          <span className="text-xs sm:text-sm font-semibold text-white/95">
            Mục tiêu & Khởi động
          </span>
        </div>
      </div>

      {/* Main content grid (1 column in 9:16, 2 columns in 16:9) */}
      <div
        className={`grid gap-3.5 ${
          isMobileMode ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12 flex-1 min-h-0'
        }`}
      >
        {/* Left column: Objectives + Discussion Questions */}
        <div className={`${isMobileMode ? '' : 'lg:col-span-6 min-h-0'} flex flex-col gap-3`}>
          {/* ◎目标 */}
          <div className="rounded-lg border border-[#8CC63F]/60 bg-[#F7FBF4] p-3">
            <h2 className="text-sm sm:text-base font-bold text-[#2E7D32] mb-1.5 flex items-center gap-1.5">
              <span className="text-[#D32F2F]">◎</span>
              <span className="font-cn">目标</span>
              <span className="text-slate-500 font-medium text-xs">· Mục tiêu bài học</span>
            </h2>
            <ul className="space-y-1 text-xs sm:text-[13px] text-slate-700 leading-snug">
              {lesson.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#559E2D] font-bold tabular-nums">{idx + 1}.</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Discussion Questions */}
          <div className="rounded-lg border border-[#B3E5FC] bg-[#F5FBFF] p-3 flex-1 flex flex-col justify-center">
            <h3 className="text-xs sm:text-sm font-bold text-[#0277BD] mb-2">
              2. Thảo luận khởi động (讨论问题)
            </h3>
            <div className="space-y-2.5">
              {lesson.warmupQuestions.map((q, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-[#0288D1] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-1.5">
                      <InteractiveChineseText
                        text={q.cn}
                        dict={dict}
                        vocabSet={vocabSet}
                        pinyinMode={pinyinMode}
                        textSizeClass="text-sm sm:text-[15px] font-medium"
                        onWordClick={onWordClick}
                      />
                      <button
                        type="button"
                        onClick={() => speakChinese(q.cn, speechRate)}
                        aria-label={`Nghe câu hỏi thảo luận ${idx + 1}`}
                        className="shrink-0 mt-0.5 p-1 rounded-full text-[#FF8F00] hover:bg-amber-50 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {showTranslation && (
                      <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                        {q.vn}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Interactive 6-Word Matching */}
        <div
          className={`${
            isMobileMode ? '' : 'lg:col-span-6 min-h-0'
          } rounded-lg border border-slate-200 bg-white p-3 flex flex-col`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs sm:text-sm font-bold text-[#2E7D32]">
              1. Nối từ với biểu tượng tương ứng ({matchedIds.length}/{lesson.warmupMatches.length})
            </h3>
            <button
              type="button"
              onClick={resetMatching}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#2E7D32] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Làm lại</span>
            </button>
          </div>

          {lesson.warmupMatches.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 flex-1 items-center">
              {/* Words column */}
              <div className="space-y-1.5">
                {lesson.warmupMatches.map((item, idx) => {
                  const isMatched = matchedIds.includes(item.id) || teacherMode;
                  const isSelected = selectedWordId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        speakChinese(item.hanzi, speechRate);
                        if (!isMatched) setSelectedWordId(item.id);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md border text-left transition-all cursor-pointer ${
                        isMatched
                          ? 'bg-[#E8F5E9] border-[#559E2D] text-[#2E7D32]'
                          : isSelected
                            ? 'bg-[#FFF8E1] border-[#FFC107] ring-2 ring-[#FFC107]/40'
                            : 'bg-slate-50 border-slate-200 hover:border-[#8CC63F]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="font-cn text-sm sm:text-base font-bold text-slate-900">
                          {item.hanzi}
                        </span>
                        {pinyinMode !== 'none' && (
                          <span className="text-[11px] text-slate-500 truncate">
                            {item.pinyin}
                          </span>
                        )}
                      </div>
                      {isMatched && <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Icons / Meanings column */}
              <div className="space-y-1.5">
                {rightColumnOrder.map((item) => {
                  const isMatched = matchedIds.includes(item.id) || teacherMode;
                  const isWrong = wrongFlashId === item.id;
                  return (
                    <button
                      key={`target-${item.id}`}
                      type="button"
                      onClick={() => handleMatchIconClick(item.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md border text-left transition-all cursor-pointer ${
                        isMatched
                          ? 'bg-[#E8F5E9] border-[#559E2D]'
                          : isWrong
                            ? 'bg-red-50 border-[#D32F2F]'
                            : selectedWordId
                              ? 'bg-white border-[#4FC3F7] hover:bg-[#E1F5FE]'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-7 h-7 rounded bg-[#F1F8E9] flex items-center justify-center shrink-0">
                        <WarmupIcon name={item.iconName} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {item.meaning}
                        </p>
                        {isMatched && (
                          <p className="text-[11px] font-cn font-bold text-[#D32F2F]">
                            → {item.hanzi}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
              Bài học tự nhập chưa có phần nối từ khởi động.
            </div>
          )}

          {allMatched && lesson.warmupMatches.length > 0 && (
            <div className="mt-2 px-3 py-1.5 rounded bg-[#E8F5E9] text-[#2E7D32] text-xs font-semibold text-center">
              Tuyệt vời! Bạn đã nối đúng toàn bộ từ vựng khởi động.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
