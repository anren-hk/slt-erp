import { StoreInfo } from '@/pages/productListingMgmt/storeInfo/StoreInfo';
import {
  Descriptions,
  Modal,
  Table,
  Tabs,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';

import { type ShopItemOperationRecord } from '@slt/services';
import { PlatformTypeEnum } from '@slt/utils';
import { isNil } from 'lodash-es';

import { useMemo, useState } from 'react';

const { Text, Link } = Typography;

export const SingleResultModal = (props: {
  rowData: ShopItemOperationRecord;
  triggerRender?: React.ReactNode;
}) => {
  const { rowData, triggerRender = <Link>查看明细</Link> } = props;

  const [activeKey, setActiveKey] = useState<string>('failed');

  const items = [
    {
      key: '1',
      label: '操作时间',
      children: rowData?.optTime,
    },
    {
      key: '2',
      label: '操作类型',
      children: '修改规格编码',
    },
    {
      key: '3',
      label: '店铺数量',
      children: rowData?.totalNum,
    },
    {
      key: '4',
      label: '店铺平台',
      children: PlatformTypeEnum[rowData?.platformType],
    },
    {
      key: '5',
      label: '店铺名称',
      children: (
        <StoreInfo
          store={{
            platformLogoUrl: rowData?.infoList[0]?.platformLogoUrl,
            platformName: rowData?.shopName,
          }}
        />
      ),
    },
  ];

  const columns: TableColumnType<ShopItemOperationRecord>[] = useMemo(() => {
    return [
      {
        title: '店铺商品ID',
        key: 'platformItemId',
      },
      {
        title: '店铺商品编码',
        key: 'platformItemNo',
      },
      {
        title: '店铺商品名称',
        key: 'title',
      },
      {
        title: '店铺规格ID',
        key: 'platformSkuId',
      },
      {
        title: `店铺规格名称`,
        key: 'platformSkuName',
      },
      {
        title: '原店铺规格编码',
        key: 'basePlatformSkuNo',
      },
      {
        title: '修改后',
        key: 'updatePlatformSkuNo',
      },
      {
        title: '状态',
        key: 'success',
        render: (value) => (
          <Text className={`${value ? 'text-success' : 'text-error'}`}>
            {value ? '成功' : '失败'}
          </Text>
        ),
      },
      {
        title: '失败原因汇总',
        key: 'failReason',
        hidden: activeKey !== 'failed',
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
    ];
  }, [activeKey]);

  const successList = useMemo(() => {
    return rowData?.infoList.filter((item) => isNil(item?.failReason)) ?? [];
  }, [rowData]);

  const failList = useMemo(() => {
    return rowData?.infoList.filter((item) => !isNil(item?.failReason)) ?? [];
  }, [rowData]);

  return (
    <Modal
      type="view"
      size="xxl"
      trigger={triggerRender}
      title="修改规格编码明细"
      footer={false}
    >
      <Descriptions items={items} />
      <Tabs
        activeKey={activeKey}
        className="w-full"
        onChange={setActiveKey}
        items={[
          {
            label: `修改失败(${rowData?.failNum ?? 0})`,
            key: 'failed',
            children: (
              <Table
                id="DistributeDetailsFailed"
                dataSource={failList}
                columns={columns}
              />
            ),
          },
          {
            label: `修改成功(${rowData?.successNum ?? 0})`,
            key: 'success',
            children: (
              <Table
                id="DistributeDetailsSuccess"
                dataSource={successList}
                columns={columns}
              />
            ),
          },
        ]}
      />
    </Modal>
  );
};
