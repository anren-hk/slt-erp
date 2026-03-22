import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { v4 as uuidv4 } from 'uuid';
import { UploadStatus } from '../../upload-core/src/UploadStatus';
import { pinyin } from 'pinyin-pro';
import type { DateTimeRangeType } from './constants/enum';
import {
  CommonBillStatusType,
  DockingCloudWHBillStatusType,
  FinanceBillStatusType,
  StatementBillStatusType,
} from './constants/enum';
import { isNil } from 'lodash-es';
import { TABLE_ID_CHAR } from './constants/char';
import type { UploadFile } from '@slt/base-ui';
import { PLACEHOLDER } from './constants/values';

/**图片上传组件url回显 */
export const echoUploadImg = (url: string, name = ''): UploadFile => {
  return {
    url,
    status: UploadStatus.Done,
    uid: uuidv4(),
    name,
  };
};

/** 上传组件回显视频url
 * //TODO-此方法不在使用，视频回显可直接使用echoUploadImg
 */
export const echoUploadVideo = (url: string, name = ''): any => {
  if (url) {
    return {
      videoUrl: url,
      url,
      status: UploadStatus.Done,
      uid: uuidv4(),
      name,
    };
  }

  return [];
};

/** 获取字符串中文拼音，英文原样输出 */
export function getPinyinLetter(str: string) {
  let result = '';

  for (const char of str) {
    const pinyinChar = pinyin(char, {
      toneType: 'none',
    });
    const regex = /[a-zA-Z]/;
    if (pinyinChar && regex.test(pinyinChar)) {
      result += pinyinChar; // 添加拼音首字母
    } else if (/[a-zA-Z]/.test(char)) {
      result += char.toLowerCase(); // 添加英文字符并转为小写
    }
  }

  return result;
}

/** 获取字符串中文拼音首字母+英文字母 */
export function getPinyinInitials(str: string) {
  let result = '';

  for (const char of str) {
    const pinyinChar = pinyin(char, {
      pattern: 'first',
      toneType: 'none',
    });
    const regex = /[a-zA-Z0-9]/;
    if (pinyinChar && regex.test(pinyinChar)) {
      result += pinyinChar; // 添加拼音首字母
    } else if (/[a-zA-Z]/.test(char)) {
      result += char.toLowerCase(); // 添加英文字符并转为小写
    }
  }

  return result;
}

/**
 * @name 判断接口返回code值
 */
export const onLoginErrorCodeTips = ({ code }: { code?: number }) => {
  const config = {
    unLogin: false,
    errorTips: '',
  };
  if (code === 8001) {
    // 未登录
    config.unLogin = true;
  } else if (code === 8002) {
    // 账号已被登录
    config.unLogin = true;
    config.errorTips = '该账号已被其他人登录';
  }

  return config;
};

/**
 * @name 未登录时重定向到登录页/注册页
 */
export const onRedirectToLogin = (withoutLoginRoutes: string[]) => {
  const { search, pathname } = window.location;
  if (withoutLoginRoutes.includes(pathname)) {
    return;
  }

  const locationSearch = new URLSearchParams(search);

  const jumpToLoginOrRegister =
    (search.includes('register') && 'register') || 'login';
  if (!['/', '/login', '/register'].includes(pathname)) {
    locationSearch.set('redirectUrl', `${pathname}${search}`);
  }

  setTimeout(() => {
    // message提示退出登录后再跳转
    window.location.href = `/${jumpToLoginOrRegister}?${locationSearch.toString()}`;
  }, 1000);
};

/**
 * @name 判断记住登录信息是否过期
 */
export const onRememberMeLoginOverdue = (
  lastLoginTime: number,
  project: 'backend' | 'erp',
) => {
  const currentTime = new Date().getTime();
  const diffDays = Math.floor(
    (currentTime - lastLoginTime) / (24 * 3600 * 1000),
  );
  if (lastLoginTime && diffDays >= 7) {
    // 登录信息超过7天 已过期
    localStorage.removeItem(`${project}_login_info`);
    return true;
  }
  return false;
};

/**blob转文件 */
export const blobToFile = (blob: BlobPart, fileName?: string) => {
  if (blob) {
    fileName = fileName ?? uuidv4();
    const fileType = blob?.type;
    const suffix = fileType?.split('/')?.reverse()?.[0];
    const newFileName = fileName + `.${suffix}`;
    return new File([blob], newFileName, { type: fileType });
  }
  return null;
};

/**
 * @name 常用日期时间范围Map
 * @returns
 */
export const getDateTimeRangesMap = (): Record<
  DateTimeRangeType,
  [Dayjs, Dayjs]
> => {
  return {
    today: [dayjs().startOf('d'), dayjs().endOf('day')],
    yesterday: [
      dayjs().subtract(1, 'days').startOf('day'),
      dayjs().subtract(1, 'days').endOf('day'),
    ],
    currentDay: [dayjs().startOf('month'), dayjs().endOf('day')],
    thisWeek: [dayjs().startOf('week'), dayjs().endOf('week')],
    thisMonth: [dayjs().startOf('month'), dayjs().endOf('month')],
    lastMonth: [
      dayjs().subtract(1, 'month').startOf('month'),
      dayjs().subtract(1, 'month').endOf('month'),
    ],
    last3Days: [
      dayjs().subtract(2, 'days').startOf('day'),
      dayjs().endOf('day'),
    ],
    last7Days: [
      dayjs().subtract(6, 'days').startOf('day'),
      dayjs().endOf('day'),
    ],
    last30Days: [
      dayjs().subtract(29, 'day').startOf('day'),
      dayjs().endOf('day'),
    ],
    last90Days: [
      dayjs().subtract(89, 'day').startOf('day'),
      dayjs().endOf('day'),
    ],
  };
};

export const handleLabelInValue = (
  data?: { label: string; value: string },
  key?: string,
  suffix?: {
    name?: string;
    id?: string;
  },
) => {
  if (data) {
    const keyName = key + (suffix?.name ?? 'Name');
    const keyId = key + (suffix?.id ?? 'Id');
    return {
      [keyName]: data.label,
      [keyId]: data.value,
    };
  } else {
    return undefined;
  }
};

/**首字母大写 */
export const handleCapitalizeFirstLetter = (str: string) => {
  if (typeof str !== 'string' || !str) {
    return str;
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/** 判断时间段是否是长期有效 */
export const checkNoExpiration = (
  startTime: string,
  endTime: string,
): boolean => {
  return (
    endTime.includes('2099-12-31') &&
    (dayjs(startTime).isBefore(dayjs(), 'day') ||
      dayjs(startTime).isSame(dayjs(), 'day'))
  );
};

/** 微信扫码时获取页面路由(接口传参需要，微信扫码后的回调) */
export const getWxScanUrlRoute = (extraParams?: Record<string, string>) => {
  const { search, origin, pathname } = window.location;
  const searchParams = new URLSearchParams(search);
  const isScan = searchParams.get('isScan');

  if (isScan === 'true') {
    // 当前页面为微信扫码后刷新过的页面，需排除地址栏的code、state参数
    searchParams.delete('code');
    searchParams.delete('state');
  } else {
    // 当前页面为微信扫码前的页面，需添加isScan参数
    searchParams.append('isScan', 'true');
  }

  if (extraParams) {
    Object.entries(extraParams).forEach(([key, value]) => {
      searchParams.append(key, value);
    });
  }

  const searchParamsStr = searchParams.toString();
  return encodeURIComponent(`${origin}${pathname}?${searchParamsStr}`);
};

/** 清除地址栏微信扫码相关的参数重刷页面 */
export const clearScanSearchParamsAndReload = (clearKeys?: string[]) => {
  const { search, pathname } = window.location;
  const searchParams = new URLSearchParams(search);

  if (clearKeys?.length) {
    clearKeys.forEach((r) => {
      searchParams.delete(r);
    });
  }

  const searchStr = searchParams.toString();
  window.location.replace(pathname + searchStr ? `?${searchStr}` : '');
};

/**
 * base64转blob
 * @param base64
 * @param fileType
 */
export const base64ToBlob = (base64: string, fileType?: string) => {
  const parts = base64.split(';base64,');
  const data = parts.length > 1 ? parts[1] : base64;

  // 提取MIME类型
  if (!fileType && parts[0].startsWith('data:')) {
    fileType = parts[0].split(':')[1];
  }

  // 解码Base64字符串
  const byteCharacters = atob(data);
  const byteArrays = new Uint8Array(byteCharacters.length);

  for (let i = 0; i < byteCharacters.length; i++) {
    byteArrays[i] = byteCharacters.charCodeAt(i);
  }

  return new Blob([byteArrays], { type: fileType });
};

/**
 * 获取单据状态 iconFont type
 * @param type common为bill单据，finance为财务单据，dockingCloudWH为接入了云仓的bill单据
 * @param status 单据状态
 * @returns
 */
export const getBillStatusIconType = (
  type: 'common' | 'finance' | 'dockingCloudWH' | 'statement',
  status?: number,
): string => {
  switch (type) {
    case 'common': {
      switch (status) {
        case CommonBillStatusType['已确认']:
          return 'icon-icon_yiqueren';
        case CommonBillStatusType['草稿']:
          return 'icon-icon_caogao';
        default:
          return '';
      }
    }
    case 'dockingCloudWH': {
      // 接入了云仓的单据(采购订单,采购退货单,调拨出库,调拨入库)
      switch (status) {
        case DockingCloudWHBillStatusType['已确认']:
          return 'icon-icon_yiqueren';
        case DockingCloudWHBillStatusType['草稿']:
          return 'icon-icon_caogao';
        case DockingCloudWHBillStatusType['已取消']:
          return 'icon-icon_yiquxiao';
        case DockingCloudWHBillStatusType['待云仓处理']:
          return 'icon-icon_daiyuncangqueren';
        default:
          return '';
      }
    }
    case 'finance': {
      // 财务单据
      switch (status) {
        case FinanceBillStatusType['已确认']:
          return 'icon-icon_yiqueren';
        case FinanceBillStatusType['草稿']:
          return 'icon-icon_caogao';
        case FinanceBillStatusType['暂存']:
          return '';
        case FinanceBillStatusType['已提交']:
          return '';
        default:
          return '';
      }
    }
    case 'statement': {
      // 财务单据
      switch (status) {
        case StatementBillStatusType['待核实']:
          return 'icon-icon_daiheshi';
        case StatementBillStatusType['结算中']:
          return 'icon-icon_jiesuanzhong';
        case StatementBillStatusType['已完成']:
          return 'icon-icon_yiwancheng';
        default:
          return '';
      }
    }
  }
};

/**
 * 判断值是否为 null undefined 或空字符串
 * @param value
 * @returns
 */
export const isNilOrEmptyString = (value: any) => {
  return isNil(value) || value === '';
};

/** 拼接唯一的tableId
 * @description 有的页面的id是一样的，需要保证不一样
 */
export const getUniqueTableId = (id: string) => {
  return `${TABLE_ID_CHAR}${id}${location.pathname.slice(1)}`;
};

/** 转义特殊字符 */
export const escapeRegExp = (string: string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * @name 判断当前字段是否为有效的数字
 */
export const isValidNumber = (value?: number) => {
  return !isNil(value) && !isNaN(Number(value));
};

/**
 * 文字脱敏展示
 * @param str 原文字
 * @param begin 脱敏开始下标（包含）
 * @param end 脱敏结束下标（不包含） 支持负数，负数表示从后往前数的下标
 * @example ('12345678910', 3, 7) => 123****8910
 * @example ('12345678910', 3, -4) => 123****8910
 */
export const desensitize = (
  str: string | undefined,
  begin: number,
  end: number,
): string => {
  if (!str) {
    return PLACEHOLDER;
  }

  const beginIdx = begin < 0 ? str.length + begin : begin;
  /* 使用substring代替substr，end参数现在是结束位置的索引，计算方式略有不同 */
  const endIdx = end < 0 ? str.length + end : end;

  // 判断一下是否越界，如果越界则返回原字符串
  if (
    beginIdx < 0 ||
    beginIdx > str.length ||
    endIdx < 0 ||
    endIdx > str.length ||
    beginIdx > endIdx
  ) {
    return str;
  }

  const header = str.substring(0, beginIdx);
  const footer = str.substring(endIdx);
  /* Math.abs将负数变更为正整数，enstr代表从后往前数几位数 */
  /* /[\s\S]/ig 正则表示全文数替换 */
  const content = str.substring(beginIdx, endIdx).replace(/[\s\S]/gi, '*');

  return header + content + footer;
};

/** 将日期格式化为季度的形式 */
export const formatToQuarter = (date: Dayjs) => {
  const year = date.year();
  const quarter = Math.ceil((date.month() + 1) / 3);
  return `${year}Q${quarter}`;
};

/** 将季度字符串转为日期 */
export const quarterToDate = (quarterStr: string) => {
  const [year, quarter] = quarterStr.split('Q');
  // 确保转换为数字类型
  const yearNum = parseInt(year);
  const monthNum = (parseInt(quarter) - 1) * 3;
  return new Date(yearNum, monthNum, 1);
};
