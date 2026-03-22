import { Flex, Form, Image, Radio, Typography } from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import { Fragment, useMemo } from 'react';
import { usePlatformRolloutModalContext } from '../contexts';
import { TemplateList } from './TemplateList';
import { dyFreightTemplateUrl, freightTemplateListName } from './constants';
import type { UpdateRolloutRecordedList } from '../types';
import type { BasicPlatformRolloutSupportTypesVO } from '@slt/services';

/**
 * @description 抖音铺货设置
 * @author anye
 * @date 2025-01-11
 */
export const DyContent = ({
  shops,
  platformInfo,
}: {
  shops: UpdateRolloutRecordedList[];
  platformInfo: BasicPlatformRolloutSupportTypesVO[];
}) => {
  const { selectedPlatform, selectedShops, isUpdateRollout } =
    usePlatformRolloutModalContext();

  const selectedPlatformMap = useMemo(() => {
    if (isUpdateRollout) {
      return platformInfo;
    } else {
      return selectedPlatform;
    }
  }, [isUpdateRollout, platformInfo, selectedPlatform]);

  const selectedShopsMap = useMemo(() => {
    if (isUpdateRollout) {
      return shops;
    } else {
      return selectedShops;
    }
  }, [isUpdateRollout, selectedShops, shops]);

  return (
    <Fragment>
      <Form.Item label="所选平台">
        <Flex vertical={false} gap={8} align="center">
          <Image
            src={selectedPlatformMap?.extra}
            preview={false}
            width={24}
            height={24}
          />
          <Typography.Text>
            {getValidatedValue(selectedPlatformMap?.value)}
          </Typography.Text>
        </Flex>
      </Form.Item>

      <Form.Item
        label="上架方式"
        name="startSaleType"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group
          options={[
            { label: '立即上架', value: 0 },
            { label: '放入仓库', value: 1 },
          ]}
        />
      </Form.Item>

      <Form.Item
        label="订单库存计数"
        name="reduceType"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group
          options={[
            { label: '下单减库存', value: 1 },
            { label: '付款减库存', value: 2 },
          ]}
        />
      </Form.Item>

      <Form.Item
        label="发货模式"
        name="preSellType"
        rules={[{ required: true, message: '请选择' }]}
        extra={
          <Typography.Text type="secondary">
            注：现货商品切勿虚设为预售商品，请合理配置发货模式，以免影响成交转化。若切换发货模式，系统将不会回增原发货模式下被取消订单库存
          </Typography.Text>
        }
      >
        <Radio.Group options={[{ label: '现货发货模式', value: 0 }]} />
      </Form.Item>

      <Form.Item
        label="现货发货时间"
        name="deliveryDelayDay"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group
          options={[
            { label: '当日发', value: 9999 },
            { label: '次日发', value: 1 },
            { label: '48 小时', value: 2 },
          ]}
        />
      </Form.Item>

      <Form.Item label="运费模板" required>
        <Form.List name={freightTemplateListName}>
          {(fields) => {
            return (
              <TemplateList
                type="rollout"
                fields={fields}
                list={selectedShopsMap}
                addFreightTemplateUrl={dyFreightTemplateUrl}
              />
            );
          }}
        </Form.List>
      </Form.Item>
    </Fragment>
  );
};
