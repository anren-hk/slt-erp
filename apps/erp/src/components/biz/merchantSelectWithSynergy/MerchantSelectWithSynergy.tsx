import type { AdvancePaymentBillFormValues } from '@/pages/advancePaymentBillAdd/AdvancePaymentBillForm.types';
import {
  Form,
  Tag,
  Tooltip,
  type ApiSelectProps,
  type IOption,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  financeAccountQuerySynergyConf,
  type TenantSynergyConf,
} from '@slt/services';
import { MerchantType, type BillTypeEnum } from '@slt/utils';
import { createStyles } from 'antd-style';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { ClientSelect } from '../appConfigForm/formComponents/ClientSelect';
import { SupplierSelect } from '../appConfigForm/formComponents/SupplierSelect';

type Props = ApiSelectProps & {
  /** 单据类型 */
  billType: BillTypeEnum;
  /** 商户类型 */
  merchantType: MerchantType;
  /** 下拉框是否禁用 */
  disabled?: boolean;
  /** 选择商户 */
  value?: IOption;
  /** 选择商户 */
  onChange?: (value?: IOption) => void;
};

export type MerchantSelectWithSynergyRef = {
  getMerchantSynergy: () => TenantSynergyConf | undefined;
  getSynergyConf: (
    customerId: string,
  ) => Promise<TenantSynergyConf | undefined>;
};

/**
 * @name 商户(供应商/客户)下拉选择,支持展示协同标签
 */
export const MerchantSelectWithSynergy = forwardRef<
  MerchantSelectWithSynergyRef,
  Props
>((props, ref) => {
  const { disabled, billType, merchantType, ...restProps } = props;
  const { styles } = useStyles();
  const form = Form.useFormInstance<AdvancePaymentBillFormValues>();
  const customer = Form.useWatch('customer', form);

  const { mutate: runAsync } = useMutation(financeAccountQuerySynergyConf);
  const [merchantSynergy, setMerchantSynergy] = useState<TenantSynergyConf>(); // 商户的协同配置

  const handleGetSynergyConf = useCallback(
    async (customerId: string) => {
      if (customerId !== 'undefined') {
        const params = { billType, customerId };
        const res = await runAsync(params);
        if (res.success && res.data) {
          const conf: TenantSynergyConf = {
            ...res.data,
            merchantId: customerId,
          };
          setMerchantSynergy(conf);
          return conf;
        }
      }
    },
    [billType, runAsync],
  );

  useEffect(() => {
    if (customer?.value) {
      handleGetSynergyConf(customer.value + '');
    } else {
      setMerchantSynergy(undefined);
    }
  }, [customer?.value, handleGetSynergyConf]);

  useImperativeHandle(ref, () => ({
    getMerchantSynergy: () => merchantSynergy,
    getSynergyConf: handleGetSynergyConf,
  }));

  const isSupplier = useMemo(
    () => merchantType === MerchantType.SUPPLIER,
    [merchantType],
  );

  const roleText = useMemo(
    () => (isSupplier ? '供应商' : '客户'),
    [isSupplier],
  );

  const selectPrefix = useMemo(() => {
    if (merchantSynergy?.billSynergy) {
      return (
        <Tooltip
          title={`当前${roleText}接受单据协同，此单据会同步推送${roleText}账号，建议填写对方${isSupplier ? '收款' : '付款'}账号，提高协同效率`}
        >
          <Tag
            color="blue"
            className="m-0 pe-xxs ps-xxs text-[11px] leading-snug"
          >
            协同
          </Tag>
        </Tooltip>
      );
    } else {
      return null;
    }
  }, [merchantSynergy?.billSynergy, isSupplier, roleText]);

  const apiSelectProps = {
    labelInValue: true,
    placeholder: '请选择',
    className: styles.merchant_select,
    disabled: disabled,
    prefix: selectPrefix,
    ...restProps,
  };

  if (isSupplier) {
    return <SupplierSelect {...apiSelectProps} />;
  } else {
    return <ClientSelect {...apiSelectProps} />;
  }
});

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    merchant_select: css`
      .${prefixCls}-select-selector {
        .${prefixCls}-select-selection-wrap {
          min-width: 0;
        }
      }
    `,
  };
});
