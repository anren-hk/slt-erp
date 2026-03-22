import {
  Descriptions,
  GoodsImage,
  Modal,
  Spin,
  Table,
  Tabs,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useSltRequest } from '@slt/biz-ui';
import {
  basicOperatePlatformItemListingRecordDetail,
  type ItemListingOperateRecordDetail,
  type PlatformItemListingOperateRecordDetailResponseVO,
  type PlatformItemListingOperateRecordResponseVO,
} from '@slt/services';
import { StoreInfo } from '../storeInfo/StoreInfo';
import type { CommonRecord } from '@slt/base-utils';
import { useMemo } from 'react';

const { Text, Link } = Typography;

export enum OperationType {
  '上架' = 1,
  '下架' = 2,
  '修改规格编码' = 3,
}

export const ListingDetailsModal = (props: {
  rowData: PlatformItemListingOperateRecordResponseVO;
  tableColumns: TableColumnType<CommonRecord>[];
  modalTitle: string;
}) => {
  const { rowData, tableColumns, modalTitle } = props;
  const { data, loading, run } = useSltRequest<
    PlatformItemListingOperateRecordDetailResponseVO,
    any
  >(
    basicOperatePlatformItemListingRecordDetail({
      idList: [rowData.id],
    }),
    {
      options: {
        manual: true,
      },
    },
  );

  const operateText = useMemo(() => {
    return OperationType[rowData.operationType as OperationType];
  }, [rowData.operationType]);

  const items = [
    {
      key: '1',
      label: '操作时间',
      children: rowData.operationTime,
    },
    {
      key: '2',
      label: '操作类型',
      children: operateText,
    },
    {
      key: '3',
      label: '操作商品数量',
      children: rowData.totalGoodsCount,
    },
    {
      key: '4',
      label: '操作平台',
      children: rowData?.platformName ?? '',
    },
    {
      key: '5',
      label: '操作店铺',
      children: (
        <StoreInfo
          store={{
            platformLogoUrl: rowData.platformUrl,
            platformName: rowData.shopName,
          }}
        />
      ),
    },
  ];

  return (
    <Modal
      type="view"
      size="l"
      afterOpenChange={(open) => {
        if (open) {
          run();
        }
      }}
      trigger={<Link>查看明细</Link>}
      title={modalTitle}
      footer={false}
    >
      <Spin spinning={loading}>
        <Descriptions items={items} />
        <Tabs
          items={[
            {
              label: `${operateText}失败(${data?.failCount ?? 0})`,
              key: 'failed',
              children: (
                <Table
                  id="DistributeDetailsFailed"
                  dataSource={data?.failList ?? []}
                  columns={tableColumns}
                  pagination={false}
                />
              ),
            },
            {
              label: `${operateText}成功(${data?.successCount ?? 0})`,
              key: 'success',
              children: (
                <Table
                  id="DistributeDetailsSuccess"
                  dataSource={data?.successList ?? []}
                  columns={tableColumns}
                  pagination={false}
                />
              ),
            },
          ]}
        />
      </Spin>
    </Modal>
  );
};
