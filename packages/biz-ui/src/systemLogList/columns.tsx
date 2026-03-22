import {
  Tooltip,
  Typography,
  TypographyV2,
  type TableColumnType,
} from '@slt/base-ui';
import { OperateTerminalType, SystemLogType } from '@slt/utils';
import {
  logRecordOperateModuleInput,
  logRecordOperateTypeInput,
  userAllLikeName,
} from '@slt/services';
import { type CommonRecord } from '@slt/base-utils';
import type { QueryFormListItem } from '../queryForm/QueryForm.types';

/** 操作员类型 */
export enum OperatorType {
  '客户' = 1,
  '运营' = 2,
}

/**
 * @description: 根据换行符来分割内容换行
 * @param {string} text
 */
const formatLogDetail = (text?: string) => {
  if (!text) {
    return '';
  } else {
    return (
      <div className="max-h-[360px] overflow-y-auto pr-xxs">
        {text.split('\n').map((item, index) => (
          <span key={index}>
            {item}
            <br />
          </span>
        ))}
      </div>
    );
  }
};

export const basicOperateLogColumns: TableColumnType<CommonRecord>[] = [
  { title: '操作时间', key: 'operateTime', width: 200 },
  { title: '操作账号', key: 'operateUser', width: 180 },
  { title: '操作类型', key: 'operateType', width: 'common' },
  {
    title: '操作内容',
    key: 'logDetail',
    width: 300,
    render: (text: string) => (
      <TypographyV2.Text
        ellipsis={{
          tooltip: formatLogDetail(text),
        }}
        className="block w-full overflow-hidden text-ellipsis whitespace-nowrap"
      >
        {text}
      </TypographyV2.Text>
    ),
  },
  { title: '操作手机号', key: 'operateMobile', width: 200 },
  {
    title: '操作员类型',
    key: 'operateUserType',
    width: 'common',
    render: (text) => OperatorType[text],
  },
  { title: 'IP地址', key: 'operateIp', width: 300 },
  {
    title: '操作端',
    key: 'operateTerminal',
    width: 'number',
    render: (text) => OperateTerminalType[text],
  },
  { title: '操作模块', key: 'operateModule', width: 180 },
];

export const getSearchColumns = ({ isBackend }: { isBackend: boolean }) => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      formItemProps: {
        label: '操作时间',
        name: 'gmtCreate',
      },
      fieldProps: {
        showTime: true,
        allowClear: true,
        needMinDate: true,
        fieldNames: {
          start: 'startTime',
          end: 'endTime',
        },
      },
    },
    {
      type: isBackend ? 'input' : 'apiSelect',
      formItemProps: {
        label: '操作账号',
        name: isBackend ? 'operateUserName' : 'operateUserId',
      },
      fieldProps: {
        placeholder: isBackend ? '请输入' : '请选择',
        ...(isBackend ? {} : { request: userAllLikeName }),
      },
    },
    {
      type: 'apiSelect',
      formItemProps: { label: '操作模块', name: 'operateModuleList' },
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        placeholder: '请选择',
        params: {
          typeList: isBackend ? [SystemLogType.BACKEND] : [SystemLogType.ERP],
        },
        request: logRecordOperateModuleInput,
      },
    },
    {
      type: 'apiSelect',
      formItemProps: { label: '操作类型', name: 'operateTypeList' },
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        placeholder: '请选择',
        params: {
          typeList: isBackend ? [SystemLogType.BACKEND] : [SystemLogType.ERP],
        },
        request: logRecordOperateTypeInput,
      },
    },
    {
      type: 'input',
      formItemProps: { label: '操作内容', name: 'logDetail' },
      fieldProps: {
        placeholder: '请输入',
      },
    },
  ];

  return searchColumns;
};
