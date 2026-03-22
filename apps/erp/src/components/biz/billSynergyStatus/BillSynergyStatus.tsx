import React, { useMemo } from 'react';
import { BillOriginType, PLACEHOLDER, SynergyStatusType } from '@slt/utils';
import { Flex, Typography } from '@slt/base-ui';

type Props = {
  roleText: string;
  record: {
    /** 协同状态 */
    synergyStatus?: SynergyStatusType;
    /** 单据来源 */
    createType?: BillOriginType;
    /** 协同单据审核拒绝原因 */
    rejectReason?: string;
  };
};

/** 单据协同状态 */
export const BillSynergyStatus = (props: Props) => {
  const { roleText, record } = props;
  const { synergyStatus, createType, rejectReason } = record;

  const synergyStatusText = useMemo(() => {
    if (
      synergyStatus === SynergyStatusType['待审核'] &&
      createType === BillOriginType['手工创建']
    ) {
      return `待${roleText}审核`;
    } else {
      return synergyStatus ? SynergyStatusType[synergyStatus] : '';
    }
  }, [createType, roleText, synergyStatus]);

  if (!synergyStatus && !rejectReason) {
    return PLACEHOLDER;
  }

  return (
    <Flex>
      {synergyStatusText}
      {rejectReason ? (
        <Typography.Text ellipsis={{ tooltip: rejectReason }}>
          （{rejectReason}）
        </Typography.Text>
      ) : null}
    </Flex>
  );
};
