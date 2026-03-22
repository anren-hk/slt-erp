import {
  ColumnWidth,
  getDateTimeRanges,
  Select,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { enumTransformArray } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryShopList,
  platformTypeManagementList,
  type ProductDistributionOperateRecordResponseVO,
} from '@slt/services';
import { DistributionOperationType, DistributionStatus } from '@slt/utils';
import dayjs from 'dayjs';
import { StoreInfo } from '../storeInfo/StoreInfo';
import {
  DistributeDetailsModal,
  DistributionSource,
} from './DistributeDetailsModal';
import { disabled31DaysDate } from '../utils';

const { Text } = Typography;

export const useSearchColumns = ({ form }) => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'apiSelect',
      formItemProps: {
        label: '铺货平台',
        name: 'platformType',
      },
      fieldProps: {
        request: platformTypeManagementList,
        searchKey: 'platformName',
        fieldNames: {
          label: 'platformName',
          value: 'platformType',
        },
        customizeOptions: (list: any[]) => {
          return list.map((item) => {
            return (
              <Select.Option key={item.platformType} value={item.platformType}>
                <StoreInfo store={item} />
              </Select.Option>
            );
          });
        },
        onChange: () => {
          form.setFieldsValue({ shopId: undefined });
        },
      },
    },
    {
      type: 'shopSelect',
      fieldProps: {
        request: basicQueryShopList,
        searchKey: 'shopName',
        manual: true,
        dependenceFields: ['platformType'], // 依赖平台类型，平台类型有值才会请求
        fieldNames: {
          label: 'shopName',
          value: 'id',
        },
      },
      formItemProps: {
        label: '铺货店铺',
        name: 'shopId',
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: enumTransformArray(DistributionStatus),
      },
      formItemProps: {
        label: '铺货状态',
        name: 'distributionStatus',
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: enumTransformArray(DistributionSource),
      },
      formItemProps: {
        label: '铺货途径',
        name: 'distributionSource',
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '商品编码',
        name: 'distributionSpuCodeList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '资料名称',
        name: 'distributionSpuName',
      },
    },
    {
      type: 'rangePicker',
      fieldProps: {
        allowClear: true,
        // 去除超过30天的日期
        presets: getDateTimeRanges()?.slice(0, -1),
        disabledDate: disabled31DaysDate,
        fieldNames: {
          start: 'distributionStartTime',
          end: 'distributionEndTime',
        },
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
      formItemProps: {
        label: '铺货时间',
        name: 'distributeTime',
        initialValue: [
          dayjs().startOf('day').subtract(30, 'd'),
          dayjs().endOf('day'),
        ],
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: enumTransformArray(DistributionOperationType),
      },
      formItemProps: {
        label: '铺货类型',
        name: 'rolloutOptType',
      },
    },
  ];

  return searchColumns;
};

export const tableColumns: TableColumnType<ProductDistributionOperateRecordResponseVO>[] =
  [
    {
      title: '铺货时间',
      key: 'distributionTime',
      width: ColumnWidth.Time,
    },
    {
      title: '铺货类型',
      key: 'rolloutOptType',
      render: (value: number) => {
        return DistributionOperationType[value];
      },
    },
    {
      title: '铺货平台',
      key: 'platformName',
    },
    {
      title: '铺货店铺',
      key: 'shopName',
    },
    {
      title: '铺货状态',
      key: 'distributionStatus',
      render: (value: number) => {
        switch (value) {
          case DistributionStatus.铺货中:
            return <Text type="warning">{DistributionStatus[value]}</Text>;
          case DistributionStatus.全部失败:
            return <Text type="danger">{DistributionStatus[value]}</Text>;
          default:
            return <Text type="success">{DistributionStatus[value]}</Text>;
        }
      },
    },
    {
      title: '铺货途径',
      key: 'distributionSource',
      render: (value: number) => {
        return DistributionSource[value];
      },
    },
    {
      title: '铺货商品数',
      key: 'totalProducts',
    },
    {
      title: '成功数量',
      key: 'successfulCount',
      render: (value: number, record) =>
        record.distributionStatus === 1 ? (
          '-'
        ) : (
          <Text type="success">{value}</Text>
        ),
    },
    {
      title: '失败数量',
      key: 'failedCount',
      render: (value: number, record) =>
        record.distributionStatus === 1 ? (
          '-'
        ) : (
          <Text type="danger">{value}</Text>
        ),
    },
    {
      title: '操作人',
      key: 'createUserName',
    },
    {
      title: '操作',
      key: 'actions',
      render: (v, record) => {
        if (record.distributionStatus === DistributionStatus.铺货中) {
          return null;
        }
        return <DistributeDetailsModal rowData={record} />;
      },
    },
  ];
