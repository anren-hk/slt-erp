import { InputNumberWithAuth } from '@/components/biz/appConfigForm/formComponents/InputNumberWithAuth';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { routerMap } from '@/router/routerMap';
import { Flex, useAuthProps, type InputNumberProps } from '@slt/base-ui';
import { OperationLogModal } from '@slt/biz-ui';
import { SystemLogType } from '@slt/utils';
import { useMemo } from 'react';

type ReferenceCostInputProps = {
  id?: string;
  authId: string;
  goodId: string;
  isViewMode?: boolean;
  value?: number;
  onChange?: (value: number) => void;
} & InputNumberProps;

export const ReferenceCostInput = (props: ReferenceCostInputProps) => {
  const { id, goodId, isViewMode, authId, ...restProps } = props;
  const { hasAuth: hasViewFixedCostPriceAuth } = useAuthProps({
    authId,
  });
  const { costVisible } = useCostAuthContext();

  const priceHistoryView = useMemo(() => {
    return (
      isViewMode &&
      hasViewFixedCostPriceAuth && // 查看固定成本价权限
      costVisible // 全局的成本查看权限
    );
  }, [isViewMode, hasViewFixedCostPriceAuth, costVisible]);

  return (
    <Flex id={id} vertical>
      <InputNumberWithAuth rowKey={goodId} scene="unitPrice" {...restProps} />
      {priceHistoryView ? (
        <OperationLogModal
          modalTitle="固定成本价修改记录"
          triggerText="查看历史记录"
          operateModule={routerMap.goodsInfo.name}
          searchSource={SystemLogType.ERP}
          id={'3-' + goodId}
          tableId="1758794128900"
        />
      ) : null}
    </Flex>
  );
};
