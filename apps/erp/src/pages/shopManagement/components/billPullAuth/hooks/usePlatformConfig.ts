import type { PlatformTypeEnum } from '@slt/utils';
import {
  getPlatformConfig,
  isPlatformInGroup,
  PLATFORM_GROUPS,
} from '../constants';

// 自定义Hook用于处理平台相关的逻辑
export const usePlatformConfig = (platformType: PlatformTypeEnum) => {
  const config = getPlatformConfig(platformType);

  const isAlipayPlatform = isPlatformInGroup(
    platformType,
    PLATFORM_GROUPS.ALIPAY_PLATFORMS,
  );
  const isSwitchPlatform = isPlatformInGroup(
    platformType,
    PLATFORM_GROUPS.SWITCH_PLATFORMS,
  );
  const isJDInput = isPlatformInGroup(
    platformType,
    PLATFORM_GROUPS.INPUT_PLATFORMS,
  );

  return {
    config,
    isAlipayPlatform,
    isSwitchPlatform,
    isJDInput,
  };
};
