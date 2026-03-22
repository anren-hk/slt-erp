import { Typography as AntTypography } from 'antd';
import type { LinkProps as AntdLinkProps } from 'antd/es/typography/Link';
import type { TitleProps as AntdTitleProps } from 'antd/es/typography/Title';
import type { TextProps as AntdTextProps } from 'antd/es/typography/Text';
import { useAuthProps, type AuthId } from '../hooks/useAuthProps';
import { List } from './list/List';

const { Link: AntdLink, Text: AntdText } = AntTypography;

// 扩展原有Link类型，添加authId
type EnhancedProps = {
  authId?: AuthId;
};

/**
 * Typography.Link组件，支持权限控制
 */
const Link: React.FC<
  EnhancedProps & React.RefAttributes<HTMLAnchorElement> & AntdLinkProps
> = ({ authId, disabled, ...restProps }) => {
  const authProps = useAuthProps({ authId, disabled });

  /**展示为纯文本，并去掉onClick事件 */
  if (!authProps.hasAuth && authProps.authType === 'text') {
    return <AntdText {...restProps} onClick={undefined} />;
  }

  if (authProps.hidden) {
    return null;
  }

  return <AntdLink {...restProps} disabled={authProps.disabled} />;
};

/**
 * Typography.Text组件，支持权限控制
 */
const Text: React.FC<
  EnhancedProps & React.RefAttributes<HTMLSpanElement> & AntdTextProps
> = ({ authId, disabled, ...restProps }) => {
  const authProps = useAuthProps({ authId, disabled });

  if (authProps.hidden) {
    return null;
  }

  return <AntdText {...restProps} disabled={authProps.disabled} />;
};

export type TypographyProps = Omit<typeof AntTypography, 'Link' | 'Text'> & {
  /** 扩展Typography类型，替换Link属性 */
  Link: typeof Link;
  /** 扩展Typography类型，替换Text属性 */
  Text: typeof Text;
  /** 文字列表组件，支持嵌套列表 */
  List: typeof List;
};

export type TitleProps = AntdTitleProps;
export type TextProps = AntdTextProps & EnhancedProps;
export type LinkProps = AntdLinkProps & EnhancedProps;

// 导出增强后的Typography
export const Typography = Object.assign({}, AntTypography, {
  Link,
  Text,
  List,
}) as TypographyProps;
