import {
  ConfigForm,
  Flex,
  Form,
  FullSpin,
  Partition,
  Tag,
  Typography,
} from '@slt/base-ui';
import {
  getBaseInfoConfigs,
  getOtherInfoConfigs,
} from '../../../utils/formConfig';
import { CollectionInfo } from './CollectionInfo';
import { StatementTypeEnum, type StatementType } from '../../../types';
import { useMemo } from 'react';
import { formatTimeRange } from '../../../utils/formatData';
import { useStatementDetailContextContext } from '@/pages/statement/utils/PageContext';
import { createStyles } from 'antd-style';
import { cloneDeep } from 'lodash-es';
import {
  getTagInfo,
  transformInvoiceAttachment,
} from '@/pages/statement/utils';
import dayjs from 'dayjs';
import { getTagByUserType } from '@/utils/tags';

type BillInfoProps = {
  type: StatementType;
  isLoading: boolean;
};

export const BillInfo = (props: BillInfoProps) => {
  const { type, isLoading } = props;
  const [form] = Form.useForm();
  const { billInfoData } = useStatementDetailContextContext();
  const { styles } = useStyles();

  const merchantName = useMemo(() => {
    const _merchantName = billInfoData?.merchantName;
    const type = billInfoData?.customerSourceType;
    if (!type) {
      return _merchantName;
    }

    const TagElement = getTagByUserType({ type });
    const labelElement = TagElement ? (
      <Flex align="center">
        {TagElement}
        <Typography.Text title={_merchantName}>{_merchantName}</Typography.Text>
      </Flex>
    ) : (
      _merchantName
    );
    return labelElement;
  }, [billInfoData?.customerSourceType, billInfoData?.merchantName]);

  const initialValues = useMemo(() => {
    if (!billInfoData) {
      return {};
    }

    const newData = cloneDeep(billInfoData);
    const {
      statementStartTime = '',
      statementEndTime = '',
      lastRepaymentTime,
    } = newData;

    const newStatementTime = formatTimeRange([
      statementStartTime,
      statementEndTime,
    ]);
    // 处理附件
    const attachmentUrl = transformInvoiceAttachment(newData.attachmentUrl);

    const formValues = {
      ...billInfoData,
      statementTime: newStatementTime,
      lastRepaymentTime: lastRepaymentTime
        ? dayjs(lastRepaymentTime).format('YYYY-MM-DD')
        : lastRepaymentTime,
      moneyInfo: {
        ...billInfoData,
      },
      merchantName: merchantName,
      attachmentUrl,
    };

    form.setFieldsValue(formValues);

    return formValues;
  }, [billInfoData, form, merchantName]);

  const tagColor = useMemo(() => {
    return getTagInfo(type, billInfoData?.receiveStatus);
  }, [type, billInfoData?.receiveStatus]);

  if (isLoading) {
    return <FullSpin spinning={isLoading} className="h-full" />;
  }
  return (
    <Form
      id="1749113126515_billInfo"
      autoFocusField={false}
      enableUnsavedWarning={false}
      scrollToFirstError={{ block: 'center' }}
      form={form}
      initialValues={initialValues}
    >
      <Flex vertical gap={28}>
        <Partition title="基本信息" className="pb-0" id="baseInfo">
          <ConfigForm
            className={styles.config_form}
            proportion={4}
            isShowAll
            list={getBaseInfoConfigs(type)}
          />
        </Partition>
        <Partition
          title={
            <Flex align="center" justify="center">
              <Typography.Title level={4} className="!mb-0">
                {type === StatementTypeEnum.客户 ? '收款信息' : '付款信息'}
              </Typography.Title>
              {tagColor ? (
                <Tag color={tagColor.color} className="ml-base font-regular">
                  {tagColor.text}
                </Tag>
              ) : null}
            </Flex>
          }
          id="moneyInfo"
        >
          <Form.Item name="moneyInfo" className="mb-0">
            <CollectionInfo type={type} />
          </Form.Item>
        </Partition>
        <Partition title="其他信息" id="otherInfo">
          <ConfigForm
            proportion={4}
            className={styles.config_form}
            isShowAll
            list={getOtherInfoConfigs()}
          />
        </Partition>
      </Flex>
    </Form>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  config_form: css`
    .ant-form-item {
      margin-bottom: 0;
      .ant-col {
        label {
          font-size: ${token.fontSizeLG}px;
          line-height: 22px;
          color: ${token.colorTextDescription};
        }
        .ant-form-item-control-input {
          margin-left: 8px;
          span {
            font-size: ${token.fontSizeLG}px;
            line-height: 22px;
          }
        }
      }
    }
  `,
}));
