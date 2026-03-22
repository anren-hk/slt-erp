import type { TableColumnType } from '@slt/base-ui';
import {
  Checkbox,
  ColumnWidth,
  CustomCollapse,
  Form,
  getDateTimeRanges,
  GoodsImage,
  Space,
  TypographyV2,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryPlatformMapping,
  cloudWarehouseDockingOwnerSelectInput,
  type MallOrderListPageResult,
} from '@slt/services';
import dayjs from 'dayjs';
import {
  dateTypeOptions,
  payStatusOptions,
  shopeCodeOptions,
  shopIdOptions,
  transferStatusOptions,
  transferTypeOptions,
} from '../constants';
import { srcChannelListOptions, tradeStatusOptions } from '../../constants';
import { PlatformShopTreeSelect } from '@/components/biz';

export const getColumns = (): TableColumnType<MallOrderListPageResult>[] => {
  return [
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      render: (value) => {
        return <TypographyV2.Text copyable>{value}</TypographyV2.Text>;
      },
      batchCopy: true,
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '原始订单号',
      dataIndex: 'sourceExtOriginalId',
      key: 'sourceExtOriginalId',
      sort: true,
      render: (value) => {
        return <TypographyV2.Text copyable>{value}</TypographyV2.Text>;
      },
      batchCopy: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '平台类型',
      dataIndex: 'platformTypeCaption',
      key: 'platformTypeCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
      sort: true,
      render: (text, record) => {
        const { shopLogoUrl } = record;
        return (
          <Space>
            {shopLogoUrl ? <GoodsImage size="small" src={shopLogoUrl} /> : null}
            {text}
          </Space>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '货主',
      dataIndex: 'ownerWarehouseName',
      key: 'ownerWarehouseName',
    },
    {
      width: ColumnWidth.Action,
      title: '买家账号',
      dataIndex: 'buyerNick',
      key: 'buyerNick',
      sort: true,
      render: (text, record) => {
        const { platformContactLogUrl } = record;
        return (
          <Space>
            {platformContactLogUrl ? (
              <GoodsImage size="small" src={platformContactLogUrl} />
            ) : null}
            {text}
          </Space>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易状态',
      dataIndex: 'tradeStatusCaption',
      key: 'tradeStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '买家留言',
      dataIndex: 'buyerWords',
      key: 'buyerWords',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '卖家备注',
      dataIndex: 'sellerWords',
      key: 'sellerWords',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '买家指定物流',
      dataIndex: 'designatedLogisticsName',
      key: 'designatedLogisticsName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '买家实付',
      dataIndex: 'payAmount',
      key: 'payAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '商家实收',
      dataIndex: 'sellerActualReceiveAmount',
      key: 'sellerActualReceiveAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '运费收入',
      dataIndex: 'postAmount',
      key: 'postAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '店铺优惠',
      dataIndex: 'shopDiscountAmount',
      key: 'shopDiscountAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '平台优惠',
      dataIndex: 'platformDiscountAmount',
      key: 'platformDiscountAmount',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '转单状态',
      dataIndex: 'transferStatusCaption',
      key: 'transferStatusCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '转单方式',
      dataIndex: 'transferTypeCaption',
      key: 'transferTypeCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '订单来源',
      dataIndex: 'srcChannelCaption',
      key: 'srcChannelCaption',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '付款状态',
      dataIndex: 'payStatusCaption',
      key: 'payStatusCaption',
      sort: true,
    },
    {
      width: 'time',
      title: '下单时间',
      dataIndex: 'orderCreateTime',
      key: 'orderCreateTime',
      sort: true,
    },
    {
      width: 'time',
      title: '付款时间',
      dataIndex: 'payTime',
      key: 'payTime',
      sort: true,
    },
    {
      width: 'time',
      title: '发货时间',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      sort: true,
    },
    {
      width: 'time',
      title: '更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
      sort: true,
    },
    {
      width: 'time',
      title: '交易成功时间',
      dataIndex: 'tradeCompleteTime',
      key: 'tradeCompleteTime',
      sort: true,
    },
  ];
};

export const getSearchColumns = (props: {
  selectedTradeStatusList?: number[];
}): QueryFormListItem[] => {
  const { selectedTradeStatusList } = props;
  return [
    {
      type: 'collection',
      formItemProps: {
        label: '日期类型',
        name: '',
      },
      fieldProps: {
        isRetainLastValue: true,
        nameOptions: dateTypeOptions?.map((item) => {
          return {
            type: 'rangePicker',
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              fieldNames: {
                start: `${item.value}Start`,
                end: `${item.value}End`,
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
      type: 'batchInput',
      formItemProps: {
        label: '线上交易单号',
        name: 'extOriginalIdList',
      },
      fieldProps: {
        placeholder: '请输入线上交易单号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '原始订单号',
        name: 'sourceExtOriginalIdList',
      },
      fieldProps: {
        placeholder: '请输入原始订单号',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'collection',
      fieldProps: {
        nameOptions: shopeCodeOptions?.map((item) => {
          return {
            type: 'batchInput',
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              placeholder: `请输入${item.key}`,
              allowClear: true,
              showConfig: false,
            },
          };
        }),
      },
    },
    {
      type: 'collection',
      fieldProps: {
        nameOptions: shopIdOptions?.map((item) => {
          return {
            type: 'batchInput',
            formItemProps: {
              label: item.key,
              name: item.value,
            },
            fieldProps: {
              placeholder: `请输入${item.key}`,
              allowClear: true,
              showConfig: false,
            },
          };
        }),
      },
    },
    {
      key: 'tradeStatusList',
      renderFormItem: () => {
        return (
          <CustomCollapse title="线上交易状态">
            <Form.Item
              label=""
              name="tradeStatusList"
              style={{ marginBottom: 8 }}
              wrapperCol={{ span: 24 }}
            >
              <Checkbox.Group className="w-full flex-col gap-xxs">
                {tradeStatusOptions.map((r) => {
                  const isSelected = selectedTradeStatusList?.includes(r.value);
                  return (
                    <Checkbox
                      key={r.value}
                      value={r.value}
                      className={`px-xxs ${isSelected ? 'bg-primary-bg' : ''}`}
                    >
                      {r.label}
                    </Checkbox>
                  );
                })}
              </Checkbox.Group>
            </Form.Item>
          </CustomCollapse>
        );
      },
    },
    {
      key: 'shopIdList',
      formItemProps: {
        label: '店铺',
        name: 'shopIdList',
      },
      renderFormItem: () => {
        return <PlatformShopTreeSelect />;
      },
    },
    {
      type: 'apiSelect',
      key: 'platformTypeList',
      formItemProps: {
        label: '平台类型',
        name: 'platformTypeList',
      },
      fieldProps: {
        request: basicQueryPlatformMapping,
        fieldNames: {
          label: 'desc',
          value: 'value',
        },
        mode: 'multiple',
      },
    },
    {
      type: 'localSearchSelect',
      key: 'transferStatus',
      formItemProps: {
        label: '转单状态',
        name: 'transferStatus',
      },
      fieldProps: {
        options: transferStatusOptions,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'transferType',
      formItemProps: {
        label: '转单方式',
        name: 'transferType',
      },
      fieldProps: {
        options: transferTypeOptions,
      },
    },
    {
      type: 'localSearchSelect',
      key: 'srcChannelList',
      formItemProps: {
        label: '订单来源',
        name: 'srcChannelList',
      },
      fieldProps: {
        options: srcChannelListOptions,
        mode: 'multiple',
      },
    },
    {
      type: 'localSearchSelect',
      key: 'payStatus',
      formItemProps: {
        label: '付款状态',
        name: 'payStatus',
      },
      fieldProps: {
        options: payStatusOptions,
      },
    },
    {
      type: 'apiSelect',
      key: 'ownerWarehouseDockingIdList',
      formItemProps: {
        label: '货主',
        name: 'ownerWarehouseDockingIdList',
      },
      fieldProps: {
        request: cloudWarehouseDockingOwnerSelectInput,
        mode: 'multiple',
      },
    },
  ];
};

export const summaryData = [
  {
    key: 'payAmount',
    needDecimals: 2,
  },
  {
    key: 'sellerActualReceiveAmount',
    needDecimals: 2,
  },
  {
    key: 'postAmount',
    needDecimals: 2,
  },
  {
    key: 'shopDiscountAmount',
    needDecimals: 2,
  },
  {
    key: 'platformDiscountAmount',
    needDecimals: 2,
  },
];
