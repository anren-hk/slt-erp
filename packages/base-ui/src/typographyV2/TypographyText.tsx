import { TypographyBase } from './components/TypographyBase';
import type { TypographyTextProps } from './types';

export const TypographyText = (props: TypographyTextProps) => {
  return <TypographyBase {...props} component="span" />;
};
