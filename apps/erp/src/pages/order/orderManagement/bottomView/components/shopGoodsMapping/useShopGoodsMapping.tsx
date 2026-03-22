import { useCallback, useRef, useState } from 'react';
import { Modal, msgSuccess, msgWarn, Typography } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  omsSaleOrderNotMatchGoodsBind,
  omsSaleOrderNotMatchGoodsGenerate,
  omsSaleOrderNotMatchGoodsPage,
  type CommonTableResultVO,
  type SaleOrderNotMatchGoodsBindParams,
  type SaleOrderNotMatchGoodsGenerateParams,
  type SaleOrderNotMatchGoodsPageDTO,
} from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

type Props = {
  needRefresh: boolean;
  onReload?: (refreshMainTable?: boolean) => void;
};

export const useShopGoodsMapping = (props: Props) => {
  const { needRefresh, onReload } = props;
  const [visible, setVisible] = useState(false);
  const tableRef = useRef<BizTableRef<SaleOrderNotMatchGoodsPageDTO>>(null);

  const { mutate: bindGoods } = useMutation(omsSaleOrderNotMatchGoodsBind);
  const { mutate: createLocalGoods } = useMutation(
    omsSaleOrderNotMatchGoodsGenerate,
  );

  const { data, reload: onRefresh } = useQuery<
    CommonTableResultVO<SaleOrderNotMatchGoodsPageDTO>
  >(
    omsSaleOrderNotMatchGoodsPage({
      page: 1,
      pageSize: 20,
    }),
  );

  const { openTab } = useOpenTab();

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  const onCancel = useCallback(() => {
    setVisible(false);
    onReload?.(false);
    needRefresh && void onRefresh();
  }, [onRefresh, onReload, needRefresh]);

  const handleBindGoods = useCallback(
    async (obj: SaleOrderNotMatchGoodsBindParams) => {
      const res = await bindGoods(obj);
      if (res.success) {
        msgSuccess('操作成功');
        tableRef.current?.reload();
      }
    },
    [bindGoods],
  );

  const handleCreateLocalGoods = useCallback(
    (obj: SaleOrderNotMatchGoodsGenerateParams) => {
      if (!obj?.platformGoodsId) {
        msgWarn(
          <>
            当前记录没有店铺商品ID，请到【
            <Typography.Link
              onClick={() => openTab(routerMap.storeGoods.route)}
            >
              店铺商品管理
            </Typography.Link>
            】手动下载
          </>,
        );
        return;
      }

      Modal.confirm({
        title: '提示',
        content: '确认根据此店铺商品创建本地商品吗？',
        onOk: async () => {
          const res = await createLocalGoods(obj);
          if (res.success) {
            msgSuccess('操作成功');
            tableRef.current?.reload();
          }
        },
      });
    },
    [createLocalGoods, openTab],
  );

  return {
    totalNum: data?.total || 0,
    tableRef,
    visible,
    showModal,
    onCancel,
    handleBindGoods,
    handleCreateLocalGoods,
  };
};
