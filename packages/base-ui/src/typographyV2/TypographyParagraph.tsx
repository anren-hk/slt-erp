import { TypographyBase } from './components/TypographyBase';
import type { TypographyParagraphProps } from './types';

export const TypographyParagraph = (props: TypographyParagraphProps) => {
  return <TypographyBase {...props} component="div" />;
};
