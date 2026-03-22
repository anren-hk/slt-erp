import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Descriptions,
  GoodsImage,
  Modal,
  Spin,
  Table,
  TableOperationGroup,
  Tabs,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useSltRequest } from '@slt/biz-ui';
import {
  basicOperateProductDistributionRecordDetail,
  type BasicOperateProductDistributionRecordDetailDTO,
  type DistributionDetail,
  type ProductDistributionOperateRecordResponseVO,
} from '@slt/services';
import {
  DistributionItemStatus,
  DistributionOperationType,
  DistributionTypeEnum,
  UpdateDistributionItemStatus,
} from '@slt/utils';
import { StoreInfo } from '../storeInfo/StoreInfo';
import { useMemo } from 'react';
import { isEmpty } from 'lodash-es';

export enum DistributionSource {
  平台资料 = 1,
  分销商品管理 = 2,
}

const { Text, Link } = Typography;

export const DistributeDetailsModal = (props: {
  rowData: ProductDistributionOperateRecordResponseVO;
  triggerRender?: React.ReactNode;
  isUpdate?: boolean;
  closeExecuteRolloutModal?: () => void;
}) => {
  const {
    rowData,
    triggerRender = <Link>查看明细</Link>,
    isUpdate = false,
    closeExecuteRolloutModal,
  } = props;

  const { pathname } = window.location;

  const isGoodsStoreInfoEditPage = useMemo(() => {
    return pathname.includes(`${routerMap.goodsStoreInfoEdit.route}`);
  }, [pathname]);

  const { openTab } = useOpenTab();

  const { data, loading, run } = useSltRequest<
    BasicOperateProductDistributionRecordDetailDTO,
    any
  >(
    basicOperateProductDistributionRecordDetail({
      idList: [rowData.id],
    }),
    {
      options: {
        manual: true,
      },
    },
  );

  const items = [
    {
      key: '1',
      label: '铺货时间',
      children: rowData.distributionTime,
    },
    {
      key: '2',
      label: '铺货类型',
      children: DistributionOperationType[rowData.rolloutOptType],
    },
    {
      key: '3',
      label: '铺货途径',
      children: rowData.distributionSource
        ? DistributionSource[rowData.distributionSource]
        : '',
    },
    {
      key: '4',
      label: '铺货商品',
      children: rowData.totalProducts,
    },
    {
      key: '5',
      label: '铺货店铺',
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

  const columns: TableColumnType<DistributionDetail>[] = [
    {
      title: '主图',
      key: 'mainUrl',
      render: (value: string) => {
        if (value) {
          return <GoodsImage size="small" key={value} src={value} />;
        }
        return null;
      },
    },
    {
      title: '商品编码',
      key: 'distributionSpuCode',
    },
    {
      title: '资料名称',
      key: 'distributionSpuName',
      render: (value: string, record) => {
        return (
          <span>
            {record.distributionType === DistributionTypeEnum.Distribution ? (
              <Tag color="blue">分销</Tag>
            ) : null}
            {value}
          </span>
        );
      },
    },
    {
      title: '店铺商品ID',
      key: 'platformSpuId',
      render: (value: string) => {
        if (isEmpty(value) || value === '-1') {
          return '-';
        }
        return value;
      },
    },
    {
      title: `${isUpdate ? '更新' : '铺货'}结果`,
      key: 'distributionStatus',
      render: (value) => {
        switch (value) {
          case DistributionItemStatus.铺货成功:
            return (
              <Text type="success">
                {isUpdate
                  ? UpdateDistributionItemStatus[value]
                  : DistributionItemStatus[value]}
              </Text>
            );
          case DistributionItemStatus.铺货失败:
            return (
              <Text type="danger">
                {' '}
                {isUpdate
                  ? UpdateDistributionItemStatus[value]
                  : DistributionItemStatus[value]}
              </Text>
            );
          default:
            return <Text>{DistributionItemStatus[value]}</Text>;
        }
      },
    },
    {
      title: '失败原因汇总',
      key: 'failureReason',
      render: (value) => (
        <Text
          ellipsis={{
            tooltip: true,
          }}
        >
          {/* eslint-disable-next-line react/no-danger */}
          <span dangerouslySetInnerHTML={{ __html: value ?? '' }} />
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <>
          <TableOperationGroup
            operationList={[
              {
                key: 'edit',
                label: (
                  /* 点击后，打开该平台铺货资料，本次铺货平台的铺货商品的资料编辑页面 */
                  <Link
                    onClick={() => {
                      if (isGoodsStoreInfoEditPage) {
                        closeExecuteRolloutModal?.();
                      } else {
                        openTab(routerMap.goodsStoreInfoEdit.route, {
                          search: {
                            id: record.distributionSpuId, // 平台铺货资料id
                          },
                          tabSearch: {
                            activeType: rowData.platformType,
                          },
                        });
                      }
                    }}
                  >
                    编辑铺货资料
                  </Link>
                ),
                show:
                  record.distributionStatus ===
                    DistributionItemStatus.铺货失败 &&
                  rowData.distributionSource === DistributionSource.平台资料,
              },
            ]}
          />
        </>
      ),
    },
  ];

  return (
    <Modal
      afterOpenChange={(open) => {
        if (open) {
          run();
        }
      }}
      type="view"
      size="l"
      trigger={triggerRender}
      title="铺货明细"
      footer={false}
    >
      <Spin spinning={loading}>
        <Descriptions items={items} />
        <Tabs
          items={[
            {
              label: `${isUpdate ? '更新失败' : '铺货失败'}(${data?.failCount ?? 0})`,
              key: 'failed',
              children: (
                <Table
                  id="DistributeDetailsFailed"
                  dataSource={data?.failList ?? []}
                  columns={columns}
                />
              ),
            },
            {
              label: `${isUpdate ? '更新成功' : '铺货成功'}(${data?.successCount ?? 0})`,
              key: 'success',
              children: (
                <Table
                  id="DistributeDetailsSuccess"
                  dataSource={data?.successList ?? []}
                  columns={columns}
                />
              ),
            },
          ]}
        />
      </Spin>
    </Modal>
  );
};
