import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { CustomTabs, Form, type IOption } from '@slt/base-ui';
import { UserType } from '@slt/utils';
import { AvailableCreditChangeDetail } from '../availableCreditChangeDetail/AvailableCreditChangeDetail';

import type {
  CreditChangeDetailFormValues,
  CreditChangeDetailRef,
} from './CreditChangeDetail.types';
import {
  financeAccountChangeReportDistribution,
  financeAccountChangeReportSupplier,
  type FinanceAccountChangeReportDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { createStyles } from 'antd-style';

type Props = {
  asDistributor: boolean;
  onlyShowSupplier: boolean;
  onlyShowDistributor: boolean;
  showBothContent: boolean;
};

/**
 * @name 可用额度变动明细
 */
export const CreditChangeDetail = forwardRef<CreditChangeDetailRef, Props>(
  (props, ref) => {
    const {
      asDistributor,
      onlyShowSupplier,
      onlyShowDistributor,
      showBothContent,
    } = props;
    const { styles } = useStyles();

    const [form] = Form.useForm<CreditChangeDetailFormValues>();
    const distributorId = Form.useWatch('distributorId', form);
    const supplierId = Form.useWatch('supplierId', form);

    const [activeKey, setActiveKey] = useState(UserType['供应商'] + '');
    const [creditInfo, setCreditInfo] =
      useState<FinanceAccountChangeReportDTO>();

    const customerId = useMemo(() => {
      if (asDistributor) {
        return supplierId;
      } else {
        return activeKey === UserType['客户'] + '' ? distributorId : supplierId;
      }
    }, [activeKey, asDistributor, distributorId, supplierId]);

    const isCheckSupplier = useMemo(
      () => (asDistributor ? true : activeKey === UserType['供应商'] + ''),
      [asDistributor, activeKey],
    );

    const { isMutating: loading, mutate: runAsync } = useMutation(
      isCheckSupplier
        ? financeAccountChangeReportSupplier
        : financeAccountChangeReportDistribution,
    );

    const handleGetMerchantCreditInfo = useCallback(async () => {
      if (customerId) {
        const res = await runAsync({ merchantId: customerId });
        if (res.success && res.data) {
          setCreditInfo(res.data);
        }
      } else {
        setCreditInfo(undefined);
      }
    }, [customerId, runAsync]);

    const onCheckAppointDetail = useCallback(
      (customer: IOption, role: UserType) => {
        setActiveKey(role + '');
        const customerKey =
          role === UserType['客户'] ? 'distributorId' : 'supplierId';
        form.setFieldsValue({
          [customerKey]: customer.value,
        });
      },
      [form],
    );

    useImperativeHandle(ref, () => ({
      onCheckAppointDetail,
    }));

    useEffect(() => {
      if (customerId) {
        // 所有分销商/供应商均为合作中的状态
        form.setFieldsValue({
          collaborateStatus: '合作中',
          financeSynergy: '已开启',
        });
      } else {
        form.setFieldsValue({ collaborateStatus: '', financeSynergy: '' });
      }

      handleGetMerchantCreditInfo();
    }, [customerId, form, handleGetMerchantCreditInfo]);

    const renderContent = useCallback(() => {
      const distributorRoleContent = (
        <AvailableCreditChangeDetail
          isDistributor
          form={form}
          customerId={distributorId}
          creditInfo={creditInfo}
          refreshLoading={loading}
          onGetCreditInfo={handleGetMerchantCreditInfo}
        />
      );

      const supplierRoleContent = (
        <AvailableCreditChangeDetail
          isDistributor={false}
          form={form}
          customerId={supplierId}
          creditInfo={creditInfo}
          refreshLoading={loading}
          onGetCreditInfo={handleGetMerchantCreditInfo}
        />
      );

      if (onlyShowSupplier) {
        return supplierRoleContent;
      }

      if (onlyShowDistributor) {
        return distributorRoleContent;
      }

      if (showBothContent) {
        return (
          <CustomTabs
            className={styles.detail_tabs}
            tabBarStyle={{ marginBottom: 0 }}
            activeKey={activeKey}
            onChange={(key) => setActiveKey(key)}
            items={[
              {
                key: UserType['供应商'] + '',
                label: '供应商可用额度',
                children: supplierRoleContent,
              },
              {
                key: UserType['客户'] + '',
                label: '分销商可用额度',
                children: distributorRoleContent,
              },
            ]}
          />
        );
      }

      return null;
    }, [
      activeKey,
      creditInfo,
      distributorId,
      form,
      loading,
      onlyShowDistributor,
      onlyShowSupplier,
      showBothContent,
      styles.detail_tabs,
      supplierId,
      handleGetMerchantCreditInfo,
    ]);

    return renderContent();
  },
);

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    detail_tabs: css`
      flex: 1;

      .${prefixCls}-tabs-content-holder .${prefixCls}-tabs-content {
        height: 100%;
        .${prefixCls}-tabs-tabpane {
          height: 100%;
        }
      }
    `,
  };
});
