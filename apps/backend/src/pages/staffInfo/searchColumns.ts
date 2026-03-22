import type { QueryFormProps } from '@slt/biz-ui';
import { roleLikeNameNormal } from '@slt/services';

export const searchColumns: QueryFormProps['list'] = [
  {
    type: 'input',
    formItemProps: {
      label: '职员编号',
      name: 'userNo',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '职员姓名',
      name: 'showName',
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '手机号',
      name: 'contactMobile',
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '状态',
      name: 'enable',
    },
    fieldProps: {
      allowClear: true,
      options: [
        { label: '启用', value: '1' },
        { label: '停用', value: '0' },
      ],
    },
  },
  {
    type: 'select',
    formItemProps: {
      label: '是否允许登录',
      name: 'loginOpen',
    },
    fieldProps: {
      allowClear: true,
      options: [
        { label: '是', value: '1' },
        { label: '否', value: '0' },
      ],
    },
  },
  {
    type: 'apiSelect',
    formItemProps: {
      label: '角色',
      name: 'roleIds',
    },
    fieldProps: {
      placeholder: '请选择角色',
      mode: 'multiple',
      request: roleLikeNameNormal,
    },
  },
  {
    type: 'rangePicker',
    formItemProps: {
      label: '上次登录时间',
      name: 'lastLoginTimeStart',
    },
    fieldProps: {
      needMinDate: true,
      allowClear: true,
      showTime: true,
    },
  },
];
