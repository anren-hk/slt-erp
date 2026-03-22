export enum UploadStatus {
  /** 等待上传 */
  Pending = 'Pending',
  /** 上传中 */
  Uploading = 'uploading',
  /** 上传失败 */
  Error = 'error',
  /** 上传成功 */
  Done = 'done',
  /** 上传暂停 */
  Paused = 'paused',
  /** 上传取消 */
  Canceled = 'canceled',
  /** 上传超时 */
  Timeout = 'timeout',
}
