import type { RelatedParsingConfirmParams } from '@slt/services';

import type { ResourceAssociateEnum, GoodsCombineType } from '@slt/utils';
export type ParsingImage = {
  id: string;
  url: string;
};

export type RelatedResource = RelatedParsingConfirmParams & {
  resourceName: string;
};

export interface RelationItem {
  goodsId?: string;
  goodsCode?: string;
  goodsName?: string;
  folderId?: string;
  folderName?: string;
  cover?: boolean;
  mainImage?: ParsingImage[];
  detailImage?: ParsingImage[];
}

export type GoodsPackageAutoRelationFormValues = {
  relationList: RelationItem[];
};

export interface SingleGoodsRelationModalProps {
  basicInfo: {
    id: string;
    code: string;
    name: string;
  };
  type: ResourceAssociateEnum;
  goodsType?: GoodsCombineType;
  trigger?: React.ReactNode;
  onOk?: (data: RelatedResource[]) => Promise<boolean>;
}

// API 返回的解析结果类型
export type SingleGoodsRelationModalParsedFolder = {
  folderId: string;
  folderName: string;
  parsedMainPicList: Array<{ id: string; url: string }>;
  parsedDetailPicList: Array<{ id: string; url: string }>;
};

// 表单里一行的结构
export type SingleGoodsRelationModalRelationFormRow = {
  goodsId: string;
  goodsCode: string;
  goodsName: string;
  folderId?: string;
  folderName?: string;
  cover?: boolean;
  mainImage?: Array<{ id: string; url: string }>;
  detailImage?: Array<{ id: string; url: string }>;
};
