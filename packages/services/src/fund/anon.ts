import type { YTRequest } from '@slt/net';
import type {
  AnonOcrBusinessLicenseDTO,
  AnonOcrIdentificationDTO,
  AnonOcrIdentificationParams,
  AnonVerificationQueryParams,
  AnonVerificationSubmitParams,
} from './anon.type';
import type {
  PayMemberCenterVerificationDTO,
  PayMemberCenterVerificationSubmitParams,
} from './pay/member.type';

/** 金融-实名认证-识别营业执照 */
export const fundAnonOcrBusinessLicense = (data: {
  url: string;
}): YTRequest<AnonOcrBusinessLicenseDTO> => {
  return {
    url: '/fund/anon/ocr/business/license',
    data,
  };
};

/** 金融-实名认证-身份证 */
export const fundAnonOcrIdentification = (
  data: AnonOcrIdentificationParams,
): YTRequest<AnonOcrIdentificationDTO> => {
  return {
    url: '/fund/anon/ocr/identification',
    data,
  };
};

/** 金融-实名认证-iwatch2新增实名-查询实名认证结果 */
export const fundAnonVerificationQuery = (
  data: AnonVerificationQueryParams,
): YTRequest<PayMemberCenterVerificationDTO> => {
  return {
    url: '/fund/anon/verification/query',
    data,
  };
};

/** 金融-实名认证-iwatch2新增实名-提交实名认证 */
export const fundAnonVerificationSubmit = (
  data: AnonVerificationSubmitParams,
): YTRequest<boolean> => {
  return {
    url: '/fund/anon/verification/submit',
    data,
  };
};

/** 金融-实名认证-iwatch2新增实名-获取实名认证提交信息详情 */
export const fundAnonVerificationDetail = (
  data: AnonVerificationQueryParams,
): YTRequest<PayMemberCenterVerificationSubmitParams> => {
  return {
    url: '/fund/anon/verification/detail',
    data,
  };
};
