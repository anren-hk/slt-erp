import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Condition,
  Empty,
  Flex,
  Tabs,
  Typography,
  msgWarn,
  useAuthCheck,
  type IOption,
} from '@slt/base-ui';
import { useUserInfo } from '@/store/system';
import { UserType } from '@slt/utils';
import { CreditOverview } from './components/creditOverview/CreditOverview';
import { CreditChangeDetail } from './components/creditChangeDetail/CreditChangeDetail';
import type { CreditChangeDetailRef } from './components/creditChangeDetail/CreditChangeDetail.types';

const AvailableDistributeCreditList = () => {
  const { tenantType } = useUserInfo() || {};
  const { checkAuth } = useAuthCheck();

  const [activeContentKey, setActiveContentKey] = useState('overview');
  const detailRef = useRef<CreditChangeDetailRef>(null);

  const asDistributor = useMemo(
    () => tenantType === UserType['客户'],
    [tenantType],
  );

  const checkSupplier = useMemo(() => checkAuth('2040'), [checkAuth]);
  const checkDistributor = useMemo(() => checkAuth('2041'), [checkAuth]);

  /**
   * 仅展示供应商可用额度
   * 1. 登录账号为分销商角色且有查看供应商的权限
   * 2. 登录账号为供应商角色且仅有查看供应商的权限
   */
  const onlyShowSupplier = useMemo(
    () =>
      (asDistributor && checkSupplier) ||
      (!asDistributor && checkSupplier && !checkDistributor),
    [asDistributor, checkDistributor, checkSupplier],
  );
  /**
   * 仅展示分销商可用额度
   * 1. 登录账号为供应商角色且仅有查看分销商的权限
   */
  const onlyShowDistributor = useMemo(
    () => !asDistributor && !checkSupplier && checkDistributor,
    [asDistributor, checkDistributor, checkSupplier],
  );
  /**
   * 供应商和分销商可用额度均展示
   * 1. 登录账号为供应商角色且有查看分销商、供应商的权限
   */
  const showBothContent = useMemo(
    () => !asDistributor && checkSupplier && checkDistributor,
    [asDistributor, checkDistributor, checkSupplier],
  );

  const checkRoleText = useMemo(() => {
    if (onlyShowSupplier) {
      return '供应商';
    } else if (onlyShowDistributor) {
      return '分销商';
    } else {
      return showBothContent ? '供应商/分销商' : '';
    }
  }, [onlyShowDistributor, onlyShowSupplier, showBothContent]);

  const handleOverviewCheckDetail = useCallback(
    (info: IOption, role: UserType) => {
      setActiveContentKey('detail');
      setTimeout(() => {
        detailRef.current?.onCheckAppointDetail(info, role);
      }, 100);
    },
    [],
  );

  if (asDistributor && !checkSupplier) {
    // 登录账号作为分销商，但没有查看供应商可用额度数据的权限
    msgWarn('无供应商可用额度查看权限，请联系管理员开通');

    return (
      <Flex vertical justify="center" className="flex-1 bg-white">
        <Empty description="无供应商可用额度查看权限，请联系管理员开通" />
      </Flex>
    );
  }

  return (
    <Flex vertical className="flex-1 bg-white">
      <Flex vertical className="bg-white pt-sm">
        <Typography.Title level={4} className="!mb-0 px-sm">
          {checkRoleText}可用额度
        </Typography.Title>
        <Tabs
          tabBarStyle={{ marginBottom: 0, padding: '0 12px' }}
          activeKey={activeContentKey}
          items={[
            { key: 'overview', label: '可用额度总览' },
            { key: 'detail', label: '可用额度变动明细' },
          ]}
          onChange={(key) => setActiveContentKey(key)}
        />
      </Flex>
      <Condition visible={activeContentKey === 'overview'}>
        <CreditOverview
          asDistributor={asDistributor}
          onlyShowSupplier={onlyShowSupplier}
          onlyShowDistributor={onlyShowDistributor}
          showBothContent={showBothContent}
          onCheckDetail={handleOverviewCheckDetail}
        />
      </Condition>
      <Condition visible={activeContentKey === 'detail'}>
        <CreditChangeDetail
          ref={detailRef}
          asDistributor={asDistributor}
          onlyShowSupplier={onlyShowSupplier}
          onlyShowDistributor={onlyShowDistributor}
          showBothContent={showBothContent}
        />
      </Condition>
    </Flex>
  );
};

export default AvailableDistributeCreditList;
