import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Alert,
  Flex,
  message,
  Modal,
  msgSuccess,
  Spin,
  Typography,
} from '@slt/base-ui';
import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';
import { useMutation, useQuery } from '@slt/net-query';
import {
  cloudWarehousePushGoodsConfirm,
  cloudWarehousePushGoodsPre,
} from '@slt/services';
import { useState } from 'react';
import { AppKeyConfigTypeEnum, PushTypeEnum } from '../../utils';
import { twMerge } from 'tailwind-merge';
import { useCloudWarehouseConsoleContext } from '../../context/store';
import { ASYNC_API_SUCCESS_TIPS, EnableGoodsEnum } from '@slt/utils';
import { useStyles } from './styles';

/** 商品推送云仓 */

interface Props {
  trigger?: JSX.Element;
}

export const GoodsPushCloudWarehouse = (props: Props) => {
  const { trigger } = props;

  const [pushType, setPushType] = useState<PushTypeEnum | null>(null);
  const [selectedList, setSelectedList] = useState<any[]>([]);

  const { styles } = useStyles();

  const { activeWarehouse } = useCloudWarehouseConsoleContext();
  const { mutate: save } = useMutation(cloudWarehousePushGoodsConfirm);

  const handleSetPushType = (type: PushTypeEnum) => {
    if (pushType === type) {
      setPushType(null);
    } else {
      setPushType(type);
    }
  };

  const { openTab } = useOpenTab();
  const {
    data: pushGoodsPreData,
    isLoading,
    reload: reloadPushGoodsPre,
  } = useQuery(cloudWarehousePushGoodsPre({ id: activeWarehouse!.id }), {
    queryOptions: {
      enabled: false,
    },
  });

  const handleOpenGoodsInfo = () => {
    openTab(routerMap.goodsInfo.route);
  };

  const handleBeforeTrigger = () => {
    setSelectedList([]);
    setPushType(null);

    reloadPushGoodsPre();
    return true;
  };

  const handleOk = async (cb: () => void) => {
    if (!pushType) {
      message.error('请先选择同步商品范围');
      return;
    }

    if (pushType === PushTypeEnum.CustomFilter && !selectedList.length) {
      message.error('请选择商品');
      return;
    }

    const params: {
      configType: string;
      pushType: number;
      cloudWarehouseId: string;
      skuIdList?: string[];
    } = {
      configType: AppKeyConfigTypeEnum.WMS,
      pushType,
      cloudWarehouseId: activeWarehouse!.id,
    };

    if (pushType === PushTypeEnum.CustomFilter) {
      params.skuIdList = selectedList.map((item) => item.id);
    }

    const { success } = await save(params);

    if (success) {
      msgSuccess(ASYNC_API_SUCCESS_TIPS);
      cb();
    }
  };

  return (
    <Modal
      type="edit"
      trigger={trigger}
      okText="推送云仓"
      title="商品推送云仓"
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={16}>
        <Alert
          message={
            <Flex>
              <Typography.Text>商品数据来源于【</Typography.Text>
              <Typography.Link onClick={handleOpenGoodsInfo}>
                商品信息
              </Typography.Link>
              <Typography.Text>】</Typography.Text>
            </Flex>
          }
          type="info"
          showIcon
        />
        <Flex vertical gap={8}>
          <Typography.Text className="text-lg font-strong">
            请选择同步商品范围
          </Typography.Text>
          <Spin spinning={isLoading}>
            <Flex gap={32}>
              <Flex
                flex={1}
                vertical
                gap={8}
                className={twMerge(
                  'cursor-pointer rounded bg-fill-secondary py-xxs',
                  pushType === PushTypeEnum.UnSynced && styles.selected,
                )}
                onClick={() => handleSetPushType(PushTypeEnum.UnSynced)}
              >
                <Typography.Text className="text-center">
                  未同步商品
                </Typography.Text>
                <Typography.Text className="text-center text-xl font-strong text-gold-6">
                  {pushGoodsPreData?.unSyncProduct}
                </Typography.Text>
              </Flex>
              <Flex
                flex={1}
                vertical
                gap={8}
                className={twMerge(
                  'cursor-pointer rounded bg-fill-secondary py-xxs',
                  pushType === PushTypeEnum.PendingUpdate && styles.selected,
                )}
                onClick={() => handleSetPushType(PushTypeEnum.PendingUpdate)}
              >
                <Typography.Text className="text-center">
                  待更新商品
                </Typography.Text>
                <Typography.Text className="text-center text-xl font-strong text-gold-6">
                  {pushGoodsPreData?.waitUpdateProduct}
                </Typography.Text>
              </Flex>
              <Flex
                flex={1}
                vertical
                gap={8}
                className={twMerge(
                  'cursor-pointer rounded bg-fill-secondary py-xxs',
                  pushType === PushTypeEnum.CustomFilter && styles.selected,
                )}
                onClick={() => handleSetPushType(PushTypeEnum.CustomFilter)}
              >
                <Typography.Text className="text-center">
                  自定义筛选
                </Typography.Text>
                <Flex gap={8} align="center" justify="center">
                  <Typography.Text className="text-center text-xl font-strong text-gold-6">
                    {selectedList.length}
                  </Typography.Text>
                  <AddGoodsSkuModal
                    title="商品选择"
                    tableId="1731480716221"
                    selectionType="checkbox"
                    extraParams={{
                      enable: EnableGoodsEnum.启用,
                    }}
                    distributionTypes={[GoodsSkuDistributionType.商品]}
                    trigger={(onClick) => (
                      <Typography.Link
                        onClick={(e) => {
                          e.stopPropagation();
                          onClick();
                        }}
                      >
                        选择商品
                      </Typography.Link>
                    )}
                    onOk={(data) => {
                      setSelectedList(data);
                      setPushType(PushTypeEnum.CustomFilter);
                    }}
                    echoData={() => selectedList}
                  />
                </Flex>
              </Flex>
            </Flex>
          </Spin>
        </Flex>
      </Flex>
    </Modal>
  );
};
