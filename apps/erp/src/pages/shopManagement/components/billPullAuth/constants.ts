import { externalUrl } from '@/constants/externalUrl';
import { PlatformTypeEnum } from '@slt/utils';

// 平台配置接口
export interface PlatformPullBillConfig {
  label: string;
  fieldName: string;
  placeholder: string;
  validationMessage: string;
  description: string[];
  documentLinkUrl?: string;
  documentLinkText?: string;
  isSwitchType: boolean;
  switchLabel?: string;
  cancelTitle: string;
  cancelDescription: string;
}

const taobaoConfig = {
  label: '',
  fieldName: '',
  placeholder: '',
  validationMessage: '',
  description: [],
  documentLinkUrl: externalUrl.alipayBillPullAuthDoc,
  isSwitchType: false,
  cancelTitle: '是否确认取消支付宝授权？',
  cancelDescription: '注：取消后，系统将不再支持手动及自动下载支付宝账单',
  documentLinkText: '支付宝账单拉取授权说明文档',
};

// 平台配置映射
export const PLATFORM_CONFIGS: Partial<
  Record<PlatformTypeEnum, PlatformPullBillConfig>
> = {
  [PlatformTypeEnum.京东]: {
    label: '二级商户号',
    fieldName: 'jdAccount',
    placeholder: '请输入二级商户号',
    validationMessage: '请输入二级商户号',
    description: [
      '填写后，需联系书链通技术支持申请下载京东对账单（由书链通统一帮助商家向京东平台申请），申请成功后才为授权成功',
      '授权后，系统每天下午1点自动拉取前一天的账单，请1点后再做最新数据查询',
      '授权后，所有数据为授权之日起的数据（平台限制），未包含历史数据，当日能下载T-1日数据',
    ],
    documentLinkUrl: externalUrl.jdBillPullAuthDoc,
    documentLinkText: '京东账单拉取授权说明文档',
    isSwitchType: false,
    cancelTitle: '是否确认清空二级商户号？',
    cancelDescription: '注：清空后，系统将不再支持手动及自动下载京东账单',
  },
  [PlatformTypeEnum.抖音]: {
    label: '',
    fieldName: 'autoPullBill',
    placeholder: '',
    validationMessage: '',
    description: [
      '开启后，系统每天下午1点自动拉取前一天的账单，请1点后再做最新数据查询',
      '若需要历史数据，授权成功后请前往平台原始账单手工下载',
    ],
    documentLinkUrl: '',
    isSwitchType: true,
    switchLabel: '授权系统拉取抖音账单',
    cancelTitle: '',
    cancelDescription: '',
  },
  [PlatformTypeEnum.快手]: {
    label: '',
    fieldName: 'autoPullBill',
    placeholder: '',
    validationMessage: '',
    description: [
      '开启后，系统每天下午1点自动拉取前一天的账单，请1点后再做最新数据查询',
      '若需要历史数据，授权成功后请前往平台原始账单手工下载',
    ],
    documentLinkUrl: '',
    isSwitchType: true,
    switchLabel: '授权系统拉取快手账单',
    cancelTitle: '',
    cancelDescription: '',
  },
  [PlatformTypeEnum.视频号小店]: {
    label: '',
    fieldName: 'autoPullBill',
    placeholder: '',
    validationMessage: '',
    description: [
      '开启后，系统每天下午4点半自动拉取前一天的账单，请4点半后再做最新数据查询',
      '若需要历史数据，授权成功后请前往平台原始账单手工下载',
    ],
    documentLinkUrl: '',
    isSwitchType: true,
    switchLabel: '授权系统拉取微信小店账单',
    cancelTitle: '',
    cancelDescription: '',
  },
  [PlatformTypeEnum.淘宝]: taobaoConfig,
  [PlatformTypeEnum.天猫]: taobaoConfig,
  [PlatformTypeEnum.淘工厂]: taobaoConfig,
};

// 平台类型分组
export const PLATFORM_GROUPS = {
  ALIPAY_PLATFORMS: [
    PlatformTypeEnum.淘宝,
    PlatformTypeEnum.天猫,
    PlatformTypeEnum.淘工厂,
  ],
  SWITCH_PLATFORMS: [
    PlatformTypeEnum.抖音,
    PlatformTypeEnum.快手,
    PlatformTypeEnum.视频号小店,
  ],
  INPUT_PLATFORMS: [PlatformTypeEnum.京东],
};

// 获取平台配置的工具函数
export const getPlatformConfig = (
  platformType: PlatformTypeEnum,
): PlatformPullBillConfig => {
  const config = PLATFORM_CONFIGS[platformType];
  if (!config) {
    // 返回默认配置，避免运行时错误
    return {
      label: '',
      fieldName: '',
      placeholder: '',
      validationMessage: '',
      description: [],
      documentLinkUrl: '',
      isSwitchType: false,
      cancelTitle: '',
      cancelDescription: '',
    };
  }
  return config;
};

// 检查平台是否属于某个分组
export const isPlatformInGroup = (
  platformType: PlatformTypeEnum,
  group: PlatformTypeEnum[],
): boolean => {
  return group.includes(platformType);
};
