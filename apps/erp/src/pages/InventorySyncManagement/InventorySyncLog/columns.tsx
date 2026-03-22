import type { TableColumnType } from '@slt/base-ui';
import {
  Flex,
  getDateTimeRanges,
  GoodsImage,
  Tag,
  Typography,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import {
  BusinessTypeOptions,
  dateTypeOptions,
  stockSyncTypeOptions,
  SuccessOrFailOptions,
} from './constants';
import type { QueryFormListItem } from '@slt/biz-ui';
import dayjs from 'dayjs';
import { basicQueryShopList } from '@slt/services';
export const getColumns = (): TableColumnType<CommonRecord>[] => {
  return [
    {
      width: 'action',
      title: '店铺名称',
      dataIndex: 'shopName',
      key: 'shopName',
      render: (value, record) => {
        const { shopLogoUrl } = record;
        return (
          <Flex align="center">
            {shopLogoUrl ? (
              <GoodsImage
                src={shopLogoUrl}
                size="small"
                wrapperClassName="mr-xxs"
              />
            ) : null}
            <Typography.Paragraph className="!mb-0">
              {value}
            </Typography.Paragraph>
          </Flex>
        );
      },
    },
    {
      width: 'remark',
      title: '店铺商品名称',
      dataIndex: 'title',
      key: 'title',
    },
    {
      width: 'action',
      title: '图片',
      dataIndex: 'picUrl',
      key: 'picUrl',
      render: (value, record) => {
        const { picUrl } = record;
        return (
          <Flex align="center">
            {picUrl ? (
              <GoodsImage src={picUrl} size="small" wrapperClassName="mr-xxs" />
            ) : null}
          </Flex>
        );
      },
    },
    {
      width: 'remark',
      title: '店铺商品ID',
      dataIndex: 'platformItemId',
      key: 'platformItemId',
    },
    {
      width: 'remark',
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
    },
    {
      width: 'remark',
      title: '店铺规格编码',
      dataIndex: 'platformSkuNo',
      key: 'platformSkuNo',
    },
    {
      width: 'remark',
      title: '店铺规格',
      dataIndex: 'platformSkuName',
      key: 'platformSkuName',
    },
    {
      width: 'remark',
      title: '业务类型',
      dataIndex: 'syncType',
      key: 'syncType',
      render: (syncType) => {
        return (
          <Typography.Text>
            {syncType >= 0
              ? BusinessTypeOptions?.find((el) => el?.value === syncType)?.key
              : '-'}
          </Typography.Text>
        );
      },
    },
    {
      width: 'remark',
      title: '同步库存数',
      dataIndex: 'stockSyncNum',
      key: 'stockSyncNum',
    },
    {
      width: 'remark',
      title: '同步结果',
      dataIndex: 'syncResult',
      key: 'syncResult',
      render: (value, record) => {
        return (
          <Tag color={value === 1 ? 'green' : 'red'}>
            {value === 1 ? '成功' : '失败'}
          </Tag>
        );
      },
    },
    {
      width: 'remark',
      title: '失败原因',
      dataIndex: 'failReason',
      key: 'failReason',
    },
    {
      width: 'remark',
      title: '操作人',
      dataIndex: 'modifiedUserName',
      key: 'modifiedUserName',
    },
    {
      width: 'time',
      title: '同步时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      width: 'remark',
      title: '商品编码',
      dataIndex: 'goodsSpuNo',
      key: 'goodsSpuNo',
    },
    {
      width: 'remark',
      title: '规格编码',
      dataIndex: 'goodsSkuNo',
      key: 'goodsSkuNo',
    },
    {
      width: 'remark',
      title: '规格',
      dataIndex: 'goodsSkuName',
      key: 'goodsSkuName',
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'collection',
      formItemProps: {
        label: '日期类型',
        name: '',
      },
      fieldProps: {
        nameOptions: dateTypeOptions?.map((item) => {
          return {
            type: 'rangePicker',
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              fieldNames: {
                start: 'startTime',
                end: 'endTime',
              },
              showTime: {
                defaultValue: [
                  dayjs('00:00:00', 'HH:mm:ss'),
                  dayjs('23:59:59', 'HH:mm:ss'),
                ],
              },
              minDate: dayjs('1990'),
              presets: getDateTimeRanges(),
              allowEmpty: [true, true],
            },
          };
        }),
      },
    },
    {
      type: 'apiSelect',
      key: 'shopId',
      formItemProps: {
        label: '店铺',
        name: 'shopId',
      },
      fieldProps: {
        request: basicQueryShopList,
        fieldNames: {
          label: 'shopName',
          value: 'id',
          searchKey: 'shopName',
        },
        params: {
          shopType: 1,
          enable: 1,
          permission: false,
        },
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺规格编码',
        name: 'platformSkuNo',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺商品编码',
        name: 'platformItemNo',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺商品ID',
        name: 'platformItemId',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺规格ID',
        name: 'platformSkuId',
      },
    },
    {
      type: 'localSearchSelect',
      key: 'syncType',
      formItemProps: {
        label: '业务类型',
        name: 'syncType',
      },
      fieldProps: {
        options: BusinessTypeOptions,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'syncWay',
      formItemProps: {
        label: '同步方式',
        name: 'syncWay',
      },
      fieldProps: {
        options: stockSyncTypeOptions,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'syncResult',
      formItemProps: {
        label: '同步结果',
        name: 'syncResult',
      },
      fieldProps: {
        options: SuccessOrFailOptions,
      },
    },
  ];
};
