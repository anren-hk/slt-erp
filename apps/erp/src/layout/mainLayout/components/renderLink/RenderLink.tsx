/**创建通用的可渲染组件，减少 UI 和业务逻辑的耦合*/

import {
  Divider,
  Flex,
  Tooltip,
  Typography,
  useAppContext,
} from '@slt/base-ui';
import { Fragment, type ReactNode } from 'react';

interface RenderLinkProps {
  /**控制是否显示该链接 */
  visible?: boolean;
  /**权限 */
  authId?: string;
  /**链接地址，默认值可以是可选的 */
  href?: string;
  /**图标，可能是 React 组件 */
  icon?: ReactNode;
  /**标签文本，可能为空 */
  label?: string;
  /**其他子节点，可以是任意内容 */
  children?: ReactNode;
  /**是否展示分割符号 */
  showDivider?: boolean;
  /** 鼠标悬停时显示的提示内容 */
  tooltip?: string;
}

export const RenderLink = (props: RenderLinkProps) => {
  const {
    visible = true,
    href,
    icon,
    label,
    children,
    authId,
    showDivider = true,
    tooltip,
  } = props;
  const { authIds } = useAppContext();
  if (!visible) {
    return null;
  }
  if (authId && !authIds?.includes(authId)) {
    return null;
  }

  const linkContent = (
    <Flex gap={4} align="center" className="text-base">
      {icon}
      {label ? <span>{label}</span> : null}
      {children}
    </Flex>
  );
  return (
    <Fragment>
      {tooltip ? (
        <Tooltip title={tooltip}>
          <Typography.Link
            className="cursor-pointer"
            href={href}
            target="_blank"
          >
            {linkContent}
          </Typography.Link>
        </Tooltip>
      ) : (
        <Typography.Link className="cursor-pointer" href={href} target="_blank">
          {linkContent}
        </Typography.Link>
      )}

      {showDivider ? (
        <Divider type="vertical" style={{ marginInline: '20px' }} />
      ) : null}
    </Fragment>
  );
};
