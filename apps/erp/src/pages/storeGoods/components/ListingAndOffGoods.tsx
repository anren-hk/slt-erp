import { message, Modal, msgWarn } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { basicItemListing, basicItemOffSale } from '@slt/services';
import { useState, type ReactNode, type RefObject } from 'react';
import { ProgressModal } from './ProgressModal';
import { PlatformTypeEnum } from '@slt/utils';

interface Props {
  type: 'listing' | 'offSale';
  tableRef: RefObject<BizTableRef<any>>;
  children: (onClick: () => void) => ReactNode;
}

export const ListingAndOffGoods = (props: Props) => {
  const { type, tableRef, children } = props;

  const [processKey, setProcessKey] = useState('');
  const [open, setOpen] = useState(false);

  const { mutate: batchListing } = useMutation(basicItemListing);
  const { mutate: batchOffSale } = useMutation(basicItemOffSale);

  const handleClick = () => {
    const selectedRows = tableRef.current?.getSelectedRows();

    if (!selectedRows?.selectedRows.length) {
      message.info('请先勾选数据');
      return;
    }

    if (type === 'listing') {
      /***TODO: 快团团不支持批量上架 等待后端返回店铺类型 */
      const isAllKtt =
        selectedRows?.selectedRows.every(
          (row) => row.platformType === PlatformTypeEnum.快团团,
        ) || false;
      if (isAllKtt) {
        msgWarn('快团团不支持批量上架');
        return;
      }

      Modal.confirm({
        title: '是否确认上架商品？上架后商品将进行售卖',
        onOk: async () => {
          const platformItemInfoList =
            selectedRows?.selectedRows.map((item) => ({
              platformItemId:
                item.platformType === PlatformTypeEnum.小红书
                  ? item.platformSkuId
                  : item.platformItemId,
              shopId: item.shopId,
            })) ?? [];

          const { success, data } = await batchListing({
            platformItemInfoList,
          });

          if (success && data) {
            setProcessKey(data);
            setOpen(true);
          }
        },
      });
    } else {
      Modal.confirm({
        title: '是否确认下架商品？下架后商品将不再售卖',
        onOk: async () => {
          const platformItemInfoList =
            selectedRows?.selectedRows.map((item) => ({
              platformItemId:
                item.platformType === PlatformTypeEnum.小红书
                  ? item.platformSkuId
                  : item.platformItemId,
              shopId: item.shopId,
            })) ?? [];

          const { success, data } = await batchOffSale({
            platformItemInfoList,
          });

          if (success && data) {
            setProcessKey(data);
            setOpen(true);
          }
        },
      });
    }
  };

  return (
    <>
      {children(handleClick)}
      {processKey ? (
        <ProgressModal
          title={type === 'listing' ? '批量上架' : '批量下架'}
          finishTile="操作完成"
          totalText={type === 'listing' ? '上架' : '下架'}
          tableRef={tableRef}
          processKey={processKey}
          open={open}
          close={() => setOpen(false)}
        />
      ) : null}
    </>
  );
};
