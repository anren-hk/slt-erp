import type { UploadStatus } from './UploadStatus';

export interface UploadFile {
  /**
   * 唯一标识
   */
  uid: string;
  /**
   * 文件名
   */
  name: string;
  /**
   * 文件大小
   */
  size: number;
  /**
   * 文件类型
   */
  type: string;
  /**
   * 原始文件对象
   */
  originFileObj?: File;
  /**
   * 上传进度
   */
  percent?: number;
  /**
   * 上传成功后的 url
   */
  url?: string;
  /**
   * 上传文件的状态
   */
  status: UploadStatus;
  /**
   * 手动暂停前上传状态
   */
  statusBeforeManualPaused?: UploadStatus;
  /**
   * 图片尺寸
   */
  imageDimension?: {
    width: number;
    height: number;
  };
  /**
   * 文件所属目录 ID
   */
  dirCode?: string;
  /**
   * 所属任务 ID
   */
  taskId?: number;
  /**
   * 路径数组，比如 filePath 为 'A/B/C/Dummy.docx'，则 paths 为 ['A', 'B', 'C']
   */
  paths?: string[];
  /**
   * 文件资源码
   */
  resCode?: string;
  /**
   * 文件所属路径
   */
  filePath?: string;
  /**
   * 所属文件夹，比如 filePath 为 'A/B/C/Dummy.docx'，则 folderInfo 为 'A/B/C'
   */
  folderInfo?: string;
  /**
   * 当前文件的上传网速，单位：字节/秒
   */
  networkSpeed?: number;
}
