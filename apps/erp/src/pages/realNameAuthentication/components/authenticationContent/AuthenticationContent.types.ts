import type { UploadFile } from '@slt/base-ui';
import type { RefObject } from 'react';

export type AuthenticationContentProps = {
  /** 需要登录
   * @default true
   */
  needLogin?: boolean;
  /** 锚点 */
  containerRef?: RefObject<HTMLDivElement>;
  /**  */
  userId?: string;
  /**  */
  memberVerificationId?: string;
  /**  */
  onUrlExpired?: (value: boolean) => void;
};

export type RealNameAuthIdCardValue = {
  front: UploadFile;
  back: UploadFile;
};

export type RealNameAuthFormValues = {
  /** 营业执照照片 */
  enterpriseLicensePic: UploadFile[];
  /** 出版物经营许可证 */
  publicationLicensePic: UploadFile[];
  /** 身份证照 */
  idCard: RealNameAuthIdCardValue;
  /** 企业名称 */
  enterpriseName: string;
  /** 营业执照号 */
  enterpriseLicenseCode: string;
  /** 执照有效期 */
  licenseDate: {
    start?: string;
    end?: string;
    longValid?: boolean;
  };
  /** 企业地址 */
  enterpriseLicenseAddress: string;
  /** 经营范围 */
  enterpriseLicenseContent: string;
  /** 法人真实名称 */
  legalPersonRealName: string;
  /** 法人身份证号 */
  legalPersonCardNo: string;
  /** 法人性别 */
  legalPersonSex: number;
  /** 签发机关 */
  legalPersonCardSignOrganization: string;
  /** 身份证有效期 */
  idCardDate: {
    start?: string;
    end?: string;
    longValid?: boolean;
  };
  /** 法人地址 */
  legalPersonAddress: string;
  /** 受益所有人 */
  beneficiary: string;
  /** 基本存款帐户编号 */
  savingAccountCode: string;
};
