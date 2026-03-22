import type { DragEndEvent } from '@dnd-kit/core';
import { createCtx } from '@slt/utils';
import type { QuerySchemeListDTO } from '@slt/services';
import type { CreateSchemeFormValues } from '../types';

export interface QuerySchemeContext {
  /**我的查询方案列表 */
  mySchemeList: QuerySchemeListDTO[];
  /**共享查询方案列表 */
  shareSchemeList: QuerySchemeListDTO[];
  /**我的查询方案列表loading */
  isMyQuerySchemeLoading?: boolean;
  /**共享查询方案列表loading */
  isShareQuerySchemeLoading?: boolean;
  /**生成查询方案前校验是否设置有查询条件,表单初始值除外 */
  onCheckFormValues: () => boolean;
  /**创建查询方案 */
  onCreateQueryScheme: (params: CreateSchemeFormValues) => void;
  /**我的查询方案显示/隐藏 */
  onShowQueryScheme: (id: string, showFlag: number) => void;
  /**查询方案排序 */
  onSortQueryScheme: (e: DragEndEvent) => void;
  /**共享查询方案 */
  onShareQueryScheme: (item: QuerySchemeListDTO) => void;
  /**取消共享 */
  onUnshareQueryScheme: (item: QuerySchemeListDTO) => void;
  /**复制到我的方案 */
  onCopyQueryScheme: (item: QuerySchemeListDTO) => void;
  /**删除查询方案 */
  onDelQueryScheme: (id: string) => void;
  /**刷新我的查询方案 */
  onRefreshMyScheme: () => void;
  /**刷新共享查询方案 */
  onRefreshShareScheme: () => void;
}

const [useQuerySchemeContext, QuerySchemeContextProvider] =
  createCtx<QuerySchemeContext>();

export { useQuerySchemeContext, QuerySchemeContextProvider };
