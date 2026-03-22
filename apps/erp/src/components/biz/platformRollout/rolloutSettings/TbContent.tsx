import {
  Flex,
  Form,
  Image,
  InputNumber,
  Radio,
  Typography,
} from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import { Fragment, useMemo } from 'react';
import { usePlatformRolloutModalContext } from '../contexts';
import { freightTemplateListName, tbFreightTemplateUrl } from './constants';
import { TemplateList } from './TemplateList';
import type { TbContentFormData } from './types';
import type { UpdateRolloutRecordedList } from '../types';
import type { BasicPlatformRolloutSupportTypesVO } from '@slt/services';

/**
 * @description 淘宝铺货设置
 * @author anye
 * @date 2025-01-11
 */
export const TbContent = ({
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

  const form = Form.useFormInstance<TbContentFormData>();
  const deliveryTimeType = Form.useWatch('deliveryTimeType', form);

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
        label="上架时间"
        name="startTime"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group
          options={[
            { label: '立即上架', value: 0 },
            { label: '放入仓库', value: 2 },
          ]}
        />
      </Form.Item>
      <Form.Item
        label="拍下减库存"
        name="subStock"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group
          options={[
            { label: '是', value: 1 },
            { label: '否（付款减库存）', value: 0 },
          ]}
        />
      </Form.Item>

      <Form.Item
        label="发货时效"
        name="deliveryTimeType"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group
          options={[
            { label: '24 小时内发货', value: 3 },
            { label: '48 小时内发货', value: 0 },
            { label: '大于 48 小时发货', value: 2 },
          ]}
        />
      </Form.Item>

      {deliveryTimeType === 2 ? (
        <Form.Item
          label="发货时间天数"
          name="tbDeliveryTime"
          rules={[{ required: true, message: '请输入发货时间天数' }]}
          wrapperCol={{ span: 6 }}
          initialValue={3}
        >
          <InputNumber
            min={3}
            max={30}
            precision={0}
            placeholder="3～30 天"
            suffix="天"
          />
        </Form.Item>
      ) : null}

      <Form.Item label="运费模板" required>
        <Form.List name={freightTemplateListName}>
          {(fields) => {
            return (
              <TemplateList
                type="rollout"
                fields={fields}
                list={selectedShopsMap}
                addFreightTemplateUrl={tbFreightTemplateUrl}
              />
            );
          }}
        </Form.List>
      </Form.Item>
    </Fragment>
  );
};
