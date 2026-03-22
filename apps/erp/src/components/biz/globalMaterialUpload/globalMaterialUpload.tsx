import { useGlobalStore } from '@/store/store';
import {
  useActions,
  useGlobalMaterialFolderIdTypes,
  useUserInfo,
} from '@/store/system';
import {
  Modal,
  Progress,
  Table,
  Tag,
  YTUpload,
  message,
  type TableColumnType,
  Button,
  Flex,
  Typography,
  Alert,
  Image,
  CloseOutlined,
  Spin,
  IconFont,
  Tooltip,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  getMaterialFileUploadInfo,
  materialUpload,
  resourceCapacityPreOccupy,
} from '@slt/services';
import {
  type IUploadDataSource,
  type UploadFile,
  type YTUploadRef,
} from '@slt/upload-core';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import useMaterialManagementTree from '../materialPack/useMaterialManagementTree';
import {
  MAX_NAME_LENGTH,
  acceptCompressSuffix,
  acceptFileSuffix,
  acceptImageSuffix,
  acceptVideoSuffix,
  iconType,
  sizeLimits,
} from './constant';
import { useLocation } from 'react-router-dom';
import {
  decryptAES_ECB,
  materialFileIcon,
  materialImageIcon,
} from '@slt/utils';
import TipsModal from './tipsModal';
import {
  UploadAddFolderDelegate,
  buildTreeStructure,
  formatFileSize,
  generateUploadFileName,
  getTitlesPath,
  isMimeTypeAllowed,
} from './utils';

interface ProgressInfo {
  total: number;
  completed: number;
  failed: number;
}

interface GlobalMaterialFolderType {
  folderId: string;
  breadcrumbData: unknown[];
  isUploadPending?: boolean;
  folderTitles: string[];
}

interface UploadResult {
  [key: string]: 'Pending' | 'done' | 'error';
}

const FloatPanel = ({
  progress,
  onShowDetail,
  setShowFloatPanel,
}: {
  progress: ProgressInfo;
  onShowDetail: () => void;
  setShowFloatPanel: (show: boolean) => void;
}) => {
  const progressStatus = useMemo(() => {
    if (progress.failed > 0) {
      return 'exception';
    }
    if (progress.completed + progress.failed === progress.total) {
      return 'success';
    }
    return 'active';
  }, [progress]);
  return (
    <div
      style={{
        position: 'fixed',
        right: 20,
        bottom: 20,
        padding: 16,
        background: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        borderRadius: 4,
        zIndex: 1000,
        width: 200,
      }}
    >
      <Flex gap={8} vertical>
        <Flex justify="space-between">
          <Typography.Text strong>上传文件</Typography.Text>
          <Button
            type="text"
            size="small"
            icon={<CloseOutlined />}
            onClick={() => setShowFloatPanel(false)}
          />
        </Flex>
        <Typography.Text>
          {progress.completed + progress.failed === progress.total
            ? '上传完成'
            : '文件上传中'}
        </Typography.Text>
        <Progress
          percent={Math.round(
            ((progress.completed + progress.failed) / progress.total) * 100,
          )}
          status={progressStatus}
        />
        <Flex justify="center">
          <Typography.Link onClick={onShowDetail}>查看详情</Typography.Link>
        </Flex>
      </Flex>
    </div>
  );
};

const GlobalMaterialUpload = forwardRef((props, ref) => {
  const addFolderDelegate = new UploadAddFolderDelegate();
  const { addFolderUpdateTree } = useMaterialManagementTree();
  const [lastUploadType, setLastUploadType] = useState<'file' | 'folder'>(
    'file',
  );
  const preOccupyDone = useRef(false);

  const setGlobalMaterialFolderRef = useGlobalStore(
    (state) => state.actions.setGlobalMaterialFolderRef,
  );
  const setGlobalMaterialFileRef = useGlobalStore(
    (state) => state.actions.setGlobalMaterialFileRef,
  );
  const setGlobalMaterialUploadInterfaceStatus = useGlobalStore(
    (state) => state.actions.setGlobalMaterialUploadInterfaceStatus,
  );

  const [showFloatPanel, setShowFloatPanel] = useState(false);
  const [progressInfo, setProgressInfo] = useState({
    total: 0,
    completed: 0,
    failed: 0,
  });
  const consumeId = useRef<string>('');
  const { mutate: mutateResourceCapacityPreOccupy } = useMutation(
    resourceCapacityPreOccupy,
  );
  const { mutate: mutateGetMaterialFileUploadInfo } = useMutation(
    getMaterialFileUploadInfo,
  );
  const userInfo = useUserInfo();

  const globalMaterialFolderIdTypes =
    useGlobalMaterialFolderIdTypes() as Record<
      string,
      GlobalMaterialFolderType
    >;

  const uploadFolderRef = useRef<YTUploadRef>(null);
  const uploadFileRef = useRef<YTUploadRef>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [uploadResults, setUploadResults] = useState<UploadResult>({});

  const { mutate: mutateMaterialUpload } = useMutation(materialUpload);
  const { pathname } = useLocation();
  const setGlobalMaterialFolderIdTypes = useGlobalStore(
    (state) => state.actions.setGlobalMaterialFolderIdTypes,
  );
  useImperativeHandle(ref, () => ({
    GlobalMaterialRef: uploadFolderRef.current,
  }));

  const globalMaterialFolderIdTypesData = useMemo(() => {
    return globalMaterialFolderIdTypes[pathname.replace(/^\//, '')];
  }, [globalMaterialFolderIdTypes, pathname]);

  useEffect(() => {
    setGlobalMaterialFolderRef(uploadFolderRef.current);
    setGlobalMaterialFileRef(uploadFileRef.current);
  }, [setGlobalMaterialFileRef, setGlobalMaterialFolderRef]);

  const acceptTypes = useMemo(() => {
    return [
      ...acceptImageSuffix,
      ...acceptVideoSuffix,
      ...acceptFileSuffix,
      ...acceptCompressSuffix,
    ];
  }, []);

  const renderResultTag = useCallback(
    (status: 'Pending' | 'done' | 'error') => {
      if (status === 'Pending') {
        return <Tag color="blue">上传中</Tag>;
      } else if (status === 'done') {
        return <Tag color="green">成功</Tag>;
      } else if (status === 'error') {
        return <Tag color="red">失败</Tag>;
      }
      return null;
    },
    [],
  );

  const columns: TableColumnType<CommonRecord>[] = useMemo(() => {
    return [
      {
        title: '当前文件夹',
        key: 'folderName',
        width: 250,
        ellipsis: true,
        render: (_, record) => {
          return (
            <Flex justify="space-between" align="center" gap={8}>
              <Flex flex={1} align="center" gap={8}>
                <Image
                  src={materialFileIcon}
                  width={24}
                  height={24}
                  preview={false}
                />
                <Flex flex={1} className="w-0">
                  <Tooltip title={record.folderName || '-'}>
                    <Typography.Text>
                      {record.folderName || '-'}
                    </Typography.Text>
                  </Tooltip>
                </Flex>
              </Flex>
            </Flex>
          );
        },
      },
      {
        title: '文件名称',
        key: 'name',
        width: 350,
        ellipsis: true,
        render: (_, record) => {
          const type = record.name.match(/\.([^.]+)$/)?.[1];
          return (
            <Flex justify="space-between" align="center" gap={8}>
              <Flex flex={1} align="center" gap={8}>
                {acceptImageSuffix
                  .map((s) => s.replace('.', ''))
                  .includes(type) ? (
                  <Image
                    src={materialImageIcon}
                    width={24}
                    height={24}
                    preview={false}
                  />
                ) : (
                  <IconFont
                    type={type ? iconType[type as keyof typeof iconType] : ''}
                    style={{ fontSize: 24 }}
                  />
                )}

                <Flex flex={1} className="w-0">
                  <Tooltip title={record.name || '-'}>
                    <Typography.Text>{record.name || '-'}</Typography.Text>
                  </Tooltip>
                </Flex>
              </Flex>
            </Flex>
          );
        },
      },
      {
        title: '文件大小',
        key: 'fileSize',
        render: (_, record) => {
          return <div>{formatFileSize(record.fileSize)}</div>;
        },
      },
      {
        title: '状态',
        key: 'uid',
        render: (_, record) => {
          return (
            <Flex>
              {renderResultTag(uploadResults[record.uid])}
              {record.errorMsg ? (
                <div style={{ color: 'red', fontSize: 12 }}>
                  &nbsp;&nbsp;&nbsp;{record.errorMsg}
                </div>
              ) : null}
            </Flex>
          );
        },
      },
    ];
  }, [renderResultTag, uploadResults]);

  const handleGlobalFolderUpload = useCallback(
    (pending: boolean) => {
      setGlobalMaterialFolderIdTypes(pathname.replace(/^\//, ''), {
        isUploadPending: pending,
      });
    },
    [pathname, setGlobalMaterialFolderIdTypes],
  );

  const handleChange = useCallback(
    async (info: UploadFile[]) => {
      handleGlobalFolderUpload(true);
      preOccupyDone.current = false;
      let newFileList = [...info];

      newFileList = newFileList.map((file) => {
        const folderName = getTitlesPath(
          globalMaterialFolderIdTypesData.breadcrumbData,
        );

        const fileSize = file?.size;

        return {
          ...file,
          folderName,
          fileSize,
        };
      });

      setFileList((prevFileList: any) => {
        const mergedFiles = [
          ...prevFileList.map((prevFile: any) =>
            uploadResults[prevFile.uid] === 'done'
              ? prevFile
              : {
                  ...prevFile,
                  status: uploadResults[prevFile.uid] || prevFile.status,
                },
          ),
          ...newFileList.map((newFile) => ({
            ...newFile,
            status:
              uploadResults[newFile.uid] === 'done' ? 'done' : newFile.status,
          })),
        ];

        const uniqueFiles = mergedFiles.reduce((acc, cur) => {
          const existingIndex = acc.findIndex(
            (f: { uid: any }) => f.uid === cur.uid,
          );
          if (existingIndex > -1) {
            if (acc[existingIndex].status === 'done') {
              return acc;
            }

            acc[existingIndex] =
              cur.status === 'done' ? cur : acc[existingIndex];
            return acc;
          }
          return [...acc, cur];
        }, []);
        const newProgress = {
          total: uniqueFiles.length,
          completed: uniqueFiles.filter(
            (f: { status: string }) => f.status === 'done',
          ).length,
          failed: uniqueFiles.filter(
            (f: { status: string }) => f.status === 'error',
          ).length,
        };

        setProgressInfo(newProgress);

        if (newProgress.total > 0 && !showFloatPanel) {
          setShowFloatPanel(true);
        }
        return uniqueFiles;
      });

      const results = { ...uploadResults };
      newFileList.forEach((file) => {
        results[file.uid] = file.status as 'Pending' | 'done' | 'error';
      });
      setUploadResults(results);

      const isFolderUpload = newFileList.some((file) => file.folderInfo);
      if (
        newFileList.every(
          (file) =>
            file.status === 'done' || file.status === 'error' || file.errorMsg,
        )
      ) {
        let tree = [];
        const totalSize = newFileList.reduce((sum, file) => sum + file.size, 0);

        if (isFolderUpload) {
          tree = buildTreeStructure(
            newFileList
              .filter(
                (file): file is UploadFile & { paths: string[] } =>
                  file.status === 'done',
              )
              .map((file) => ({
                ...file,
                url: file.url || '',
              })),
          );
        } else {
          tree = newFileList
            .filter((file) => file.status === 'done')
            .map((item) => {
              const suffix = item.name.match(/\.([^.]+)$/)?.[1];
              return {
                name: item.name.replace(/\.[^/.]+$/, ''),
                size: item.size,
                suffix: suffix?.toLowerCase(),

                w: item.imageDimension?.width || '',
                h: item.imageDimension?.height || '',
                url: item.url,
                type: isMimeTypeAllowed(suffix?.toLowerCase() ?? '', true),
              };
            });
        }
        if (consumeId.current) {
          mutateMaterialUpload({
            files: tree,
            dirId: globalMaterialFolderIdTypesData.folderId,
            consumeId: consumeId.current,
            totalSize,
          })
            .then(({ data, message: errMsg }) => {
              if (data) {
                message.success('上传成功');
                if (isFolderUpload) {
                  tree.forEach((folder) => {
                    addFolderUpdateTree(
                      folder,
                      globalMaterialFolderIdTypesData.folderId,
                    );
                  });
                }

                setGlobalMaterialUploadInterfaceStatus(
                  `success${isFolderUpload ? 'folder' : 'file'}${Math.random()}`,
                );
              } else {
                message.error(errMsg || '上传失败');
              }
            })
            .finally(() => {
              preOccupyDone.current = false;
              handleGlobalFolderUpload(false);
            });
        }
      }
    },
    [
      handleGlobalFolderUpload,
      uploadResults,
      globalMaterialFolderIdTypesData?.breadcrumbData,
      globalMaterialFolderIdTypesData?.folderId,
      showFloatPanel,
      mutateMaterialUpload,
      setGlobalMaterialUploadInterfaceStatus,
      addFolderUpdateTree,
    ],
  );

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const ossDataSource: IUploadDataSource = useMemo(() => {
    return {
      getOSSMetadata: async (param) => {
        const { file } = param;
        try {
          const result = await mutateGetMaterialFileUploadInfo();
          if (!result?.data) {
            throw new Error('上传信息获取失败');
          }
          let headers = {};
          if (file.originFileObj?.name) {
            headers = {
              'Content-Disposition': `attachment; filename=${encodeURIComponent(
                file.originFileObj.name,
              )}`,
            };
          } else {
            headers = {
              'Content-Disposition': 'attachment',
            };
          }

          const fileName = generateUploadFileName({
            file: param.file,
            userId: userInfo?.userId,
          });

          const decryptedData: CommonRecord = decryptAES_ECB(result.data);
          const ossPath =
            decryptedData?.uploadDir !== '/'
              ? `${decryptedData?.uploadDir}${fileName}`
              : fileName;
          return {
            success: true,
            data: {
              token: decryptedData?.token,
              region: decryptedData?.region,
              bucket: decryptedData?.bucket,
              accessKeyId: decryptedData?.accessKeyId,
              accessKeySecret: decryptedData?.accessKeySecret,
              headers,
              cdnHost: decryptedData?.cdnHost,
              uploadDir: decryptedData?.uploadDir,
              ossPath,
            },
          };
        } catch (error) {
          message.error('获取上传信息失败，请稍后重试');
          return {
            success: false,
            msg: '获取上传信息失败',
          };
        }
      },
      getDataSourceKey: () => String(userInfo?.userId) || '',
    };
  }, [mutateGetMaterialFileUploadInfo, userInfo?.userId]);

  const handleFolderNameDetection = useCallback(
    (fileList: any[]) => {
      const CurrentFolderTitles = globalMaterialFolderIdTypesData.folderTitles;

      const uploadedFirstLevelFolders = [
        ...new Set(
          fileList
            .filter((f) => f.webkitRelativePath)
            .map((f) => f.webkitRelativePath.split('/')[0]),
        ),
      ];

      if (uploadedFirstLevelFolders.length > 0) {
        const duplicateFolders = uploadedFirstLevelFolders.filter((name) =>
          CurrentFolderTitles.includes(name),
        );

        if (duplicateFolders.length > 0) {
          message.error({
            content: <div>存在重名文件夹, 请修改后重新上传</div>,
            duration: 5,
          });

          throw new Error('存在重名文件夹, 请修改后重新上传');
        }
      }
    },
    [globalMaterialFolderIdTypesData],
  );
  const handleFolderNameWordLimit = useCallback(
    (file: { webkitRelativePath?: any; name: any }) => {
      const fullPath = file.webkitRelativePath || file.name;
      const pathSegments = fullPath.split('/');

      const invalidSegment = pathSegments.find((segment: string) => {
        const nameWithoutExt = segment.replace(/\.[^.]+$/, '');
        return nameWithoutExt.length > MAX_NAME_LENGTH;
      });

      if (invalidSegment) {
        message.error(
          `文件名称"${invalidSegment.slice(0, 15)}..."超过${MAX_NAME_LENGTH}个字符限制,请重新输入`,
        );

        return false;
      }
      return true;
    },
    [],
  );

  const handleBeforeUpload = async (
    file: { name: any; size?: any; webkitRelativePath?: any },
    fileList: any[],
  ) => {
    if (!preOccupyDone.current) {
      // 计算所有文件总大小
      const totalSize = fileList.reduce((sum, f) => sum + f.size, 0);

      const { data: responseData } = await mutateResourceCapacityPreOccupy({
        preOccupySize: totalSize,
      });

      consumeId.current = responseData as unknown as string;
      if (!consumeId.current) {
        preOccupyDone.current = false;
        throw new Error('空间不足');
      }

      preOccupyDone.current = true;
    }

    handleFolderNameDetection(fileList);
    if (!handleFolderNameWordLimit(file)) {
      return false;
    }

    const isFolderUpload = fileList.some((f) => f.webkitRelativePath);
    setLastUploadType(isFolderUpload ? 'folder' : 'file');

    const fileExtension = `.${file.name.split('.').pop().toLowerCase()}`;
    const sizeLimit =
      fileExtension in sizeLimits
        ? sizeLimits[fileExtension as keyof typeof sizeLimits]
        : undefined;

    if (sizeLimit && file.size > sizeLimit) {
      return false;
    }

    showModal();
    return true;
  };

  return (
    <>
      <YTUpload
        directory
        ossDataSource={ossDataSource}
        uploadHeaderConfig={
          {
            disablePreviewAfterUploaded: true,
          } as any
        }
        accept={acceptTypes.join()}
        ref={uploadFolderRef}
        addFolderDelegate={addFolderDelegate}
        onChange={handleChange}
        beforeUpload={handleBeforeUpload}
      />

      <YTUpload
        ossDataSource={ossDataSource}
        accept={acceptTypes.join()}
        ref={uploadFileRef}
        uploadHeaderConfig={
          {
            disablePreviewAfterUploaded: true,
          } as any
        }
        multiple
        onChange={handleChange}
        beforeUpload={handleBeforeUpload}
      />
      <Modal
        type="view"
        width={880}
        title="上传结果"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={false}
        zIndex={999999999}
      >
        <Alert
          type="info"
          className="px-base py-xs"
          description={
            <>
              <Flex gap={4}>
                <Flex flex="none" align="center" className="h-md">
                  <span className="h-[4px] w-[4px] rounded-full" />
                </Flex>
                <Typography.Text>
                  系统已自动过滤掉不支持的文件类型和超过大小限制的类型
                </Typography.Text>
                <TipsModal>
                  {(onClick) => {
                    return (
                      <Typography.Link onClick={() => onClick()}>
                        点击查看支持的文件类型
                      </Typography.Link>
                    );
                  }}
                </TipsModal>
              </Flex>
              <Flex gap={4}>
                <Flex flex="none" align="center" className="h-md">
                  <span className="h-[4px] w-[4px] rounded-full" />
                </Flex>
                <Typography.Text>
                  如果上传的是文件夹，系统会解析出可上传的文件，再进行上传
                </Typography.Text>
              </Flex>
            </>
          }
        />
        <Table
          columnsSetting
          className="mt-[16px]"
          rowKey="id"
          id="id"
          scroll={{ y: '400px' }}
          columns={columns}
          dataSource={fileList}
          pagination={false}
        />
        <Flex justify="flex-end" gap={8} className="mt-[10px]">
          <Button
            disabled={Object.values(uploadResults).some(
              (status) => status === 'Pending',
            )}
            onClick={() => {
              if (lastUploadType === 'folder') {
                uploadFolderRef.current?.triggerFileSelection();
              } else {
                uploadFileRef.current?.triggerFileSelection();
              }
            }}
          >
            继续上传
          </Button>
          <Button onClick={handleCancel} type="primary">
            {Object.values(uploadResults).some((status) => status === 'Pending')
              ? '关闭弹窗，等待后台自动上传'
              : '完成'}
          </Button>
        </Flex>
      </Modal>

      {showFloatPanel ? (
        <FloatPanel
          progress={progressInfo}
          setShowFloatPanel={setShowFloatPanel}
          onShowDetail={() => setIsModalVisible(true)}
        />
      ) : null}
    </>
  );
});

export default GlobalMaterialUpload;
