import {
  Flex,
  QuestionCircleOutlined,
  Tooltip,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { StatementTypeEnum, type StatementType } from '../types';
import {
  PRODUCT_TOTAL_SUPPLIER_TIP_TEXT,
  PRODUCT_TOTAL_CLIENT_TIP_TEXT,
} from './constants';

/** 账单信息——基本信息 */
export const getBaseInfoConfigs = (
  type: StatementType,
): FormItemConfigDTO[] => {
  return [
    {
      key: 'statementNo',
      type: 'plainText',
      formItemProps: {
        label: '账单号',
        name: 'statementNo',
      },
    },
    {
      key: 'synergyStatementNo',
      type: 'plainText',
      formItemProps: {
        label: '协同对账单号',
        name: 'synergyStatementNo',
      },
    },
    {
      key: 'merchantName',
      type: 'plainText',
      formItemProps: {
        label: type === StatementTypeEnum.客户 ? '客户名称' : '供应商名称',
        name: 'merchantName',
      },
    },
    {
      key: 'statementTime',
      type: 'plainText',
      formItemProps: {
        label: '对账时间范围',
        name: 'statementTime',
      },
    },
    ...(type === StatementTypeEnum.客户
      ? [
          {
            key: 'lastRepaymentTime',
            type: 'plainText',
            formItemProps: {
              label: '最后还款时间',
              name: 'lastRepaymentTime',
            },
          },
        ]
      : []),
    {
      key: 'billsCount',
      type: 'plainText',
      formItemProps: {
        label: '单据总数',
        name: 'billsCount',
      },
    },
    {
      key: 'goodsCount',
      type: 'plainText',
      formItemProps: {
        label: (
          <Flex align="center">
            <Typography.Text className="mr-xs text-base" type="secondary">
              商品总数
            </Typography.Text>
            <Tooltip
              title={
                type === StatementTypeEnum.客户
                  ? PRODUCT_TOTAL_CLIENT_TIP_TEXT
                  : PRODUCT_TOTAL_SUPPLIER_TIP_TEXT
              }
            >
              <QuestionCircleOutlined />
            </Tooltip>
          </Flex>
        ),
        name: 'goodsCount',
      },
    },
    {
      key: 'goodsSpuKindCount',
      type: 'plainText',
      formItemProps: {
        label: '商品种类数',
        name: 'goodsSpuKindCount',
      },
    },
  ];
};

/** 账单信息——其他信息 */
export const getOtherInfoConfigs = (isMobile = false): FormItemConfigDTO[] => {
  return [
    {
      key: 'statementFinishTime',
      type: 'plainText',
      formItemProps: {
        label: '对账完成时间',
        name: 'statementFinishTime',
      },
    },
    {
      key: 'createUserName',
      type: 'plainText',
      formItemProps: {
        label: '创建人',
        name: 'createUserName',
      },
    },
    {
      key: 'gmtCreate',
      type: 'plainText',
      formItemProps: {
        label: '创建时间',
        name: 'gmtCreate',
      },
    },
    {
      key: 'modifiedUserName',
      type: 'plainText',
      formItemProps: {
        label: '修改人',
        name: 'modifiedUserName',
      },
    },
    {
      key: 'gmtModified',
      type: 'plainText',
      formItemProps: {
        label: '修改时间',
        name: 'gmtModified',
      },
    },
    {
      key: 'invoiceNo',
      type: 'plainText',
      formItemProps: {
        label: '发票单号',
        name: 'invoiceNo',
      },
    },
    {
      key: 'remark',
      type: 'plainText',
      colProps: isMobile ? undefined : { span: 12 },
      formItemProps: {
        label: '账单备注',
        name: 'remark',
      },
    },
    {
      key: 'attachmentUrl',
      type: 'attachmentUpload',
      colProps: { span: 24 },
      formItemProps: {
        label: '发票附件',
        name: 'attachmentUrl',
        className: 'attachment_view',
      },
      fieldProps: {
        isView: true,
        showCount: false,
        uploadStyle: 'drop',
        needDescription: false,
        className: 'attachment_ele',
      },
    },
  ];
};
