import React, { forwardRef, useImperativeHandle } from 'react';
import type { FinanceInfoProps, FinanceInfoRef } from './FinanceInfo.types';
import {
  Condition,
  FileTextOutlined,
  Flex,
  PayCircleOutlined,
  ProfileOutlined,
  RightOutlined,
  Tag,
  Typography,
  type FlexProps,
} from '@slt/base-ui';
import { useFinanceInfo } from './useFinanceInfo';
import { CoverPageModal } from '../coverPageModal/CoverPageModal';
import { ActionCode } from '../../data';

const itemProps: Omit<FlexProps, 'children'> = {
  align: 'center',
  justify: 'space-between',
  className:
    'cursor-pointer border-b border-solid border-b-fill-secondary p-sm',
};

/** 易投流首页-还款账单、借款订单、还款记录统计数据 */
export const FinanceInfo = forwardRef<FinanceInfoRef, FinanceInfoProps>(
  (props, ref) => {
    const { creditInfo, isOverdue, listCode, setListCode } =
      useFinanceInfo(props);

    useImperativeHandle(ref, () => ({
      setListCode,
    }));

    return (
      <>
        <Flex
          vertical
          className="mt-lg h-[132px] w-[944px] rounded-lg bg-white"
        >
          <Flex
            onClick={() => setListCode(ActionCode['还款账单'])}
            {...itemProps}
          >
            <Flex align="center" gap={8}>
              <PayCircleOutlined />
              全部待还
              <Condition visible={isOverdue}>
                <Tag color="error">有逾期</Tag>
              </Condition>
            </Flex>
            <Flex align="center" gap={4}>
              <Condition visible={!!creditInfo?.waitRepaymentFee}>
                <Typography.Text>
                  全部待还&nbsp;{creditInfo?.waitRepaymentFee}元
                </Typography.Text>
              </Condition>
              <RightOutlined />
            </Flex>
          </Flex>
          <Flex
            onClick={() => setListCode(ActionCode['借款订单'])}
            {...itemProps}
          >
            <Flex align="center" gap={8}>
              <FileTextOutlined />
              借款订单
            </Flex>
            <RightOutlined />
          </Flex>
          <Flex
            onClick={() => setListCode(ActionCode['还款记录'])}
            {...itemProps}
          >
            <Flex align="center" gap={8}>
              <ProfileOutlined />
              还款记录
            </Flex>
            <RightOutlined />
          </Flex>
        </Flex>
        <Condition visible={!!listCode}>
          <CoverPageModal listCode={listCode} setListCode={setListCode} />
        </Condition>
      </>
    );
  },
);
