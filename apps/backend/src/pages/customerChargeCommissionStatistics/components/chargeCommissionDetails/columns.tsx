import {
  type TableColumnType,
  Image,
  Flex,
  type StrOption,
  TypographyV2,
} from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  iacTenantQueryName,
  type OmsCommissionDrawDetailListPageDTO,
} from '@slt/services';
import { BasicOrderStatus, enumToOptions } from '@slt/utils';
import type { ShopOption } from './ChargeCommissionDetails.types';

export const getColumns = () => {
  const columns: TableColumnType<OmsCommissionDrawDetailListPageDTO>[] = [
    {
      key: 'tenantName',
      title: '客户名称',
    },
    {
      key: 'loginName',
      title: '账号名',
    },
    {
      key: 'tenantId',
      title: '租户id',
    },
    {
      key: 'sourceExtOriginalId',
      title: '原始订单号',
      batchCopy: true,
      render: (value) => {
        return (
          <TypographyV2.Text copyable className="!mb-0">
            {value}
          </TypographyV2.Text>
        );
      },
    },
    {
      key: 'saleOrderId',
      title: '内部订单号',
      batchCopy: true,
      render: (value) => {
        return (
          <TypographyV2.Text copyable className="!mb-0">
            {value}
          </TypographyV2.Text>
        );
      },
    },
    {
      key: 'extOriginalId',
      title: '线上交易单号',
      batchCopy: true,
      render: (value) => {
        return (
          <TypographyV2.Text copyable className="!mb-0">
            {value}
          </TypographyV2.Text>
        );
      },
    },
    {
      key: 'shopName',
      title: '店铺',
      width: 170,
      render: (_, record) => {
        const { shopLogoUrl = '', shopName = '' } = record;
        return (
          <Flex align="center" gap={4}>
            {shopLogoUrl ? (
              <Image preview={false} src={shopLogoUrl} width={24} height={24} />
            ) : null}
            <span className="w-[calc(100%-28px)]">{shopName}</span>
          </Flex>
        );
      },
    },
    {
      key: 'gmtCreate',
      title: '创建时间',
      width: 'time',
    },
    {
      key: 'orderCreateTime',
      title: '下单时间',
      width: 'time',
    },
    {
      key: 'payTime',
      title: '付款时间',
      width: 'time',
    },
    {
      key: 'deliveryTime',
      title: '发货时间',
      width: 'time',
    },
    {
      key: 'businessType',
      title: '订单类型',
    },
    {
      key: 'orderStatus',
      title: '订单状态',
    },
    {
      key: 'commissionDrawBizType',
      title: '抽佣规则',
    },
    {
      key: 'displayPurchaseAmount',
      title: '分销采购金额',
    },
    {
      key: 'displayCommissionDrawDisPoints',
      title: '分销业务抽佣扣点(%)',
      width: 140,
    },
    {
      key: 'displayCommissionDrawDisAmount',
      title: '分销抽佣金额',
      tooltips:
        '分销/代销订单进入书链通系统时，按我实付的供应商的采购金额（商品总价+运费成本）*分销业务抽佣扣点计算抽佣金额',
      width: 120,
    },
    {
      key: 'displayDisAmount',
      title: '供销结算金额',
    },
    {
      key: 'displayCommissionDrawSupplierPoints',
      title: '供销业务抽佣扣点(%)',
      width: 140,
    },
    {
      key: 'displayCommissionDrawSupplierAmount',
      title: '供销抽佣金额',
      tooltips:
        '供销/代销订单进入书链通系统时，按分销商实付给我的结算金额（商品总价+运费收入）*供销业务抽佣扣点计算抽佣金额',
      width: 120,
    },
    {
      key: 'displaySaleAmount',
      title: '自营销售金额',
    },
    {
      key: 'displayCommissionDrawSelfPoints',
      title: '自营业务抽佣扣点(%)',
      width: 140,
    },
    {
      key: 'displayCommissionDrawSelfAmount',
      title: '自营抽佣金额',
      tooltips:
        '自营/分销订单进入书链通系统时，按C端客户实付的销售金额（商品总价+运费收入）*自营业务抽佣扣点计算抽佣金额',
      width: 120,
    },
    {
      key: 'commissionDrawAmount',
      title: '合计抽佣金额',
      tooltips: '合计抽佣金额=分销抽佣金额+供销抽佣金额+自营抽佣金额',
      width: 120,
    },
  ];
  return columns;
};

export const getSearchColumns = ({
  shopList,
  handleTenantChange,
}: {
  shopList: ShopOption[];
  handleTenantChange: (value?: StrOption) => Promise<void>;
}) => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'apiSelect',
      key: 'customer',
      formItemProps: {
        name: 'customer',
        label: '客户',
      },
      fieldProps: {
        labelInValue: true,
        request: iacTenantQueryName,
        onChange: handleTenantChange,
      },
    },
    {
      type: 'input',
      key: 'loginName',
      formItemProps: {
        name: 'loginName',
        label: '账户名',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },

    {
      type: 'select',
      key: 'businessTypeList',
      formItemProps: {
        name: 'businessTypeList',
        label: '订单类型',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: [
          { label: '自营订单', value: 1 },
          { label: '分销订单', value: 2 },
          { label: '代销订单', value: 3 },
          { label: '供销订单', value: 4 },
        ],
      },
    },
    {
      type: 'collection',
      fieldProps: {
        initialName: 'createTime',
        labelSelectName: 'commissionDetailsTime',
        nameOptions: [
          {
            type: 'rangePicker',
            formItemProps: {
              name: 'deliveryTime',
              label: '发货时间',
            },
            fieldProps: {
              needMinDate: true,
              format: defaultDateFormat.day,
              fieldNames: {
                start: 'deliveryTimeStart',
                end: 'deliveryTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              name: 'createTime',
              label: '创建时间',
            },
            fieldProps: {
              needMinDate: true,
              format: defaultDateFormat.day,
              fieldNames: {
                start: 'createTimeStart',
                end: 'createTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              name: 'orderCreateTime',
              label: '下单时间',
            },
            fieldProps: {
              needMinDate: true,
              format: defaultDateFormat.day,
              fieldNames: {
                start: 'orderCreateTimeStart',
                end: 'orderCreateTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'rangePicker',
            formItemProps: {
              name: 'payTime',
              label: '付款时间',
            },
            fieldProps: {
              needMinDate: true,
              format: defaultDateFormat.day,
              fieldNames: {
                start: 'payTimeStart',
                end: 'payTimeEnd',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
        ],
      },
    },
    {
      type: 'collection',
      fieldProps: {
        nameOptions: [
          {
            type: 'batchInput',
            formItemProps: {
              name: 'sourceExtOriginalIdList',
              label: '原始订单号',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              name: 'saleOrderIdList',
              label: '内部订单号',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
          {
            type: 'batchInput',
            formItemProps: {
              name: 'extOriginalIdList',
              label: '线上交易单号',
            },
            fieldProps: {
              placeholder: '请输入',
              allowClear: true,
              showConfig: false,
            },
          },
        ],
      },
    },
    {
      type: 'select',
      key: 'orderStatusList',
      formItemProps: {
        name: 'orderStatusList',
        label: '订单状态',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: enumToOptions(BasicOrderStatus, [BasicOrderStatus['已取消']]),
      },
    },
    {
      type: 'select',
      key: 'shopIdList',
      formItemProps: {
        name: 'shopIdList',
        label: '店铺',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: shopList,
        optionRender: (option: { data: ShopOption }) => (
          <Flex align="center" gap={4}>
            {option?.data?.logoUrl ? (
              <Flex className="flex-none">
                <Image
                  preview={false}
                  src={option.data.logoUrl}
                  className="flex rounded-full object-cover"
                  width={16}
                  height={16}
                />
              </Flex>
            ) : null}
            {option?.data?.label || ''}
          </Flex>
        ),
      },
    },
    {
      type: 'input',
      key: 'tenantId',
      formItemProps: {
        name: 'tenantId',
        label: '租户id',
      },
      fieldProps: {
        placeholder: '请输入',
      },
    },
  ];
  return searchColumns;
};
