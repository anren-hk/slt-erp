import { StatisticsItem } from '@/components/biz/StatisticsItem';
import {
  ApiSelect,
  Button,
  Flex,
  Form,
  Modal,
  msgError,
  msgSuccess,
  Typography,
  type ButtonProps,
} from '@slt/base-ui';
import {
  useCallback,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  basicFinanceSettleAccountQueryDefaultAccount,
  financeSettleAccountSelectInputV2,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { copyToClipboard } from '@slt/base-utils';
import { SynergyStatusType } from '@slt/utils';
import { AccountSelect } from '../appConfigForm/formComponents/AccountSelect';

const { Text, Link } = Typography;

export enum TransactionObjectTypeEnum {
  '客户' = 1,
  '供应商' = 2,
}

type GoTransactionModalProps = {
  /** 是否是对账单的去收款 */
  isStatement?: boolean;
  /** 交易对象类型，1、客户，2、供应商 */
  type: TransactionObjectTypeEnum;
  /** 弹窗信息展示需要的信息 */
  dataInfo: GoTransactionDataInfo;
  buttonProps?: ButtonProps;
  /** 打开弹窗的方法 */
  handleOpen: (
    setModalVisible: Dispatch<SetStateAction<boolean>>,
  ) => void | Promise<void>;
  /** 点击确认后需要执行的异步（会直接关闭弹窗）操作 */
  handleConfirm: (values: GoTransactionFieldType) => void | Promise<void>;
};

export type GoTransactionDataInfo = {
  /** 本次交易单数 */
  count?: number;
  /** 本次待收金额 */
  waitAmount?: number;
  /** 本次收款金额 */
  amount?: number;
  /** 其他收款单占用的单据的编号 */
  occupyReceiveBillNoList?: string[];
  /** 已付款完成的单据的编号 */
  needlessReceiveBillNoList?: string[];
  /** 被过滤的单据数量 */
  filteredCount: number;
};

export type GoTransactionFieldType = {
  /** 本次收款账户 */
  accountId: string;
};

type MsgListType = {
  msg: string;
  onClick?: () => void;
  onCopy?: () => void;
};

export const GoTransactionModal = (props: GoTransactionModalProps) => {
  const {
    isStatement = false,
    type,
    dataInfo,
    buttonProps,
    handleOpen,
    handleConfirm,
  } = props;

  const { openTab } = useOpenTab();

  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const typeText = useMemo(
    () => (type === TransactionObjectTypeEnum.客户 ? '收' : '付'),
    [type],
  );

  const { data: accountData } = useQuery(
    basicFinanceSettleAccountQueryDefaultAccount(),
  );

  const goToReceiptOrPaymentByType = useCallback(() => {
    if (type === TransactionObjectTypeEnum.客户) {
      openTab(routerMap.receivedBill.route, {
        tabSearch: {
          billDateTime: [],
          businessBillNoList: dataInfo.occupyReceiveBillNoList,
          synergyStatusList: [SynergyStatusType.待审核],
        },
      });
    } else {
      openTab(routerMap.payBillList.route, {
        tabSearch: {
          billDateTime: [],
          businessBillNoList: dataInfo.occupyReceiveBillNoList,
          synergyStatusList: [SynergyStatusType.待审核],
        },
      });
    }
  }, [openTab, type, dataInfo.occupyReceiveBillNoList]);

  const handleNeedlessCopyBillNo = useCallback(() => {
    const { needlessReceiveBillNoList = [] } = dataInfo;
    if (needlessReceiveBillNoList.length > 0) {
      copyToClipboard(needlessReceiveBillNoList.join(','))
        .then(() => {
          msgSuccess('复制成功');
        })
        .catch(() => {
          msgError('复制失败');
        });
    }
  }, [dataInfo]);

  const handleOccupyCopyBillNo = useCallback(() => {
    const { occupyReceiveBillNoList = [] } = dataInfo;
    if (occupyReceiveBillNoList.length > 0) {
      copyToClipboard(occupyReceiveBillNoList.join(','))
        .then(() => {
          msgSuccess('复制成功');
        })
        .catch(() => {
          msgError('复制失败');
        });
    }
  }, [dataInfo]);

  const msgList = useMemo(() => {
    const {
      occupyReceiveBillNoList = [],
      needlessReceiveBillNoList = [],
      filteredCount,
    } = dataInfo;

    const list: MsgListType[] = [];

    if (occupyReceiveBillNoList.length > 0) {
      list.push({
        msg: `已自动过滤${occupyReceiveBillNoList.length}条被其他待审核${typeText}款单结算的单据`,
        onClick: goToReceiptOrPaymentByType,
        onCopy: handleOccupyCopyBillNo,
      });
    }
    if (filteredCount > 0 && needlessReceiveBillNoList.length > 0) {
      const msg = isStatement
        ? `已自动过滤${dataInfo.filteredCount}条已${typeText}款完成的单据，可在对账单详情【商品应${typeText}-单据明细】【其他应${typeText}及调账】通过${typeText}款状态=已${typeText}款查询出来`
        : `已自动过滤${dataInfo.filteredCount}条已${typeText}款完成的单据，可通过${typeText}款状态=已${typeText}款查询出来`;
      list.push({
        msg,
        onCopy: handleNeedlessCopyBillNo,
      });
    }
    return list;
  }, [
    isStatement,
    dataInfo,
    typeText,
    goToReceiptOrPaymentByType,
    handleOccupyCopyBillNo,
    handleNeedlessCopyBillNo,
  ]);

  const handleClose = () => {
    setModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (values: GoTransactionFieldType) => {
    if (!values.accountId) {
      msgError(`请选择本次${typeText}款账户`);
      return;
    }

    handleClose();
    void handleConfirm(values);
  };

  return (
    <Modal
      title={`去${typeText}款`}
      type="edit"
      size="m"
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={handleClose}
      trigger={
        <Button {...buttonProps} onClick={() => handleOpen(setModalVisible)}>
          {`去${typeText}款`}
        </Button>
      }
    >
      <Flex vertical>
        <Flex justify="space-between" className="mb-xl">
          <StatisticsItem
            label={`本次${typeText}款单数`}
            value={dataInfo.count}
          />
          <StatisticsItem
            label={`本次待${typeText}金额`}
            value={dataInfo.waitAmount}
          />
          <StatisticsItem
            label={`本次${typeText}款金额`}
            value={dataInfo.amount}
          />
        </Flex>
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={handleSubmit}
          wrapperCol={{ span: 10 }}
          autoComplete="off"
          initialValues={{
            accountId: accountData?.id,
          }}
        >
          <Form.Item
            label={<Text className="text-base">本次{typeText}款账户：</Text>}
            name="accountId"
          >
            <AccountSelect allowClear={false} searchKey="searchKey" />
          </Form.Item>
        </Form>
        {msgList && msgList.length > 0 ? (
          <Text type="secondary">
            <Text className="font-strong text-error">注：</Text>
            <br />
            {msgList.map((text, index) => (
              <Flex key={index}>
                <Text className="font-strong text-error">{index + 1}、</Text>
                <Text className="flex-1 font-strong text-error">
                  {text.msg}
                  {text.onClick ? (
                    <Link onClick={text.onClick} className="ml-md">
                      去查看
                    </Link>
                  ) : null}
                  {text.onCopy ? (
                    <Link onClick={text.onCopy} className="ml-md">
                      复制单号
                    </Link>
                  ) : null}
                </Text>
                <br />
              </Flex>
            ))}
          </Text>
        ) : null}
      </Flex>
    </Modal>
  );
};
