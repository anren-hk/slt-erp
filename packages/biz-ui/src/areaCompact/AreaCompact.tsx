import {
  Form,
  Input,
  Space,
  type FormItemProps,
  type Rule,
} from '@slt/base-ui';
import { notIsNumberRegexp } from '@slt/base-utils';
import { isNil } from 'lodash-es';
import type { RefObject } from 'react';
import { AddressCascader } from '../addressCascader/AddressCascader';
import type {
  AddressCascaderProps,
  AddressCascaderRef,
} from '../addressCascader/types';

type Props = {
  /**
   * 地址名称
   */
  addressName?: string | string[];
  /**
   * 详细地址名称
   */
  detailName?: string | string[];
  /**
   * 详细地址输入最大限制
   */
  detailNameLen?: number;
  /***
   * @description 是否返回 labelInValue
   * @default false
   */
  labelInValue?: boolean;
  /** 自定义规则 */
  rules?: {
    address?: FormItemProps['rules'];
    detail?: FormItemProps['rules'];
  };
  addressCascaderRef?: RefObject<AddressCascaderRef>;
  addressCascaderProps?: AddressCascaderProps;
  // 是否可以输入纯数字详细地址，默认false
  canInputNumberAddress?: boolean;
  changeOnSelect: false;
};

export const AreaCompact = (props: Props) => {
  const {
    addressName = 'addressId',
    detailName = 'detailAddress',
    detailNameLen = 50,
    rules,
    labelInValue = false,
    addressCascaderRef = undefined,
    addressCascaderProps,
    canInputNumberAddress = false,
  } = props;
  const { address: addressRules, detail: detailRules } = rules ?? {};

  return (
    <Space.Compact style={{ width: '100%' }}>
      <Form.Item name={addressName} noStyle rules={addressRules}>
        <AddressCascader
          ref={addressCascaderRef}
          placeholder="请选择收件人地址"
          allowClear={false}
          labelInValue={labelInValue}
          {...addressCascaderProps}
        />
      </Form.Item>
      <Form.Item
        name={detailName}
        noStyle
        rules={[
          ...(canInputNumberAddress
            ? []
            : [
                {
                  type: 'string',
                  pattern: notIsNumberRegexp,
                  message: '地址不能为纯数字',
                },
              ]),
          ...(detailRules ?? []),
        ]}
      >
        <Input
          maxLength={detailNameLen}
          style={{ width: '100%' }}
          placeholder="请输入详细地址"
          showCount={!isNil(detailNameLen) ? true : false}
        />
      </Form.Item>
    </Space.Compact>
  );
};
