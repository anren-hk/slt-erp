import {
  ApiSelect,
  Modal,
  type DefaultOptionType,
  type FormInstance,
  type IOption,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import { basicMerchantBaseInfoSelectInput } from '@slt/services';
import { MerchantType } from '@slt/utils';
import { useCallback } from 'react';
import type { BaseBillFormValues } from '../../BaseBillDetail.types';
import { ExpensePurposeType } from '@/constants/billTypeAndBusinessTypeOptions';

type CustomerOptionExtra = { merchantType?: MerchantType };

type SelectChangeConfirmProps = {
  form: FormInstance<BaseBillFormValues>;
  isView: boolean;
  expensePurpose?: ExpensePurposeType;
  value?: IOption;
  onChange?: (value: IOption | null) => void;
  setCustomerType: React.Dispatch<
    React.SetStateAction<MerchantType | undefined>
  >;
  setHasClearApportionDetail: React.Dispatch<React.SetStateAction<boolean>>;
};

export const CustomerSelectConfirm = (props: SelectChangeConfirmProps) => {
  const {
    form,
    isView,
    expensePurpose,
    value,
    onChange,
    setCustomerType,
    setHasClearApportionDetail,
  } = props;

  const handleChangeApportionDetailByExpenseSheet = useCallback(
    (hasReset: boolean, selectValue: IOption, merchantType?: MerchantType) => {
      if (
        expensePurpose === ExpensePurposeType['采购费用'] ||
        expensePurpose === ExpensePurposeType['库存费用']
      ) {
        setCustomerType(merchantType);
        onChange?.(selectValue);
        return;
      }

      const { shareConfigInfo } = form.getFieldsValue();
      const { autoCondition, manualShareData } = shareConfigInfo || {};
      const { shareBillAmountList, shareShopAmountList } =
        manualShareData || {};
      const { shopIds, billTypeList, businessTypeList } = autoCondition || {};
      const apportionDetailHasData =
        shareBillAmountList?.length ||
        shareShopAmountList?.length ||
        shopIds?.length ||
        billTypeList?.length ||
        businessTypeList?.length;

      if (!apportionDetailHasData) {
        if (hasReset) {
          setHasClearApportionDetail(true);
        } else {
          setHasClearApportionDetail(false);
        }

        setCustomerType(merchantType);
        onChange?.(selectValue);
        return;
      }
      if (hasReset) {
        if (!value) {
          onChange?.(null);
        }

        Modal.confirm({
          title: '提示',
          content:
            '切换为供应商类型的结算单位将清空当前所填写的分摊明细，确认是否继续',
          onOk: () => {
            setCustomerType(merchantType);
            onChange?.(selectValue);
            form.resetFields(['shareConfigInfo']);
            setHasClearApportionDetail(true);
          },
        });
      } else {
        setCustomerType(merchantType);
        onChange?.(selectValue);
        setHasClearApportionDetail(false);
      }
    },
    [
      form,
      setHasClearApportionDetail,
      onChange,
      setCustomerType,
      expensePurpose,
      value,
      ,
    ],
  );

  // 选择结算单位
  const handleCustomerChange = useCallback(
    (selectValue: IOption, option?: DefaultOptionType) => {
      const merchantType = option?.extra
        ? parseJSON<CustomerOptionExtra>(option.extra, 'object')?.merchantType
        : undefined;

      handleChangeApportionDetailByExpenseSheet(
        merchantType === MerchantType.SUPPLIER,
        selectValue,
        merchantType,
      );
      return;
    },
    [handleChangeApportionDetailByExpenseSheet],
  );

  return (
    <ApiSelect
      placeholder="请选择结算单位"
      disabled={isView}
      labelInValue
      value={value}
      onChange={(value: IOption, item) => handleCustomerChange(value, item)}
      params={{
        enable: true,
      }}
      request={basicMerchantBaseInfoSelectInput}
    />
  );
};
