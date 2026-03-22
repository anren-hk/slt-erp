import { ConfigForm, Flex, Form, Image, Typography } from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import { Fragment, useMemo } from 'react';
import { usePlatformRolloutModalContext } from '../contexts';
import { useRollOutSettingConfig } from './rollOutSettingConfig/useRollOutSettingConfig';
import type { UpdateRolloutRecordedList } from '../types';
import type { BasicPlatformRolloutSupportTypesVO } from '@slt/services';
/**
 * @description 通用铺货设置
 * @author hyi
 * @date 2025-04-23
 */
export const CommonRolloutContent = ({
  shops,
  platformInfo,
}: {
  shops: UpdateRolloutRecordedList[];
  platformInfo: BasicPlatformRolloutSupportTypesVO[];
}) => {
  const { selectedPlatform, isUpdateRollout } =
    usePlatformRolloutModalContext();
  const { formConfig } = useRollOutSettingConfig(platformInfo, shops);

  const selectedPlatformMap = useMemo(() => {
    if (isUpdateRollout) {
      return platformInfo;
    } else {
      return selectedPlatform;
    }
  }, [isUpdateRollout, platformInfo, selectedPlatform]);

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
            {getValidatedValue(
              selectedPlatformMap?.value === '视频号小店'
                ? '微信小店'
                : selectedPlatformMap?.value,
            )}
          </Typography.Text>
        </Flex>
      </Form.Item>
      <Flex vertical>
        <ConfigForm proportion={1} list={formConfig || []} />
      </Flex>
    </Fragment>
  );
};
