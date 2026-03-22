import type { TextProps } from 'antd/es/typography/Text';
import type { LinkProps } from 'antd/es/typography/Link';
import type { ParagraphProps } from 'antd/es/typography/Paragraph';
import type { CopyConfig, EllipsisConfig } from 'antd/es/typography/Base';

export type BaseType = 'secondary' | 'success' | 'warning' | 'danger';

export type TypographyBaseProps = {
  component: keyof JSX.IntrinsicElements;
  children?: React.ReactNode;
  wrapClassName?: string;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
  copyable?: boolean | CopyConfig;
  disabled?: boolean;
  ellipsis?: boolean | EllipsisConfig;
  type?: BaseType;
};

type BasicProps = Omit<TypographyBaseProps, 'component' | 'ellipsis'>;

export type TypographyTextProps = {
  onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
} & BasicProps &
  Pick<TextProps, 'ellipsis'>;

export type TypographyLinkProps = {
  href?: string;
  target?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
} & BasicProps &
  Pick<LinkProps, 'ellipsis'>;

export type TypographyParagraphProps = {
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
} & BasicProps &
  Pick<ParagraphProps, 'ellipsis'>;

export type CopyBtnProps = {
  content?: React.ReactNode;
} & Pick<TypographyBaseProps, 'copyable'>;
