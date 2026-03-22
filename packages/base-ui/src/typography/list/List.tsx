import { useList } from './List.biz';
import type { TypographyListProps } from './List.types';
import { ListUI } from './List.ui';

type Props = TypographyListProps;

/**
 * 文字列表组件，支持嵌套列表
 *
 * 使用列表来表达更有条理，比一大段文字更容易理解。使用场景举例：
 * - Alert组件中的操作步骤
 * - Tooltip中的说明
 * - 段落文字中间加列表、嵌套列表
 *
 * @see https://carbondesignsystem.com/components/list/usage/
 */
export const List = (props: Props) => {
  const params = useList(props);

  return <ListUI {...params} />;
};
