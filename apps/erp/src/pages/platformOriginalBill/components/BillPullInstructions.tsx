import { useMemo } from 'react';
import { Button, Flex, Modal, Typography } from '@slt/base-ui';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { PlatformBillType } from '@/pages/platformOriginalBill/constants';
import { externalUrl } from '@/constants/externalUrl';
import { usePlatformBillContext } from './context/PlatformBillContext';

export const BillPullInstructions = () => {
  const { platformType } = usePlatformBillContext();
  const { openTab } = useOpenTab();

  const platformTitle = useMemo(() => {
    if (platformType === PlatformBillType.淘系账单) {
      return '支付宝账单';
    }
    return PlatformBillType[platformType];
  }, [platformType]);

  const documentLink = useMemo(() => {
    if (
      [PlatformBillType.淘系账单, PlatformBillType.京东账单].includes(
        platformType,
      )
    ) {
      return (
        <Typography.Link
          target="_blank"
          href={
            platformType === PlatformBillType.淘系账单
              ? externalUrl.alipayBillPullAuthDoc
              : externalUrl.jdBillPullAuthDoc
          }
        >
          《{platformTitle}拉取授权说明文档》
        </Typography.Link>
      );
    }
    return <span />;
  }, [platformTitle, platformType]);

  const thirdInstruction = useMemo(() => {
    if (platformType === PlatformBillType.淘系账单) {
      return (
        <Typography.Text>
          3、多家店铺如果绑定同一个支付宝收付款，为了避免重复下载账单，建议同一个支付宝只绑定一个店铺授权拉取账单即可，后续可通过【线上单号对应实际店铺】区分账单来源
        </Typography.Text>
      );
    }
    if (platformType === PlatformBillType.京东账单) {
      return (
        <Typography.Text>
          3、京东拉取账单授权后，所有数据为授权之日起的数据，未包含历史数据，当日只能拉取T-1日数据
        </Typography.Text>
      );
    }
    return null;
  }, [platformType]);

  return (
    <Modal
      type="view"
      title="账单拉取说明"
      trigger={<Button>账单拉取说明</Button>}
      extraFooterNode={documentLink}
      cancelButtonProps={false}
      okText="确认"
      onOk={(close: () => void) => {
        close();
      }}
    >
      <Flex vertical gap={8}>
        <Typography.Text>
          1、如需支持拉取{platformTitle}，需要提前去
          <Typography.Link
            href="#"
            style={{ color: '#1890ff', textDecoration: 'none' }}
            onClick={(e) => {
              e.preventDefault();
              openTab(routerMap.shopManagement.route);
            }}
          >
            【店铺管理—操作列】
          </Typography.Link>
          进行账单拉取授权
        </Typography.Text>

        <Typography.Text>
          2、授权后，系统会自动拉取账单，一般每天下午
          {platformType === PlatformBillType.微信小店账单 ? '4点半' : '1点'}
          ，会将昨日账单数据下载到系统中
        </Typography.Text>

        {thirdInstruction}
      </Flex>
    </Modal>
  );
};
