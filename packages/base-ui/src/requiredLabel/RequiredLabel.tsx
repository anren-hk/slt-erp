import clsx from 'clsx';
import {
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  useMemo,
} from 'react';

type Props = PropsWithChildren<{
  titleBold?: boolean;
  className?: string;
  /** 星号样式 */
  symbolClassName?: string;
  /** 外层容器class name */
  wrapperClassName?: string;
  /** 是否带星号（默认带） */
  required?: boolean;
  /** 星号所在的位置 */
  position?: 'left' | 'right';
}>;

/**
 * 带红色星号的文字组件
 *
 * https://65f13e3c31210b42fbee047a-tmqqyduntk.chromatic.com/?path=/docs/biz-ui-requiredlabel--docs
 */
export const RequiredLabel = (props: Props) => {
  const {
    children,
    titleBold = false,
    className,
    symbolClassName,
    wrapperClassName,
    required = true,
    position = 'left',
  } = props;

  const renderedContent = useMemo<ReactNode>(() => {
    const textClassName = clsx(titleBold && 'font-strong', className);
    const starClassName = clsx('text-error', symbolClassName);
    const starStyle: CSSProperties = { fontFamily: 'SimSun, sans-serif' };

    if (required) {
      return (
        <span className={textClassName}>
          {position === 'left' ? (
            <span className={starClassName} style={starStyle}>
              {'* '}
            </span>
          ) : null}
          {children}
          {position === 'right' ? (
            <span className={starClassName} style={starStyle}>
              {' *'}
            </span>
          ) : null}
        </span>
      );
    } else {
      return children;
    }
  }, [children, className, position, required, symbolClassName, titleBold]);

  return <div className={wrapperClassName}>{renderedContent}</div>;
};
