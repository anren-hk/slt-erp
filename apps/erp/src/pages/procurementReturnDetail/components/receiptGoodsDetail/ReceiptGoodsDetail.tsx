import { Table, Tabs } from '@slt/base-ui';
import { useReceiptGoodsDetail } from './useReceiptGoodsDetail';
import type { PurchaseBillDetailDTO } from '@/pages/procurementReturnMgmt/types';
import { createStyles } from 'antd-style';

export type ReceiptGoodsDetailProps = {
  billId: string;
  dataSource?: (PurchaseBillDetailDTO & { selected?: boolean })[];
  setBillGoodsDetailList: React.Dispatch<
    React.SetStateAction<
      | Record<string, (PurchaseBillDetailDTO & { selected?: boolean })[]>
      | undefined
    >
  >;
  handleGoodsSelectAll: any;
  handleGoodsSelect: any;
};

export const ReceiptGoodsDetail = (props: ReceiptGoodsDetailProps) => {
  const {
    dataSource = [],
    handleGoodsSelectAll,
    handleGoodsSelect,
    tableRowClassName,
    ...tableProps
  } = useReceiptGoodsDetail(props);

  const { styles, cx } = useStyles();

  return (
    <Tabs
      items={[
        {
          label: '商品明细',
          key: 'goodsDetail',
          children: (
            <Table
              rowKey="id"
              id="1736403591"
              dataSource={dataSource}
              rowClassName={tableRowClassName}
              {...tableProps}
              rowSelection={{
                fixed: true,
                selectedRowKeys:
                  dataSource?.filter((i) => i.selected)?.map((j) => j.id) ?? [],
                onSelectAll: handleGoodsSelectAll,
                onSelect: handleGoodsSelect,
                getCheckboxProps: () => ({
                  // 组合品支持选择明细品退货，不再禁用子商品
                }),
              }}
              pagination={{
                className: cx(styles.pagination),
              }}
            />
          ),
        },
      ]}
    />
  );
};

const useStyles = createStyles(({ token, css }) => ({
  pagination: css`
    height: 32px;
    margin: 0 !important;
    margin-bottom: 4px;
    padding: 2px 0 4px 0;
    align-items: center;
    border-top: 1px solid ${token.colorBorderSecondary};
    li {
      margin: 0 !important;
    }
    .ant-pagination-item {
      min-width: 24px;
      height: 24px;
      margin: 0;
      line-height: 24px;
    }
  `,
}));
