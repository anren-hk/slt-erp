import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Flex, IconFont, Image, Typography } from '@slt/base-ui';
import type { CheckResultDTO } from '@slt/services';
import { manualRecalculateFail } from '@slt/utils';
import { useCallback } from 'react';
import { CreateReturnBillStatusType, GenBillStatusType } from '../../constants';

type Props = {
  checkResult?: CheckResultDTO[];
};

export const CheckErrorTips = (props: Props) => {
  const { checkResult = [] } = props;
  const { openTab } = useOpenTab();

  const handleToOrderMgmt = useCallback(() => {
    openTab(routerMap.orderManagement.route, {
      tabSearch: {
        genBillStatusList: [GenBillStatusType['生成失败']],
      },
    });
  }, [openTab]);

  const handleToAfterSaleOrderMgmt = useCallback(() => {
    openTab(routerMap.afterSaleOrderList.route, {
      tabSearch: {
        genBillStatusList: [CreateReturnBillStatusType['生成失败']],
      },
    });
  }, [openTab]);

  return (
    <Flex gap={12} vertical justify="center" align="center" className="h-full">
      <Image preview={false} src={manualRecalculateFail} height={171} />
      <Typography.Title level={4} className="mt-sm">
        异常提示
      </Typography.Title>
      <Typography.Text>
        检查到以下模块中存在生成失败的销售出库单或销售退货单，建议把失败单据手工重新生成成功后，再继续核算成本，否则可能会造成成本核算不准确
      </Typography.Text>
      <Flex
        vertical
        gap={12}
        className="w-[800px] bg-fill-tertiary px-lg py-base"
      >
        {checkResult.map((item, idx) => {
          const { type, errorData } = item;
          const { failCount = 0 } = errorData || {};
          const isOrderMgmt = type === 4; // type=4为订单处理; type=5为售后处理
          const iconType = `icon-${isOrderMgmt ? 'dingdanchuli' : 'shouhouguanli1'}`;

          return failCount > 0 ? (
            <Flex key={idx} justify="space-between" align="center">
              <Flex align="center">
                <IconFont type={iconType} className="text-[20px]" />
                <Typography.Text className="ml-xxs mr-sm text-base">
                  {isOrderMgmt ? '订单处理' : '售后管理'}
                </Typography.Text>
                <Typography.Text type="secondary" className="text-base">
                  有<Typography.Text type="danger">{failCount}</Typography.Text>
                  {isOrderMgmt
                    ? '张订单发货后生成销售出库单失败'
                    : '张售后单确认收货后生成销售退货单失败'}
                </Typography.Text>
              </Flex>
              <Typography.Link
                className="text-base"
                onClick={
                  isOrderMgmt ? handleToOrderMgmt : handleToAfterSaleOrderMgmt
                }
              >
                去处理
              </Typography.Link>
            </Flex>
          ) : null;
        })}
      </Flex>
    </Flex>
  );
};
