import { defaultDateFormat, symbols } from '@slt/base-utils';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  fundMemberAccountJourAmountSum,
  fundMemberAccountJourListPage,
  type MemberAccountJourListPageDTO,
  type MemberAccountJourListPageParams,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FundJourType, getColumns, getSearchColumns } from './columns';
import { Condition, Flex, IconFont, Typography } from '@slt/base-ui';
import { getDateTimeRangesMap } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import { StatisticsItem } from '@/components/biz/StatisticsItem';

type IncomeExpenditureInfoType = {
  /** 收入 */
  income?: {
    /** 金额 */
    price: string;
    /** 数量 */
    num: number;
  };
  /** 支出 */
  expenditure?: {
    /** 金额 */
    price: string;
    /** 数量 */
    num: number;
  };
};

type Props = {
  jourType?: FundJourType;
};

export const DetailsTable = (props: Props) => {
  const { jourType } = props;
  const tableRef = useRef<BizTableRef<MemberAccountJourListPageDTO>>(null);

  const [incomeExpenditureInfo, setIncomeExpenditureInfo] =
    useState<IncomeExpenditureInfoType>();

  const { mutate: queryPriceAsync } = useMutation(
    fundMemberAccountJourAmountSum,
  );

  const columns = useMemo(() => getColumns(), []);
  const searchColumns = useMemo(() => getSearchColumns(), []);

  const initialValues = useMemo(() => {
    const last90Days = getDateTimeRangesMap().last90Days;
    return {
      createTime: last90Days,
      createStartTime: last90Days[0].format(defaultDateFormat.time),
      createEndTime: last90Days[1].format(defaultDateFormat.time),
    };
  }, []);

  /** 查询合计 */
  const handleQueryDetailsNum = useCallback(
    async (params: MemberAccountJourListPageParams) => {
      const res = await queryPriceAsync(params);
      if (res.success && res.data) {
        const {
          totalInAmount = '0.00',
          totalInCount = 0,
          totalOutAmount = '0.00',
          totalOutCount = 0,
        } = res.data;
        setIncomeExpenditureInfo({
          income: { price: totalInAmount, num: totalInCount },
          expenditure: { price: totalOutAmount, num: totalOutCount },
        });
      }
    },
    [queryPriceAsync],
  );

  return (
    <BizTable
      requestConfig={{
        api: fundMemberAccountJourListPage,
        beforeData: {
          beforeSearchData: (params) => {
            void handleQueryDetailsNum(params);
            return { ...params, jourType };
          },
        },
      }}
      search={{
        searchColumns,
        initialValues,
      }}
      table={{
        id: 'distributorMgmt',
        rowKey: 'id',
        tableRef,
        columns,
        rowSelection: false,
        wrapperClassName: 'px-sm',
      }}
      exportConfig={{
        businessType: ExportBusinessType.收支明细,
      }}
      toolbar={{
        left: (
          <Flex gap={16} align="center">
            <Condition visible={jourType !== FundJourType.入账}>
              <Flex align="center">
                <StatisticsItem
                  icon={
                    <IconFont
                      type="icon-icon_jine"
                      className="mr-xxs text-lg"
                    />
                  }
                  label="支出"
                  value={incomeExpenditureInfo?.expenditure?.price || '0.00'}
                />
                <Typography.Text>
                  （{incomeExpenditureInfo?.expenditure?.num || 0}笔）
                </Typography.Text>
              </Flex>
            </Condition>
            <Condition visible={jourType !== FundJourType.出帐}>
              <Flex align="center">
                <StatisticsItem
                  icon={
                    <IconFont type="icon-daishou" className="mr-xxs text-lg" />
                  }
                  label="收入"
                  value={incomeExpenditureInfo?.income?.price || '0.00'}
                />
                <Typography.Text>
                  （{incomeExpenditureInfo?.income?.num || 0}笔）
                </Typography.Text>
              </Flex>
            </Condition>
          </Flex>
        ),
      }}
    />
  );
};
