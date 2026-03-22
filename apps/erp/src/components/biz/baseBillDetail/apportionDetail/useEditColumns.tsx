import type { ShopListDTO } from '@/hooks/useShopList';
import {
  Flex,
  GoodsImage,
  SysTooltip,
  Typography,
  type EditableTableProps,
} from '@slt/base-ui';
import {
  type ContrastRecordRespVO,
  type ExpenseAndOtherIncomeBillDetailListParams,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { ApportionAmountModal } from '../components/apportionAmountModal/ApportionAmountModal';
import { useMemo } from 'react';

export const useEditColumns = (props: {
  isShop?: boolean;
  isView: boolean;
  detailList: ExpenseAndOtherIncomeBillDetailListParams[];
  editTableValue?: (ContrastRecordRespVO | ShopListDTO)[];
  editTableOnChange?:
    | ((value: ContrastRecordRespVO[]) => void)
    | ((value: ShopListDTO[]) => void);
}) => {
  const {
    isShop = false,
    isView,
    detailList,
    editTableValue,
    editTableOnChange,
  } = props;

  const inputCanEdit = useMemo(
    () => detailList.filter((item) => item.account?.value).length <= 1,
    [detailList],
  );

  const shopColumns: EditableTableProps<ShopListDTO>['columns'] = [
    {
      title: '店铺名称',
      key: 'shopName',
      editable: false,
      formItemProps: {
        rules: [{ required: true }],
      },
    },
    {
      title: '平台类型',
      dataIndex: 'platformLogoUrl',
      key: 'platformLogoUrl',
      render: (record) => {
        const { platformTypeDesc, platformLogoUrl } = record || {};
        if (!platformTypeDesc) {
          return PLACEHOLDER;
        }
        return (
          <Flex align="center">
            <GoodsImage size="small" src={platformLogoUrl} />
            <span className="ml-xxs">{platformTypeDesc}</span>
          </Flex>
        );
      },
      editable: false,
    },
    {
      width: 200,
      title: '分摊金额',
      key: 'apportionAmount',
      valueType: 'inputNumber',
      editable: true,
      fieldProps: {
        precision: 2,
        stringMode: true,
        disabled: isView,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入分摊金额' }],
        validateTrigger: ['onChange', 'onBlur'],
      },
      renderFormItem: inputCanEdit
        ? undefined
        : (props) => {
            return (
              <ApportionAmountModal
                currentEditRecord={props}
                detailList={detailList}
                isView={isView}
                isShop={isShop}
                editTableValue={editTableValue}
                editTableOnChange={editTableOnChange}
              />
            );
          },
    },
    {
      title: '店铺简称',
      key: 'shortName',
      editable: false,
    },
    {
      title: '平台店铺名称',
      key: 'extShopName',
      editable: false,
    },
    {
      width: 'billNo',
      title: '平台店铺账号/ID',
      key: 'extShopId',
      editable: false,
    },
    {
      title: '状态',
      key: 'enable',
      render: (record) => {
        const { enable } = record || {};
        if (isNil(enable)) {
          return PLACEHOLDER;
        }
        return enable === 1 ? (
          <Typography.Text>启用</Typography.Text>
        ) : (
          <Typography.Text>停用</Typography.Text>
        );
      },
      editable: false,
    },
  ];
  const billColumns: EditableTableProps<ContrastRecordRespVO>['columns'] = [
    {
      width: 'billNo',
      title: '单据编号',
      key: 'billNo',
      editable: false,
      ellipsis: true,
      batchCopy: true,
      rowCopy: true,
    },
    {
      title: '单据类型',
      key: 'billTypeName',
      editable: false,
    },
    {
      width: 'time',
      title: '单据日期',
      key: 'billDateTime',
      editable: false,
    },
    {
      width: 200,
      title: '店铺',
      key: 'shopName',
      editable: false,
    },
    {
      width: 'billNo',
      title: '原始订单号',
      key: 'resourcePlatformBillNo',
      editable: false,
      batchCopy: true,
      rowCopy: true,
    },
    {
      width: 200,
      title: '单据金额',
      key: 'receivableAmount',
      editable: false,
      render: (record) => {
        if (!record) {
          return PLACEHOLDER;
        }
        if (typeof record === 'string') {
          // 去除字符串中的'-'
          return (record as string).replace(/-/g, '');
        }

        const { receivableAmount } = record;
        return String(receivableAmount).replace(/-/g, '');
      },
      titleRender: (text) => (
        <SysTooltip title="单据金额=商品总价+运费收入">
          <Typography.Text>{text}</Typography.Text>
        </SysTooltip>
      ),
    },
    {
      width: 200,
      title: '分摊金额',
      valueType: 'inputNumber',
      key: 'apportionAmount',
      editable: true,
      fieldProps: {
        precision: 2,
        stringMode: true,
        disabled: isView,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入分摊金额' }],
        validateTrigger: ['onChange', 'onBlur'],
      },
      renderFormItem: inputCanEdit
        ? undefined
        : (props) => {
            return (
              <ApportionAmountModal
                currentEditRecord={props}
                detailList={detailList}
                isView={isView}
                isShop={isShop}
                editTableValue={editTableValue}
                editTableOnChange={editTableOnChange}
              />
            );
          },
    },
    {
      width: 'billNo',
      title: '内部订单号',
      key: 'resourceBillNo',
      editable: false,
      batchCopy: true,
      rowCopy: true,
    },
    {
      width: 'billNo',
      title: '线上交易单号',
      key: 'resourceOnlineBillNo',
      editable: false,
      batchCopy: true,
      rowCopy: true,
    },
    {
      width: 200,
      title: '业务员',
      key: 'salesManName',
      editable: false,
    },
    {
      width: 200,
      title: '部门',
      key: 'departmentName',
      editable: false,
    },
    {
      width: 200,
      title: '单据备注',
      key: 'remark',
      ellipsis: true,
      editable: false,
    },
    {
      title: '业务类型',
      key: 'businessName',
      editable: false,
    },
  ];

  return { shopColumns, billColumns };
};
