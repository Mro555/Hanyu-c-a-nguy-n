import { getToneColorClass, splitPinyinSyllables } from '../../utils/chinese';

interface TonePinyinProps {
  pinyin: string;
  className?: string;
  colored?: boolean;
}

export function TonePinyin({
  pinyin,
  className = '',
  colored = true,
}: TonePinyinProps) {
  if (!pinyin) return null;
  if (!colored) {
    return <span className={className}>{pinyin}</span>;
  }

  const syllables = splitPinyinSyllables(pinyin);
  return (
    <span className={className}>
      {syllables.map((s, idx) => (
        <span key={`${s.text}-${idx}`} className={getToneColorClass(s.tone)}>
          {s.text}
        </span>
      ))}
    </span>
  );
}
