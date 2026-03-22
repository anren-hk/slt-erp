import {
  Alert,
  ColumnWidth,
  Flex,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  StatementInfoTypeEnum,
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../../types';
import {
  OTHER_PAYABLE_ALERT,
  OTHER_RECEIVABLE_ALERT,
} from '../../utils/constants';
import {
  anonStatementOtherReceivablePage,
  statementOtherReceivablePage,
  type OtherReceivableQuery,
  type OtherReceivableStatisticsVO,
  type OtherReceivableVO,
} from '@slt/services';
import { useOtherInfo } from '../../hooks/useOtherInfo';
import { StatisticsItem } from './StatisticsItem';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useState } from 'react';
import { useMutation } from '@slt/net-query';
import { cloneDeep } from 'lodash-es';
import { removeInvisibleCharacters } from '../../utils/formatData';
import { MobileForm } from '@/components/biz/mobileFrom/MobileForm';
import { useSetTableRef } from '../../hooks/useSetTableRef';
import type { StatisticsItemProps } from '@/components/biz/StatisticsItem';
import { transformOtherResponseData } from '../../utils';

type OtherInfoProps = {
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
};

const { Text } = Typography;

export const OtherInfo = (props: OtherInfoProps) => {
  const { tableRef, billId, type, infoType, searchColumns, columns } =
    useOtherInfo(props);

  const { styles } = useStyles();
  const [dataSource, setDataSource] = useState<OtherReceivableVO[]>([]);
  const [headerStatistics, setHeaderStatistics] = useState<
    StatisticsItemProps[]
  >(transformOtherResponseData(undefined, type));
  const otherReceivableApi =
    infoType === StatementInfoTypeEnum.分享
      ? anonStatementOtherReceivablePage
      : statementOtherReceivablePage;
  const { mutate: mutateOtherReceivablePage, isMutating } =
    useMutation(otherReceivableApi);

  const tableColumns: TableColumnType<OtherReceivableVO>[] = [
    {
      width: 'rowIndex',
      title: '序号',
      key: 'id',
      render: (_, record, index) => (
        <Typography.Text className="text-sm" ellipsis>
          {index + 1}
        </Typography.Text>
      ),
    },
    ...columns,
  ];

  const getTableData = useCallback(
    (params?: OtherReceivableQuery) => {
      void mutateOtherReceivablePage({ statementId: billId, ...params }).then(
        (res) => {
          if (!res.success) {
            return;
          }

          const data = res.data;
          if (!data) {
            return;
          }

          const newHeaderStatistics = transformOtherResponseData(
            data as OtherReceivableStatisticsVO,
            type,
          );
          setHeaderStatistics(newHeaderStatistics);

          setDataSource(data?.pageVO?.list ?? []);
        },
      );
    },
    [mutateOtherReceivablePage, billId, type],
  );

  const onFinish = useCallback(
    (values: OtherReceivableQuery) => {
      const {
        billNoList,
        resourceBillNoList,
        resourceOnlineBillNoList,
        resourcePlatformBillNoList,
      } = values;
      const params = cloneDeep(values);
      if (billNoList) {
        if (Array.isArray(billNoList)) {
          // 去除空格
          const newBillNoList = billNoList.map((item) =>
            removeInvisibleCharacters(item),
          );
          params.billNoList = newBillNoList;
        } else {
          params.billNoList = [removeInvisibleCharacters(billNoList)];
        }
      }
      if (resourceBillNoList) {
        if (Array.isArray(resourceBillNoList)) {
          // 去除空格
          const newResourceBillNoList = resourceBillNoList.map((item) =>
            removeInvisibleCharacters(item),
          );
          params.resourceBillNoList = newResourceBillNoList;
        } else {
          params.resourceBillNoList = [
            removeInvisibleCharacters(resourceBillNoList),
          ];
        }
      }
      if (resourceOnlineBillNoList) {
        if (Array.isArray(resourceOnlineBillNoList)) {
          // 去除空格
          const newResourceOnlineBillNoList = resourceOnlineBillNoList.map(
            (item) => removeInvisibleCharacters(item),
          );
          params.resourceOnlineBillNoList = newResourceOnlineBillNoList;
        } else {
          params.resourceOnlineBillNoList = [
            removeInvisibleCharacters(resourceOnlineBillNoList),
          ];
        }
      }
      if (resourcePlatformBillNoList) {
        if (Array.isArray(resourcePlatformBillNoList)) {
          // 去除空格
          const newResourcePlatformBillNoList = resourcePlatformBillNoList.map(
            (item) => removeInvisibleCharacters(item),
          );
          params.resourcePlatformBillNoList = newResourcePlatformBillNoList;
        } else {
          params.resourcePlatformBillNoList = [
            removeInvisibleCharacters(resourcePlatformBillNoList),
          ];
        }
      }

      getTableData(params);
    },
    [getTableData],
  );

  const { setRequestParams } = useSetTableRef({
    tableRef,
    formRequest: onFinish,
    initRequest: getTableData,
  });

  useEffect(() => {
    getTableData();
  }, [getTableData]);

  return (
    <Flex className={styles.other_info} vertical>
      <Text className="title mb-base text-base">
        {type === StatementTypeEnum.客户 ? '其他应收' : '其他应付'}
      </Text>
      <Alert
        message={
          type === StatementTypeEnum.客户
            ? OTHER_RECEIVABLE_ALERT
            : OTHER_PAYABLE_ALERT
        }
        type="info"
      />
      <Flex className="statistics_info">
        {headerStatistics.map((item, index) => (
          <StatisticsItem {...item} key={index} />
        ))}
      </Flex>
      <Flex className="table_content" vertical>
        <MobileForm
          setRequestParams={setRequestParams}
          formColumns={searchColumns}
          onFinish={onFinish}
          beforeReset={getTableData}
        />
        <Table
          id="other_info_1750041577680"
          columns={tableColumns}
          dataSource={dataSource}
          resizableHeader={false}
          loading={isMutating}
          pagination={false}
          bordered
          virtual
          scroll={{ y: 500 }}
        />
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  other_info: css`
    width: 100%;
    height: 100%;
    background-color: ${token.colorBgContainer};
    padding: ${token.paddingSM}px ${token.padding}px;

    .title {
      font-weight: 500;
    }

    .statistics_info {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }

    .table_content {
      width: 100%;
      height: 100%;
      .adm-form {
        width: 100%;
        .adm-list {
          .adm-list-body {
            border-top: none;
            .adm-list-item {
              padding-left: 0;
              .adm-list-item-content {
                padding-right: 0;
                & > .adm-list-item-content-main {
                  padding: 10px 0;
                  .adm-form-item-child {
                    input,
                    .adm-form-item-child-inner {
                      text-align: right;
                    }
                  }
                }
                .adm-list-item-content-main {
                  .adm-list-item-content-arrow {
                    padding-top: 4px;
                  }
                  .adm-list-item:nth-child(1) {
                    padding-left: 0;
                    .adm-list-item-content:nth-child(1) {
                      border-top: 0;
                    }
                  }
                }
              }
            }
            .adm-list-item-content-prefix {
              padding: 10px 0;
              label {
                text-align: left;
              }
            }
            .adm-form-item-label {
              font-size: ${token.fontSize}px;
              line-height: 24px;
            }
            .adm-input-element {
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: ${token.fontSize}px;
              line-height: 24px;
            }
          }
        }
        .adm-form-footer {
          padding: ${token.paddingSM}px 0;
        }
      }

      .adm-form {
        .adm-list {
          .adm-list-body {
            border-top: none;
            .adm-list-item:nth-child(2) {
              & > .adm-list-item-content {
                & > .adm-list-item-content-main {
                  padding: 0;
                  .adm-list-item {
                    .adm-list-item-content-main {
                      padding: 10px 0;
                    }
                  }
                }
              }
            }
          }
        }
      }

      .ant-table-content {
        table {
          table-layout: fixed !important;
        }
      }
      .ant-table-thead {
        .ant-table-cell {
          padding: 4px 8px;
        }
      }

      .text_number {
        font-size: 16px;
      }

      .ant-table-cell {
        padding: 4px 8px;
        word-wrap: break-word;
        overflow-wrap: break-word;
        word-break: break-all;
      }
    }
  `,
}));
