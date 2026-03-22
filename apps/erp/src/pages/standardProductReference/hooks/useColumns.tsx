import {
  ColumnWidth,
  Flex,
  GoodsImage,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMemo } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { ControlPriceDetailModal } from '@/components/biz';
// import { OfficialGoodsType } from '@slt/services';

export const useColumns = () => {
  const OfficialGoodsType: { [key: string]: string } = {
    '1': '图书',
    '2': '准图书类（缺少资料）',
  };

  const columns = useMemo((): TableColumnType<CommonRecord>[] => {
    return [
      {
        title: '主图',
        key: 'spuMainPicUrl',
        render: (_, record) => {
          const url = record?.spuMainPicUrl;
          return url ? <GoodsImage size="small" src={url} /> : null;
        },
      },
      {
        title: '商品编码',
        key: 'goodsNo',
        width: 220,
      },
      {
        title: '商品名称',
        key: 'goodsName',
      },
      {
        title: '商品类型',
        dataIndex: 'goodsTypeId',
        key: 'goodsTypeId',
        render: (_, record) => {
          const goodsTypeId = record?.goodsTypeId;

          return goodsTypeId ? (
            <div>{OfficialGoodsType[String(goodsTypeId)]}</div>
          ) : null;
        },
      },
    ];
  }, []);

  return { columns };
};
