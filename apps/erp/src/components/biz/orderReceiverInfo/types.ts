import type { Ref } from 'react';
import type { FormInstance } from '@slt/base-ui';
import type { AddressCascaderRef } from '@slt/biz-ui';
import type { AddressRecognitionData } from '../addressRecognition/types';
import type { NetQueryDataType } from '@slt/net-query';
import type { BatchOperationResultVO } from '@slt/services';
import type { DecryptType } from './constants';
export type OrderReceiverInfoProps = {
  /**originOrder-原始订单、order=订单处理、printShipment-打单发货、afterSaleOrder-售后处理 */
  type: 'originOrder' | 'order' | 'printShipment' | 'afterSaleOrder';
  /**支持解密
   * @default true
   */
  canDecrypt?: boolean;
  /**支持编辑
   * @default true
   */
  canEdit?: boolean;
  /**是否明文：true、密文：false */
  isPlaintext: boolean;
  /**
   * 是否需要明文脱敏
   * @default false
   * 脱敏规则：
   * 姓名：姓**，例如：李**
   * 手机号：保留前三位后四位，例如：188****8888
   * 地址：详细地址中的数字全部脱敏
   */
  isPlaintextDesensitization?: boolean;
  /**平台订单id-解密所需参数*/
  mallOrderId?: string;
  /**订单id-修改收货人信息所需参数*/
  orderId?: string;
  /**收货人信息 */
  receiverInfo?: ReceiverInfoDTO;
  /**修改收件人信息后回调 */
  afterEditCallback?: () => void;
  /**修改权限 */
  authId?:
  | string
  | {
    authId: string;
    authType: 'disabled' | 'hidden' | 'text';
  };
  /***手动解密 */
  handleDecryptCallback?: (
    decryptType: DecryptType,
  ) => Promise<NetQueryDataType<BatchOperationResultVO>>;
};

export type ReceiverInfoDTO = {
  /**姓名 */
  receiverName?: string;
  /**手机 */
  receiverMobile?: string;
  /**电话 */
  receiverTel?: string;
  /**省 */
  province?: string;
  /**市 */
  city?: string;
  /**区 */
  area?: string;
  /**街道 */
  town?: string;
  /**详细地址 */
  receiverAddress?: string;
  /**末级地址id */
  lastAddressId?: string;
};

export type ReceiverDetailDTO = {
  /**收件人姓名-明文 */
  receiverNamePublic?: string;
  /**收件人手机-明文 */
  receiverMobilePublic?: string;
  /**收件人详细地址-明文 */
  receiverAddressPublic?: string;
  /**收件人姓名-密文 */
  receiverNameSecret?: string;
  /**收件人手机-密文 */
  receiverMobileSecret?: string;
  /**收件人详细地址-密文 */
  receiverAddressSecret?: string;
} & Pick<
  ReceiverInfoDTO,
  'province' | 'city' | 'area' | 'receiverTel' | 'town' | 'lastAddressId'
>;

export type ReceiverFormFieldProps = {
  /**收件人姓名 */
  receiverName: string;
  /**收件人手机 */
  receiverMobile: string;
  /**收件人电话 */
  receiverTel: string;
  /**收件人地址 */
  address: { label: string; value: string }[];
  /**收件人详细地址 */
  receiverAddress: string;
};

export type ReceiverFormProps = {
  type?: string;
  addressCascaderRef: Ref<AddressCascaderRef>;
  form: FormInstance;
  isLoading: boolean;
  /**取消 */
  handleCancel: () => void;
  /**保存 */
  handleSave: () => void;
  /**智能识别回调 */
  handleAddressRecognitionEcho: (obj: AddressRecognitionData) => void;
};

export type ReceiverDetailProps = {
  /**收货人信息 */
  receiverDetail?: ReceiverDetailDTO;
  /***控制修改按钮权限id */
  authId?:
  | string
  | {
    authId: string;
    authType: 'disabled' | 'hidden' | 'text';
  };
  /**复制 */
  handleCopy: () => void;
  /**修改 */
  handleEdit: () => void;
  /**密文解密 */
  handleDecrypt: (decryptType: number, fieldName: string) => void;
} & Pick<OrderReceiverInfoProps, 'canDecrypt' | 'canEdit'>;
