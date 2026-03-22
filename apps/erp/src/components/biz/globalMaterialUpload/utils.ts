import { getFileExtension, type UploadFile } from '@slt/upload-core';
import {
  ResourceTypeEnum,
  acceptCompressSuffix,
  acceptFileSuffix,
  acceptImageSuffix,
  acceptVideoSuffix,
} from './constant';
import { v4 as uuidv4 } from 'uuid';

export interface FileType {
  paths?: string[];
  name: string;
  size: number;
  imageDimension?: { width: number; height: number };
  url: string;
}

const isMimeTypeAllowed = (mimeType: string, isEnum = false) => {
  const extension = mimeType.split('/')[1];

  if (!isEnum) {
    return [
      ...acceptImageSuffix,
      ...acceptVideoSuffix,
      ...acceptFileSuffix,
      ...acceptCompressSuffix,
    ].includes(`.${extension}`);
  } else {
    return ResourceTypeEnum[mimeType as keyof typeof ResourceTypeEnum];
  }
};

const buildTreeStructure = (files: FileType[]) => {
  const tree: any[] = [];

  const insertNode = (
    paths: any[],
    node: {
      name: string;
      size: string | number;
      suffix: string;
      w: string | number;
      h: string | number;
      url: string;
      type: string | number;
    },
    tree: any[],
  ) => {
    let currentLevel = tree;
    const validPaths = paths.filter((p) => p && p.trim() !== '');
    if (validPaths.length !== paths.length) {
      return;
    }
    for (let i = 0; i < validPaths.length; i++) {
      const path = validPaths[i];
      let foundNode = currentLevel.find((item) => item.name === path);

      if (!foundNode) {
        foundNode = {
          name: path,
          type: ResourceTypeEnum.文件夹,
          suffix: '',
          // key: paths.slice(0, i + 1).join('/'),
          subs: [],
        };
        currentLevel.push(foundNode);
      }
      if (!foundNode.subs) {
        foundNode.subs = [];
      }

      currentLevel = foundNode.subs;
    }

    currentLevel.push(node);
  };

  files.forEach((file) => {
    const paths = file.paths;
    const fileName = file.name;

    const fileNode = {
      name: fileName.replace(/\.[^/.]+$/, ''),
      size: file.size,
      suffix: file.name.match(/\.([^.]+)$/)?.[1]?.toLowerCase() ?? '',
      w: file.imageDimension?.width || 0,
      h: file.imageDimension?.height || 0,
      url: file.url,
      type: isMimeTypeAllowed(
        (fileName.match(/\.([^.]+)$/) ?? [])[1]?.toLowerCase() ?? '',
        true,
      ) as ResourceTypeEnum,
    };

    insertNode(paths, fileNode, tree);
  });

  return tree;
};

const getTitlesPath = (data: any[]) => {
  if (!Array.isArray(data)) {
    return '';
  }
  return data
    .map((item) => {
      const title = item?.title || '';
      return title.length > 10 ? title.slice(0, 10) + '...' : title;
    })
    .join('/');
};

const generateUploadFileName = (param: {
  file: UploadFile;
  userId?: number;
}) => {
  const { file, userId } = param;
  const fileExtension = getFileExtension(file.name);

  const randomKey = uuidv4().replace('-', '');

  return `${userId ?? Date.now()}_${randomKey}.${fileExtension}`;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) {
    return '0 Bytes';
  }

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

class UploadAddFolderDelegate {
  async addFolder(params: { folderName: string; parentFolderId?: string }) {
    const addFolderResponse = {
      success: true,
    };
    addFolderResponse.data = '33';

    return addFolderResponse;
  }

  getDelegateKey() {
    return '';
  }
}

export {
  buildTreeStructure,
  isMimeTypeAllowed,
  getTitlesPath,
  generateUploadFileName,
  formatFileSize,
  UploadAddFolderDelegate,
};
