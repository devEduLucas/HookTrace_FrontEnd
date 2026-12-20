import { Fragment, type CSSProperties } from 'react';

export function Words({ text, start = 0 }: { text: string; start?: number }) {
  return <>{text.split(' ').map((word, index) => <Fragment key={index}>{index > 0 && ' '}<span style={{ '--i': start + index } as CSSProperties}>{word}</span></Fragment>)}</>;
}
