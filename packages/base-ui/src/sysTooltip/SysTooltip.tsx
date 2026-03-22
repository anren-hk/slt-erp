import { useCallback, type ReactNode } from 'react';
import type { TooltipProps } from 'antd';
import { Tooltip } from 'antd';
import { clsx } from 'clsx';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { useMountToTabPage } from '../hooks/useMountToTabPage';
import { usePageContext } from '../context/PageContext';

type Props = {
  children?: ReactNode;
  /** 末尾额外元素 */
  extra?: ReactNode;
  /**外层元素样式 */
  wrapperClassName?: string;
  /** 触发tooltip的class name */
  triggerClassName?: string;
  /** 触发tooltip的内容 */
  tooltipTrigger?: ReactNode;
  /** 用来控制是否显示tooltipIcon, 默认为true(显示) */
  showTooltipIcon?: boolean;
} & TooltipProps;

/**
 * - 在children组件右边添加统一样式的问号图标，移入显示提示信息
 * - 可自定义鼠标hover的范围，使用tooltipTrigger
 * - 可设置是否展示默认icon是否展示 showTooltipIcon 默认为true
 */
export const SysTooltip = (props: Props) => {
  const {
    children,
    tooltipTrigger,
    wrapperClassName,
    triggerClassName,
    showTooltipIcon = true,
    extra,
    className,
    ...rest
  } = props;

  const { id } = usePageContext();

  const { getContainer } = useMountToTabPage({
    open: showTooltipIcon,
    pageId: id,
  });

  /**
   * 解决渲染到body上，从Tooltip点击跳转到新的tab页，Tooltip不消失的问题
   */
  const container = useCallback(() => {
    if (typeof getContainer === 'function') {
      return getContainer() || document.body;
    }
    return getContainer || document.body;
  }, [getContainer]);

  return (
    <span className={wrapperClassName}>
      {children}
      {showTooltipIcon ? (
        <Tooltip {...rest} getPopupContainer={container}>
          <span className={triggerClassName}>
            {tooltipTrigger}
            <QuestionCircleOutlined
              className={clsx('ml-xxs', className ?? '')}
            />
            {extra}
          </span>
        </Tooltip>
      ) : null}
    </span>
  );
};
