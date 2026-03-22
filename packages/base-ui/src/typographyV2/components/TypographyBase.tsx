import { isValidElement, useCallback, useMemo } from 'react';
import { isNil } from 'lodash-es';
import clsx from 'clsx';
import type { TypographyBaseProps } from '../types';
import { CopyBtn } from './CopyBtn';
import { EllipsisTooltip } from './EllipsisTooltip';

const TextColors = {
  secondary: 'text-text-secondary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-error',
};

export const TypographyBase = (props: TypographyBaseProps) => {
  const {
    wrapClassName,
    className,
    component: Component = 'span',
    children,
    ellipsis = true,
    title,
    copyable,
    type,
    ...rest
  } = props;

  const isText = useMemo(() => Component === 'span', [Component]);
  const isParagraph = useMemo(() => Component === 'div', [Component]);

  const extraClassName = useMemo(() => {
    let value = ellipsis ? 'truncate' : '';

    /**Paragraph组件独有属性-rows */
    if (isParagraph && !isNil(ellipsis) && typeof ellipsis === 'object') {
      const { rows = 1 } = ellipsis;
      if (rows >= 1) {
        value = `line-clamp-${rows}`;
      }
    }

    return value;
  }, [ellipsis, isParagraph]);

  /**Text、Paragraph组件ellipsis属性才支持对象形式 */
  const tooltipProps = useMemo(() => {
    if (
      (isText || isParagraph) &&
      !isNil(ellipsis) &&
      typeof ellipsis === 'object'
    ) {
      const { tooltip } = ellipsis;
      if (tooltip === true) {
        return {
          title: children,
        };
      } else if (!isNil(tooltip)) {
        return typeof tooltip === 'object' && !isValidElement(tooltip)
          ? tooltip
          : { title: tooltip };
      }
    }
  }, [children, ellipsis, isParagraph, isText]);

  const renderContent = useCallback(() => {
    return (
      <EllipsisTooltip {...(tooltipProps || {})}>
        <Component
          className={clsx(
            'text-sm',
            type ? TextColors[type] : '',
            extraClassName,
            className,
          )}
          title={title}
          {...rest}
        >
          {children}
        </Component>
      </EllipsisTooltip>
    );
  }, [
    Component,
    children,
    className,
    extraClassName,
    rest,
    title,
    tooltipProps,
    type,
  ]);

  return copyable ? (
    <span className={clsx('flex w-full', wrapClassName)}>
      {renderContent()}
      <CopyBtn content={children} copyable={copyable} />
    </span>
  ) : (
    renderContent()
  );
};
