import type { TableProps } from 'antd';
// import { getLayoutConfigById } from '../utils/layoutConfigStore';
import { useMemo } from 'react';
// import { useLayoutChange } from './useLayoutChange';

/**
 * 主要处理分页器的pageSize缓存问题
 */
export const usePagination = (
  id: string,
  pagination?: TableProps['pagination'],
) => {
  // TODO: situ 20250625 - 功能暂时注释
  // const { pageSize } = getLayoutConfigById(id);
  // const { onPageSizeChange, onSaveLayoutConfig } = useLayoutChange(id);

  const newPagination: TableProps['pagination'] = useMemo(() => {
    if (!pagination) {
      return pagination;
    }

    return {
      ...pagination,
      // pageSize: pageSize ?? pagination.pageSize,
      onShowSizeChange(current, size) {
        pagination.onShowSizeChange?.(current, size);
        // TODO: situ 20250625 - 功能暂时注释
        // onPageSizeChange(size);
        // onSaveLayoutConfig();
      },
    };
  }, [pagination]);

  return {
    pagination: newPagination,
  };
};
