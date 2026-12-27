import React from 'react';

const HAS_ARABIC_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

const ARABIC_SEGMENT_REGEX =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[\s\u200C\u200D/\-–—·،؛؟]+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g;

export interface ArabicInlineTextProps {
  text: string;
  className?: string;
  arabicClassName?: string;
}

export const ArabicInlineText: React.FC<ArabicInlineTextProps> = ({
  text,
  className,
  arabicClassName = 'font-arabic text-[1.15em] leading-[2.0] inline-block px-0.5',
}) => {
  if (!text) return null;

  if (!HAS_ARABIC_REGEX.test(text)) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const parts = text.split(ARABIC_SEGMENT_REGEX);
  const content = parts.map((part, index) => {
    if (!part) return null;
    if (HAS_ARABIC_REGEX.test(part)) {
      return (
        <bdi key={index} dir="rtl" lang="ar" className={arabicClassName}>
          {part}
        </bdi>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });

  return className ? <span className={className}>{content}</span> : <>{content}</>;
};
