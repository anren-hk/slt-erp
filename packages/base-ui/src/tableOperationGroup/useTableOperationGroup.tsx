import { useMemo } from 'react';
import type { TableOperationGroupProps } from './types';
import { useAuthCheck } from '../hooks/useAuthProps';

const spacing = 8; // 操作按钮的左右边距
const defaultLimitWidth = 200; // 默认操作列的宽度
const tableCellPadding = spacing * 2; // 操作列的padding
const singleActionWidth = 48 + spacing; // 54px是单个操作按钮的平均宽度
const moreActionWidth = 40 + spacing; // 40px是[更多]按钮的宽度

export const useTableOperation = (props: TableOperationGroupProps) => {
  const {
    actionColWidth = defaultLimitWidth,
    operationList: propsOperationList,
    maxRows = 1,
  } = props;

  const { checkAuth } = useAuthCheck();

  const operationList = useMemo(() => {
    return propsOperationList.filter((item) => {
      if (item.authId) {
        return checkAuth(item.authId);
      }

      return true;
    });
  }, [propsOperationList, checkAuth]);

  // 是否有多个子组件
  const hasMultipleChild = Boolean(operationList.length);
  // 过滤掉无效内容
  const validOperationList = useMemo(
    () => (hasMultipleChild ? operationList.filter((item) => !!item.show) : []),
    [hasMultipleChild, operationList],
  );

  // 计算操作列内容的宽度
  const innerLimitWidth = actionColWidth - tableCellPadding;

  // 是否需要展示[更多]下拉菜单
  const showMore = useMemo(() => {
    const actionWidth = validOperationList.length * singleActionWidth - spacing;
    return actionWidth > innerLimitWidth * maxRows;
  }, [innerLimitWidth, validOperationList.length, maxRows]);

  const packIndex = Math.min(
    (innerLimitWidth * maxRows - moreActionWidth) / singleActionWidth,
  );

  // 需要展示出来的子组件
  const outsideOperationList = useMemo(
    () =>
      showMore ? validOperationList?.slice(0, packIndex) : validOperationList,
    [packIndex, showMore, validOperationList],
  );

  // 需要放到[更多]下拉菜单里的子组件
  const insideOperationList = useMemo(
    () => (showMore ? validOperationList?.slice(packIndex) : []),
    [packIndex, showMore, validOperationList],
  );

  return {
    insideOperationList,
    outsideOperationList,
    showMore,
  };
};
