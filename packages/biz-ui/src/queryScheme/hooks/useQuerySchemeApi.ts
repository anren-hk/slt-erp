import { useMutation } from '@slt/net-query';
import { ApiConfig } from '../apiConfig';
import { QuerySchemeModule } from '../constants';

type Props = {
  type?: QuerySchemeModule;
};

/**查询方案所需接口 */
export const useQuerySchemeApi = (props: Props) => {
  const { type = QuerySchemeModule.orderManagement } = props;

  /**我的查询方案列表（包括系统查询方案、自定义查询方案） */
  const { mutate: queryMyQuerySchemeList, isMutating: isMyQuerySchemeLoading } =
    useMutation(ApiConfig['myQuerySchemeList']?.[type]);
  /**共享查询方案列表 */
  const {
    mutate: queryShareQuerySchemeList,
    isMutating: isShareQuerySchemeLoading,
  } = useMutation(ApiConfig['shareQuerySchemeList']?.[type]);
  /**创建查询方案 */
  const { mutate: createQueryScheme } = useMutation(
    ApiConfig['createQueryScheme']?.[type],
  );
  /**复制查询方案 */
  const { mutate: copyQueryScheme } = useMutation(
    ApiConfig['copyQueryScheme']?.[type],
  );
  /**删除查询方案 */
  const { mutate: deleteQueryScheme } = useMutation(
    ApiConfig['deleteQueryScheme']?.[type],
  );
  /**分享查询方案 */
  const { mutate: shareQueryScheme } = useMutation(
    ApiConfig['shareQueryScheme']?.[type],
  );
  /**取消分享查询方案 */
  const { mutate: unShareQueryScheme } = useMutation(
    ApiConfig['unShareQueryScheme']?.[type],
  );
  /**查询方案排序 */
  const { mutate: sortQueryScheme } = useMutation(
    ApiConfig['sortQueryScheme']?.[type],
  );
  /**查询方案显示/隐藏*/
  const { mutate: showQueryScheme } = useMutation(
    ApiConfig['showQueryScheme']?.[type],
  );
  /**刷新查询方案的数量*/
  const { mutate: refreshQuerySchemeCount } = useMutation(
    ApiConfig['refreshQuerySchemeCount']?.[type],
  );

  return {
    isMyQuerySchemeLoading,
    isShareQuerySchemeLoading,
    queryMyQuerySchemeList,
    queryShareQuerySchemeList,
    createQueryScheme,
    copyQueryScheme,
    deleteQueryScheme,
    shareQueryScheme,
    unShareQueryScheme,
    sortQueryScheme,
    showQueryScheme,
    refreshQuerySchemeCount,
  };
};
