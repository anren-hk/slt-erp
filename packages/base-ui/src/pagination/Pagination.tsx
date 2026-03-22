import React, {
  useRef,
  useLayoutEffect,
  useId,
  useCallback,
  useContext,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Pagination as AntdPagination, theme, ConfigProvider } from 'antd';
import type { PaginationProps } from 'antd';
import { StepBackwardOutlined, StepForwardOutlined } from '@ant-design/icons';

/**
 * Pagination
 * - 在 simple 模式下增加"第一页 / 最后一页"按钮
 */
export const Pagination: React.FC<PaginationProps> = ({
  simple,
  size,
  itemRender,
  onChange,
  total = 0,
  pageSize: pageSizeProp,
  defaultPageSize,
  current: currentProp,
  defaultCurrent = 1,
  ...rest
}) => {
  const { token } = theme.useToken();
  const { getPrefixCls } = useContext(ConfigProvider.ConfigContext);
  const prefixCls = getPrefixCls('pagination');
  const uniqueId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const firstLiRef = useRef<HTMLLIElement | null>(null);
  const lastLiRef = useRef<HTMLLIElement | null>(null);
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  // 内部状态，用于非受控模式
  const [internalCurrent, setInternalCurrent] = useState(defaultCurrent);

  const pageSize = pageSizeProp ?? defaultPageSize ?? 10;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  // 判断是否受控模式
  const isControlled = currentProp !== undefined;
  const current = isControlled ? currentProp : internalCurrent;

  const handlePageChange = useCallback(
    (page: number, size: number) => {
      if (!isControlled) {
        setInternalCurrent(page);
      }

      onChange?.(page, size);
    },
    [isControlled, onChange],
  );

  const handleFirst = useCallback(() => {
    if (current <= 1) {
      return;
    }

    handlePageChange(1, pageSize);
  }, [current, handlePageChange, pageSize]);

  const handleLast = useCallback(() => {
    if (current >= totalPages) {
      return;
    }

    handlePageChange(totalPages, pageSize);
  }, [current, totalPages, handlePageChange, pageSize]);

  // 创建并插入 li 元素
  useLayoutEffect(() => {
    if (!simple || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    const prevLi = container.querySelector(`.${prefixCls}-prev`);
    const nextLi = container.querySelector(`.${prefixCls}-next`);

    if (!prevLi || !nextLi) {
      return;
    }

    // 创建首页 li
    if (!firstLiRef.current) {
      const firstLi = document.createElement('li');
      // 添加-prev类名是为了复用antd的prev样式
      firstLi.className = `${prefixCls}-first ${prefixCls}-prev`;
      firstLi.setAttribute('data-pagination-x', 'first');
      prevLi.parentNode?.insertBefore(firstLi, prevLi);
      firstLiRef.current = firstLi;
    }

    // 创建末页 li
    if (!lastLiRef.current) {
      const lastLi = document.createElement('li');
      // 添加-next类名是为了复用antd的next样式
      lastLi.className = `${prefixCls}-last ${prefixCls}-next`;
      lastLi.setAttribute('data-pagination-x', 'last');
      nextLi.parentNode?.insertBefore(lastLi, nextLi.nextSibling);
      lastLiRef.current = lastLi;
    }

    // 触发重新渲染以使用 portal
    forceUpdate();

    return () => {
      if (firstLiRef.current) {
        firstLiRef.current.remove();
        firstLiRef.current = null;
      }
      if (lastLiRef.current) {
        lastLiRef.current.remove();
        lastLiRef.current = null;
      }
    };
  }, [simple, prefixCls]);

  // 更新 li 元素的 disabled 状态，取消 hover 效果
  useLayoutEffect(() => {
    if (!simple) {
      return;
    }

    const isFirstDisabled = current <= 1;
    const isLastDisabled = current >= totalPages;

    if (firstLiRef.current) {
      if (isFirstDisabled) {
        firstLiRef.current.classList.add(`${prefixCls}-disabled`);
      } else {
        firstLiRef.current.classList.remove(`${prefixCls}-disabled`);
      }
    }

    if (lastLiRef.current) {
      if (isLastDisabled) {
        lastLiRef.current.classList.add(`${prefixCls}-disabled`);
      } else {
        lastLiRef.current.classList.remove(`${prefixCls}-disabled`);
      }
    }
  }, [simple, current, totalPages, prefixCls]);

  // 渲染按钮内容
  const renderFirstButton = () => {
    if (!firstLiRef.current) {
      return null;
    }

    const isDisabled = current <= 1;

    return createPortal(
      <button
        type="button"
        className={`${prefixCls}-item-link${isDisabled ? ` ${prefixCls}-disabled` : ''}`}
        disabled={isDisabled}
        onClick={handleFirst}
        style={{
          color: isDisabled ? token.colorTextDisabled : undefined,
        }}
      >
        <StepBackwardOutlined />
      </button>,
      firstLiRef.current,
    );
  };

  const renderLastButton = () => {
    if (!lastLiRef.current) {
      return null;
    }

    const isDisabled = current >= totalPages;

    return createPortal(
      <button
        type="button"
        className={`${prefixCls}-item-link${isDisabled ? ` ${prefixCls}-disabled` : ''}`}
        disabled={isDisabled}
        onClick={handleLast}
        style={{
          color: isDisabled ? token.colorTextDisabled : undefined,
        }}
      >
        <StepForwardOutlined />
      </button>,
      lastLiRef.current,
    );
  };

  const baseItemRender: PaginationProps['itemRender'] = (
    page,
    type,
    original,
  ) => (itemRender ? itemRender(page, type, original) : original);

  return (
    <div ref={containerRef} className={`pagination-x-wrapper-${uniqueId}`}>
      <AntdPagination
        showTotal={(total) => `共 ${total} 条记录`}
        {...rest}
        simple={simple}
        size={size}
        total={total}
        pageSize={pageSizeProp}
        defaultPageSize={defaultPageSize}
        current={current}
        onChange={handlePageChange}
        itemRender={baseItemRender}
      />
      {simple ? renderFirstButton() : null}
      {simple ? renderLastButton() : null}
    </div>
  );
};
