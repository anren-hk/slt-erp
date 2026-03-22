export interface RelatedParsingConfirmParams {
  targetId: string;
  resourceId: string;
  cover: boolean;
  mainPicList: Array<{ url: string }>;
  detailPicList: Array<{ url: string }>;
}

export interface ParseResourceDTO {
  resId: string;
  folderName: string;
  folderId: string;
  associateToId: string;
  associateToName: string;
  associateToCode: string;
  parsedMainPicPkg: boolean;
  parsedDetailPicPkg: boolean;
  parsedMainPicList: Array<{
    id: string;
    name: string;
    type: number;
    subType: number;
    fileSuffix: string;
    size: number;
    url: string;
  }>;
  parsedDetailPicList: Array<{
    id: string;
    name: string;
    type: number;
    subType: number;
    fileSuffix: string;
    size: number;
    url: string;
  }>;
}
