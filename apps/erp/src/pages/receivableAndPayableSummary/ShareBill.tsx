import {
  ColumnWidth,
  Flex,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  basicShareBillQuery,
  type ResponseHeaderStatisticsData,
  type ResponseShareBillData,
} from '@slt/services';
import {
  DEFAULT_AMOUNT,
  getSumToKeyByArray,
  PLACEHOLDER,
  UserType,
} from '@slt/utils';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { net } from '@slt/net';
import { bigNumberCalc } from '@slt/base-utils';
import { createStyles } from 'antd-style';
import dayjs from 'dayjs';
import {
  StatementCollectionStatusType,
  StatementPaymentStatusType,
} from '../statement/types';

const { Text } = Typography;

type Props = {
  type: 'client' | 'provider';
};

export const ShareBill = ({ type }: Props) => {
  // NOTE: singleRoutes中的页面无法使用useTabSearchParams获取路由参数
  const url = new URL(window.location.href);
  const search = new URLSearchParams(url.search);
  const params = search.get('params');
  const tenantType = search.get('tenantType');

  const [headerData, setHeaderData] = useState<ResponseHeaderStatisticsData>();
  const [dataSource, setDataSource] = useState<ResponseShareBillData[]>([]);
  const { styles, cx } = useStyles();
  const [tableScrollY, setTableScrollY] = useState(0);

  const isPrintPlant = useMemo(
    () => (Number(tenantType) as UserType) === UserType['印刷厂'],
    [tenantType],
  );
  const { isClient, defaultName, billTypeText } = useMemo(() => {
    const isClient = type === 'client';
    return {
      isClient,
      defaultName: isClient ? '客户' : '供应商',
      billTypeText: isClient ? '收' : '付',
    };
  }, [type]);

  const getTableData = (params: string) => {
    void net.fetch(basicShareBillQuery(params)).then((res) => {
      if (res.code !== 200) {
        return;
      }

      const data = res.data;
      if (!data) {
        return;
      }

      const {
        billCount = '0',
        receivableAmount = DEFAULT_AMOUNT,
        receivedAmount = DEFAULT_AMOUNT,
        arrearsAmount = DEFAULT_AMOUNT,
        beforeArrearsAmount = DEFAULT_AMOUNT,
        beforeAdvanceAmount = DEFAULT_AMOUNT,
        beforePagesArrearsAmount = DEFAULT_AMOUNT,
        startTime = '',
        endTime = '',
        tenantName = '',
      } = data;
      const newData = getSumToKeyByArray(
        bigNumberCalc(`${beforeArrearsAmount} + ${beforePagesArrearsAmount}`),
        data.list,
        'balanceReceivable',
        ['arrearsAmount'],
      );
      setHeaderData({
        billCount,
        receivableAmount,
        receivedAmount,
        arrearsAmount,
        beforeArrearsAmount,
        beforeAdvanceAmount,
        beforePagesArrearsAmount,
        startTime: startTime
          ? dayjs(startTime).format('YYYY年MM月DD日')
          : startTime,
        endTime: endTime ? dayjs(endTime).format('YYYY年MM月DD日') : endTime,
        tenantName,
      } as ResponseHeaderStatisticsData);
      setDataSource(newData);
    });
  };

  const renderBillNos = useCallback((value?: string) => {
    if (!value) {
      return PLACEHOLDER;
    }

    const newValue = value.split(',').filter(Boolean).join('；');
    return (
      <Text ellipsis title={newValue}>
        {newValue}
      </Text>
    );
  }, []);

  const tableColumns: TableColumnType<ResponseShareBillData>[] = [
    {
      width: ColumnWidth.Number,
      title: '序号',
      key: 'id',
    },
    {
      title: '对账状态',
      key: 'settlementStatus',
      width: ColumnWidth.Common,
      render: (value: number) => (
        <Typography.Text type={value ? 'success' : 'danger'}>
          {value ? '已完成' : '未完成'}
        </Typography.Text>
      ),
    },
    {
      title: '是否生成对账单',
      key: 'statementStatus',
      width: ColumnWidth.Time,
      render: (value: number) => (
        <Typography.Text type={value ? 'success' : 'danger'}>
          {value ? '已生成' : '未生成'}
        </Typography.Text>
      ),
    },
    {
      title: '对账单号',
      key: 'statementNo',
      width: ColumnWidth.Action,
      render: (value: string) => renderBillNos(value),
    },
    {
      title: `${billTypeText}款状态`,
      key: 'receiveStatus',
      width: ColumnWidth.Common,
      render: (value: number) => {
        return isClient
          ? StatementCollectionStatusType[value]
          : StatementPaymentStatusType[value];
      },
    },
    {
      title: `${billTypeText}款单号`,
      key: 'receiveBillNo',
      width: ColumnWidth.Action,
      render: (value: string) => renderBillNos(value),
    },
    {
      width: ColumnWidth.MiddleTime,
      title: '单据日期',
      key: 'billDateTime',
    },
    {
      width: ColumnWidth.MiddleTime,
      title: '单据编号',
      key: 'billNo',
    },
    {
      width: ColumnWidth.Common,
      title: '单据类型',
      key: 'billTypeName',
    },
    {
      width: ColumnWidth.Common,
      title: '业务类型',
      key: 'businessName',
    },
    {
      width: ColumnWidth.Remark,
      title: isClient ? '客户名称' : '供应商名称',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    ...(isPrintPlant
      ? [
          {
            width: ColumnWidth.Action,
            title: '业务对象',
            key: 'bizUserName',
          },
        ]
      : []),
    {
      width: ColumnWidth.Action,
      title: '店铺',
      key: 'shopName',
    },
    {
      width: ColumnWidth.Action,
      title: '线上交易单号',
      key: 'resourceOnlineBillNo',
    },
    {
      width: ColumnWidth.Action,
      title: '内部订单号',
      key: 'resourceBillNo',
    },
    {
      width: ColumnWidth.Action,
      title: '原始订单号',
      key: 'resourcePlatformBillNo',
    },
    {
      title: '关联售后订单号',
      key: 'relatedAfterOrderNo',
      width: ColumnWidth.Action,
      render: (value: string) => renderBillNos(value),
    },
    {
      title: '关联销售退货单号',
      key: 'relatedAfterSaleNo',
      width: ColumnWidth.Action,
      render: (value: string) => renderBillNos(value),
    },
    {
      width: ColumnWidth.Action,
      title: '单据备注',
      key: 'remark',
    },
    {
      title: '单据来源',
      key: 'sourceTypeDesc',
      width: ColumnWidth.Common,
    },
    {
      title: '商品数量',
      key: 'totalQuantity',
      width: ColumnWidth.Common,
    },
    {
      title: '商品总价',
      key: 'goodsTotalAmount',
      width: ColumnWidth.Common,
    },
    {
      title: `运费${isClient ? '收入' : '成本'}`,
      key: 'freightAmount',
      width: ColumnWidth.Common,
    },
    {
      width: ColumnWidth.MiddleTime,
      title: `应${billTypeText}金额`,
      key: 'receivableAmount',
    },
    {
      width: ColumnWidth.MiddleTime,
      title: `已${billTypeText}金额`,
      key: 'receivedAmount',
    },
    {
      width: ColumnWidth.MiddleTime,
      title: `待${billTypeText}金额`,
      key: 'arrearsAmount',
    },
    // {
    //   width: ColumnWidth.MiddleTime,
    //   title: `应${billTypeText}余额`,
    //   key: 'balanceReceivable',
    // },
    {
      width: ColumnWidth.Common,
      title: '业务员',
      key: 'salesManName',
    },
    {
      width: ColumnWidth.Common,
      title: '部门',
      key: 'departmentName',
    },
  ].map((item, index) => {
    if (index === 0) {
      return {
        ...item,
        render: (_, record, index) => (
          <Text className="text-sm" ellipsis>
            {index + 1}
          </Text>
        ),
      };
    }
    return item;
  });

  const balanceReceivable = useMemo(() => {
    if (!headerData) {
      return DEFAULT_AMOUNT;
    }

    const value = bigNumberCalc(
      `${headerData.beforeArrearsAmount} + ${headerData.arrearsAmount}`,
    );
    return value === '0' ? DEFAULT_AMOUNT : value;
  }, [headerData]);

  useEffect(() => {
    if (params) {
      getTableData(params);
    }
  }, [params]);

  useEffect(() => {
    const data_statistics = document.querySelector(
      '.data_statistics',
    ) as HTMLDivElement;
    if (data_statistics) {
      // 获取底部(包括padding)距离顶部的高度
      const bottomHeight = data_statistics.getBoundingClientRect().bottom;
      const windowHeight = window.innerHeight;
      const tableHeight = windowHeight - bottomHeight - 32 - 20;
      setTableScrollY(tableHeight);
    }
  }, []);

  return (
    <Flex vertical className={cx(styles.share_bill)}>
      <Flex className="header flex-wrap" vertical justify="center">
        <Text className="title">
          尊敬的{headerData?.tenantName || defaultName}
        </Text>
        <Flex className="text">
          {headerData?.startTime && headerData.endTime
            ? `${headerData?.startTime}-${headerData?.endTime}`
            : ''}
          账单已生成，请查收！
        </Flex>
      </Flex>
      <Flex className="context p-sm" vertical>
        <Flex className="data_statistics flex-wrap pb-md">
          <Flex
            className="mr-base mt-xs"
            vertical
            align="center"
            justify="center"
          >
            <Text className="text_number text-center text-primary">
              {headerData?.billCount ?? '0'}
            </Text>
            <Text>单据数</Text>
          </Flex>
          <Flex
            className="mr-base mt-xs"
            vertical
            align="center"
            justify="center"
          >
            <Text className="text_number text-center text-primary">
              {headerData?.receivableAmount ?? DEFAULT_AMOUNT}
            </Text>
            <Text>
              应{billTypeText}
              <Text className="text-sm">(元)</Text>
            </Text>
          </Flex>
          <Flex
            className="mr-base mt-xs"
            vertical
            align="center"
            justify="center"
          >
            <Text className="text_number text-center text-primary">
              {headerData?.receivedAmount ?? DEFAULT_AMOUNT}
            </Text>
            <Text>
              已{billTypeText}
              <Text className="text-sm">(元)</Text>
            </Text>
          </Flex>
          <Flex
            className="mr-base mt-xs"
            vertical
            align="center"
            justify="center"
          >
            <Text className="text_number text-center text-primary">
              {headerData?.arrearsAmount ?? DEFAULT_AMOUNT}
            </Text>
            <Text>
              待{billTypeText}
              <Text className="text-sm">(元)</Text>
            </Text>
          </Flex>
          <Flex
            className="mr-base mt-xs"
            vertical
            align="center"
            justify="center"
          >
            <Text className="text_number text-center text-error">
              {headerData?.beforeArrearsAmount ?? DEFAULT_AMOUNT}
            </Text>
            <Text>
              历史欠款
              <Text className="text-sm">(元)</Text>
            </Text>
          </Flex>
          <Flex
            className="mr-base mt-xs"
            vertical
            align="center"
            justify="center"
          >
            <Text className="text_number text-center text-error">
              {balanceReceivable}
            </Text>
            <Text>
              总应收
              <Text className="text-sm">(元)</Text>
            </Text>
          </Flex>
        </Flex>
        <Table<ResponseShareBillData>
          id="shareBill"
          columns={tableColumns}
          dataSource={dataSource}
          resizableHeader={false}
          loading={!(dataSource.length > 0)}
          pagination={false}
          bordered
          virtual
          scroll={{ y: tableScrollY }}
        />
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ css, token }) => ({
  share_bill: css`
    width: 100%;

    .context {
      padding: 12px 20px;

      .ant-table-content {
        table {
          table-layout: fixed !important;
        }
      }

      .text_number {
        font-size: 16px;
      }

      .ant-table-cell {
        padding: 4px 8px;
      }
    }

    .header {
      height: 203px;
      padding-left: 369px;
      background-image: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_3840_609_7a0a1b0b6a77-4ee8-9919-80ee2e9b11f6.png');
      background-repeat: no-repeat;
      background-size: cover;

      .title {
        height: 45px;
        background-image: linear-gradient(90deg, #477bff 0%, #5badff 100%);
        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
        padding-left: 24px;
        font-size: 32px;
        line-height: 44.8px;
        font-weight: 600;
        margin-bottom: 7px;
      }

      .text {
        color: #fff;
        width: fit-content;
        padding: 10px 24px;
        border-radius: 61px;
        font-size: 18px;
        line-height: 25.2px;
        font-weight: 500;
        background-image: linear-gradient(90deg, #477bff 0%, #5badff 100%);
      }
    }

    /* 手机端背景图片(屏幕宽度小于768px) */
    @media (max-width: 767px) {
      .header {
        height: 146px;
        padding-left: 126px;
        padding-right: 34px;
        background-image: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_1170_438_299523a61ada-4609-886e-843fbc9387c9.png');
        background-repeat: no-repeat;
        background-size: cover;

        .title {
          background-image: linear-gradient(90deg, #477bff 0%, #5badff 100%);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          height: 29px;
          border-radius: 61px;
          font-size: 21px;
          line-height: 29.4px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .text {
          color: #fff;
          width: fit-content;
          font-size: 12px;
          line-height: 16.8px;
          font-weight: 500;
          padding: 4px 12px;
          border-radius: 61px;
          background-image: linear-gradient(90deg, #477bff 0%, #5badff 100%);
        }
      }

      .context {
        padding: 12px;
      }

      .data_statistics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
      }
    }
  `,
}));
