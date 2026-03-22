import type { UploadFile } from './UploadFile';
import { UploadStatus } from './UploadStatus';
import { checkFileIsCancelable } from './checkFileIsCancelable';
import { createAction, createReducer } from 'redux-act';

export interface UploadState {
  fileMap: Map<string, UploadFile[]>;
}

const initialState: UploadState = {
  fileMap: new Map(),
};

export type UploadActionPayload = { scene?: string; file: UploadFile };

export class UploadAction {
  /**
   * 添加文件
   */
  static appendFiles = createAction<{ scene?: string; files: UploadFile[] }>(
    'initFiles',
  );
  /**
   * 更新文件上传进度
   */
  static updateFileProgress =
    createAction<UploadActionPayload>('updateFileProgress');
  /**
   * 更新文件上传网速
   */
  static updateFileNetworkSpeed = createAction<UploadActionPayload>(
    'updateFileNetworkSpeed',
  );
  /**
   * 文件上传成功
   */
  static fileUploadSuccess =
    createAction<UploadActionPayload>('fileUploadSuccess');
  /**
   * 文件上传失败
   */
  static fileUploadFailed =
    createAction<UploadActionPayload>('fileUploadFailed');
  /**
   * 清空给定场景下的文件列表
   */
  static clearFilesByScene = createAction<{ scene: string }>(
    'clearFilesByScene',
  );
  /**
   * 取消文件的上传
   */
  static cancelFileUpload = createAction<{ scene?: string; uid: string }>(
    'cancelFileUpload',
  );
  /**
   * 取消所有文件的上传
   */
  static cancelAllFileUpload = createAction<{ scene?: string }>(
    'cancelAllFileUpload',
  );
  /**
   * 暂停文件的上传
   */
  static pauseFileUpload = createAction<{ scene?: string; uid: string }>(
    'pauseFileUpload',
  );
  /**
   * 暂停所有文件的上传
   */
  static pauseAllFileUpload = createAction<{ scene?: string }>(
    'pauseAllFileUpload',
  );
  /**
   * 恢复文件的上传
   */
  static resumeFileUpload = createAction<{ scene?: string; uid: string }>(
    'resumeFileUpload',
  );
  /**
   * 恢复所有文件的上传
   */
  static resumeAllFileUpload = createAction<{ scene?: string }>(
    'resumeAllFileUpload',
  );
  /**
   * 重新文件的上传
   */
  static reupload = createAction<{ scene?: string; uid: string }>('reupload');
  /**
   * 重新所有文件(失败、超时)的上传
   */
  static reuploadAll = createAction<{ scene?: string }>('reuploadAll');
  /**
   * 重新所有文件(失败、超时、取消)的上传
   */
  static reuploadAllUnSucceed = createAction<{ scene?: string }>(
    'reuploadAllUnSucceed',
  );
}

export const uploadReducer = createReducer<UploadState>({}, initialState);

const updateFileWithScene = (
  state: UploadState,
  payload: {
    scene?: string;
    file: UploadFile;
  },
) => {
  if (!payload.scene) {
    return state.fileMap;
  }

  const newFileMap = state.fileMap.set(
    payload.scene,
    state.fileMap.get(payload.scene)?.map((file) => {
      if (file.uid === payload.file.uid) {
        return payload.file;
      }
      return file;
    }) ?? [],
  );
  return newFileMap;
};

uploadReducer
  .on(UploadAction.appendFiles, (state, payload) => {
    if (!payload.scene) {
      return state;
    }

    const oldFiles = state.fileMap.get(payload.scene);
    const newFileMap = state.fileMap.set(
      payload.scene,
      oldFiles ? [...oldFiles, ...payload.files] : payload.files,
    );
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.updateFileProgress, (state, payload) => {
    const newFileMap = updateFileWithScene(state, payload);
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.updateFileNetworkSpeed, (state, payload) => {
    const newFileMap = updateFileWithScene(state, payload);
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.updateFileProgress, (state, payload) => {
    const newFileMap = updateFileWithScene(state, payload);
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.fileUploadSuccess, (state, payload) => {
    const newFileMap = updateFileWithScene(state, payload);
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.fileUploadFailed, (state, payload) => {
    const newFileMap = updateFileWithScene(state, payload);
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.clearFilesByScene, (state, payload) => {
    const newFileMap = state.fileMap.set(payload.scene, []);
    return {
      ...state,
      fileMap: new Map(newFileMap),
    };
  })
  .on(UploadAction.cancelFileUpload, (state, payload) => {
    const { scene, uid } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          if (file.uid === uid) {
            if (checkFileIsCancelable(file)) {
              return {
                ...file,
                status: UploadStatus.Canceled,
              };
            } else {
              return file;
            }
          } else {
            return file;
          }
        }) ?? [];

      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.cancelAllFileUpload, (state, payload) => {
    const { scene } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          // 待上传、上传中、暂停 => 已取消
          if (checkFileIsCancelable(file)) {
            return {
              ...file,
              status: UploadStatus.Canceled,
            };
          } else {
            return file;
          }
        }) ?? [];
      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.pauseFileUpload, (state, payload) => {
    const { scene, uid } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          if (
            file.uid === uid &&
            (file.status === UploadStatus.Pending ||
              file.status === UploadStatus.Uploading)
          ) {
            return {
              ...file,
              statusBeforeManualPaused: file.status,
              status: UploadStatus.Paused,
            };
          } else {
            return file;
          }
        }) ?? [];

      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.pauseAllFileUpload, (state, payload) => {
    const { scene } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          // 待上传、上传中 => 暂停
          if (
            file.status === UploadStatus.Pending ||
            file.status === UploadStatus.Uploading
          ) {
            return {
              ...file,
              status: UploadStatus.Paused,
              statusBeforeManualPaused: file.status,
            };
          } else {
            return file;
          }
        }) ?? [];
      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.resumeFileUpload, (state, payload) => {
    const { scene, uid } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          if (
            file.uid === uid &&
            file.status === UploadStatus.Paused &&
            file.statusBeforeManualPaused
          ) {
            return {
              ...file,
              status: file.statusBeforeManualPaused,
            };
          } else {
            return file;
          }
        }) ?? [];

      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.resumeAllFileUpload, (state, payload) => {
    const { scene } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          if (
            file.status === UploadStatus.Paused &&
            file.statusBeforeManualPaused
          ) {
            return {
              ...file,
              status: file.statusBeforeManualPaused,
            };
          } else {
            return file;
          }
        }) ?? [];
      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.reupload, (state, payload) => {
    const { scene, uid } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          if (file.uid === uid) {
            return {
              ...file,
              status: UploadStatus.Pending,
            };
          } else {
            return file;
          }
        }) ?? [];

      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.reuploadAll, (state, payload) => {
    const { scene } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          // 上传失败、上传超时 => 待上传
          if (
            file.status === UploadStatus.Error ||
            file.status === UploadStatus.Timeout
          ) {
            return {
              ...file,
              status: UploadStatus.Pending,
            };
          } else {
            return file;
          }
        }) ?? [];
      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  })
  .on(UploadAction.reuploadAllUnSucceed, (state, payload) => {
    const { scene } = payload;
    if (!scene) {
      return state;
    } else {
      const newFiles =
        state.fileMap.get(scene)?.map((file) => {
          // 上传失败、上传超时、已取消 => 待上传
          if (
            file.status === UploadStatus.Error ||
            file.status === UploadStatus.Timeout ||
            file.status === UploadStatus.Canceled
          ) {
            return {
              ...file,
              status: UploadStatus.Pending,
            };
          } else {
            return file;
          }
        }) ?? [];
      const newFileMap = state.fileMap.set(scene, newFiles);
      return {
        ...state,
        fileMap: new Map(newFileMap),
      };
    }
  });
