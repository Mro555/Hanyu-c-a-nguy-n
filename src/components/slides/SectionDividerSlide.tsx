import { DIVIDER_INK_IMAGE } from '../../data/lessonsData';

interface SectionDividerSlideProps {
  number: string;
  titleCn: string;
  subtitleVn?: string;
  isMobileMode?: boolean;
}

export function SectionDividerSlide({
  number,
  titleCn,
  subtitleVn,
  isMobileMode = false,
}: SectionDividerSlideProps) {
  return (
    <div className="relative w-full h-full flex flex-col items-center px-5 py-4 overflow-y-auto slide-scroll bg-white text-center">
      {/* Traditional Ink-Wash Mountain & Bamboo Background */}
      <img
        src={DIVIDER_INK_IMAGE}
        alt="Nền tranh thủy mặc núi non cành trúc"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none select-none"
      />

      {/* Centered Golden Octagon Badge + Green Oval with Vertical Red Hanzi */}
      <div className="relative z-10 flex flex-col items-center my-auto">
        {/* Yellow Octagonal Number Badge */}
        <div
          className={`${
            isMobileMode ? 'w-16 h-16' : 'w-16 h-16 sm:w-20 sm:h-20'
          } bg-[#FFC107] clip-octagon flex items-center justify-center shadow-md -mb-5 z-20`}
        >
          <div className="w-[86%] h-[86%] bg-[#FFD54F] clip-octagon flex items-center justify-center">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
              {number}
            </span>
          </div>
        </div>

        {/* Green-bordered Oval Frame with Vertical Red Hanzi */}
        <div
          className={`${
            isMobileMode ? 'w-40 min-h-60 py-5' : 'w-36 sm:w-44 min-h-56 sm:min-h-68 py-5'
          } rounded-[999px] bg-white/95 border-[3px] border-[#559E2D] shadow-md flex items-center justify-center relative`}
        >
          <div className="w-[88%] min-h-[90%] rounded-[999px] border border-dashed border-[#8CC63F] flex items-center justify-center py-4">
            <h2 className="writing-vertical font-kaiti text-5xl sm:text-6xl font-extrabold text-[#D32F2F] tracking-[0.28em] select-none">
              {titleCn}
            </h2>
          </div>
        </div>

        {subtitleVn && (
          <p
            className={`mt-4 px-5 py-2 rounded-full bg-white/95 border border-[#8CC63F]/60 font-bold text-[#2E7D32] shadow-xs ${
              isMobileMode ? 'text-sm max-w-[290px]' : 'text-sm sm:text-base'
            }`}
          >
            {subtitleVn}
          </p>
        )}
      </div>
    </div>
  );
}
