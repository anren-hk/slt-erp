import {
  DeliveryMethodEnum,
  deliveryMethodOptions,
} from '@/pages/order/orderManagement/constants';
import type { EditableTableProps } from '@slt/base-ui';
import { ColumnWidth, Flex, GoodsImage, Typography } from '@slt/base-ui';
import { numberUpperLowerCaseRegexp } from '@slt/base-utils';
import {
  tmsUserLogisticsSelectList,
  type SaleOrderDeliveryPageDTO,
} from '@slt/services';

export const getColumns = (props: {
  handleDelete: (id: string) => void;
}): EditableTableProps<SaleOrderDeliveryPageDTO>['columns'] => {
  const { handleDelete } = props;

  return [
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      dataIndex: 'id',
      key: 'id',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      dataIndex: 'extOriginalId',
      key: 'extOriginalId',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
      editable: false,
      render: (record) => {
        const { shopName, shopLogoUrl } = record || {};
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
              {shopName}
            </Typography.Paragraph>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '配送方式',
      dataIndex: 'deliveryMethod',
      key: 'deliveryMethod',
      valueType: 'localSearchSelect',
      fieldProps: {
        options: deliveryMethodOptions,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
        allowClear: true,
        style: { width: '100px' },
      },
      formItemProps: {
        name: 'deliveryMethod',
        rules: [{ required: true, message: '请选择配送方式' }],
      },
    },
    {
      width: ColumnWidth.Action,
      title: '物流公司',
      dataIndex: 'logisticsInfo',
      key: 'logisticsInfo',
      valueType: 'apiSelect',
      fieldProps: {
        request: tmsUserLogisticsSelectList,
        fieldNames: {
          label: 'key',
          value: 'value',
        },
        allowClear: true,
        labelInValue: true,
        style: { width: '180px' },
      },
      formItemProps: {
        name: 'logisticsInfo',
        rulesWithRecord: (record) => {
          const { deliveryMethod } = record;
          return [
            {
              required: deliveryMethod === DeliveryMethodEnum.物流,
              message: '请选择物流公司',
            },
          ];
        },
      },
    },
    {
      width: ColumnWidth.Action,
      title: '物流单号',
      dataIndex: 'logisticsNo',
      key: 'logisticsNo',
      valueType: 'input',
      fieldProps: {
        style: { width: '180px' },
      },
      formItemProps: {
        name: 'logisticsNo',
        rulesWithRecord: (record) => {
          const { deliveryMethod } = record;
          return [
            {
              required: deliveryMethod === DeliveryMethodEnum.物流,
              message: '请输入物流单号',
            },
            {
              pattern: numberUpperLowerCaseRegexp,
              message: '请输入正确格式的物流单号',
            },
          ];
        },
      },
    },
    {
      fixed: 'right',
      width: ColumnWidth.Checkbox,
      title: '操作',
      key: 'actions',
      render: (record) => {
        return (
          <Typography.Link onClick={() => handleDelete(record?.id)}>
            删除
          </Typography.Link>
        );
      },
    },
  ];
};
