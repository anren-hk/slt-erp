import React from 'react';
import { Flex } from '@slt/base-ui';
import { symbols } from '@slt/base-utils';
import type { FinanceAccountChangeReportDTO } from '@slt/services';

type Props = {
  warpJustify?: React.CSSProperties['justifyContent'];
  /** 供应商/分销商数量文案，不传则不展示数量 */
  merchantCountText?: string;
  /** 可用额度信息 */
  creditInfo?: FinanceAccountChangeReportDTO;
  /** 额外展示内容 */
  extraNode?: React.ReactNode;
};

export const AvailableCreditInfo = (props: Props) => {
  const {
    merchantCountText,
    creditInfo,
    warpJustify = 'flex-start',
    extraNode,
  } = props;

  return (
    <Flex justify={warpJustify} align="center" gap={8}>
      {merchantCountText ? (
        <Flex gap={8} align="center">
          {merchantCountText}
          <span className="text-lg font-strong text-primary">
            {creditInfo?.merchantCount || 0}
          </span>
        </Flex>
      ) : null}
      <Flex gap={8} align="center" className="ml-xs">
        可用总额
        <span className="text-lg font-strong text-primary">
          {symbols.yuan}
          {creditInfo?.totalAmount || 0}
        </span>
      </Flex>
      <span>
        （可用预付额度
        <span className="text-red">{creditInfo?.advanceAmount || 0}</span>
        &nbsp;可用信用额度
        <span className="text-red">{creditInfo?.creditAmount || 0}</span>）
      </span>
      {extraNode}
    </Flex>
  );
};
