import { useOpenTab } from '@/hooks/useOpenTab';
import { CreateReturnBillStatusType } from '@/pages/afterSaleOrderManagement/afterSaleOrderList/constants';
import { GenBillStatusType } from '@/pages/order/orderManagement/constants';
import { routerMap } from '@/router/routerMap';
import { Alert, Flex, Typography, type TextProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';

type AlertTopProps = {
  isClient: boolean;
  unsettledBillNos: string[];
  failGenOutBillCount: number;
  failGenReturnBillCount: number;
  handleToBillListPage: (search: CommonRecord) => void;
};

const { Text, Link } = Typography;

type FailMsgType = {
  msg: JSX.Element | string;
  type?: TextProps['type'];
};

export const AlertTop = (props: AlertTopProps) => {
  const {
    isClient,
    unsettledBillNos,
    failGenOutBillCount,
    failGenReturnBillCount,
    handleToBillListPage,
  } = props;

  const receiveText = isClient ? '收' : '付';
  const { openTab } = useOpenTab();

  const handleToOrderManagement = () => {
    const route = routerMap.orderManagement.route;

    openTab(route, {
      tabSearch: {
        genBillStatusList: [GenBillStatusType['生成失败']],
      },
    });
  };

  const handleToAfterSaleOrderManagement = () => {
    const route = routerMap.afterSaleOrderList.route;

    openTab(route, {
      tabSearch: {
        genBillStatusList: [CreateReturnBillStatusType['生成失败']],
      },
    });
  };

  const alertList: FailMsgType[] = [];
  if (failGenOutBillCount > 0 || failGenReturnBillCount > 0) {
    let failGenOutMsg;
    let failGenReturnMsg;
    if (failGenOutBillCount > 0) {
      failGenOutMsg = (
        <Text type="danger">
          订单处理有{failGenOutBillCount}张生成失败的销售出库单，
        </Text>
      );
    }

    if (failGenReturnBillCount > 0) {
      failGenReturnMsg = (
        <Text type="danger">
          售后处理有{failGenReturnBillCount}张生成失败的销售退货单，
        </Text>
      );
    }

    const failGenBillMsg = (
      <Text type="danger">
        检测到系统内，{failGenOutMsg}
        {failGenReturnMsg}
        可能导致对账单数和金额均不准，建议先去重新生成成功后再来对账
        {failGenOutMsg ? (
          <Link className="ml-xs" onClick={handleToOrderManagement}>
            去订单处理
          </Link>
        ) : null}
        {failGenReturnMsg ? (
          <Link className="ml-xs" onClick={handleToAfterSaleOrderManagement}>
            去售后处理
          </Link>
        ) : null}
      </Text>
    );
    alertList.push({
      msg: failGenBillMsg,
      type: 'danger',
    });
  }
  if (unsettledBillNos.length > 0) {
    const unsettledBillMsg = (
      <Text>
        检测到当前系统内有
        <Text type="danger">{unsettledBillNos.length}</Text>张{receiveText}
        款单的{receiveText}
        款金额未结算到具体业务单据上，可能导致参与对账的业务单据的已
        {receiveText}金额不准，建议先去结算后再来对账
        <Link
          className="ml-xs"
          onClick={() =>
            handleToBillListPage({
              billNoList: unsettledBillNos,
            })
          }
        >
          去结算
        </Link>
      </Text>
    );
    alertList.push({
      msg: unsettledBillMsg,
    });
  }
  return (
    <Flex className="bg-white px-xs pt-xs">
      <Alert
        className="w-full"
        type="info"
        message={
          <Flex vertical>
            {alertList.map((alert, index) => {
              if (alertList.length === 1) {
                return (
                  <Text key={index} type={alert.type}>
                    {alert.msg}
                  </Text>
                );
              }
              return (
                <Text key={index} type={alert.type}>
                  {index + 1}、{alert.msg}
                </Text>
              );
            })}
          </Flex>
        }
      />
    </Flex>
  );
};
