import {
  EditOutlined,
  Image,
  Typography,
  type TableColumnType,
  Flex,
  useAuthProps,
} from '@slt/base-ui';
import { useCallback, useMemo } from 'react';
import {
  GoodsCodeWithTag,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { enumToOptions, GoodsCombineType } from '@slt/utils';
import { ModifyAbnormalModal } from './components/ModifyAbnormalModal';
import { AbnormalReasonEnum } from './constants';
import { iacTenantQueryName } from '@slt/services';
import { retainNumberTwoDecimal } from '@slt/base-utils';
export const useApprovalList = (
  tableRef: React.RefObject<BizTableRef<CommonRecord>>,
  reloadTable: () => void,
) => {
  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'batchInput',
        fieldProps: {
          showConfig: true,
        },
        formItemProps: {
          label: '商品编码',
          name: 'platformDistributionSpuNoList',
        },
      },
      {
        type: 'apiSelect',
        fieldProps: {
          request: iacTenantQueryName,
        },
        formItemProps: {
          label: '所属商家',
          name: 'tenantId',
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '原异常原因',
          name: 'exceptionStatusList',
        },
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: enumToOptions(AbnormalReasonEnum, [
            AbnormalReasonEnum['分销价 < 成本价（可能亏损）'],
          ]),
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '资料名称',
          name: 'platformDistributionSpuName',
        },
      },
      {
        type: 'select',
        formItemProps: {
          label: '是否组合',
          name: 'type',
        },
        fieldProps: {
          options: [
            { label: '是', value: GoodsCombineType.组合 },
            { label: '否', value: GoodsCombineType.普通 },
          ],
        },
      },
    ];
  }, []);

  const handleExceptionStatusList = useCallback(
    (value: number[], offlineMessage?: string) => {
      return (
        value
          .map((status) => {
            if (status === AbnormalReasonEnum['其他'] && offlineMessage) {
              return `${AbnormalReasonEnum[status]}:${offlineMessage}`;
            }
            return AbnormalReasonEnum[status];
          })
          .filter(Boolean)
          .join(',') || '-'
      );
    },
    [],
  );

  const handleGoodsCardClick = (data: CommonRecord) => {
    window.open(
      `${window.location.origin.replace('boss', 'work')}/goodsDetail?id=${data.id}`,
    );
  };

  const { hasAuth } = useAuthProps({
    authId: '867',
  });
  const tableColumns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      {
        title: '主图',
        dataIndex: 'mainFirstImg',
        key: 'mainFirstImg',
        width: 120,
        render: (text) => {
          return text ? <Image src={text} width={24} height={24} /> : '-';
        },
      },
      {
        title: '商品编码',
        dataIndex: 'platformDistributionSpuNo',
        key: 'platformDistributionSpuNo',
        width: 120,
        render: (text, record) => {
          if (!text) {
            return null;
          }

          return (
            <Flex className="cursor-pointer">
              <GoodsCodeWithTag
                type="link"
                text={text}
                textProps={{
                  ellipsis: true,
                  onClick: () => handleGoodsCardClick(record),
                }}
                distributionTagOnly
                distributionType={record.distributionType}
                combineType={record.type}
              />
            </Flex>
          );
        },
      },
      {
        title: '资料名称',
        dataIndex: 'platformDistributionSpuName',
        key: 'platformDistributionSpuName',
        width: 120,
      },
      {
        title: '原异常原因',
        dataIndex: 'exceptionStatusList',
        key: 'exceptionStatusList',
        width: 120,
        render: (_, record) => {
          const { exceptionStatusList = [], offlineMessage } = record;
          return handleExceptionStatusList(exceptionStatusList, offlineMessage);
        },
      },
      {
        title: '实际异常原因',
        dataIndex: 'offlineStatusList',
        key: 'offlineStatusList',
        width: 120,
        render: (_, record) => {
          const { offlineStatusList = [], offlineMessage } = record;
          const offlineReasonStr = handleExceptionStatusList(
            offlineStatusList,
            offlineMessage,
          );
          const abnormalReason = offlineStatusList.length > 0 ? 1 : 0;
          const statusList = offlineStatusList;
          return (
            <>
              <Flex key={`${JSON.stringify(statusList)}`}>
                <Typography.Text
                  title={offlineReasonStr}
                  className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  {offlineReasonStr}
                </Typography.Text>
                {hasAuth ? (
                  <ModifyAbnormalModal
                    tableRef={tableRef}
                    value={{
                      abnormalReason: abnormalReason,
                      offlineStatusList: statusList,
                      offlineMessage: offlineMessage,
                    }}
                    reloadTable={reloadTable}
                    record={record}
                    trigger={<EditOutlined />}
                  />
                ) : null}
              </Flex>
            </>
          );
        },
      },
      {
        title: '定价',
        dataIndex: 'pricingPrice',
        key: 'pricingPrice',
        width: 120,
        render: (text) => {
          return text ? `${retainNumberTwoDecimal(Number(text))}` : '-';
        },
      },
      {
        title: '基础分销价',
        dataIndex: 'basicDistributionPrice',
        key: 'basicDistributionPrice',
        width: 120,
      },
      {
        title: '所属商家',
        dataIndex: 'tenantName',
        key: 'tenantName',
        width: 120,
      },
    ];
  }, [handleExceptionStatusList, hasAuth, reloadTable, tableRef]);

  return {
    searchColumns,
    tableColumns,
  };
};
