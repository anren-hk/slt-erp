// 因为业务代码中可能 react 版本比较低，还没有 automatic runtime，所以不能忽略 React 的 import
import type { CSSProperties, Ref } from 'react';
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useDropzone } from 'react-dropzone';
import type { GetFileUploadInfoParam } from './api';
import type { UploadFile } from './UploadFile';
import type {
  IUploadDataSource,
  IUploadManager,
  UploadFailResponse,
  UploadSuccessResponse,
  YTUploadAddFolderDelegate,
} from './types';
import type { TOR } from '@slt/base-utils';
import { appendQuery, useRefState } from '@slt/base-utils';
import { useYTUploadContext } from './hooks';
import { UploadQueue } from './uploadQueue';
import { UploadAction } from './redux';
import { UploadManager } from './UploadManager';
import type { EnhancedFile } from './EnhancedFile';
import { fileTypeMatch } from './constants';
import { getFileExtension } from './getFileExtension';
import { UploadStatus } from './UploadStatus';

export interface UploadCommonProps extends GetFileUploadInfoParam {
  /**
   * Upload 组件的类名
   */
  className?: string;
  /**
   * Upload 组件的样式
   */
  style?: CSSProperties;
  /**
   * 上传的文件类型
   * 常用的文件类型有：
   * 图片: image/*
   * 视频: video/*
   * 音频: audio/*
   * 文档: application/msword, application/vnd.ms-excel, application/vnd.ms-powerpoint, text/plain, application/pdf
   * 压缩包: .zip
   * 也可以使用封装好的 get*FileAcceptAttribute 方法。
   * 如 getImageFileAcceptAttribute() 获取图片文件的 accept 属性
   */
  accept: string;
  /**
   * 是否上传多个文件，默认为 false，上传单个文件
   */
  multiple?: boolean;
  /**
   * 限制最大上传个数，默认不限制上传个数
   */
  maxCount?: number;
  /**
   * 上传目标位置所在路径的资源码
   */
  uploadDestinationResCode?: string;
  /**
   * 单个文件上传大小限制(以 M 为单位)，默认没有文件大小限制
   */
  fileSizeLimit?: number;
  /**
   * 文件大小超过限制回调
   * @param fileSize 文件大小
   */
  onFileExceedSizeLimit?: (param: {
    file: File;
    files: File[];
    fileSize: number;
  }) => void;
  /**
   * 是否展示list，默认不展示
   */
  showUploadList?: boolean;
  /**
   * 已上传的文件列表，用作回显
   */
  value?: UploadFile[];
  /**
   * 上传中、完成、失败以及在上传列表中删除文件都会调用这个函数
   * @param files 当前的文件列表
   */
  onChange?: (files: UploadFile[]) => void;
  /**
   * 失败后是否需要重试，默认不需要，如何设置了需要重试，默认重试三次
   */
  retryIfNeeded?: boolean;
  /**
   * 是否需要统计网速，默认不需要
   */
  networkSpeedIfNeeded?: boolean;
  /**
   * 网速变化回调
   * @param networkSpeed 网速 KB/S
   */
  onNetworkSpeedChange?: (param: {
    file: UploadFile;
    networkSpeed: number;
  }) => void;
  /**
   * 上传进度回调
   * @param progress 进度
   */
  onProgress?: (param: { file: UploadFile; progress: number }) => void;
  /**
   * 断网重连后是否需要断点续传，默认不需要
   */
  resumeUploadAfterNetworkResume?: boolean;
  /**
   * 上传失败回调
   * @param error 上传失败的错误信息
   */
  onFail?: (param: { file: UploadFile; error: UploadFailResponse }) => void;
  /**
   * 上传成功回调
   * @param success 上传成功的错误信息
   */
  onSuccess?: (param: {
    file: UploadFile;
    success: UploadSuccessResponse;
  }) => void;
  /**
   * 是否强制分片上传，默认根据文件大小是否大于 1 M 决策是否开启分片上传
   */
  forceMultipartUpload?: boolean;
  /**
   * 上传管理器实例，通过 new UploadManager() 进行实例化
   * 每个 <YTUpload /> 会优先判断 props 上是否有 manager，如果没有则会使用 context 上的 manager，如果 context 上也没有则会实例化一个新的 manager
   */
  manager?: IUploadManager;
  /**
   * oss 数据源，默认不传的话，则会调用新的通用获取sts文件上传信息接口
   * 如果传入了 ossDataSource，则不会调用新的通用获取sts文件上传信息接口
   */
  ossDataSource?: IUploadDataSource;
  /**
   * 上传任务完成后的回调，上传中添加第二批文件后，只有所有文件上传完成后才会触发回调
   */
  onUploadFinish?: () => void;
  /**
   * 上传开始回调
   * @param files 待上传文件列表
   */
  onUploadStart?: (files: UploadFile[]) => void;
  /**
   * 是否手动触发上传，默认自动上传
   */
  triggerManually?: boolean;

  /**
   * 断网恢复后重新开始上传回调
   * @param uid 文件唯一标识
   * @returns
   */
  onResumeUpload?: (uid: string) => void;
  /**
   * 创建目录回调
   */
  onAddFolderSuccess?: (param: {
    /**
     * 上传的文件
     */
    file: UploadFile;
    /**
     * 新创建文件夹的 ID
     */
    folderResCode: string;
    /**
     * 新创建文件夹的父级文件夹 ID
     */
    parentFolderResCode?: string;
  }) => void;
  /**
   * 上传前的钩子，返回 false 则停止上传，返回 true 则继续上传
   * @param file 文件
   * @param files 文件列表
   */
  beforeUpload?: (file: File, files: File[]) => boolean | Promise<boolean>;
  /**
   * 是否开启拖拽上传
   */
  enableDrag?: boolean;
  /**
   * 进入拖拽区域
   */
  onDragEnter?: React.DragEventHandler<HTMLElement> | undefined;
  /**
   * 离开拖拽区域
   */
  onDragLeave?: React.DragEventHandler<HTMLElement> | undefined;
  /**
   * 文件拖拽回调，如果不传入，则表示为自动挡模式，拖拽完成后自动上传文件
   * 如果传入，则需要业务层调用 YTUploadRef 上面的 uploadWithFiles 方法手动开启上传
   * @param files 文件列表
   */
  onDrop?: (files: File[]) => void;
  /**
   * 是否需要登录，默认需要登录
   */
  uploadWithoutUserLogin?: boolean;
  /**
   * 上传文件被删除的回调，只在 showUploadList 为 true 时生效
   */
  onRemove?: (uid: string) => void;
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 文件类型错误回调
   */
  onFileTypeError?: (files: File[]) => void;
  /**
   * 支持手动暂停和恢复上传
   */
  supportManualPauseAndResume?: boolean;
  /**
   * 上传并发数量，默认为 5 个文件
   */
  concurrency?: number;
  /**
   * 是否保留原始文件名，默认为 false
   * 注意：仅对非图片文件生效
   */
  isRetainOriginalFileName?: boolean;
  /**
   * 上传 HTTP Header 配置
   * https://help.aliyun.com/zh/oss/user-guide/manage-object-metadata-10
   */
  uploadHeaderConfig?: {
    /**
     * 上传成功后是否禁用文件预览，默认不禁用
     * 假设待上传文件原始文件名为 123.png, 如果传 true，则会在上传 headers 中设置 Content-Disposition: attachment"
     */
    disablePreviewAfterUploaded?: boolean;
  };
}

export interface UploadDirectoryProps extends UploadCommonProps {
  /**
   * 是否上传文件夹，默认只上传文件，如果设置了要上传文件夹，multiple 属性将会被忽略，需要传入 uploadDestinationResCode 作为上传目标位置
   */
  directory: boolean;
  /**
   * 添加文件夹代理对象，如果设置了要上传文件夹，需要传入该代理对象
   */
  addFolderDelegate: YTUploadAddFolderDelegate;
  /**
   * 是否在后台上传，默认不在后台上传，即 <YTUpload /> 组件销毁后，上传任务立刻终止，如果需要后台上传，则需要传入 uploadScene
   */
  uploadInBackground?: boolean;
  /**
   * 上传场景，当业务方需要实现后台上传时需要传入(后台上传是指 <YTUpload /> 组件在上传过程中可能被卸载，则此时业务方需要从 redux 中查询上传的状态)
   * 举个🌰：如云协同 IM 聊天场景，可以传入 'YXT-IM'；云协同文档场景，可以传入 'YXT-DOC'
   */
  uploadScene?: string;
}

export interface UploadBackgroundProps extends UploadCommonProps {
  /**
   * 是否在后台上传，默认不在后台上传，即 <YTUpload /> 组件销毁后，上传任务立刻终止，如果需要后台上传，则需要传入 uploadScene
   */
  uploadInBackground: boolean;
  /**
   * 上传场景，当业务方需要实现后台上传时需要传入(后台上传是指 <YTUpload /> 组件在上传过程中可能被卸载，则此时业务方需要从 redux 中查询上传的状态)
   * 举个🌰：如云协同 IM 聊天场景，可以传入 'YXT-IM'；云协同文档场景，可以传入 'YXT-DOC'
   */
  uploadScene: string;
}

export type YTUploadProps = TOR<
  UploadBackgroundProps,
  UploadDirectoryProps,
  UploadCommonProps
>;

export interface YTUploadRef {
  /**
   * 取消上传
   * @param uid 文件唯一标识
   */
  cancelUpload: (uid: string) => void;
  /**
   * 取消所有上传
   */
  cancelAllUpload: () => void;
  /**
   * 重新上传
   * @param file UploadFile
   */
  reupload: (file: UploadFile) => void;
  /**
   * 重试上传所有未成功的文件(失败、超时)
   */
  retryAllUnSucceedExcludeCanceled: () => void;
  /**
   * 重试上传所有未成功的文件(失败、超时、已取消)
   */
  retryAllUnSucceed: () => void;
  /**
   * 手动触发上传
   */
  triggerUpload: () => void;
  /**
   * 清除某个上传场景下持久化的数据
   * @param scene 场景
   */
  clearUploadSceneData: (scene: string) => void;
  /*
   * 手动触发文件选择
   */
  triggerFileSelection: () => void;
  /**
   * 直接传入文件列表开启上传
   */
  uploadWithFiles: (
    /**
     * 文件列表，需要以 UploadFile 的格式传入
     */
    files: UploadFile[],
    /**
     * 上传位置的 code ，如果业务层的场景是先选文件，再选上传位置，就可以通过该参数来实现
     */
    uploadDestinationResCode?: string,
  ) => void;
  /**
   * 上传文件列表，并进行文件类型检查
   * @param files 文件列表
   * @param uploadDestinationResCode 上传位置的 code ，如果业务层的场景是先选文件，再选上传位置，就可以通过该参数来实现
   */
  uploadFilesWithCheck: (
    /**
     * 文件列表
     */
    files: File[],
    /**
     * 上传位置的 code ，如果业务层的场景是先选文件，再选上传位置，就可以通过该参数来实现
     */
    uploadDestinationResCode?: string,
  ) => Promise<UploadFile[]>;
  /**
   * 暂停文件上传
   * @param uid 文件唯一标识
   */
  pauseUploadFile: (uid: string) => void;
  /**
   * 暂停所有文件上传
   */
  pauseAll: () => void;
  /**
   * 恢复文件上传
   * @param uid 文件唯一标识
   */
  resumeUploadFile: (uid: string) => void;
  /**
   * 恢复所有文件上传
   */
  resumeAll: () => void;
}

/**
 * 后台上传场景存储的数据
 * key 为 symbol，上传的场景
 * value 为 YTUpload 内部的 state 和 ref
 */
export const uploadStateMap: Map<string, any> = new Map();

/**
 * 上传数据源 Map
 * 用于防止 key 没变化的情况下，业务层反复实例化 dataSource 导致 initQueue 来多次的问题出现
 * key 为 string
 * value 为 IUploadDataSource 实例
 */
export const dataSourceMap: Map<string, IUploadDataSource> = new Map();

/**
 * 新增文件夹代理 Map
 * 用于防止 key 没变化的情况下，业务层反复实例化 dataSource 导致 initQueue 来多次的问题出现
 * key 为 string
 * value 为 YTUploadAddFolderDelegate 实例
 */
export const addFolderDelegateMap: Map<string, YTUploadAddFolderDelegate> =
  new Map();

/**
 * 从上传数据源 Map 中返回 dataSource
 * @param key dataSource 唯一标识
 * @param dataSource dataSource
 * @returns
 */
export const getUploadDataSourceFromMap = (
  key: string,
  dataSource?: IUploadDataSource,
) => {
  const dataSourceFromMap = dataSourceMap.get(key);
  if (!dataSourceFromMap && dataSource) {
    dataSourceMap.set(key, dataSource);
    return dataSource;
  } else {
    return dataSourceFromMap;
  }
};

/**
 * 从新增文件夹代理 Map 中返回 delegate
 * @param key delegate 唯一标识
 * @param delegate YTUploadAddFolderDelegate
 * @returns
 */
export const getAddFolderDelegateFromMap = (
  key: string,
  delegate?: YTUploadAddFolderDelegate,
) => {
  const addFolderDelegateFromMap = addFolderDelegateMap.get(key);
  if (!addFolderDelegateFromMap && delegate) {
    addFolderDelegateMap.set(key, delegate);
    return delegate;
  } else {
    return addFolderDelegateFromMap;
  }
};

/**
 * 检查两个字符串是否有相同的内容
 * @param str1 字符串一
 * @param str2 字符串二
 * @returns 字符串一和字符串二中是否有相同的内容
 */
export const checkTwoStrHaveSameContent = (
  str1: string,
  str2: string,
): boolean => {
  return str1.includes(str2) || str2.includes(str1);
};

export const OneKB = 1024;
export const OneMB = OneKB * OneKB;

export const useYTUploadCore = (
  props: YTUploadProps,
  ref: Ref<YTUploadRef>,
) => {
  const {
    ossDataSource: ossDataSourceFromProps,
    addFolderDelegate: addFolderDelegateFromProps,
    accept,
    multiple,
    maxCount,
    directory,
    fileSizeLimit,
    onFileExceedSizeLimit,
    showUploadList,
    retryIfNeeded,
    networkSpeedIfNeeded,
    onNetworkSpeedChange,
    onProgress,
    resumeUploadAfterNetworkResume,
    onFail,
    onSuccess,
    forceMultipartUpload,
    manager,
    uploadDestinationResCode,
    onUploadStart,
    triggerManually,
    uploadScene,
    uploadInBackground,
    onUploadFinish,
    bizCode,
    storageTimeType,
    onResumeUpload,
    onAddFolderSuccess,
    beforeUpload,
    enableDrag,
    onDragEnter,
    onDragLeave,
    onDrop,
    uploadWithoutUserLogin,
    value,
    onChange,
    disabled,
    onFileTypeError,
    supportManualPauseAndResume,
    concurrency,
    uploadHeaderConfig,
    isRetainOriginalFileName,
  } = props;

  const contextValue = useYTUploadContext();

  const needRedux = useMemo(() => {
    return uploadInBackground != undefined && uploadScene != undefined;
  }, [uploadInBackground, uploadScene]);

  const ossDataSource = useMemo(() => {
    return getUploadDataSourceFromMap(
      ossDataSourceFromProps?.getDataSourceKey() ?? '',
      ossDataSourceFromProps,
    );
  }, [ossDataSourceFromProps]);

  const addFolderDelegate = useMemo(() => {
    return getAddFolderDelegateFromMap(
      addFolderDelegateFromProps?.getDelegateKey() ?? '',
      addFolderDelegateFromProps,
    );
  }, [addFolderDelegateFromProps]);

  const uploadSuccessDataRef = useRef<
    {
      file: UploadFile;
      success: UploadSuccessResponse;
    }[]
  >([]);
  const uploadFileInputRef = useRef<HTMLInputElement>(null);
  const uploadDirectoryInputRef = useRef<HTMLInputElement>(null);
  const uploadQueueRef = useRef<UploadQueue>();
  const countRef = useRef<number>(0);
  const waitForTriggerManuallyFilesRef = useRef<UploadFile[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const dispatch = contextValue.store?.dispatch;
  const antdUploadWrapperRef = useRef<HTMLDivElement>(null);

  const [uploadFilesForAntd, setUploadFilesForAntd, uploadFilesForAntdRef] =
    useRefState<UploadFile[]>(value ?? []);
  const [_uploadFilesForInput, setUploadFilesForInput, uploadFilesForInputRef] =
    useRefState<UploadFile[]>(value ?? []);

  // value 变了之后，同步到 uploadFilesForAntd 和 uploadFilesForInput

  useEffect(() => {
    if (uploadFilesForInputRef.current !== value) {
      setUploadFilesForInput(value ?? []);
    }
  }, [setUploadFilesForInput, uploadFilesForInputRef, value]);

  useEffect(() => {
    if (uploadFilesForAntdRef.current !== value) {
      setUploadFilesForAntd(value ?? []);
    }
  }, [setUploadFilesForAntd, uploadFilesForAntdRef, value]);

  const allStateAndRef = useMemo(() => {
    if (uploadInBackground && uploadScene) {
      return {
        uploadSuccessDataRef,
        uploadQueueRef,
        countRef,
        waitForTriggerManuallyFilesRef,
      };
    } else {
      return undefined;
    }
  }, [uploadInBackground, uploadScene]);

  useImperativeHandle(ref, () => ({
    cancelUpload,
    cancelAllUpload,
    reupload,
    retryAllUnSucceedExcludeCanceled,
    triggerUpload,
    clearUploadSceneData,
    triggerFileSelection,
    uploadWithFiles,
    retryAllUnSucceed,
    pauseUploadFile,
    pauseAll,
    resumeUploadFile,
    resumeAll,
    uploadFilesWithCheck,
  }));

  /**
   * 取消上传
   */
  const cancelUpload = useCallback(
    (uid: string) => {
      uploadQueueRef.current?.cancel?.(uid);
      if (needRedux && uploadScene) {
        dispatch?.(UploadAction.cancelFileUpload({ scene: uploadScene, uid }));
      }
    },
    [dispatch, needRedux, uploadScene],
  );

  /**
   * 取消所有上传
   */
  const cancelAllUpload = useCallback(() => {
    uploadQueueRef.current?.cancelAll?.();
    if (needRedux && uploadScene) {
      dispatch?.(UploadAction.cancelAllFileUpload({ scene: uploadScene }));
    }
  }, [dispatch, needRedux, uploadScene]);

  /**
   * 重新上传
   */
  const reupload = useCallback(
    (file: UploadFile) => {
      uploadQueueRef.current?.reupload?.(file);
      if (needRedux && uploadScene) {
        dispatch?.(
          UploadAction.reupload({ scene: uploadScene, uid: file.uid }),
        );
      }
    },
    [dispatch, needRedux, uploadScene],
  );

  /**
   * 重试上传所有未成功的文件(失败、超时)
   */
  const retryAllUnSucceedExcludeCanceled = useCallback(() => {
    // 目前的业务场景中只有上传文件夹或需要 redux 才会有重新上传的需求，后面如果需要再调整
    uploadQueueRef.current?.retryAllUnSucceedExcludeCanceled?.();
    if (needRedux && uploadScene) {
      dispatch?.(UploadAction.reuploadAll({ scene: uploadScene }));
    }
  }, [dispatch, needRedux, uploadScene]);

  /**
   * 重试上传所有未成功的文件(失败、超时、已取消)
   */
  const retryAllUnSucceed = useCallback(() => {
    uploadQueueRef.current?.retryAllUnSucceed?.();
    if (needRedux && uploadScene) {
      dispatch?.(UploadAction.reuploadAllUnSucceed({ scene: uploadScene }));
    }
  }, [dispatch, needRedux, uploadScene]);

  /**
   * 手动触发上传
   */
  const triggerUpload = useCallback(() => {
    if (waitForTriggerManuallyFilesRef.current) {
      uploadQueueRef.current?.addFiles?.({
        files: waitForTriggerManuallyFilesRef.current,
        uploadDestinationResCode,
      });
    }
  }, [uploadDestinationResCode]);

  /**
   * 手动触发文件选择
   */
  const triggerFileSelection = useCallback(() => {
    if (showUploadList) {
      const inputs =
        antdUploadWrapperRef.current?.getElementsByTagName?.('input');
      if (inputs) {
        const targetInput = Array.from(inputs).find(
          (input: HTMLInputElement) => input.type === 'file',
        );
        if (targetInput) {
          targetInput.click();
        }
      }
    } else {
      if (directory) {
        uploadDirectoryInputRef.current?.click?.();
      } else {
        uploadFileInputRef.current?.click?.();
      }
    }
  }, [directory, showUploadList]);

  /**
   * 直接传入文件列表开启上传
   */
  const uploadWithFiles = useCallback(
    (files: UploadFile[], uploadDestinationResCode?: string) => {
      uploadQueueRef.current?.addFiles?.({
        files,
        uploadDestinationResCode,
      });
    },
    [],
  );

  /**
   * 清除某个上传场景下持久化的数据
   */
  const clearUploadSceneData = useCallback(
    (scene: string) => {
      uploadStateMap.delete(scene);
      uploadQueueRef.current?.clearTasks();
      if (needRedux) {
        dispatch?.(UploadAction.clearFilesByScene({ scene }));
      }
    },
    [dispatch, needRedux],
  );

  /**
   * 暂停文件上传
   * @param uid 文件唯一标识
   */
  const pauseUploadFile = useCallback(
    (uid: string) => {
      uploadQueueRef.current?.pauseUploadFile(uid);
      if (needRedux && uploadScene) {
        dispatch?.(UploadAction.pauseFileUpload({ scene: uploadScene, uid }));
      }
    },
    [dispatch, needRedux, uploadScene],
  );

  /**
   * 暂停所有文件上传
   */
  const pauseAll = useCallback(() => {
    uploadQueueRef.current?.pauseAll();
    if (needRedux && uploadScene) {
      dispatch?.(UploadAction.pauseAllFileUpload({ scene: uploadScene }));
    }
  }, [dispatch, needRedux, uploadScene]);

  /**
   * 恢复文件上传
   * @param uid 文件唯一标识
   */
  const resumeUploadFile = useCallback(
    (uid: string) => {
      uploadQueueRef.current?.resumeUploadFile(uid);
      if (needRedux && uploadScene) {
        dispatch?.(UploadAction.resumeFileUpload({ scene: uploadScene, uid }));
      }
    },
    [dispatch, needRedux, uploadScene],
  );

  /**
   * 恢复所有文件上传
   */
  const resumeAll = useCallback(() => {
    uploadQueueRef.current?.resumeAll();
    if (needRedux && uploadScene) {
      dispatch?.(UploadAction.resumeAllFileUpload({ scene: uploadScene }));
    }
  }, [dispatch, needRedux, uploadScene]);

  const handleAntdFileListItemClick = useCallback((event: Event) => {
    if (
      event.target instanceof HTMLElement &&
      'tagName' in event.target &&
      'title' in event.target &&
      'href' in event.target &&
      (event.target as HTMLElement).tagName === 'A'
    ) {
      // 只拦截 a 标签的点击事件
      event.preventDefault();
      event.stopPropagation();
      const element = event.target as HTMLAnchorElement;
      const title = element.title;
      const targetUrl = appendQuery(element.href, {
        filename: title,
      });
      window.open(targetUrl, '_blank');
    }
  }, []);

  /**
   * 上传成功回调
   */
  const handleUploadSuccess = useCallback(
    (param: { file: UploadFile; success: UploadSuccessResponse }) => {
      uploadSuccessDataRef.current = [...uploadSuccessDataRef.current, param];

      onSuccess?.(param);

      if ((uploadFilesForAntdRef.current?.length ?? 0) > 0) {
        const result = uploadFilesForAntdRef.current?.map((prevFile) => {
          if (prevFile.uid === param.file.uid) {
            return param.file;
          } else {
            return prevFile;
          }
        });
        if (result) {
          showUploadList && onChange?.(result);
          setUploadFilesForAntd(result);
        }
      }
      if ((uploadFilesForInputRef.current?.length ?? 0) > 0) {
        const result = uploadFilesForInputRef.current?.map((prevFile) => {
          if (prevFile.uid === param.file.uid) {
            return param.file;
          } else {
            return prevFile;
          }
        });
        if (result) {
          onChange?.(result);
          setUploadFilesForInput(result);
        }
      }

      if (needRedux) {
        dispatch?.(
          UploadAction.fileUploadSuccess({
            scene: uploadScene,
            file: param.file,
          }),
        );
      }

      if (showUploadList) {
        // 添加对 a 标签的点击事件的监听
        const container = document.querySelector(
          '[class$="upload-list-item-container"]',
        );
        if (container) {
          container.removeEventListener('click', handleAntdFileListItemClick);
          container.addEventListener('click', handleAntdFileListItemClick);
        }
      }
    },
    [
      dispatch,
      handleAntdFileListItemClick,
      needRedux,
      onChange,
      onSuccess,
      setUploadFilesForAntd,
      setUploadFilesForInput,
      showUploadList,
      uploadFilesForAntdRef,
      uploadFilesForInputRef,
      uploadScene,
    ],
  );

  /**
   * 上传进度回调
   */
  const handleProgress = useCallback(
    (param: { file: UploadFile; progress: number }) => {
      onProgress?.(param);
      if (needRedux) {
        dispatch?.(
          UploadAction.updateFileProgress({
            scene: uploadScene,
            file: param.file,
          }),
        );
      }
    },
    [dispatch, needRedux, onProgress, uploadScene],
  );

  /**
   * 上传失败回调
   */
  const handleFail = useCallback(
    (param: { file: UploadFile; error: UploadFailResponse }) => {
      onFail?.(param);

      if ((uploadFilesForAntdRef.current?.length ?? 0) > 0) {
        const result = uploadFilesForAntdRef.current?.map((prevFile) => {
          if (prevFile.uid === param.file.uid) {
            return param.file;
          } else {
            return prevFile;
          }
        });
        if (result) {
          showUploadList && onChange?.(result);
          setUploadFilesForAntd(result);
        }
      }
      if ((uploadFilesForInputRef.current?.length ?? 0) > 0) {
        const result = uploadFilesForInputRef.current?.map((prevFile) => {
          if (prevFile.uid === param.file.uid) {
            return param.file;
          } else {
            return prevFile;
          }
        });
        if (result) {
          onChange?.(result);
          setUploadFilesForInput(result);
        }
      }

      if (needRedux) {
        dispatch?.(
          UploadAction.fileUploadFailed({
            scene: uploadScene,
            file: param.file,
          }),
        );
      }
    },
    [
      onFail,
      uploadFilesForAntdRef,
      uploadFilesForInputRef,
      needRedux,
      showUploadList,
      onChange,
      setUploadFilesForAntd,
      setUploadFilesForInput,
      dispatch,
      uploadScene,
    ],
  );

  /**
   * 网速回调
   */
  const handleNetworkSpeedChange = useCallback(
    (param: { file: UploadFile; networkSpeed: number }) => {
      onNetworkSpeedChange?.(param);
      if (needRedux) {
        dispatch?.(
          UploadAction.updateFileNetworkSpeed({
            scene: uploadScene,
            file: param.file,
          }),
        );
      }
    },
    [dispatch, onNetworkSpeedChange, needRedux, uploadScene],
  );

  /**
   * 重新绑定回调
   */
  const rebindCallbacks = useCallback(() => {
    uploadQueueRef.current?.rebindCallbacks?.({
      onProgress: handleProgress,
      onFail: handleFail,
      onSuccess: handleUploadSuccess,
      onNetworkSpeedChange: handleNetworkSpeedChange,
      onUploadFinish,
      onResumeUpload,
      onAddFolderSuccess,
    });
  }, [
    handleFail,
    handleNetworkSpeedChange,
    handleProgress,
    handleUploadSuccess,
    onAddFolderSuccess,
    onResumeUpload,
    onUploadFinish,
  ]);

  /**
   * 初始化队列
   */
  const initQueue = useCallback(() => {
    const {
      baseUrl,
      logger,
      uploadErrorEventCode,
      net,
      store,
      userId,
      manager: managerFromContext,
    } = contextValue;

    const targetManager =
      manager ??
      managerFromContext ??
      new UploadManager({
        logger,
        uploadErrorEventCode,
      });
    if (!uploadQueueRef.current) {
      uploadQueueRef.current = new UploadQueue(targetManager, {
        ossDataSource,
        onProgress: handleProgress,
        onFail: handleFail,
        onSuccess: handleUploadSuccess,
        onNetworkSpeedChange: handleNetworkSpeedChange,
        onUploadFinish,
        addFolderDelegate,
        net,
        userId,
        store,
        baseUrl,
        bizCode,
        storageTimeType,
        scene: uploadScene,
        onResumeUpload,
        onAddFolderSuccess,
        uploadWithoutUserLogin,
        retryIfNeeded,
        networkSpeedIfNeeded,
        forceMultipartUpload,
        logger,
        uploadErrorEventCode,
        supportManualPauseAndResume,
        concurrency,
        uploadHeaderConfig,
        isRetainOriginalFileName,
      });
    } else {
      uploadQueueRef.current?.updateProps?.(targetManager, {
        ossDataSource,
        onProgress: handleProgress,
        onFail: handleFail,
        onSuccess: handleUploadSuccess,
        onNetworkSpeedChange: handleNetworkSpeedChange,
        onUploadFinish,
        addFolderDelegate,
        net,
        userId,
        store,
        baseUrl,
        bizCode,
        storageTimeType,
        scene: uploadScene,
        onResumeUpload,
        onAddFolderSuccess,
        uploadWithoutUserLogin,
        retryIfNeeded,
        networkSpeedIfNeeded,
        forceMultipartUpload,
        logger,
        uploadErrorEventCode,
        supportManualPauseAndResume,
        concurrency,
        uploadHeaderConfig,
        isRetainOriginalFileName,
      });
    }
  }, [
    addFolderDelegate,
    bizCode,
    concurrency,
    contextValue,
    forceMultipartUpload,
    handleFail,
    handleNetworkSpeedChange,
    handleProgress,
    handleUploadSuccess,
    manager,
    networkSpeedIfNeeded,
    onAddFolderSuccess,
    onResumeUpload,
    onUploadFinish,
    ossDataSource,
    retryIfNeeded,
    storageTimeType,
    supportManualPauseAndResume,
    uploadHeaderConfig,
    uploadScene,
    uploadWithoutUserLogin,
    isRetainOriginalFileName,
  ]);

  useEffect(() => {
    if (contextValue.userId && contextValue.net) {
      uploadQueueRef.current?.updateContext({
        userId: contextValue.userId,
        net: contextValue.net,
      });
    }
  }, [contextValue]);

  useEffect(() => {
    if (uploadInBackground && uploadScene) {
      const oldStateAndRef = uploadStateMap.get(uploadScene);
      if (oldStateAndRef) {
        uploadSuccessDataRef.current =
          oldStateAndRef.uploadSuccessDataRef.current;
        uploadQueueRef.current = oldStateAndRef.uploadQueueRef.current;
        countRef.current = oldStateAndRef.countRef.current;
        waitForTriggerManuallyFilesRef.current =
          oldStateAndRef.waitForTriggerManuallyFilesRef.current;

        // 重新绑定回调
        rebindCallbacks();
      } else {
        // 初始化队列
        initQueue();
      }
    } else {
      // 初始化队列
      initQueue();
    }
  }, [initQueue, rebindCallbacks, uploadInBackground, uploadScene]);

  useEffect(() => {
    return () => {
      if (uploadInBackground && uploadScene && allStateAndRef) {
        // 存储所有的状态到全局对象中
        uploadStateMap.set(uploadScene, allStateAndRef);
      } else {
        cancelAllUpload();
      }
    };
  }, [allStateAndRef, cancelAllUpload, uploadInBackground, uploadScene]);

  /**
   * 网络连接断开
   */
  const handleNetworkOffline = useCallback(() => {
    uploadQueueRef.current?.pauseForNetworkLoss?.();
  }, []);

  /**
   * 网络连接恢复
   */
  const handleNetworkOnline = useCallback(async () => {
    await uploadQueueRef.current?.resumeForNetworkResume?.();
  }, []);

  useEffect(() => {
    if (resumeUploadAfterNetworkResume) {
      window.addEventListener('offline', handleNetworkOffline);
      window.addEventListener('online', handleNetworkOnline);
    }

    return () => {
      window.removeEventListener('offline', handleNetworkOffline);
      window.removeEventListener('online', handleNetworkOnline);
    };
  }, [
    handleNetworkOnline,
    handleNetworkOffline,
    resumeUploadAfterNetworkResume,
  ]);

  /**
   * @method 检测文件类型的第二部分(以"/"作为分隔符)是否符合要求
   * @description 因为 zip 包在不同的 windows 系统中可能返回 application/zip，也可能返回 application/x-zip-compressed，所以不能直接判断是否相等
   * 而是判断文件本身的类型 type 的第二部分和 acceptItem 的第二部分之间是否有相同的内容
   */
  const checkFileTypeSecondPart = useCallback(
    (param: { type: string; acceptItem: string }): boolean => {
      const { type, acceptItem } = param;
      const typeSecondPart = type.split('/')[1];
      const acceptItemSecondPart = acceptItem.split('/')[1];
      if (typeSecondPart && acceptItemSecondPart) {
        return checkTwoStrHaveSameContent(typeSecondPart, acceptItemSecondPart);
      } else {
        return false;
      }
    },
    [],
  );

  /**
   * 检查文件类型，传入待检查的文件列表，不符合文件类型限制的文件将被剔除，最后返回新的文件列表
   * @param filesForCheck - 待检查的文件列表
   * @returns EnhancedFile[] 检查后的文件列表
   */
  const checkFilesType = useCallback(
    (filesForCheck: EnhancedFile[]): EnhancedFile[] => {
      if (accept) {
        // 1.使用 split 进行分割
        const acceptList = accept.split(',');
        const isAcceptAllExt = acceptList.every((acceptItem) =>
          acceptItem.startsWith('.'),
        );
        // 2.遍历 acceptList
        const typeList: string[] = [];
        acceptList.forEach((item) => {
          if (item.includes('/') && item.split('/').length === 2) {
            // 类似于
            // application/vnd.ms-powerpoint
            // image/png
            typeList.push(item);
          } else {
            if (item === '*') {
              typeList.push(item);
            } else {
              // 类似于
              // .ppt
              // .png
              // 如果 accept 中都是后缀名，则直接添加
              if (isAcceptAllExt) {
                typeList.push(item);
              } else {
                // 需要将文件后缀名转换为 MIME-TYPE
                // 取出后缀名
                const type = item.slice(1, item.length);
                const parsedType = fileTypeMatch[type];
                // 因为有可能传入的 accept 中有不在 fileTypeMatch 中的 type
                if (parsedType) {
                  typeList.push(parsedType);
                } else {
                  // 如果 fileTypeMatch 中没有匹配到，就使用 type
                  typeList.push(type);
                }
              }
            }
          }
        });

        // 确保后续的操作中，file 的 type 不会为空字符串
        let filteredFileList = filesForCheck.map((fileItem: EnhancedFile) => {
          let { type } = fileItem;
          // 特殊逻辑，修复某些文件在 Windows 上的 type 为 '' 的问题
          if (fileItem.type === '') {
            const { name } = fileItem.file;
            const ext = name.slice(name.lastIndexOf('.') + 1);
            const parsedType = fileTypeMatch[ext];
            if (parsedType) {
              type = parsedType;
            } else {
              // 如果 accept 中都为后缀名，则不设置 type 为 "*"
              if (!isAcceptAllExt) {
                // 如果 fileTypeMatch 中没有匹配到，就使用通配符
                type = '*';
              }
            }
          }
          return {
            ...fileItem,
            type,
          };
        });

        // 3.遍历 filteredFileList，过滤掉类型不匹配的文件，并把不匹配的文件汇总起来
        const fileTypeErrorList: File[] = [];
        filteredFileList = filteredFileList.filter((fileItem: EnhancedFile) => {
          const { type } = fileItem;
          let typeMatched = typeList.some((acceptItem) => {
            if (acceptItem === '*' || type === '*') {
              return true;
            }
            if (acceptItem.includes('/')) {
              // 先判断第一部分
              if (acceptItem.split('/')[0] === type.split('/')[0]) {
                // 再判断第二部分
                // 如果acceptItem split之后第二部分为 *，则不需要判断
                if (acceptItem.split('/')[1] === '*') {
                  return true;
                } else {
                  return checkFileTypeSecondPart({
                    type,
                    acceptItem,
                  });
                }
              } else {
                return false;
              }
            } else {
              const acceptItemExtension = getFileExtension(acceptItem);
              const fileExtension = getFileExtension(fileItem.file.name);
              return acceptItemExtension === fileExtension;
            }
          });

          if (typeMatched) {
            return true;
          } else {
            // 再次判断 type 与 acceptList 中的元素是否有匹配的可能
            typeMatched = acceptList.some((item) => {
              if (item.startsWith('.')) {
                const acceptItemExtension = getFileExtension(item);
                const fileExtension = getFileExtension(fileItem.file.name);
                return acceptItemExtension === fileExtension;
              } else {
                return false;
              }
            });
            if (typeMatched) {
              return true;
            } else {
              fileTypeErrorList.push(fileItem.file);
              return false;
            }
          }
        });
        // 4.如果不匹配文件列表长度大于0，则回调给上层处理
        if (fileTypeErrorList.length > 0) {
          onFileTypeError?.(fileTypeErrorList);
        }
        return filteredFileList;
      } else {
        return filesForCheck;
      }
    },
    [accept, checkFileTypeSecondPart, onFileTypeError],
  );

  /**
   * 直接传入文件列表开启上传
   */
  const uploadFilesWithCheck = useCallback(
    async (files: File[], uploadDestinationResCode?: string) => {
      let filesApproved: EnhancedFile[] = [];
      if (beforeUpload) {
        for await (const file of files) {
          const result = await beforeUpload(file, files);
          if (result) {
            filesApproved.push({
              file,
              type: file.type,
            });
          }
        }
      } else {
        filesApproved = files.map((item) => {
          return {
            file: item,
            type: item.type,
          };
        });
      }

      if (filesApproved.length === 0) {
        // 如果 filesApproved 数组长度为 0，说明 beforeUpload 返回的都是 false
        return [];
      }

      // 过滤掉 隐藏文件
      filesApproved = filesApproved.filter((fileItem: EnhancedFile) => {
        return !fileItem.file.name.startsWith('.');
      });

      filesApproved = checkFilesType(filesApproved);

      if (fileSizeLimit) {
        // 从 files 中遍历文件，如果有大小超过了限制的，则调用 onFileExceedSizeLimit
        filesApproved.forEach((item) => {
          const sizeInvalid = item.file.size > fileSizeLimit * OneMB;
          if (sizeInvalid) {
            const files = filesApproved.map((fileItem) => fileItem.file);
            onFileExceedSizeLimit?.({
              file: item.file,
              files: files,
              fileSize: item.file.size,
            });
          }
        });
      }

      // 从 files 中筛选出文件大小没有超过限制的部分
      const validFiles = filesApproved.filter((item) => {
        return !fileSizeLimit || item.file.size <= fileSizeLimit * OneMB;
      });

      // 将 validFiles 转换为 UploadFile 的集合
      let uploadFiles = validFiles.map((item) => {
        const uploadFile: UploadFile = {
          originFileObj: item.file,
          uid: uuidv4(),
          status: UploadStatus.Pending,
          type: item.file.type,
          name: item.file.name,
          size: item.file.size,
        };
        return uploadFile;
      });

      // maxCount 存在 并且不等于 1，不等于 0，就需要手动截取
      if (maxCount && maxCount !== 1) {
        uploadFiles = uploadFiles.slice(
          0,
          maxCount ?? 0 - (uploadFilesForInputRef.current?.length ?? 0),
        );
      }

      uploadQueueRef.current?.addFiles?.({
        files: uploadFiles,
        uploadDestinationResCode,
      });

      return uploadFiles;
    },
    [
      beforeUpload,
      checkFilesType,
      fileSizeLimit,
      maxCount,
      onFileExceedSizeLimit,
      uploadFilesForInputRef,
    ],
  );

  /**
   * 文件或文件夹选择完成
   */
  const handleFilesChange = useCallback(
    async (files: File[]) => {
      if (files.length === 0) {
        setUploadFilesForInput([]);
        return;
      }

      let filesApproved: EnhancedFile[] = [];
      if (beforeUpload) {
        for await (const file of files) {
          const result = await beforeUpload(file, files);
          if (result) {
            filesApproved.push({
              file,
              type: file.type,
            });
          }
        }
      } else {
        filesApproved = files.map((item) => {
          return {
            file: item,
            type: item.type,
          };
        });
      }

      if (filesApproved.length === 0) {
        // 如果 filesApproved 数组长度为 0，说明 beforeUpload 返回的都是 false
        return;
      }

      // 过滤掉 隐藏文件
      filesApproved = filesApproved.filter((fileItem: EnhancedFile) => {
        return !fileItem.file.name.startsWith('.');
      });

      filesApproved = checkFilesType(filesApproved);

      if (fileSizeLimit) {
        // 从 files 中遍历文件，如果有大小超过了限制的，则调用 onFileExceedSizeLimit
        filesApproved.forEach((item) => {
          const sizeInvalid = item.file.size > fileSizeLimit * OneMB;
          if (sizeInvalid) {
            const files = filesApproved.map((fileItem) => fileItem.file);
            onFileExceedSizeLimit?.({
              file: item.file,
              files: files,
              fileSize: item.file.size,
            });
          }
        });
      }

      // 从 files 中筛选出文件大小没有超过限制的部分
      const validFiles = filesApproved.filter((item) => {
        return !fileSizeLimit || item.file.size <= fileSizeLimit * OneMB;
      });

      // 将 validFiles 转换为 UploadFile 的集合
      let uploadFiles = validFiles.map((item) => {
        const uploadFile: UploadFile = {
          originFileObj: item.file,
          uid: uuidv4(),
          status: UploadStatus.Pending,
          type: item.file.type,
          name: item.file.name,
          size: item.file.size,
        };
        return uploadFile;
      });

      // maxCount 存在 并且不等于 1，不等于 0，就需要手动截取
      if (maxCount && maxCount !== 1) {
        uploadFiles = uploadFiles.slice(
          0,
          maxCount ?? 0 - (uploadFilesForInputRef.current?.length ?? 0),
        );
      }

      setUploadFilesForInput(() => {
        if (!maxCount || maxCount === 1) {
          onChange?.(uploadFiles);
          return uploadFiles;
        } else {
          const result: UploadFile[] = [
            ...(uploadFilesForInputRef.current ?? []),
            ...uploadFiles,
          ];
          uploadFiles.length > 0 && onChange?.(result);
          return result;
        }
      });

      if (uploadFiles.length > 0) {
        onUploadStart?.(uploadFiles);
        if (needRedux) {
          dispatch?.(
            UploadAction.appendFiles({
              scene: uploadScene,
              files: uploadFiles,
            }),
          );
        }
        if (!triggerManually) {
          uploadQueueRef.current?.addFiles?.({
            files: uploadFiles,
            uploadDestinationResCode,
          });
        } else {
          waitForTriggerManuallyFilesRef.current = uploadFiles;
        }
      }
    },
    [
      beforeUpload,
      checkFilesType,
      dispatch,
      fileSizeLimit,
      maxCount,
      needRedux,
      onChange,
      onFileExceedSizeLimit,
      onUploadStart,
      setUploadFilesForInput,
      triggerManually,
      uploadDestinationResCode,
      uploadFilesForInputRef,
      uploadScene,
    ],
  );

  /** 文件上传 Input 回调 */
  const onFileInputChange = useCallback(() => {
    const files = uploadFileInputRef.current?.files;

    if (files) {
      handleFilesChange(Array.from(files));
    }

    formRef.current?.reset?.();
  }, [handleFilesChange]);

  /** 文件夹上传 Input 回调 */
  const onFolderInputChange = useCallback(() => {
    const files = uploadDirectoryInputRef.current?.files;

    if (files) {
      handleFilesChange(Array.from(files));
    }

    formRef.current?.reset?.();
  }, [handleFilesChange]);

  const handleDrop = useCallback(
    (files: File[]) => {
      if (onDrop) {
        onDrop(files);
      } else {
        handleFilesChange(files);
      }
    },
    [handleFilesChange, onDrop],
  );

  const { getRootProps, getInputProps } = useDropzone({
    disabled: enableDrag === false,
    onDrop: handleDrop,
    onDragEnter,
    onDragLeave,
    noClick: true,
  });

  const onClickInputWrapper = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (directory) {
        uploadDirectoryInputRef.current?.click?.();
      } else {
        uploadFileInputRef.current?.click?.();
      }
    },
    [directory],
  );

  /** Input 渲染 */
  const renderInput = useMemo(() => {
    if (directory) {
      return (
        <input
          {...getInputProps()}
          type="file"
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          directory=""
          webkitdirectory=""
          odirectory=""
          msdirectory=""
          mozdirectory=""
          style={{ display: 'none' }}
          multiple
          onChange={onFolderInputChange}
          ref={uploadDirectoryInputRef}
          accept={accept}
          disabled={disabled}
        />
      );
    } else {
      return (
        <input
          {...getInputProps()}
          type="file"
          style={{ display: 'none' }}
          multiple={multiple}
          onChange={onFileInputChange}
          ref={uploadFileInputRef}
          accept={accept}
          disabled={disabled}
        />
      );
    }
  }, [
    directory,
    getInputProps,
    onFolderInputChange,
    accept,
    disabled,
    multiple,
    onFileInputChange,
  ]);

  const onBeforeAntdUpload = useCallback(() => {
    // 因为走的自定义上传，所以都是返回 false
    return false;
  }, []);

  return {
    needRedux,
    uploadQueueRef,
    countRef,
    waitForTriggerManuallyFilesRef,
    formRef,
    dispatch,
    antdUploadWrapperRef,
    uploadFilesForAntd,
    uploadFilesForAntdRef,
    getRootProps,
    setUploadFilesForAntd,
    checkFilesType,
    onClickInputWrapper,
    renderInput,
    onBeforeAntdUpload,
    isRetainOriginalFileName,
  };
};
