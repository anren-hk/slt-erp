import type { YTRequest } from '@slt/net';

import type {
  ErpAnnouncementDTO,
  AnnouncementSaveUpdateParams,
} from './notice.type';

export const announcementSaveUpdate = (
  data: AnnouncementSaveUpdateParams,
): YTRequest<any> => {
  return {
    url: '/boss/platform/announcement/save/or/update',
    data,
  };
};

export const announcementDetail = (data: any): YTRequest<any> => {
  return {
    url: '/boss/platform/announcement/detail/by/id',
    data,
  };
};

export const announcementDel = (data: any): YTRequest<any> => {
  return {
    url: '/boss/platform/announcement/delete',
    data,
  };
};

export const announcementPubPublish = (data: any): YTRequest<any> => {
  return {
    url: '/boss/platform/announcement/manual/publish',
    data,
  };
};

export const announcementDetailPopup = (data: any): YTRequest<any> => {
  return {
    method: 'GET',
    url: '/boss/platform/announcement/detail/popup',
    data,
  };
};

export const announcementActionType = (data: any): YTRequest<any> => {
  return {
    url: '/boss/platform/announcement/action/type',
    data,
  };
};
//首页更多所有公告列表
export const erpHomePageAllAnnouncementList = (data: any): YTRequest<any> => {
  return {
    url: '/boss/platform/announcement/page',
    data,
  };
};

//首页公告列表
export const erpHomePageAnnouncementList = (
  data: any,
): YTRequest<ErpAnnouncementDTO[]> => {
  return {
    url: '/boss/platform/announcement/index/list',
    data,
  };
};

export const announcementList = '/boss/platform/announcement/page';
