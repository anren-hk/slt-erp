import {
  ApiTableSelect,
  PlusOutlined,
  Typography,
  useAuthProps,
  type TreeProps,
} from '@slt/base-ui';
import { useMemo, useRef, useState } from 'react';
import type { GoodsSkuSelectProps } from './types';
import type { CommonRecord } from '@slt/base-utils';
import {
  SelectionModal,
  type BizTableRef,
  type SelectionModalRef,
} from '@slt/biz-ui';
import {
  basicGoodsCategorySpuQueryTree,
  basicGoodsPageSkuList,
  type BasicGoodsListSkuPriceParams,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useOpenTab } from '@/hooks/useOpenTab';
import {
  selectionModalSearchColumns,
  selectionModalTableColumns,
  selectTableColumns,
} from './constants';
import { routerMap } from '@/router/routerMap';
import type { YTRequest } from '@slt/net';

/** 商品选择弹窗
 * @deprecated 使用GoodsTableSelect组件代替
 */
export const GoodsSkuSelect = (props: GoodsSkuSelectProps) => {
  const { needTree = false, extraParams, multiple = true } = props;
  const [extraTreeParams, setExtraTreeParams] = useState<CommonRecord>({});
  const selectionModalRef = useRef<SelectionModalRef>(null);
  const selectionModalTableRef =
    useRef<BizTableRef<BasicGoodsPageSkuDTO>>(null);
  const { data: goodTreeData = [], isLoading } = useQuery(
    basicGoodsCategorySpuQueryTree({ goodsType: 0 }),
  );

  useTabRefresh({
    refreshFunc: () => {
      selectionModalTableRef.current?.reload();
    },
  });

  const { openTab } = useOpenTab();

  const { hasAuth } = useAuthProps({ authId: '63' });

  const treeProps: TreeProps | undefined = useMemo(() => {
    if (!needTree) {
      return;
    }
    return {
      draggable: false,
      treeData: goodTreeData,
      treeLoading: isLoading,
      showSearch: true,
      onClick: (_, node) => {
        setExtraTreeParams({ categoryId: node.key || -1 });
      },
      topContainerClassName: '!pt-xs',
    };
  }, [needTree, goodTreeData, isLoading]);

  return (
    <ApiTableSelect
      {...props}
      request={
        basicGoodsPageSkuList as (
          params?: CommonRecord,
        ) => YTRequest<CommonRecord>
      }
      needLimitWidth={false}
      searchKey="commonQuery"
      mode={multiple ? 'multiple' : undefined}
      labelInValue
      params={extraParams as BasicGoodsListSkuPriceParams}
      moreIconClick={() => selectionModalRef.current?.showModal()}
      onDoubleClick={() => selectionModalRef.current?.showModal()}
      moreContent={(displayFunction) => {
        return (
          <SelectionModal
            ref={selectionModalRef}
            title="选择商品"
            tableId="1745490573251"
            bizTable={{
              search: {
                searchColumns: selectionModalSearchColumns,
                proportion: 3,
                style: {
                  marginBottom: 0,
                  padding: 0,
                },
              },
              treeProps,
              requestConfig: {
                api: {
                  url: basicGoodsPageSkuList().url,
                },
                extraParams: {
                  ...extraParams,
                  ...extraTreeParams,
                },
              },
              table: {
                tableRef: selectionModalTableRef,
                id: '1745490573251',
                columns: selectionModalTableColumns,
                rowSelection: {
                  type: multiple ? 'checkbox' : 'radio',
                },
                rowKey: 'id',
              },
              toolbar: {
                left: (
                  <Typography.Link
                    authId="63"
                    onClick={() => {
                      openTab(routerMap.goodsInfoAdd.route);
                    }}
                  >
                    <PlusOutlined className="mr-xxs" />
                    新增
                  </Typography.Link>
                ),
              },
            }}
            panel={{ title: '已选商品', nameKey: 'goodsName' }}
            onOk={(value) => {
              displayFunction(value);
            }}
          />
        );
      }}
      selectTableProps={{
        id: '1745490473864',
        selectField: 'goodsName',
        selectValueField: 'id',
        columns: selectTableColumns,
      }}
      extraNode={
        hasAuth ? (
          <Typography.Link
            onClick={() => {
              openTab(routerMap.goodsInfoAdd.route);
            }}
          >
            新增商品
          </Typography.Link>
        ) : null
      }
    />
  );
};
