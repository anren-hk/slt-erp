import type { YTRequest } from '@slt/net';
import type {
  DockingOperateQueryVO,
  HubDockingERPPageDTO,
  HubDockingErpSettingsGetDTO,
  HubDockingErpSettingsSaveParams,
  HubDockingQimenAppKeyListParams,
  HubDockingQimenAppKeySaveParams,
  HubDockingQimenOperateUpdateParams,
  HubDockingQimenQueryPageParams,
  PageVOAppKeyConfigPageQueryVO,
  PageVODockingPageQueryVO,
} from './docking.interface';
import type { CommonTableResultVO } from '../common.types';
import type { CommonRecord } from 'packages/base-utils/src';

/** 对接列表查询 */
export const hubDockingQimenQueryPage = (
  params?: HubDockingQimenQueryPageParams,
): YTRequest<PageVODockingPageQueryVO> => {
  return {
    url: '/hub/docking/qimen/query/page',
    data: params,
  };
};

/** 对接操作查询 */
export const hubDockingQimenQueryOperate = (params?: {
  id: string;
}): YTRequest<DockingOperateQueryVO> => {
  return {
    url: '/hub/docking/qimen/query/operate',
    data: params,
  };
};

/** update-编辑 */
export const hubDockingQimenOperateUpdate = (
  params?: HubDockingQimenOperateUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/hub/docking/qimen/operate/update',
    data: params,
  };
};

/** apply-确认/上线 */
export const hubDockingQimenOperateApply = (
  params?: HubDockingQimenOperateUpdateParams,
): YTRequest<boolean> => {
  return {
    url: '/hub/docking/qimen/operate/apply',
    data: params,
  };
};

/** 对接系统下拉列表 */
export const hubDockingQimenAppNameList = (params?: {
  configType: string;
}): YTRequest<any[]> => {
  return {
    url: '/hub/docking/qimen/appName/list',
    data: params,
  };
};

/** appKey列表查询 */
export const hubDockingQimenAppKeyList = (
  params?: HubDockingQimenAppKeyListParams,
): YTRequest<PageVOAppKeyConfigPageQueryVO> => {
  return {
    url: '/hub/docking/appkey/query/page',
    data: params,
  };
};

/** appKey更新 */
export const hubDockingQimenAppKeyUpdate = (params?: {
  id: string;
  enable?: boolean;
}): YTRequest<boolean> => {
  return {
    url: '/hub/docking/appkey/update',
    data: params,
  };
};

/** appKey新增 */
export const hubDockingQimenAppKeySave = (
  params?: HubDockingQimenAppKeySaveParams,
): YTRequest<boolean> => {
  return {
    url: '/hub/docking/appkey/save',
    data: params,
  };
};

/** appKey删除 */
export const hubDockingQimenAppKeyDelete = (params?: {
  id: string;
}): YTRequest<boolean> => {
  return {
    url: '/hub/docking/appkey/delete',
    data: params,
  };
};

/** erp对接查询 */
export const hubDockingERPPage = (): YTRequest<
  CommonTableResultVO<HubDockingERPPageDTO>
> => {
  return {
    url: '/hub/docking/erp/page',
    data: {},
  };
};

/** 新增ERP对接 */
export const hubDockingERPAdd = (params?: {
  erpType: string;
  conf?: {
    autoPushGoodsToErp?: boolean;
  };
}): YTRequest<boolean> => {
  return {
    url: '/hub/docking/erp/add',
    data: params,
  };
};

/** 支持对接的ERP类型 */
export const hubDockingERPSupports = (): YTRequest<
  { desc: string; name: string; type: number }[]
> => {
  return {
    url: '/hub/docking/erp/supports',
    method: 'get',
  };
};

/** 修改ERP对接启用状态和配置 */
export const hubDockingERPOpt = (data?: {
  id: string;
  status: number;
  conf: string;
}): YTRequest<boolean> => {
  return {
    url: '/hub/docking/erp/opt',
    data,
  };
};

/** 授权ERP */
export const hubDockingERPGenerateAuthorizeUrl = (data: {
  id: string;
}): YTRequest<string> => {
  return {
    url: `/hub/docking/erp/generate/authorize/url/${data.id}`,
    method: 'get',
  };
};

/** 统计推送商品数量 */
export const hubERPBizUploadGoodsCount = (data: {
  erpDockingId: string;
}): YTRequest<{ unSync?: number; waitUpdate?: number }> => {
  return {
    url: `/hub/erp/biz/upload/goods/count`,
    data,
  };
};

/** 上传商品信息 */
export const hubERPBizUploadGoods = (data: {
  optType: string;
  erpDockingId?: string;
  erpType?: string;
  timeline?: string;
  targetIds?: string[];
}): YTRequest<boolean> => {
  return {
    url: `/hub/erp/biz/upload/goods`,
    data,
  };
};

/** 查询抓取商品设置、字段映射 */
export const hubDockingErpSettingsGet = (data: {
  dockingId: string | number | null;
  bizType?: string | number;
}): YTRequest<HubDockingErpSettingsGetDTO> => {
  return {
    url: `/hub/docking/erp/setting/get`,
    data,
  };
};

/** 保存设置、字段映射 */
export const hubDockingErpSettingsSave = (
  data: HubDockingErpSettingsSaveParams,
): YTRequest<CommonRecord> => {
  return {
    url: `/hub/docking/erp/setting/save`,
    data,
  };
};

/** 抓取商品记录 */
export const hubDockingErpDownloadRecordList =
  '/hub/docking/erp/download/record/list';

/** 抓取商品记录详情 */
export const hubDockingErpDetailList =
  '/hub/docking/erp/download/record/detail/list';

/** 抓取商品类目 */
export const hubDockingErpDownloadCategory = (data: {
  erpDockingId: string;
}): YTRequest<CommonRecord> => {
  return {
    url: `/hub/docking/erp/download/category`,
    data,
  };
};
