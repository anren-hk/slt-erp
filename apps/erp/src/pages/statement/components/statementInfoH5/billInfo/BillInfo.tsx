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
import { Divider } from 'antd-mobile';
import {
  getTagInfo,
  transformInvoiceAttachment,
} from '@/pages/statement/utils';
import { cloneDeep } from 'lodash-es';
import dayjs from 'dayjs';

type BillInfoProps = {
  type: StatementType;
  isLoading: boolean;
};

export const BillInfo = (props: BillInfoProps) => {
  const { type, isLoading } = props;
  const [form] = Form.useForm();
  const { billInfoData } = useStatementDetailContextContext();
  const { styles } = useStyles();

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
      attachmentUrl,
    };

    form.setFieldsValue(formValues);

    return formValues;
  }, [billInfoData, form]);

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
      <Flex vertical className="overflow-hidden bg-white pb-base">
        <Partition
          title="基本信息"
          className="!px-base pb-0 pt-sm"
          titleClassName="!text-base"
          id="baseInfo"
        >
          <ConfigForm
            className={styles.config_form}
            proportion={1}
            isShowAll
            list={getBaseInfoConfigs(type)}
          />
        </Partition>
        <Divider className="!mx-base !my-sm" />
        <Partition
          className="!px-base !py-0"
          title={
            <Flex>
              <Typography.Title level={4} className="!mb-0 !text-base">
                {type === StatementTypeEnum.客户 ? '收款信息' : '付款信息'}
              </Typography.Title>
              {tagColor ? (
                <Tag
                  color={tagColor.color}
                  className="flex-center ml-sm h-[20px] font-regular"
                >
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
        <Divider className="!mx-base !my-sm" />
        <Partition
          title="其他信息"
          className="!px-base !py-0"
          titleClassName="!text-base"
          id="otherInfo"
        >
          <ConfigForm
            className={styles.config_form}
            proportion={1}
            isShowAll
            list={getOtherInfoConfigs(true)}
          />
        </Partition>
      </Flex>
    </Form>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  config_form: css`
    .attachment_view {
      .ant-row {
        flex-direction: column;
        align-items: flex-start !important;
        .attachment_ele {
          div:nth-child(2) {
            padding: 4px 0 0 0;
          }
        }
      }
    }
    .ant-form-item {
      margin-bottom: 0;
      .ant-form-item-row {
        flex-wrap: unset;
        align-items: center;
        .ant-form-item-label {
          flex: none !important;
          max-width: none !important;
          padding-bottom: 0;
          margin-right: 2px;
          label {
            height: 22px;
            font-size: 14px;
            color: ${token.colorTextDescription};
          }
        }
        .ant-form-item-control {
          flex: unset !important;
          .ant-form-item-control-input {
            min-height: 22px;
          }
        }
      }
    }
  `,
}));
