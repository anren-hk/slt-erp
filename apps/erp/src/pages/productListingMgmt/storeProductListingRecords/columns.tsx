import {
  ColumnWidth,
  getDateTimeRanges,
  Select,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { enumTransformArray } from '@slt/base-utils';
import { type QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryShopList,
  platformTypeManagementList,
  type PlatformItemListingOperateRecordResponseVO,
} from '@slt/services';
import { enumToOptions, ListingStatus } from '@slt/utils';
import dayjs from 'dayjs';
import { StoreInfo } from '../storeInfo/StoreInfo';
import { ListingDetailsModal, OperationType } from './ListingDetailsModal';
import { isNil } from 'lodash-es';
import { disabled31DaysDate } from '../utils';
import {
  editSpecCodeColumns,
  getDefaultColumns,
} from './listingDetailsColumns';

const { Text } = Typography;

export const useSearchColumns = ({ form }) => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'apiSelect',
      formItemProps: {
        label: '操作平台',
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
        label: '操作店铺',
        name: 'shopId',
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: enumTransformArray(ListingStatus).filter((option) => {
          const unavailableStatuses = [
            ListingStatus.上架中,
            ListingStatus.下架中,
          ];
          return !unavailableStatuses.includes(option.value);
        }),
      },
      formItemProps: {
        label: '状态',
        name: 'operateStatusList',
      },
    },
    {
      type: 'select',
      fieldProps: {
        options: enumToOptions(OperationType),
      },
      formItemProps: {
        label: '操作类型',
        name: 'operateType',
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '店铺商品编码',
        name: 'platformItemNoList',
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '本地商品编码',
        name: 'goodsNoList',
      },
    },
    {
      type: 'rangePicker',
      fieldProps: {
        needMinDate: true,
        allowClear: true,
        // 去除超过30天的日期
        presets: getDateTimeRanges()?.slice(0, -1),
        disabledDate: disabled31DaysDate,
        fieldNames: {
          start: 'operateTimeStart',
          end: 'operateTimeEnd',
        },
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
      formItemProps: {
        label: '操作时间',
        name: 'operateTime',
        initialValue: [
          dayjs().startOf('day').subtract(30, 'd'),
          dayjs().endOf('day'),
        ],
      },
    },
  ];
  return searchColumns;
};

export const tableColumns: TableColumnType<PlatformItemListingOperateRecordResponseVO>[] =
  [
    {
      title: '操作时间',
      key: 'operationTime',
      width: ColumnWidth.Time,
    },
    {
      title: '操作类型',
      key: 'operationType',
      render: (value: number) => {
        return !isNil(value) ? OperationType[value] : null;
      },
    },
    {
      title: '操作平台',
      key: 'platformName',
    },
    {
      title: '操作店铺',
      key: 'shopName',
    },
    {
      title: '状态',
      key: 'operationStatus',
      render: (value: number) => {
        switch (value) {
          case ListingStatus.上架中:
          case ListingStatus.下架中:
            return <Text type="warning">处理中</Text>;
          case ListingStatus.全部失败:
            return <Text type="danger">{ListingStatus[value]}</Text>;
          default:
            return <Text type="success">{ListingStatus[value]}</Text>;
        }
      },
    },
    {
      title: '操作数量',
      key: 'totalGoodsCount',
    },
    {
      title: '成功数量',
      key: 'successCount',
      render: (value: number, record) =>
        [ListingStatus.上架中, ListingStatus.下架中].includes(
          record.operationStatus,
        ) ? (
          '-'
        ) : (
          <Text type="success">{value}</Text>
        ),
    },
    {
      title: '失败数量',
      key: 'failureCount',
      render: (value: number, record) =>
        [ListingStatus.上架中, ListingStatus.下架中].includes(
          record.operationStatus,
        ) ? (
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
        return [ListingStatus.上架中, ListingStatus.下架中].includes(
          record.operationStatus,
        ) ? null : (
          <ListingDetailsModal
            rowData={record}
            modalTitle={
              record.operationType === OperationType.修改规格编码
                ? '修改规格编码明细'
                : '店铺商品上/下架明细'
            }
            tableColumns={
              record.operationType === OperationType.修改规格编码
                ? editSpecCodeColumns
                : getDefaultColumns(record?.operationType)
            }
          />
        );
      },
    },
  ];
