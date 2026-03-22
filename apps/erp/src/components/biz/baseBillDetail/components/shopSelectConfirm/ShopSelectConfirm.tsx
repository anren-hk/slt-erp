import { Form, msgWarn, type FormInstance, type IOption } from '@slt/base-ui';
import { useCallback } from 'react';
import {
  ApportionDetailTypeEnum,
  ApportionTypeEnum,
  type BaseBillFormValues,
} from '../../BaseBillDetail.types';
import { type ContrastRecordRespVO } from '@slt/services';
import { type ShopListDTO } from '@/hooks/useShopList';
import { cloneDeep } from 'lodash-es';
import { ShopSelect } from '@/components/biz';

type ShopSelectConfirmProps = {
  form: FormInstance<BaseBillFormValues>;
  isView: boolean;
  value?: IOption;
  onChange?: (value: IOption | null) => void;
};

export const ShopSelectConfirm = (props: ShopSelectConfirmProps) => {
  const { form, isView, value, onChange } = props;

  const shareShopAmountList = Form.useWatch(
    ['shareConfigInfo', 'manualShareData', 'shareShopAmountList'],
    form,
  ) as ShopListDTO[];
  const shareBillAmountList = Form.useWatch(
    ['shareConfigInfo', 'manualShareData', 'shareBillAmountList'],
    form,
  ) as ContrastRecordRespVO[];
  const shareMode = Form.useWatch(
    ['shareConfigInfo', 'shareMode'],
    form,
  ) as ApportionDetailTypeEnum;
  const shareType = Form.useWatch(
    ['shareConfigInfo', 'shareType'],
    form,
  ) as ApportionTypeEnum;
  const shopIds = Form.useWatch(
    ['shareConfigInfo', 'autoCondition', 'shopIds'],
    form,
  ) as IOption[];

  const handleChangeOnlyOne = useCallback(
    (selectValue: IOption, id: string) => {
      if (selectValue?.value !== id) {
        msgWarn('选择的店铺跟分摊明细涉及的店铺不一致，请修改');
        onChange?.(null);
        return;
      }

      onChange?.(selectValue);
    },
    [onChange],
  );

  const handleChangeByBill = useCallback(
    (selectValue: IOption) => {
      if (!shareBillAmountList || shareBillAmountList.length === 0) {
        onChange?.(selectValue);
        return;
      }

      const billList = cloneDeep(shareBillAmountList);
      const firstItem = billList.pop();
      if (billList.length === 0) {
        handleChangeOnlyOne(selectValue, firstItem?.billId ?? '');
        return;
      }

      const hasSameItem = billList.some(
        (item) => item?.billId !== firstItem?.billId,
      );
      if (!hasSameItem) {
        onChange?.(selectValue);
        return;
      }

      msgWarn('分摊明细涉及多个店铺，不支持选择');
      onChange?.(null);
    },
    [shareBillAmountList, onChange, handleChangeOnlyOne],
  );

  const handleChangeByShop = useCallback(
    (selectValue: IOption) => {
      if (!shareShopAmountList || shareShopAmountList.length === 0) {
        onChange?.(selectValue);
        return;
      }

      const billList = cloneDeep(shareShopAmountList);
      const firstItem = billList.pop();
      if (billList.length === 0) {
        handleChangeOnlyOne(
          selectValue,
          (firstItem?.id || firstItem?.shopId) ?? '',
        );
        return;
      }

      const hasSameItem = billList.some((item) => item?.id !== firstItem?.id);
      if (!hasSameItem) {
        onChange?.(selectValue);
        return;
      }

      msgWarn('分摊明细涉及多个店铺，不支持选择');
      onChange?.(value ?? null);
    },
    [value, shareShopAmountList, onChange, handleChangeOnlyOne],
  );

  const handleChangeByAuto = useCallback(
    (selectValue: IOption) => {
      if (!shopIds || shopIds.length === 0) {
        onChange?.(selectValue);
        return;
      }

      const shopIdList = cloneDeep(shopIds);
      const firstItem = shopIdList.pop();
      if (shopIdList.length === 0) {
        handleChangeOnlyOne(selectValue, (firstItem?.value ?? '') + '');
        return;
      }

      msgWarn('分摊范围涉及多个店铺，不支持选择');
      onChange?.(value ?? null);
    },
    [shopIds, value, onChange, handleChangeOnlyOne],
  );

  const handleShopChange = useCallback(
    (selectValue: IOption) => {
      if (!selectValue) {
        onChange?.(selectValue);
        return;
      }
      if (shareMode === ApportionDetailTypeEnum.自动分摊) {
        handleChangeByAuto(selectValue);
        return;
      }
      if (shareType === ApportionTypeEnum.按店铺分摊) {
        handleChangeByShop(selectValue);
        return;
      }
      if (shareType === ApportionTypeEnum.按单据分摊) {
        handleChangeByBill(selectValue);
        return;
      }

      onChange?.(selectValue);
    },
    [
      shareMode,
      shareType,
      onChange,
      handleChangeByAuto,
      handleChangeByShop,
      handleChangeByBill,
    ],
  );

  return (
    <ShopSelect
      disabled={isView}
      labelInValue
      value={value}
      onChange={(value: IOption) => handleShopChange(value)}
      params={{
        enable: true,
      }}
    />
  );
};
