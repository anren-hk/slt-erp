import type { INetworking } from '@slt/net';
import type { Store } from 'redux';
import type { CommonUploadDataSourceOptions } from './CommonUploadDataSource';
import { CommonUploadDataSource } from './CommonUploadDataSource';
import type { GetFileUploadInfoParam } from './api';
import { getPathStr } from './getPathStr';
import { UploadAction } from './redux';
import type {
  IUploadManager,
  UploadFailResponse,
  UploadFolderTreeItem,
  UploadManagerSettings,
  UploadSuccessResponse,
  YTUploadAddFolderDelegate,
  IUploadDataSource,
} from './types';
import { checkFileIsCancelable } from './checkFileIsCancelable';
import type { UploadFile } from './UploadFile';
import { UploadStatus } from './UploadStatus';
import type { ILogger } from './loggerWeb';

type UploadQueueCallbacks = {
  onProgress?: (param: { file: UploadFile; progress: number }) => void;
  onFail?: (param: { file: UploadFile; error: UploadFailResponse }) => void;
  onSuccess?: (param: {
    file: UploadFile;
    success: UploadSuccessResponse;
  }) => void;
  onNetworkSpeedChange?: (param: {
    file: UploadFile;
    networkSpeed: number;
  }) => void;
  onUploadFinish?: () => void;
  onResumeUpload?: (uid: string) => void;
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
};

interface UploadQueueOptions
  extends CommonUploadDataSourceOptions,
    GetFileUploadInfoParam,
    UploadManagerSettings {
  ossDataSource?: IUploadDataSource;
  concurrency?: number;
  addFolderDelegate?: YTUploadAddFolderDelegate;
  store?: Store;
  scene?: string;
  uploadWithoutUserLogin?: boolean;
  /**
   * Logger 实例
   */
  logger?: ILogger;
  /**
   * 上传失败的 errorCode，如云协同主项目 YXT_UPLOAD_ERROR_EVENT，需要根据实际的业务场景进行设置
   * @example 上传失败的场景可分为
   * 1.获取 OSS 配置失败
   * 2.阿里云 OSS 上传失败
   */
  uploadErrorEventCode?: string;
  /**
   * 支持手动暂停和恢复上传
   */
  supportManualPauseAndResume?: boolean;
  isRetainOriginalFileName?: boolean;
}

type UploadPrepareInfo = {
  /**
   * 文件夹树，在上传文件夹时会用到
   */
  folderTree: UploadFolderTreeItem[];
  /**
   * 上传任务开启时的目录 ID
   */
  uploadDestinationResCode?: string;
};

// 默认并发上传的文件数量
const defaultConcurrency = 5;

/**
 * @author chenfeng
 * @date 2023/05/16
 * @description 上传队列
 */
export class UploadQueue {
  /**
   * 上传准备信息 Map
   * key 为 任务开启时间戳，每个任务 UploadFile 上都会有 taskId 这一字段
   * value 为 UploadPrepareInfo
   */
  private uploadPrepareInfoMap: Map<number, UploadPrepareInfo>;
  /**
   * 上传任务队列
   */
  private uploadTasks: UploadFile[];
  // 上传管理器
  private manager?: IUploadManager;
  // OSS 数据源
  private ossDataSource?: IUploadDataSource;
  // 创建文件夹代理对象
  private addFolderDelegate?: YTUploadAddFolderDelegate;
  // 进度回调
  private onProgress?: (param: { file: UploadFile; progress: number }) => void;
  // 失败回调
  private onFail?: (param: {
    file: UploadFile;
    error: UploadFailResponse;
  }) => void;
  // 成功回调
  private onSuccess?: (param: {
    file: UploadFile;
    success: UploadSuccessResponse;
  }) => void;
  // 网速回调
  private onNetworkSpeedChange?: (param: {
    file: UploadFile;
    networkSpeed: number;
  }) => void;
  // 上传任务完成后的回调
  private onUploadFinish?: () => void;
  // 断网恢复后重新开始上传回调
  private onResumeUpload?: (uid: string) => void;
  // 创建目录回调
  private onAddFolderSuccess?: (param: {
    /** 上传的文件 */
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
  // 是否暂停任务
  private paused: boolean;
  // 网络实现
  private net?: INetworking;
  // 用户 ID
  private userId?: number;
  // baseUrl
  private baseUrl?: string;
  // 获取文件上传信息接口所需参数
  private getUploadInfoParam?: GetFileUploadInfoParam;
  // manger 配置
  private managerSettings?: UploadManagerSettings;
  // redux store
  private store?: Store;
  // 上传场景
  private scene?: string;
  // 并发上传的文件数量
  private concurrency: number;
  // 当前正在上传的任务数量
  private activeCount: number;
  // 是否需要登录，默认需要登录
  private uploadWithoutUserLogin?: boolean;
  private logger?: ILogger;
  private uploadErrorEventCode?: string;
  private isRetainOriginalFileName?: boolean;
  private uploadHeaderConfig?: {
    /**
     * 上传成功后是否禁用文件预览，默认不禁用
     * 假设待上传文件原始文件名为 123.png, 如果传 true，则会在上传 headers 中设置 Content-Disposition: attachment"
     */
    disablePreviewAfterUploaded?: boolean;
  };

  constructor(
    manager: IUploadManager,
    options: UploadQueueOptions & UploadQueueCallbacks,
  ) {
    this.uploadPrepareInfoMap = new Map();
    this.uploadTasks = [];
    this.paused = false;
    this.activeCount = 0;
    this.concurrency = options.concurrency ?? defaultConcurrency;

    this.updateProps(manager, options);
  }

  /**
   * 添加文件到上传队列
   */
  public addFiles(param: {
    files: UploadFile[];
    uploadDestinationResCode?: string;
  }): void {
    const { files, uploadDestinationResCode } = param;

    // 初始化文件夹树结构，作为文件夹上传场景下创建文件夹的数据源
    const folderTree: UploadFolderTreeItem[] = [];

    const taskId = Date.now();
    // 遍历 fileList，填充上传队列并构造文件夹树结构
    files.forEach((file: UploadFile) => {
      // 取出文件对象的 webkitRelativePath 字段用来判断是否要构建文件夹树结构
      const webkitRelativePath = file.originFileObj?.webkitRelativePath ?? '';

      if (webkitRelativePath.length > 0) {
        // 对 webkitRelativePath 使用斜杠 / 进行拆分，得到一个 paths 数组
        const paths = webkitRelativePath.split('/');

        // 移除掉文件名部分，比如 A/B/C/D/Dummy.docx，通过上一步可以得到 => ['A', 'B', 'C', 'D', 'Dummy.docx']，我们只需要前面的目录部分，因此调用数组的 pop 方法来弹出最后一个元素即文件名
        paths.pop();

        // 对 paths 进行加工，生成一个树状的文件夹结构
        paths.map((path: string, index: number) => {
          // 通过 getPathStr 获得 index 下标所对应的路径
          // 如 index 为 0 时 => 'A'
          // index 为 1 时 => 'A/B'
          // index 为 2 时 => 'A/B/C', 以此类推...
          const pathStr = getPathStr(index, paths);

          // 查询树中是否已经存在了对应的节点
          const targetNode = this.searchFolderInFolderTree({
            tree: folderTree,
            folderName: path,
            folderPath: pathStr,
          });

          // 如果存在则忽略，如果不存在则插入到树中
          if (!targetNode) {
            this.insertFolderToFolderTree({
              folderName: path,
              folderPath: pathStr,
              tree: folderTree,
              uploadDestination: uploadDestinationResCode,
            });
          }
        });

        const queueItem = {
          ...file,
          taskId,
          paths,
          folderInfo: paths.join('/'),
        };

        this.uploadTasks.push(queueItem);
      } else {
        const queueItem = {
          ...file,
          taskId,
        };

        this.uploadTasks.push(queueItem);
      }
    });

    this.uploadPrepareInfoMap.set(taskId, {
      folderTree,
      uploadDestinationResCode,
    });

    // 开启并行上传
    this.parallelUpload();
  }

  public updateProps = (
    manager: IUploadManager,
    options: UploadQueueOptions & UploadQueueCallbacks,
  ) => {
    this.manager = manager;
    if (options.ossDataSource) {
      this.ossDataSource = options.ossDataSource;
    } else {
      this.net = options.net;
      this.userId = options.userId;
      this.baseUrl = options.baseUrl;
    }

    this.addFolderDelegate = options.addFolderDelegate;
    this.isRetainOriginalFileName = options.isRetainOriginalFileName;
    this.onProgress = options.onProgress;
    this.onFail = options.onFail;
    this.onSuccess = options.onSuccess;
    this.onNetworkSpeedChange = options.onNetworkSpeedChange;
    this.onUploadFinish = options.onUploadFinish;
    this.onResumeUpload = options.onResumeUpload;
    this.onAddFolderSuccess = options.onAddFolderSuccess;

    this.getUploadInfoParam = {
      bizCode: options.bizCode,
      storageTimeType: options.storageTimeType,
    };
    this.managerSettings = {
      retryIfNeeded: options.retryIfNeeded,
      networkSpeedIfNeeded: options.networkSpeedIfNeeded,
      resumeUploadAfterNetworkResume: options.resumeUploadAfterNetworkResume,
      forceMultipartUpload: options.forceMultipartUpload,
      supportManualPauseAndResume: options.supportManualPauseAndResume,
    };
    this.store = options.store;
    this.scene = options.scene;

    this.concurrency = options.concurrency ?? defaultConcurrency;

    this.uploadWithoutUserLogin = options.uploadWithoutUserLogin;

    this.logger = options.logger;
    this.uploadErrorEventCode = options.uploadErrorEventCode;
    this.uploadHeaderConfig = options.uploadHeaderConfig;
  };

  /**
   * 根据给定的新上传任务在任务队列中更新老的上传任务
   * @param newTask 新的上传任务
   */
  private updateTaskInTasks = (newTask: UploadFile) => {
    this.uploadTasks = this.uploadTasks.map((task) => {
      if (task.uid === newTask.uid) {
        return newTask;
      } else {
        return task;
      }
    });
  };

  /**
   * 通过 uid 获取上传任务
   * @param uid 任务唯一标识
   */
  private getTaskByUid = (uid: string): UploadFile | undefined => {
    return this.uploadTasks.find((task) => task.uid === uid);
  };

  /**
   * 并行上传
   */
  private parallelUpload = async () => {
    if (this.paused) {
      return;
    }

    const pendingTasks = this.uploadTasks.filter(
      (task) => task.status === UploadStatus.Pending,
    );
    const unFinishedTasks = this.uploadTasks.filter(
      (task) =>
        task.status === UploadStatus.Pending ||
        task.status === UploadStatus.Uploading,
    );
    if (unFinishedTasks.length === 0) {
      // 没有待上传或上传中的任务了
      this.onUploadFinish?.();
      return;
    }

    // 遍历 pendingTasks，对于每个 task
    // 取出其 taskId,然后通过 taskId 在 this.uploadPrepareInfoMap 中索引出 task 对应的 UploadPrepareInfo
    // 判断是否有 paths，然后调用 addFolderIfNeeded 方法，得到 success 和 data 后，判断 success 是否为 true，如果为 true，则将 data 赋值给 task 的 dirCode
    // 如果没有 paths, 则取出 UploadPrepareInfo 中的 uploadDestinationResCode 赋值给 task 作为 dirCode
    // 前面的准备工作做完之后，就可以开启真正的并行上传了
    let tasksForUpload: UploadFile[] = [];
    for await (const task of pendingTasks) {
      const taskId = task.taskId;
      if (taskId) {
        const prepareInfo = this.uploadPrepareInfoMap.get(taskId);
        if (prepareInfo) {
          if (task.paths) {
            const { success, data } = await this.addFolderIfNeeded({
              paths: task.paths,
              folderTree: prepareInfo.folderTree,
              rootDirResCode: prepareInfo.uploadDestinationResCode,
              resItem: task,
            });
            if (success && data) {
              task.dirCode = data;
              this.updateTaskInTasks(task);
              tasksForUpload.push(task);
            } else {
              // 如果创建文件夹失败，就将任务状态置为失败
              task.status = UploadStatus.Error;
              this.updateTaskInTasks(task);

              if (this.onFail) {
                this.onFail?.({
                  file: task,
                  error: {
                    error: '创建文件夹失败',
                    prepareStageError: true,
                  },
                });
              } else {
                if (this.scene) {
                  this.store?.dispatch?.(
                    UploadAction.fileUploadFailed({
                      scene: this.scene,
                      file: task,
                    }),
                  );
                }
              }
            }
          } else {
            task.dirCode = prepareInfo.uploadDestinationResCode;
            this.updateTaskInTasks(task);
            tasksForUpload.push(task);
          }
        }
      }
    }

    // 再次过滤
    tasksForUpload = tasksForUpload.filter(
      (task) => task.status === UploadStatus.Pending,
    );

    while (this.activeCount < this.concurrency && tasksForUpload.length > 0) {
      const task = tasksForUpload.shift();
      if (task) {
        task.status = UploadStatus.Uploading;
        this.updateTaskInTasks(task);
        this.activeCount++;

        // 执行上传任务
        this.executeUploadTask(task);

        // 开启下一次任务
        this.parallelUpload();
      }
    }
  };

  /**
   * 执行上传任务
   * @param task 上传任务
   */
  private executeUploadTask = async (task: UploadFile) => {
    if (!this.ossDataSource) {
      if (this.net) {
        // 实例化一下
        this.ossDataSource = new CommonUploadDataSource({
          net: this.net,
          userId: this.userId,
          baseUrl: this.baseUrl,
          uploadWithoutUserLogin: this.uploadWithoutUserLogin,
          uploadHeaderConfig: this.uploadHeaderConfig,
          isRetainOriginalFileName: this.isRetainOriginalFileName,
        });
      } else {
        throw new Error('net');
      }
    }

    this.manager?.upload({
      file: task,
      ossDataSource: this.ossDataSource,
      getUploadInfoParam: this.getUploadInfoParam,
      settings: this.managerSettings,
      progressCallback: (progress: number) => {
        const targetTask = this.getTaskByUid(task.uid);
        if (targetTask) {
          targetTask.percent = progress;

          this.updateTaskInTasks(targetTask);

          if (this.onProgress) {
            this.onProgress?.({
              file: targetTask,
              progress,
            });
          } else {
            if (this.scene) {
              this.store?.dispatch?.(
                UploadAction.updateFileProgress({
                  scene: this.scene,
                  file: targetTask,
                }),
              );
            }
          }
        }
      },
      failCallback: async (response: UploadFailResponse) => {
        const targetTask = this.getTaskByUid(task.uid);
        if (targetTask) {
          targetTask.status = UploadStatus.Error;
          if (response.timeout) {
            targetTask.status = UploadStatus.Timeout;
          }
          if (response.canceled) {
            targetTask.status = UploadStatus.Canceled;
          }

          this.updateTaskInTasks(targetTask);

          this.activeCount--;

          if (this.uploadErrorEventCode) {
            this.logger?.log(this.uploadErrorEventCode, {
              error: response.error,
            });
          }

          if (this.onFail) {
            this.onFail?.({
              file: targetTask,
              error: response,
            });
          } else {
            if (this.scene) {
              this.store?.dispatch?.(
                UploadAction.fileUploadFailed({
                  scene: this.scene,
                  file: targetTask,
                }),
              );
            }
          }

          this.parallelUpload();
        }
      },
      successCallback: async (response: UploadSuccessResponse) => {
        const targetTask = this.getTaskByUid(task.uid);
        if (targetTask) {
          task.status = UploadStatus.Done;
          task.url = response.fileUrl;
          task.resCode = response.ossMetadata?.resCode;
          if (response.imgDimension) {
            task.imageDimension = response.imgDimension;
          }

          this.updateTaskInTasks(task);

          this.activeCount--;

          if (this.onSuccess) {
            this.onSuccess?.({
              file: task,
              success: response,
            });
          } else {
            if (this.scene) {
              this.store?.dispatch?.(
                UploadAction.fileUploadSuccess({
                  scene: this.scene,
                  file: task,
                }),
              );
            }
          }

          this.parallelUpload();
        }
      },
      networkSpeedCallback: (networkSpeed: number) => {
        const targetTask = this.getTaskByUid(task.uid);
        if (targetTask) {
          task.networkSpeed = networkSpeed;

          if (this.onNetworkSpeedChange) {
            this.onNetworkSpeedChange?.({
              file: task,
              networkSpeed,
            });
          } else {
            if (this.scene) {
              this.store?.dispatch?.(
                UploadAction.updateFileNetworkSpeed({
                  scene: this.scene,
                  file: task,
                }),
              );
            }
          }
        }
      },
      resumeUploadCallback: (uid: string) => {
        this.onResumeUpload?.(uid);
      },
    });
  };

  /**
   * 取消单个文件上传
   */
  public cancel = (uid: string) => {
    // 通过 uid 定位到要取消上传的任务
    const taskForCancel = this.uploadTasks.find((task) => task.uid === uid);
    if (taskForCancel) {
      // 更新上传任务列表
      if (checkFileIsCancelable(taskForCancel)) {
        taskForCancel.status = UploadStatus.Canceled;
        this.updateTaskInTasks(taskForCancel);
        // 因为取消上传后，不会走 failCallback
        this.activeCount--;
        this.manager?.cancelUpload({ uid: taskForCancel.uid });
      }
    }
  };

  /**
   * 取消所有文件上传
   */
  public cancelAll = async () => {
    this.uploadTasks = this.uploadTasks.map((task) => {
      let newStatus = task.status;
      if (checkFileIsCancelable(task)) {
        newStatus = UploadStatus.Canceled;
        this.manager?.cancelUpload({
          uid: task.uid,
        });
      }

      return {
        ...task,
        status: newStatus,
      };
    });

    // 因为取消上传后，不会走 failCallback
    this.activeCount = 0;
  };

  /**
   * 重新上传
   */
  public reupload = (file: UploadFile) => {
    file.status = UploadStatus.Pending;
    this.updateTaskInTasks(file);
    this.parallelUpload();
  };

  /**
   * 重试所有已取消和上传失败的资源的上传
   */
  public retryAllUnSucceedExcludeCanceled = () => {
    this.uploadTasks = this.uploadTasks.map((task) => {
      let newStatus = task.status;
      if (
        !task.url &&
        (task.status === UploadStatus.Error ||
          task.status === UploadStatus.Timeout)
      ) {
        newStatus = UploadStatus.Pending;
      }
      if (task.url) {
        newStatus = UploadStatus.Done;
      }
      return {
        ...task,
        status: newStatus,
      };
    });
    this.parallelUpload();
  };

  /**
   * 重试所有未上传成功资源的上传
   */
  public retryAllUnSucceed = () => {
    this.uploadTasks = this.uploadTasks.map((task) => {
      let newStatus = task.status;
      if (
        !task.url &&
        (task.status === UploadStatus.Error ||
          task.status === UploadStatus.Timeout ||
          task.status === UploadStatus.Canceled)
      ) {
        newStatus = UploadStatus.Pending;
      }
      if (task.url) {
        newStatus = UploadStatus.Done;
      }
      return {
        ...task,
        status: newStatus,
      };
    });
    this.parallelUpload();
  };

  // 暂停上传任务
  public pauseForNetworkLoss() {
    this.paused = true;
  }

  // 恢复上传任务
  public async resumeForNetworkResume() {
    this.paused = false;
    await this.manager?.resumeUploadAfterNetworkResume();
    this.parallelUpload();
  }

  /**
   * 重新绑定回调
   */
  public rebindCallbacks = (callbacks: UploadQueueCallbacks) => {
    this.onProgress = callbacks.onProgress;
    this.onFail = callbacks.onFail;
    this.onSuccess = callbacks.onSuccess;
    this.onNetworkSpeedChange = callbacks.onNetworkSpeedChange;
    this.onUploadFinish = callbacks.onUploadFinish;
    this.onAddFolderSuccess = callbacks.onAddFolderSuccess;
    this.onResumeUpload = callbacks.onResumeUpload;
  };

  /**
   * 根据文件夹名称和文件夹路径判断文件夹是否在 tree 中已创建
   * @param tree 文件夹树
   * @param folderName 文件夹名称
   * @param folderPath 文件夹路径
   */
  private searchFolderInFolderTree = (param: {
    folderName: string;
    folderPath: string;
    tree?: UploadFolderTreeItem[];
  }): UploadFolderTreeItem | null => {
    // 初始化目标节点
    let resultNode: UploadFolderTreeItem | null = null;
    const { folderName, folderPath, tree } = param;
    // 如果 tree 不存在，直接返回 null
    if (!tree) {
      return null;
    }

    for (const treeItem of tree) {
      // 如果 treeItem 的名称和路径都与入参中的名称路径完全匹配，则说明在 tree 中已经存在这个节点，直接跳出循环
      if (treeItem.name === folderName && treeItem.path === folderPath) {
        resultNode = treeItem;
        break;
      } else {
        // 如果 treeItem 上没找到，就在 treeItem 的 子节点 children 上继续查找
        resultNode = this.searchFolderInFolderTree({
          tree: treeItem.children,
          folderName,
          folderPath,
        });
        // 如果在 children 中找到了，则跳出循环
        if (resultNode) {
          break;
        }
      }
    }

    return resultNode;
  };

  /**
   * 在 tree 中根据 folderPath 和 folderName 创建节点并插入合适的位置
   * @param tree 文件夹树
   * @param folderName 文件夹名称
   * @param folderPath 文件夹路径
   */
  private insertFolderToFolderTree = (param: {
    folderName: string;
    folderPath: string;
    tree: UploadFolderTreeItem[];
    uploadDestination?: string;
  }): void => {
    const { folderName, folderPath, tree, uploadDestination } = param;
    // 找到父节点
    // 策略: 在 folderPath 中移除 folderName 部分得到父节点部分
    const paths = folderPath.split('/');
    paths.pop();

    // 比如传入的 folderPath 为 'A'，在 split 之后为 ['A']，在 pop 之后为 [] 空数组
    if (paths.length === 0) {
      // 说明是创建的根节点
      if (uploadDestination) {
        const rootTreeNode: UploadFolderTreeItem = {
          path: folderPath,
          name: folderName,
          parent: {
            path: '',
            name: '',
            resCode: uploadDestination,
          },
        };

        tree.push(rootTreeNode);
      } else {
        const rootTreeNode: UploadFolderTreeItem = {
          path: folderPath,
          name: folderName,
        };

        tree.push(rootTreeNode);
      }
    } else {
      // 构造出查找 parent 所需的文件夹名和文件夹路径
      // 因为 paths 的长度到这里肯定是大于 0 的，因此可以取最后一个 path 出来，这个 path 就是要插入节点的父节点的名称
      // 并且还可以确认一点，最顶层的根节点已经有了
      const parentNodeName = paths[paths.length - 1];
      // 比如传入的 folderPath 为 'A/B'，folderName 为 'B'，在进入 if/else 语句前 paths 经过加工为 ['A']，在对 ['A'] 调用 join('/') 之后得到的是 'A'，这一步就是为了得到 B 节点的父节点 A 的 path
      // 又比如传入的 folderPath 为 'A/B/C'，folderName 为 'C'，在进入 if/else 语句前 paths 经过加工为 ['A', 'B']，在对 ['A', 'B'] 调用 join('/') 之后得到的是 'A/B'，这一步就是为了得到 C 节点的父节点 B 的 path
      const parentNodePath = paths.join('/');

      // 得到父节点的名称和路径之后查找父节点是否存在
      const parentNode = this.searchFolderInFolderTree({
        folderName: parentNodeName ?? '',
        folderPath: parentNodePath,
        tree,
      });

      if (parentNode) {
        // 如果父节点存在，说明创建的至少是二级节点
        const treeNode: UploadFolderTreeItem = {
          parent: parentNode,
          path: folderPath,
          name: folderName,
        };

        // 如果父节点的 children 为空，则直接赋值一个数组
        if (!parentNode.children) {
          parentNode.children = [treeNode];
        } else {
          // 如果父节点的 children 不为空，则插入到最后
          parentNode.children = [...parentNode.children, treeNode];
        }
      }
    }
  };

  /**
   * 在给定树中查找树节点，如果存在，则用传入的树节点的 resCode 替换所匹配节点的 resCode，最终返回一个新的树
   * @param tree 文件夹树
   * @param treeNode 树节点
   */
  private findAndReplaceSearchFolderInFolderTree = (param: {
    searchNode: UploadFolderTreeItem;
    tree?: UploadFolderTreeItem[];
  }): UploadFolderTreeItem[] | null => {
    const { searchNode, tree } = param;

    // 如果 tree 不存在，直接返回 null
    if (!tree) {
      return null;
    }
    let resultTree: UploadFolderTreeItem[] | null = tree;

    for (const treeItem of resultTree) {
      // 如果 treeItem 的名称和路径都与入参中的名称路径完全匹配，则说明在 tree 中已经存在这个节点，直接更新并跳出循环
      if (
        treeItem.name === searchNode.name &&
        treeItem.path === searchNode.path
      ) {
        treeItem.resCode = searchNode.resCode;
        break;
      } else {
        // 如果 treeItem 上没找到，就在 treeItem 的 子节点 children 上继续查找
        const tempTree: UploadFolderTreeItem[] | null =
          this.findAndReplaceSearchFolderInFolderTree({
            tree: treeItem.children,
            searchNode,
          });

        if (tempTree) {
          resultTree = tempTree;
          break;
        }
      }
    }

    return resultTree;
  };

  /**
   * 是否需要创建文件夹
   */
  private addFolderIfNeeded = async (param: {
    paths: string[];
    folderTree: UploadFolderTreeItem[];
    rootDirResCode?: string;
    resItem: UploadFile;
  }): Promise<{ success: boolean; data: string | undefined }> => {
    const { paths, folderTree, rootDirResCode, resItem } = param;

    let newFolderTree = folderTree;

    let resItemFileDirResCode: undefined | string = undefined;
    let index = 0;
    for await (const path of paths) {
      // 判断 path 对应的 treeNode 是否已经创建了文件夹
      // 通过 getPathStr 获得 index 下标所对应的路径
      // 如 index 为 0 时 => 'A'
      // index 为 1 时 => 'A/B'
      // index 为 2 时 => 'A/B/C', 以此类推...
      const pathStr = getPathStr(index, paths);
      index++;

      // 在目录树中查询 pathStr 对应的 treeNode
      const treeNode = this.searchFolderInFolderTree({
        folderName: path,
        folderPath: pathStr,
        tree: newFolderTree,
      });

      if (treeNode) {
        // 如果 treeNode 的 resCode 不存在，则说明还没有创建文件夹，需要创建文件夹

        if (!treeNode.resCode) {
          // 尝试取出 treeNode 的父节点的 resCode
          let targetDirResCode = treeNode.parent?.resCode;

          // 如果是根节点，则直接取 rootDirResCode
          if (index === 0) {
            targetDirResCode = rootDirResCode;
          }

          const addFolderResponse = await this.addFolderDelegate?.addFolder?.({
            folderName: path,
            parentFolderId: targetDirResCode,
          });

          if (addFolderResponse?.success && addFolderResponse.data) {
            resItemFileDirResCode = addFolderResponse.data;
            treeNode.resCode = addFolderResponse.data;

            this.onAddFolderSuccess?.({
              file: resItem,
              folderResCode: resItemFileDirResCode,
              parentFolderResCode: targetDirResCode,
            });

            // 需要更新 uploadingTask.folderTree，确保子文件夹创建的时候能有对应的父节点的 resCode
            const newTree = this.findAndReplaceSearchFolderInFolderTree({
              searchNode: treeNode,
              tree: newFolderTree,
            });

            // 很关键，确保后续的子文件夹创建的时候树已经更新了
            if (newTree) {
              newFolderTree = newTree;
            }
          } else {
            // 创建文件夹失败，直接返回
            return { success: false, data: undefined };
          }
        } else {
          // 如果 treeNode 的 resCode 存在，则说明已经创建了文件夹，直接取 treeNode 的 resCode
          resItemFileDirResCode = treeNode.resCode;
        }
      }
    }

    return { success: true, data: resItemFileDirResCode };
  };

  /**
   * 更新 context
   */
  public updateContext = (option: CommonUploadDataSourceOptions) => {
    this.userId = option.userId;
    this.net = option.net;
    this.baseUrl = option.baseUrl;
  };

  /**
   * 清理打包任务
   */
  public clearTasks = () => {
    this.uploadTasks = [];
  };

  /**
   * 暂停文件上传
   * @param uid 文件唯一标识
   */
  public pauseUploadFile = async (uid: string) => {
    // 通过 uid 定位到要暂停上传的任务
    const taskForPause = this.uploadTasks.find((task) => task.uid === uid);
    if (taskForPause) {
      if (
        taskForPause.status === UploadStatus.Pending ||
        taskForPause.status === UploadStatus.Uploading
      ) {
        taskForPause.statusBeforeManualPaused = taskForPause.status;
        taskForPause.status = UploadStatus.Paused;
        this.updateTaskInTasks(taskForPause);
        this.activeCount--;
        await this.manager?.pauseUpload({ uid });
      }
    }
  };

  /**
   * 暂停所有文件上传
   */
  public pauseAll = () => {
    this.uploadTasks = this.uploadTasks.map((task) => {
      let newStatus = task.status;
      let statusBeforeManualPaused: UploadStatus | undefined;
      if (
        task.status === UploadStatus.Pending ||
        task.status === UploadStatus.Uploading
      ) {
        newStatus = UploadStatus.Paused;
        statusBeforeManualPaused = task.status;
        this.manager?.pauseUpload({
          uid: task.uid,
        });
      }

      return {
        ...task,
        status: newStatus,
        statusBeforeManualPaused,
      };
    });

    this.activeCount = 0;
  };

  /**
   * 恢复文件上传
   * @param uid 文件唯一标识
   */
  public resumeUploadFile = async (uid: string) => {
    // 通过 uid 定位到要恢复上传的任务
    const taskForResume = this.uploadTasks.find((task) => task.uid === uid);
    if (taskForResume) {
      if (
        taskForResume.status === UploadStatus.Paused &&
        taskForResume.statusBeforeManualPaused
      ) {
        taskForResume.status = taskForResume.statusBeforeManualPaused;
        this.updateTaskInTasks(taskForResume);
      }

      await this.manager?.resumeUpload({ uid });

      // 确保从 paused => pending 的任务能够继续上传
      await this.parallelUpload();
    }
  };

  /**
   * 恢复所有文件上传
   */
  public resumeAll = async () => {
    this.uploadTasks = this.uploadTasks.map((task) => {
      let newStatus = task.status;
      if (
        task.status === UploadStatus.Paused &&
        task.statusBeforeManualPaused
      ) {
        newStatus = task.statusBeforeManualPaused;
      }

      this.manager?.resumeUpload({ uid: task.uid });
      return {
        ...task,
        status: newStatus,
      };
    });

    // 确保从 paused => pending 的任务能够继续上传
    await this.parallelUpload();
  };
}
