import { TypographyText } from './TypographyText';
import { TypographyLink } from './TypographyLink';
import { TypographyParagraph } from './TypographyParagraph';
import { useAuthProps, type AuthId } from '../hooks/useAuthProps';
import type {
  TypographyLinkProps,
  TypographyTextProps,
  TypographyParagraphProps,
} from './types';

type EnhancedProps = {
  authId?: AuthId;
};

const Text: React.FC<TypographyTextProps & EnhancedProps> = ({
  authId,
  disabled,
  ...restProps
}) => {
  const authProps = useAuthProps({ authId, disabled });

  if (authProps.hidden) {
    return null;
  }

  return <TypographyText {...restProps} disabled={authProps.disabled} />;
};

const Link: React.FC<TypographyLinkProps & EnhancedProps> = ({
  authId,
  disabled,
  href,
  target,
  ...restProps
}) => {
  const authProps = useAuthProps({ authId, disabled });

  /**展示为纯文本，并去掉onClick事件 */
  if (!authProps.hasAuth && authProps.authType === 'text') {
    return <TypographyText {...restProps} onClick={undefined} />;
  }

  if (authProps.hidden) {
    return null;
  }

  return (
    <TypographyLink
      {...restProps}
      disabled={authProps.disabled}
      href={href}
      target={target}
    />
  );
};

const Paragraph: React.FC<TypographyParagraphProps & EnhancedProps> = ({
  authId,
  disabled,
  ...restProps
}) => {
  const authProps = useAuthProps({ authId, disabled });

  /**展示为纯文本，并去掉onClick事件 */
  if (!authProps.hasAuth && authProps.authType === 'text') {
    return <TypographyText {...restProps} onClick={undefined} />;
  }

  if (authProps.hidden) {
    return null;
  }

  return <TypographyParagraph {...restProps} disabled={authProps.disabled} />;
};

/**在复杂页面表格中推荐使用TypographyV2
 * 使用css替代了Typography文字超出省略逻辑，以便减少性能开销。
 * */
export const TypographyV2 = {
  Text,
  Link,
  Paragraph,
};
