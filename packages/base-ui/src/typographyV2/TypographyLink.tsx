import { TypographyBase } from './components/TypographyBase';
import type { TypographyLinkProps } from './types';

export const TypographyLink = (props: TypographyLinkProps) => {
  return <TypographyBase {...props} component="a" />;
};
