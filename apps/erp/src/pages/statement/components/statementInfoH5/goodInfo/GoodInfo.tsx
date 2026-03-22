import { Alert, Flex, Radio, Typography } from '@slt/base-ui';
import {
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../../../types';
import {
  PRODUCT_PAYABLE_ALERT_TEXT,
  PRODUCT_RECEIVABLE_ALERT_TEXT,
} from '../../../utils/constants';
import { useEffect, useMemo, useState } from 'react';
import { GoodCollect } from './GoodCollect';
import { GoodReturnDetail } from './GoodReturnDetail';
import { BillDetail } from './BillDetail';
import { createStyles } from 'antd-style';
import { StatisticsItem } from '../StatisticsItem';
import { Divider } from 'antd-mobile';
import { transformResponseData } from '@/pages/statement/utils';
import { useStatementDetailContextContext } from '@/pages/statement/utils/PageContext';

type GoodInfoProps = {
  type: StatementType;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
};

const { Text } = Typography;

export const GoodInfo = (props: GoodInfoProps) => {
  const { type, infoType } = props;
  const { styles } = useStyles();
  const { goodsHeaderStatisticsData, getGoodsHeaderStatistics } =
    useStatementDetailContextContext();

  const headerStatistics = useMemo(() => {
    return transformResponseData(goodsHeaderStatisticsData, type);
  }, [type, goodsHeaderStatisticsData]);
  const [groupValue, setGroupValue] = useState('goodCollect');

  const tabItems = [
    {
      label: '商品汇总',
      children: <GoodCollect type={type} infoType={infoType} />,
      key: 'goodCollect',
    },
    {
      label:
        type === StatementTypeEnum.客户
          ? '商品销售及退货明细'
          : '商品采购及退货明细',
      children: <GoodReturnDetail type={type} infoType={infoType} />,
      key: 'goodDetail',
    },
    {
      label: '单据明细',
      children: <BillDetail type={type} infoType={infoType} />,
      key: 'billDetail',
    },
  ];

  useEffect(() => {
    getGoodsHeaderStatistics();
  }, [getGoodsHeaderStatistics]);

  return (
    <Flex className={styles.good_info} vertical>
      <Text className="title mb-base text-base">
        {type === StatementTypeEnum.客户 ? '商品应收' : '商品应付'}
      </Text>
      <Alert
        message={
          type === StatementTypeEnum.客户
            ? PRODUCT_RECEIVABLE_ALERT_TEXT
            : PRODUCT_PAYABLE_ALERT_TEXT
        }
        type="info"
      />
      <Flex className="statistics_info">
        {headerStatistics.map((item, index) => (
          <StatisticsItem {...item} key={index} />
        ))}
      </Flex>
      <Divider className="!my-sm" />
      <Radio.Group
        className="radio_tab"
        value={groupValue}
        buttonStyle="solid"
        onChange={(e) => setGroupValue(e.target.value as string)}
      >
        <Radio.Button value="goodCollect">商品汇总</Radio.Button>
        <Radio.Button value="goodDetail">
          {type === StatementTypeEnum.客户
            ? '商品销售及退货明细'
            : '商品采购及退货明细'}
        </Radio.Button>
        <Radio.Button value="billDetail">单据明细</Radio.Button>
      </Radio.Group>
      {tabItems.find((item) => item.key === groupValue)?.children}
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  good_info: css`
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

    .radio_tab {
      display: flex;
      margin-bottom: ${token.marginSM}px;
      .ant-radio-button-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 30px;
        padding: 0;
        flex: 1;
      }
      .ant-radio-button-wrapper:nth-child(2) {
        flex: 2;
      }
      .ant-radio-button-wrapper-checked:not(
          .ant-radio-button-wrapper-disabled
        ):hover {
        background-color: #1677ff;
      }
    }

    .good_collect,
    .good_return_detail,
    .bill_detail {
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

    .good_return_detail,
    .bill_detail {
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
    }
  `,
}));
