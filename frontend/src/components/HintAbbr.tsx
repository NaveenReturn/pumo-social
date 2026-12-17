import React from 'react';

interface HintAbbrProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  dotted?: boolean;
}

/**
 * Semantic HTML <abbr> wrapper that displays what an option or control is for on mouse hover.
 */
export function HintAbbr({ title, children, className = '', dotted = false }: HintAbbrProps) {
  return (
    <abbr
      title={title}
      className={`${dotted ? 'decoration-dotted underline underline-offset-2' : 'no-underline'} cursor-help ${className}`}
    >
      {children}
    </abbr>
  );
}
