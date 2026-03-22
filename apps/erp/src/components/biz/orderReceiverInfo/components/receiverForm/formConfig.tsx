import type { Ref } from 'react';
import { type FormItemConfigDTO } from '@slt/base-ui';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import { callNumberRegexp, mobileWithExtRegexp } from '@slt/base-utils';
import {
  AddressRecognition,
  type AddressRecognitionData,
} from '@/components/biz';
import { validateMobileRule } from '@/utils/common';

export const getReceiverConfigs = (props: {
  type?: string;
  addressCascaderRef: Ref<AddressCascaderRef>;
  /**智能识别回调 */
  handleAddressRecognitionEcho: (obj: AddressRecognitionData) => void;
}): FormItemConfigDTO[] => {
  const { type, addressCascaderRef, handleAddressRecognitionEcho } = props;
  /**订单处理-地址支持选三级 */
  const isOrder = type === 'order';

  return [
    {
      key: 'receiverName',
      type: 'input',
      formItemProps: {
        label: '姓名',
        name: 'receiverName',
        rules: [{ required: true, message: '请输入姓名' }],
      },
    },
    {
      key: 'receiverMobile',
      type: 'input',
      formItemProps: {
        label: '手机号',
        name: 'receiverMobile',
        rules: [
          validateMobileRule('receiverTel'),
          {
            pattern: mobileWithExtRegexp,
            message: '手机号格式不正确',
          },
        ],
      },
    },
    {
      key: 'receiverTel',
      type: 'input',
      formItemProps: {
        label: '电话',
        name: 'receiverTel',
        rules: [
          validateMobileRule('receiverMobile'),
          {
            pattern: callNumberRegexp,
            message: '电话号格式不正确',
          },
        ],
      },
    },
    {
      key: 'address',
      formItemProps: {
        label: '地址',
        name: 'address',
        rules: [
          { required: true, message: '请选择地址' },
          isOrder
            ? () => ({
                validator(_, value) {
                  return value?.length < 3
                    ? Promise.reject(new Error('地址至少选到区级'))
                    : Promise.resolve();
                },
              })
            : {},
        ],
      },
      renderFormItem: () => (
        <AddressCascader
          labelInValue
          ref={addressCascaderRef}
          changeOnSelect={isOrder}
          allowClear={false}
        />
      ),
    },
    {
      key: 'receiverAddress',
      type: 'input',
      formItemProps: {
        label: '详细地址',
        name: 'receiverAddress',
        rules: [{ required: true, message: '请输入详细地址' }],
      },
      fieldProps: {
        maxLength: 200,
        showCount: true,
      },
    },
    {
      key: 'aiAddress',
      formItemProps: {
        label: '智能识别',
        name: 'aiAddress',
      },
      renderFormItem: () => {
        return (
          <AddressRecognition
            textAreaProps={{ autoSize: { maxRows: 4 } }}
            updateCallback={handleAddressRecognitionEcho}
          />
        );
      },
    },
  ];
};
