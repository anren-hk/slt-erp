import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  CustomTabs,
  Flex,
  ReloadOutlined,
  type IOption,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  financeAccountChangeReportDistribution,
  financeAccountChangeReportSupplier,
  type FinanceAccountChangeReportDTO,
} from '@slt/services';
import { AvailableCreditOverview } from '../availableCreditOverview/AvailableCreditOverview';
import { AvailableCreditInfo } from '../availableCreditInfo/AvailableCreditInfo';
import { createStyles } from 'antd-style';
import { UserType } from '@slt/utils';

type Props = {
  asDistributor: boolean;
  onlyShowSupplier: boolean;
  onlyShowDistributor: boolean;
  showBothContent: boolean;
  onCheckDetail: (info: IOption, role: UserType) => void;
};

export const CreditOverview = (props: Props) => {
  const {
    asDistributor,
    onlyShowSupplier,
    onlyShowDistributor,
    showBothContent,
    onCheckDetail,
  } = props;
  const { styles } = useStyles();

  const [supplierInfo, setSupplierInfo] =
    useState<FinanceAccountChangeReportDTO>();
  const [distributorInfo, setDistributorInfo] =
    useState<FinanceAccountChangeReportDTO>();

  const { isMutating: supplierLoading, mutate: supplierSummaryRunAsync } =
    useMutation(financeAccountChangeReportSupplier);
  const { isMutating: distributorLoading, mutate: distributorSummaryRunAsync } =
    useMutation(financeAccountChangeReportDistribution);

  const handleGetSupplierOverview = useCallback(async () => {
    const res = await supplierSummaryRunAsync({});
    if (res.success && res.data) {
      setSupplierInfo(res.data);
    }
  }, [supplierSummaryRunAsync]);

  const handleGetDistributorOverview = useCallback(async () => {
    const res = await distributorSummaryRunAsync({});
    if (res.success && res.data) {
      setDistributorInfo(res.data);
    }
  }, [distributorSummaryRunAsync]);

  const handleGetCreditInfo = useCallback(() => {
    handleGetSupplierOverview();
    if (!asDistributor) {
      // 登录账号作为供应商同时展示供应商、分销商总览数据
      handleGetDistributorOverview();
    }
  }, [asDistributor, handleGetDistributorOverview, handleGetSupplierOverview]);

  useEffect(() => {
    handleGetCreditInfo();
  }, [handleGetCreditInfo]);

  const renderContent = useCallback(() => {
    const distributorRoleContent = (
      <AvailableCreditOverview isDistributor onCheckDetail={onCheckDetail} />
    );

    const supplierRoleContent = (
      <AvailableCreditOverview
        isDistributor={false}
        onCheckDetail={onCheckDetail}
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
          className={styles.overview_tabs}
          tabBarStyle={{ marginBottom: 0 }}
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
    onCheckDetail,
    onlyShowSupplier,
    onlyShowDistributor,
    showBothContent,
    styles.overview_tabs,
  ]);

  return (
    <>
      <Flex
        gap={24}
        className={`bg-white p-sm ${asDistributor ? 'mb-xs' : ''}`}
      >
        {onlyShowDistributor ? null : (
          <AvailableCreditInfo
            merchantCountText="供应商数量"
            creditInfo={supplierInfo}
          />
        )}
        {onlyShowSupplier ? null : (
          <>
            {showBothContent ? <span className="w-[1px] bg-fill" /> : null}
            <AvailableCreditInfo
              merchantCountText="分销商数量"
              warpJustify="flex-end"
              creditInfo={distributorInfo}
            />
          </>
        )}
        <Button
          color="primary"
          variant="link"
          className="ml-ms p-0 text-base"
          icon={<ReloadOutlined />}
          loading={supplierLoading || distributorLoading}
          onClick={handleGetCreditInfo}
        />
      </Flex>
      <Flex vertical className="flex-1">
        {renderContent()}
      </Flex>
    </>
  );
};

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    overview_tabs: css`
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
