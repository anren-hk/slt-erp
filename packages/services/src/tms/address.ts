import { net, type YTRequest } from '@slt/net';
import type {
  AddAddressParams,
  GetAddressDetail,
  QueryAddressTreeDataParams,
  TreeDataDTO,
  IntelligentAddressVO,
  QueryAddressDetailParams,
} from './address.interface';

export const addressListApi = '/tms/address/list/page';

/**新增地址 */
export const addAddress = (data: AddAddressParams) =>
  net.fetch({
    url: '/tms/address/save',
    data,
  });

/**编辑地址 */
export const editAddress = (data: AddAddressParams) =>
  net.fetch({
    url: '/tms/address/update',
    data,
  });

/**获取地址详情 */
export const getAddressDetail = (data: QueryAddressDetailParams) =>
  net.fetch<GetAddressDetail>({
    url: '/tms/address/get',
    data,
  });

/**地址库树结构 */
export const queryAddressTreeData = (data?: QueryAddressTreeDataParams) =>
  net.fetch({
    url: '/tms/address/tree/data',
    data,
  });

/**
 * 地址库树结构
 * 完整的省市区数据
 */
export const addressTreeData = (): YTRequest<TreeDataDTO[]> => {
  return {
    url: '/tms/address/tree/data/fetch/up/type',
    data: {
      addressType: 3,
    },
  };
};

/**
 * 地址库树结构
 * 完整的省市区街道数据
 */
export const addressStreetTreeData = (): YTRequest<TreeDataDTO[]> => {
  return {
    url: '/tms/address/tree/data/fetch/up/type',
    data: {
      addressType: 4,
    },
  };
};

/******
 * 地址智能识别
 * @param text: string
 */
export const addressRecognition = (data: {
  text: string;
}): YTRequest<IntelligentAddressVO> => {
  return {
    url: '/tms/address/intelligent',
    data,
  };
};
