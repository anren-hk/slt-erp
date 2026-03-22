import { Condition, Flex, LeftOutlined, Typography } from '@slt/base-ui';
import type { CoverPageModalProps } from './CoverPageModal.type';
import { useMemo } from 'react';
import { ActionCode } from '../../data';
import { LoanOrderList } from './components/loanOrderList/LoanOrderList';
import { RepaymentRecordList } from './components/repaymentRecordList/RepaymentRecordList';
import { RepaymentBillList } from './components/repaymentBillList/RepaymentBillList';

export const CoverPageModal = (props: CoverPageModalProps) => {
  const { listCode, setListCode } = props;

  const title = useMemo(() => {
    switch (listCode) {
      case ActionCode['还款账单']: {
        return '还款账单';
      }
      case ActionCode['借款订单']: {
        return '借款订单';
      }
      case ActionCode['还款记录']: {
        return '还款记录';
      }
      default: {
        return '';
      }
    }
  }, [listCode]);

  return (
    <>
      <div
        className="fixed left-[60px] top-[80px] overflow-hidden bg-white outline-0"
        style={{
          width: 'calc(100% - 60px)',
          height: 'calc(100% - 80px)',
        }}
      >
        <Flex vertical className="h-full w-full">
          <Flex
            align="center"
            gap={8}
            className="h-[54px] border-b border-solid border-b-split px-lg py-sm"
          >
            <Flex
              align="center"
              justify="center"
              className="h-[28px] w-[28px] cursor-pointer rounded-full border border-solid border-split"
              onClick={() => setListCode?.()}
            >
              <LeftOutlined className="text-sm !text-description" />
            </Flex>
            <Typography.Text>{title}</Typography.Text>
          </Flex>
          <Flex flex={1} vertical className="px-sm">
            <Condition visible={listCode === ActionCode['还款账单']}>
              <RepaymentBillList />
            </Condition>
            <Condition visible={listCode === ActionCode['借款订单']}>
              <LoanOrderList />
            </Condition>
            <Condition visible={listCode === ActionCode['还款记录']}>
              <RepaymentRecordList />
            </Condition>
          </Flex>
        </Flex>
      </div>
    </>
  );
};
