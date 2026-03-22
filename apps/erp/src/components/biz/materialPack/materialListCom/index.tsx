import { useGlobalStore } from '@/store/store';
import {
  useGlobalMaterialFileRef,
  useGlobalMaterialFolderIdTypes,
  useGlobalMaterialFolderRef,
  useGlobalMaterialUploadInterfaceStatus,
  useTabSearch,
} from '@/store/system';
import {
  Button,
  Checkbox,
  Condition,
  DownOutlined,
  Dropdown,
  Empty,
  Flex,
  Input,
  message,
  Modal,
  msgInfo,
  msgWarn,
  SearchOutlined,
  Space,
  Spin,
  SysTooltip,
  Tooltip,
  Typography,
  useAuthProps,
  type InputRef,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicResourceAssociateAutoParse,
  basicResourceAssociateDistributionToResConfirm,
  getMaterialResourceSearch,
  resourceAssociateSystemMatchingList,
  resourceCapacityDelete,
  resourceCapacityUncompress,
  resourceDownload,
  resourceFolderAdd,
  resourceFolderRename,
  resourceResIdDelete,
  resourceSearchParentPath,
  type RelatedParsingConfirmParams,
} from '@slt/services';
import { ResourceAssociateEnum } from '@slt/utils';
import { useMount, useSetState, useUpdateEffect } from 'ahooks';
import { isEmpty } from 'lodash-es';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type SetStateAction,
} from 'react';
import { useLocation } from 'react-router-dom';
import { supportedTooltipText } from '../../globalMaterialUpload/constant';
import { GoodsPackageAutoRelationModal } from '@/components/biz';
import {
  allFileFolderId,
  treeDataAtom,
  useMaterialTreeProvider,
} from '../materialTreeProvider';
import { MaterialPackAdminPermissionEnum } from '../permission';
import type { MaterialListComProps } from '../types';
import useMaterialManagementTree from '../useMaterialManagementTree';
import { MaterialImg } from './components/materialCardImg/MaterialCardImg';
import CrossLayerSelectCheckbox from './CrossLayerSelectCheckbox';
import { ResourceEnum, truncateText } from './data';
import { useStyles } from './index.styles';
import { MonolayerSelectCheckbox } from './MonolayerSelectCheckbox';
import { net } from '@slt/net';

interface MaterialItem {
  key: string;
  title: string;
  type: ResourceEnum;
  fileSuffix?: string;
  url?: string;
  extra?: any;
  name?: string;
  id?: string;
}

enum ResourceSortTypeEnum {
  '创建时间倒序' = 1,
  '创建时间正序' = 2,
  '文件名称倒叙' = 3,
  '文件名称正序' = 4,
}

const initSortConfig: { type: 'time' | 'name'; order: 'asc' | 'desc' } = {
  type: 'name',
  order: 'asc',
};

export const MaterialListCom = (props: MaterialListComProps) => {
  const {
    dirResCode,
    isCrossLayerSelectCheckBox = true,
    onSelectCheckboxChange: onSelectChange,
    rootBreadcrumbTitle,
    isHasTree = false,
    showButtons = [
      'upload',
      'addFolder',
      'automaticAssociation',
      'download',
      'del',
      'search',
    ],
    allowedFileTypes = [], // 默认允许所有类型
    selectionMode = 'both',
    checkboxMode = 'multiple',
    visibleTooltipButtons = ['rename', 'extract', 'download', 'delete'],
    customEmptyContent = (
      <>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </>
    ),
    isFirstShowFolderList = false,
    displayBackData = [],
    sortDefaultConfig = initSortConfig,
  } = props;

  const {
    searchKey: contextSearchKey,
    setSearchKey: contextSetSearchKey,
    isSearchMode: contextIsSearchMode,
    setIsSearchMode: contextSetIsSearIchMode,
    setSelectedKeys,
    setBreadcrumbData,
  } = useMaterialTreeProvider();

  const [localSearchKey, setLocalSearchKey] = useState('');
  const [localIsSearchMode, setLocalIsSearchMode] = useState(false);

  const searchKey = isHasTree ? contextSearchKey : localSearchKey;
  const setSearchKey = isHasTree ? contextSetSearchKey : setLocalSearchKey;

  const isSearchMode = isHasTree ? contextIsSearchMode : localIsSearchMode;
  const setIsSearchMode = isHasTree
    ? contextSetIsSearIchMode
    : setLocalIsSearchMode;

  const { hasAuth } = useAuthProps({
    authId: MaterialPackAdminPermissionEnum.查看,
  });

  const { mutate: mutateResourceAssociateSystemMatchingList } = useMutation(
    resourceAssociateSystemMatchingList,
  );
  //根目录id
  const rootDirResCode = useRef('');
  const { pathname } = useLocation();
  const { mutate: mutateGetMaterialResourceSearch } = useMutation(
    getMaterialResourceSearch,
  );

  const { mutate: mutateResourceFolderAdd } = useMutation(resourceFolderAdd);

  const { mutate: mutateResourceFolderRename } =
    useMutation(resourceFolderRename);

  const { mutate: mutateResourceCapacityDelete } = useMutation(
    resourceCapacityDelete,
  );

  const { mutate: mutateResourceCapacityUncompress } = useMutation(
    resourceCapacityUncompress,
  );

  const { mutate: mutateResourceDownload } = useMutation(resourceDownload);

  const { mutate: mutateResourceDelete } = useMutation(resourceResIdDelete);

  const setGlobalMaterialFolderIdTypes = useGlobalStore(
    (state) => state.actions.setGlobalMaterialFolderIdTypes,
  );
  const globalMaterialFolderIdTypes = useGlobalMaterialFolderIdTypes();

  const [loading, setLoading] = useState(true);

  const {
    addFolderUpdateTree,
    deleteNode,
    breadcrumbData,
    onSelectBreadcrumb,
    renameTreeNode,
    onLoadData: reloadTree,
  } = useMaterialManagementTree();

  const [tooltipKey, setTooltipKey] = useState<string | null>(null);
  const globalMaterialFolderRef = useGlobalMaterialFolderRef();
  const globalMaterialFileRef = useGlobalMaterialFileRef();
  const globalMaterialUploadInterfaceStatus =
    useGlobalMaterialUploadInterfaceStatus();
  const [editingKey, setEditingKey] = useState<string | null>(null);

  const inputRef = useRef<InputRef>(null);

  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const initDirResCodeData = useMemo(() => {
    return isFirstShowFolderList ? '' : dirResCode;
  }, [dirResCode, isFirstShowFolderList]);

  const initRootBreadcrumbTitle = useMemo(() => {
    return isFirstShowFolderList ? '系统推荐素材包' : rootBreadcrumbTitle;
  }, [rootBreadcrumbTitle, isFirstShowFolderList]);

  const [data, setData] = useSetState<{
    materialList: MaterialItem[];
    selectMaterialKey: any;
    dirResCode: string;
  }>({
    materialList: [],
    selectMaterialKey: [],
    dirResCode: initDirResCodeData,
  });
  const [breadcrumbPath, setBreadcrumbPath] = useState<
    {
      title: string;
      key: string;
      isSearch?: boolean;
      keyword?: string;
    }[]
  >([
    {
      title: initRootBreadcrumbTitle,
      key: initDirResCodeData,
    },
  ]);

  const [uncompressingId, setUncompressingId] = useState<string | null>(null);

  const [sortConfig, setSortConfig] = useState<{
    type: 'time' | 'name';
    order: 'asc' | 'desc';
  }>(sortDefaultConfig);

  //处理回显
  useUpdateEffect(() => {
    if (displayBackData?.length && data.materialList?.length) {
      if (!isCrossLayerSelectCheckBox) {
        setData((prev) => {
          const newSelections = displayBackData
            .map((value) => {
              const item = data.materialList.find((i) => i.key === value.key);
              return item ? { ...value, checked: true } : null;
            })
            .filter(Boolean);

          return {
            ...prev,
            selectMaterialKey: [
              ...prev.selectMaterialKey,
              ...newSelections,
            ] as Array<{ checked: boolean }>,
          };
        });
      } else {
        setData((prevData) => {
          // 合并逻辑优化：保留原有选中状态，仅更新displayBackData中的项
          const newSelections = displayBackData.reduce((acc, value) => {
            acc[value.key] = prevData.selectMaterialKey[value.key] || {
              ...value,
              checked: true,
            };
            acc[value.key].checked = true; // 强制设置回显状态
            return acc;
          }, {});

          return {
            ...prevData,
            selectMaterialKey: {
              ...prevData.selectMaterialKey,
              ...newSelections,
            },
          };
        });
      }
    }
  }, [displayBackData, data.materialList, setData, isCrossLayerSelectCheckBox]);

  const generateMaterialList = useCallback(
    (list) => {
      if (isCrossLayerSelectCheckBox) {
        setData((prev) => {
          const newSelectMaterialKey = { ...prev.selectMaterialKey };

          // 合并当前列表项，保留已有选中状态
          list?.forEach((item) => {
            if (!newSelectMaterialKey[item.key]) {
              newSelectMaterialKey[item.key] = {
                ...item,
                checked: !!prev.selectMaterialKey[item.key]?.checked,
              };
            } else {
              // 保留原有选中状态，仅更新item数据
              newSelectMaterialKey[item.key] = {
                ...item,
                checked: newSelectMaterialKey[item.key].checked,
              };
            }
          });

          return {
            ...prev,
            materialList: list,
            selectMaterialKey: newSelectMaterialKey,
          };
        });
      } else {
        setData({
          materialList: list,
        });
      }
    },
    [isCrossLayerSelectCheckBox, setData],
  );

  const transformData = (data: MaterialItem[]) => {
    return data?.map((item) => ({
      ...item,
      title: item.name,
      key: String(item.id),
    }));
  };

  useMount(() => {
    rootDirResCode.current = initDirResCodeData;
  });

  const getSortType = useCallback(() => {
    if (sortConfig.type === 'time') {
      return sortConfig.order === 'asc'
        ? ResourceSortTypeEnum.创建时间正序
        : ResourceSortTypeEnum.创建时间倒序;
    }
    return sortConfig.order === 'asc'
      ? ResourceSortTypeEnum.文件名称正序
      : ResourceSortTypeEnum.文件名称倒叙;
  }, [sortConfig]);

  useEffect(() => {
    setData({
      dirResCode: initDirResCodeData,
    });
    setBreadcrumbPath([
      {
        title: initRootBreadcrumbTitle,
        key: initDirResCodeData,
      },
    ]);
  }, [initRootBreadcrumbTitle, initDirResCodeData, setData]);

  const handleMutateGetMaterialResourceSearch = useCallback(
    (dirId = '', searchKey = '', cb?: () => void) => {
      setLoading(true);
      mutateGetMaterialResourceSearch({
        dirId,
        searchKey,
        fromCurrentFolder: !isHasTree,
        sortType: getSortType(),
      })
        .then(({ data: dataList }) => {
          generateMaterialList(transformData(dataList));
          cb?.();
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [
      mutateGetMaterialResourceSearch,
      isHasTree,
      getSortType,
      generateMaterialList,
    ],
  );

  const getMaterialList = useCallback(async () => {
    handleMutateGetMaterialResourceSearch(data.dirResCode, searchKey);
  }, [data.dirResCode, handleMutateGetMaterialResourceSearch, searchKey]);

  //上传成功后重新获取素材包列表
  useUpdateEffect(() => {
    if (
      globalMaterialUploadInterfaceStatus &&
      typeof globalMaterialUploadInterfaceStatus === 'string'
    ) {
      globalMaterialUploadInterfaceStatus.includes('folder') &&
        reloadTree({ props: { eventKey: data.dirResCode } });
      getMaterialList();
    }
  }, [globalMaterialUploadInterfaceStatus]);

  const generateBreadcrumbPath = useCallback(() => {
    setBreadcrumbPath((prev) => {
      const existingIndex = prev.findIndex(
        (val) => val?.key === data.dirResCode,
      );
      if (existingIndex !== -1) {
        return prev.slice(0, existingIndex + 1);
      } else {
        const item = data.materialList.find(
          (val) => val?.key === data.dirResCode,
        );

        return item ? [...prev, item] : prev;
      }
    });
  }, [data.dirResCode, data.materialList]);

  const { tabSearch } = useTabSearch();

  useEffect(() => {
    if (tabSearch?.dirId) {
      setSelectedKeys(tabSearch?.dirId);

      net
        .fetch(resourceSearchParentPath(tabSearch?.dirId))
        .then(async ({ data }) => {
          if (data) {
            const nodes = [...treeDataAtom];
            for (const node of data) {
              nodes.push({ title: node.name, key: node.id });
              await reloadTree({ props: { eventKey: node.id } });
            }

            setBreadcrumbPath(nodes);
            setBreadcrumbData(nodes);
          }
        })
        .catch(() => {});
    }
  }, [tabSearch]);

  // 根目录特殊接口调用
  const getFloderList = useCallback(() => {
    mutateResourceAssociateSystemMatchingList({
      searchKey: rootBreadcrumbTitle,
      sortType: getSortType(),
    })
      .then(({ data }) => {
        generateMaterialList(transformData(data as MaterialItem[]));
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [
    generateMaterialList,
    getSortType,
    mutateResourceAssociateSystemMatchingList,
    rootBreadcrumbTitle,
  ]);

  useEffect(() => {
    if (!isCrossLayerSelectCheckBox && checkboxMode == 'multiple') {
      setData({
        selectMaterialKey: [],
      });
    }

    const isRoot = data.dirResCode === rootDirResCode.current;

    if (isFirstShowFolderList && isRoot) {
      // 根目录特殊接口调用
      getFloderList();
    } else {
      // 常规目录接口调用
      getMaterialList();
    }

    if (isHasTree) {
      setBreadcrumbPath(breadcrumbData);
    } else {
      generateBreadcrumbPath();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.dirResCode, sortConfig]);

  //全局共享到上传，当前的文件夹id、文件夹名称、面包屑路径
  const handleSetGlobalMaterialFolderIdTypes = useCallback(() => {
    const pagePath = pathname.replace(/^\//, '');

    const globalMaterialFolder = globalMaterialFolderIdTypes[pagePath];

    const folderTitles =
      data.materialList
        ?.filter((item) => item.type === ResourceEnum.文件夹)
        ?.map((folder) => folder.title) || [];
    const dataObj = {
      folderId: data.dirResCode || allFileFolderId,
      folderTitles,
      breadcrumbData: breadcrumbPath,
    };

    if (isEmpty(globalMaterialFolder)) {
      setGlobalMaterialFolderIdTypes(pagePath, {
        ...dataObj,
        isUploadPending: false,
      });
    } else {
      if (!globalMaterialFolder?.isUploadPending) {
        setGlobalMaterialFolderIdTypes(pagePath, {
          ...dataObj,
        });
      }
    }
  }, [
    pathname,
    globalMaterialFolderIdTypes,
    data.materialList,
    data.dirResCode,
    breadcrumbPath,
    setGlobalMaterialFolderIdTypes,
  ]);

  useEffect(() => {
    handleSetGlobalMaterialFolderIdTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breadcrumbPath, data.materialList]);

  const handleToggleAddFolder = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isAddingFolder) {
        setIsAddingFolder(false);
      } else {
        setIsAddingFolder(true);
        setNewFolderName('');
        setTimeout(() => {
          inputRef.current?.focus();
        }, 0);
      }
    },
    [isAddingFolder],
  );

  const handleFolderNameChange = (e: {
    target: { value: SetStateAction<string> };
  }) => {
    setNewFolderName(e.target.value);
  };

  const handleFolderNameBlur = () => {
    if (newFolderName.trim() === '') {
      message.warning('文件夹名称必填');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    } else {
      saveFolderName();
    }
  };

  const saveFolderName = async () => {
    if (newFolderName.length > 200) {
      message.warning('文件名称不能超过200个字符');
      return;
    }

    try {
      if (isAddingFolder) {
        mutateResourceFolderAdd({
          dirId: data.dirResCode,
          name: newFolderName,
        }).then(({ data: folderId, message: errMsg }) => {
          if (folderId) {
            const newFolder = {
              title: newFolderName,
              key: folderId.toString(),
              isLeaf: true,
              children: [],
            };
            addFolderUpdateTree(newFolder, data.dirResCode);
            reloadTree({ props: { eventKey: data.dirResCode } });
            getMaterialList();

            setIsAddingFolder(false);
            message.success('文件夹新建成功');
          } else {
            message.error(errMsg || '新建失败');
          }
        });
      } else {
        mutateResourceFolderRename({
          resId: editingKey,
          name: newFolderName,
        }).then(({ data, message: errMsg }) => {
          if (data) {
            renameTreeNode(editingKey as string, newFolderName);
            getMaterialList();
            message.success('重命名成功');
          } else {
            message.error(errMsg || '重命名失败');
            setNewFolderName(newFolderName);
            setTimeout(() => inputRef.current?.focus(), 0);
          }

          setEditingKey(null);
        });
      }
    } catch (error) {
      /* empty */
    }
  };

  const uploadMenuItems = useMemo(() => {
    return {
      items: [
        {
          label: <div>上传文件</div>,
          key: 'uploadFile',
          onClick: () => {
            globalMaterialFileRef?.triggerFileSelection();
          },
        },
        {
          label: <div>上传文件夹</div>,
          key: 'uploadFolder',
          onClick: () => {
            globalMaterialFolderRef?.triggerFileSelection();
          },
        },
      ],
    };
  }, [globalMaterialFileRef, globalMaterialFolderRef]);

  const isShowBtns = useCallback(
    (name: string) => {
      if (showButtons.length) {
        const isHasFormItem = showButtons.find((v) => v === name);
        return isHasFormItem ? true : false;
      } else {
        return false;
      }
    },
    [showButtons],
  );

  const handleSingleDownload = useCallback((url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const resetSelectMaterialKey = useCallback(() => {
    if (isCrossLayerSelectCheckBox) {
      setData({
        selectMaterialKey: {},
      });
    } else {
      setData({
        selectMaterialKey: [],
      });
    }
  }, [isCrossLayerSelectCheckBox, setData]);

  const handleMultipleDownload = useCallback(async () => {
    const selectedItems = isCrossLayerSelectCheckBox
      ? Object.values(
          data.selectMaterialKey as Record<string, { checked: boolean }>,
        ).filter((item) => item.checked)
      : data.selectMaterialKey;

    if (selectedItems.length === 0) {
      message.warning('请勾选文件下载');
      return;
    }

    const allFolders = selectedItems.every(
      (item: { type: ResourceEnum }) => item.type === ResourceEnum.文件夹,
    );
    if (allFolders) {
      message.warning('勾选的均为文件夹，文件夹不支持直接下载，请选择文件下载');
      return;
    }

    const hasFolders = selectedItems.some(
      (item: { type: ResourceEnum }) => item.type === ResourceEnum.文件夹,
    );
    const files = selectedItems.filter(
      (item: { type: ResourceEnum }) => item.type !== ResourceEnum.文件夹,
    );

    if (files.length === 0) {
      message.warning('没有可下载的有效文件');
      return;
    }

    if (hasFolders) {
      message.warning('文件夹不支持直接下载，已自动过滤');
    }

    try {
      if (files.length === 1) {
        handleSingleDownload(files[0].url);
        return;
      }

      const resIds = files.map((item: { key: string }) => item.key).join(',');
      setLoading(true);
      mutateResourceDownload({ resIds })
        .then(({ data, message: errMsg }) => {
          if (data) {
            handleSingleDownload(data);
            resetSelectMaterialKey();
          } else {
            message.error(errMsg || '下载失败');
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } catch (error) {
      message.error('文件下载失败，请稍后重试');
    }
  }, [
    data.selectMaterialKey,
    handleSingleDownload,
    isCrossLayerSelectCheckBox,
    mutateResourceDownload,
    resetSelectMaterialKey,
  ]);

  const currentUncompressDirId = useRef<string>('');
  const handleUncompress = useCallback(
    (resIds: string) => {
      currentUncompressDirId.current = data.dirResCode;

      setUncompressingId(resIds);
      mutateResourceCapacityUncompress(resIds)
        .then(({ data, message: msg }) => {
          if (data) {
            const newFolder = {
              title: newFolderName,
              key: currentUncompressDirId.current,
              isLeaf: true,
              children: [],
            };
            addFolderUpdateTree(newFolder, currentUncompressDirId.current);

            reloadTree({ props: { eventKey: currentUncompressDirId.current } });

            handleMutateGetMaterialResourceSearch(
              currentUncompressDirId.current,
              isSearchMode ? searchKey : '',
            );

            message.success('解压成功');
          } else {
            message.error(msg || '解压失败');
          }
        })
        .finally(() => {
          setUncompressingId(null);
        });
    },
    [
      data.dirResCode,
      mutateResourceCapacityUncompress,
      newFolderName,
      addFolderUpdateTree,
      reloadTree,
      handleMutateGetMaterialResourceSearch,
      isSearchMode,
      searchKey,
    ],
  );

  const handleDelete = useCallback(() => {
    const selectedItems = isCrossLayerSelectCheckBox
      ? Object.values(data.selectMaterialKey).filter((item) => item.checked)
      : data.selectMaterialKey;
    if (selectedItems.length === 0) {
      message.warning('请勾选文件或者文件夹');
      return;
    }

    const folders = selectedItems.filter(
      (item: { type: ResourceEnum }) => item.type === ResourceEnum.文件夹,
    );

    // 弹窗提示逻辑
    Modal.confirm({
      title: '温馨提示',
      content: (
        <div>
          {folders.length > 0 ? (
            <>
              <div>确认删除所选数据吗？</div>
              <div>
                删除后，如果该素材包已经和商品关联，则会自动取消关联，但是不会影响商品内的图片素材信息。
              </div>
            </>
          ) : (
            <div>确认删除选中的文件吗？</div>
          )}
        </div>
      ),
      onOk: () => {
        setLoading(true);
        mutateResourceDelete({
          resIds: selectedItems
            .map((item: { key: string }) => item.key)
            .join(','),
        })
          .then(({ data, message: msg }) => {
            if (data) {
              message.success('删除成功');
              getMaterialList();
              if (folders.length > 0) {
                folders.forEach((folder: { key: string }) => {
                  deleteNode(folder.key);
                });
              }

              resetSelectMaterialKey();
            } else {
              message.error(msg || '删除失败');
            }
          })
          .finally(() => {
            setLoading(false);
          });
      },
    });
  }, [
    data.selectMaterialKey,
    deleteNode,
    getMaterialList,
    isCrossLayerSelectCheckBox,
    mutateResourceDelete,
    resetSelectMaterialKey,
  ]);
  const onBeforeTrigger = useCallback(() => {
    const selectedItems = isCrossLayerSelectCheckBox
      ? Object.values(data.selectMaterialKey).filter((item) => item.checked)
      : data.selectMaterialKey;
    if (!selectedItems.length) {
      msgInfo('请勾选文件夹');
      return false;
    }

    const folders = selectedItems.filter(
      (item: { type: ResourceEnum }) => item.type === ResourceEnum.文件夹,
    );

    return folders.map((item: { key: string }) => item.key);
  }, [data.selectMaterialKey, isCrossLayerSelectCheckBox]);

  const { mutate: confirmRelation } = useMutation(
    basicResourceAssociateDistributionToResConfirm,
  );

  const handleOk = useCallback(
    async (data: RelatedParsingConfirmParams[]) => {
      const { success } = await confirmRelation(data);

      if (success) {
        // 刷新数据
        getMaterialList();
      }

      return success;
    },
    [confirmRelation, getMaterialList],
  );

  const renderFunctionBtn = useMemo(() => {
    return (
      <div className="mb-[15px] flex w-full justify-between">
        <Flex gap={8} className="w-full" align="center">
          <>
            {isShowBtns('upload') ? (
              <Dropdown
                menu={uploadMenuItems}
                trigger={['hover']}
                disabled={isAddingFolder || !!editingKey || isSearchMode}
              >
                <div>
                  <Button
                    type="primary"
                    disabled={isAddingFolder || !!editingKey || isSearchMode}
                    authId={MaterialPackAdminPermissionEnum.上传}
                  >
                    上传 <DownOutlined />
                  </Button>
                </div>
              </Dropdown>
            ) : null}
            {isShowBtns('addFolder') ? (
              <Button
                disabled={!!editingKey || isSearchMode}
                authId={MaterialPackAdminPermissionEnum.新建文件夹}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  handleToggleAddFolder(e);
                }}
              >
                {isAddingFolder ? '取消新建文件夹' : '新建文件夹'}
              </Button>
            ) : null}
            {isShowBtns('automaticAssociation') ? (
              <GoodsPackageAutoRelationModal
                type={ResourceAssociateEnum.平台铺货资料}
                title="自动关联结果"
                isPackageToGoods
                trigger={
                  <Button
                    authId={MaterialPackAdminPermissionEnum.自动关联素材包}
                    disabled={isAddingFolder || !!editingKey}
                  >
                    自动关联素材包
                  </Button>
                }
                autoAssociate={basicResourceAssociateAutoParse}
                onBeforeTrigger={onBeforeTrigger}
                onOk={handleOk}
              />
            ) : null}

            {isShowBtns('download') ? (
              <Button
                authId={MaterialPackAdminPermissionEnum.下载}
                onClick={handleMultipleDownload}
                disabled={isAddingFolder || !!editingKey}
              >
                下载
              </Button>
            ) : null}

            {isShowBtns('del') ? (
              <Button
                onClick={handleDelete}
                authId={MaterialPackAdminPermissionEnum.删除}
                disabled={isAddingFolder || !!editingKey}
              >
                删除
              </Button>
            ) : null}
          </>
          <Condition visible={isShowBtns('upload')}>
            <Flex>
              <SysTooltip
                className="text-description"
                title={
                  <>
                    {supportedTooltipText.map((row, index) => (
                      <div key={index}>{row}</div>
                    ))}
                  </>
                }
                extra={
                  <Typography.Text type="secondary" className="ml-xxs">
                    支持上传的文件类型
                  </Typography.Text>
                }
              />
            </Flex>
          </Condition>
        </Flex>
      </div>
    );
  }, [
    isShowBtns,
    uploadMenuItems,
    isAddingFolder,
    editingKey,
    isSearchMode,
    onBeforeTrigger,
    handleOk,
    handleMultipleDownload,
    handleDelete,
    handleToggleAddFolder,
  ]);

  const handleRename = useCallback(
    (key: string) => {
      setEditingKey(key);

      const item = data?.materialList.find((item) => item.key === key);

      if (item) {
        setNewFolderName(item.title);
        setTimeout(() => {
          inputRef.current?.focus();
        }, 0);
      }
    },
    [data.materialList],
  );

  const renderTooltipContent = useCallback(
    ({ key, type, url, name, fileSuffix }: CommonRecord) => {
      if (editingKey === key) {
        return null;
      }
      return (
        <Flex
          onClick={(e) => {
            e.stopPropagation();
          }}
          justify="space-around"
          className="border-gray-300 shadow-md absolute bottom-[0px] left-0 right-0 rounded-b-sm bg-[#E6F4FF] py-[4px] text-center"
        >
          {visibleTooltipButtons.includes('rename') ? (
            <Typography.Link
              disabled={isAddingFolder}
              authId={MaterialPackAdminPermissionEnum.重命名}
              onClick={(e) => {
                // e.stopPropagation();
                handleRename(key);
              }}
            >
              重命名
            </Typography.Link>
          ) : null}
          {visibleTooltipButtons.includes('extract') ? (
            <>
              {type === ResourceEnum['压缩包文件'] ? (
                <Typography.Link
                  disabled={isAddingFolder}
                  authId={MaterialPackAdminPermissionEnum.解压压缩包}
                  onClick={(e) => {
                    handleUncompress(key);
                  }}
                >
                  解压
                </Typography.Link>
              ) : null}
            </>
          ) : null}
          {visibleTooltipButtons.includes('download') &&
          ResourceEnum[type] !== '文件夹' ? (
            <Typography.Link
              disabled={isAddingFolder}
              onClick={async (e) => {
                e.stopPropagation();
                handleSingleDownload(url);
              }}
              authId={MaterialPackAdminPermissionEnum.下载}
            >
              下载
            </Typography.Link>
          ) : null}
          {visibleTooltipButtons.includes('delete') ? (
            <Typography.Link
              disabled={isAddingFolder}
              authId={MaterialPackAdminPermissionEnum.删除}
              onClick={(e) => {
                e.stopPropagation();
                Modal.confirm({
                  title: '温馨提示',
                  content: (
                    <>
                      {type === ResourceEnum.文件夹 ? (
                        <>
                          <div>确认删除该文件夹吗?</div>
                          <div>
                            删除后，如果该素材包已经和商品关联，则会自动取消关联，但是不会影响商品内的图片素材信息。
                          </div>
                        </>
                      ) : (
                        <div>确认删除该文件吗?</div>
                      )}
                    </>
                  ),
                  onOk: async () => {
                    mutateResourceCapacityDelete(key).then(() => {
                      message.success('删除成功');
                      deleteNode(String(key));
                      resetSelectMaterialKey();

                      getMaterialList();
                    });
                  },
                });
              }}
            >
              删除
            </Typography.Link>
          ) : null}
        </Flex>
      );
    },
    [
      editingKey,
      visibleTooltipButtons,
      isAddingFolder,
      handleRename,
      handleUncompress,
      handleSingleDownload,
      mutateResourceCapacityDelete,
      deleteNode,
      resetSelectMaterialKey,
      getMaterialList,
    ],
  );

  const monolayerSelectCheckboxRef = useRef<any>(null);
  const crossLayerSelectCheckboxRef = useRef<any>(null);
  const renderSelectAllCheckbox = useMemo(() => {
    if (checkboxMode === 'single') {
      return null;
    }
    if (isCrossLayerSelectCheckBox) {
      return (
        <CrossLayerSelectCheckbox
          ref={crossLayerSelectCheckboxRef}
          onSelectChange={onSelectChange}
          selectMaterialKey={data.selectMaterialKey}
          materialList={data.materialList}
          setData={setData}
          selectionMode={selectionMode}
          allowedFileTypes={allowedFileTypes}
        />
      );
    } else {
      return (
        <MonolayerSelectCheckbox
          ref={monolayerSelectCheckboxRef}
          onSelectChange={onSelectChange}
          selectMaterialKey={data.selectMaterialKey}
          materialList={data.materialList}
          setData={setData}
          selectionMode={selectionMode}
          allowedFileTypes={allowedFileTypes}
        />
      );
    }
  }, [
    checkboxMode,
    isCrossLayerSelectCheckBox,
    onSelectChange,
    data.selectMaterialKey,
    data.materialList,
    setData,
    selectionMode,
    allowedFileTypes,
  ]);

  const renderMaterialCheckbox = useCallback(
    (key: string, item: { type: ResourceEnum; fileSuffix: string }) => {
      const shouldShowCheckbox =
        item.type === ResourceEnum.文件夹
          ? ['both', 'folders'].includes(selectionMode)
          : ['both', 'files'].includes(selectionMode) &&
            (allowedFileTypes.length === 0 ||
              allowedFileTypes.some(
                (type) =>
                  type.toLowerCase() === item?.fileSuffix?.toLowerCase(),
              ));

      if (!shouldShowCheckbox) {
        return null;
      }
      if (checkboxMode === 'single') {
        const isChecked = isCrossLayerSelectCheckBox
          ? data?.selectMaterialKey[key]?.checked
          : data?.selectMaterialKey?.some(
              (r: { key: string }) => r.key === key,
            );

        return (
          <Checkbox
            checked={isChecked}
            onChange={(e) => {
              e.stopPropagation();

              if (isCrossLayerSelectCheckBox) {
                const newSelect = { [key]: { ...item, checked: true } };
                setData({ selectMaterialKey: newSelect });
                onSelectChange([item]);
              } else {
                setData({ selectMaterialKey: [{ ...item }] });
                onSelectChange([item]);
              }
            }}
          />
        );
      }
      if (isCrossLayerSelectCheckBox) {
        return (
          <Checkbox
            checked={data?.selectMaterialKey[key]?.checked}
            onChange={(e) => {
              e.stopPropagation();
              crossLayerSelectCheckboxRef.current.handleSelectItem(key, item);
            }}
          />
        );
      } else {
        return (
          <Checkbox
            checked={data.selectMaterialKey?.some(
              (r: { key: string }) => r.key === key,
            )}
            onChange={(e) => {
              e.stopPropagation();
              monolayerSelectCheckboxRef.current.handleSelectItem(key, item);
            }}
          />
        );
      }
    },
    [
      selectionMode,
      allowedFileTypes,
      checkboxMode,
      isCrossLayerSelectCheckBox,
      data.selectMaterialKey,
      setData,
      onSelectChange,
    ],
  );

  const handleSortClick = (type: 'time' | 'name') => {
    setSortConfig((prev) => {
      if (prev.type === type) {
        return {
          type,
          order: prev.order === 'asc' ? 'desc' : 'asc',
        };
      }

      return { type, order: 'asc' };
    });
    if (isCrossLayerSelectCheckBox) {
      setData((prevData) => {
        const newSelectMaterialKey = { ...prevData.selectMaterialKey };
        // 遍历当前层级的项目并取消选中
        data.materialList.forEach((item) => {
          if (newSelectMaterialKey[item.key]) {
            newSelectMaterialKey[item.key] = {
              ...newSelectMaterialKey[item.key],
              checked: false,
            };
          }
        });

        return {
          ...prevData,
          selectMaterialKey: newSelectMaterialKey,
        };
      });
    } else {
      setData({
        selectMaterialKey: [],
      });
    }
  };

  const showMaterialList = useMemo(
    () => !loading && !!data.materialList?.length,
    [data.materialList?.length, loading],
  );
  const showEmpty = useMemo(
    () => !loading && !isAddingFolder && !data.materialList?.length,
    [data.materialList?.length, isAddingFolder, loading],
  );

  const { styles, cx } = useStyles();

  const resetRootDirectoryBreadcrumbPath = useCallback(() => {
    setBreadcrumbPath([
      {
        title: initRootBreadcrumbTitle,
        key: rootDirResCode.current,
      },
    ]);
  }, [initRootBreadcrumbTitle]);

  const handleSearch = useCallback(() => {
    const keyword = searchKey.trim();
    if (!keyword) {
      setIsSearchMode(false);
      if (data.dirResCode !== rootDirResCode.current) {
        // 重置目录状态
        if (!isHasTree) {
          setData({ dirResCode: rootDirResCode.current });
          resetRootDirectoryBreadcrumbPath();
          return;
        }

        // 触发根目录选择
        onSelectBreadcrumb(rootDirResCode.current);
      } else {
        getMaterialList();
        resetRootDirectoryBreadcrumbPath();
      }
    } else {
      setIsSearchMode(true);

      handleMutateGetMaterialResourceSearch(
        rootDirResCode.current,
        keyword,
        () => {
          setBreadcrumbPath([
            {
              title: '搜索结果',
              key: rootDirResCode.current,
              isSearch: true,
              keyword: keyword,
            },
          ]);
        },
      );
    }
  }, [
    searchKey,
    setIsSearchMode,
    data.dirResCode,
    isHasTree,
    onSelectBreadcrumb,
    setData,
    resetRootDirectoryBreadcrumbPath,
    getMaterialList,
    handleMutateGetMaterialResourceSearch,
  ]);

  const handleBreadcrumbFolderClick = useCallback(
    (
      item: {
        isSearch: any;
        key: string;
        keyword: string;
      },
      index: number,
    ) => {
      if (item.isSearch) {
        // 在搜索状态下点击面包屑
        handleMutateGetMaterialResourceSearch(item.key, item.keyword, () => {
          setBreadcrumbPath((prev) => prev.slice(0, index + 1));
        });
      } else {
        const newPath = breadcrumbPath.slice(0, index + 1);
        setBreadcrumbPath(newPath);

        setSearchKey('');
        if (isHasTree) {
          onSelectBreadcrumb(item.key);
        } else {
          const isRoot = item.key === rootDirResCode.current;

          if (isFirstShowFolderList && isRoot) {
            //根目录特殊接口调用
            setData({ dirResCode: item.key });
            getFloderList();
          } else {
            setData({ dirResCode: item.key });
            // getMaterialList();
          }
        }
      }
    },
    [
      handleMutateGetMaterialResourceSearch,
      breadcrumbPath,
      setSearchKey,
      isHasTree,
      onSelectBreadcrumb,
      isFirstShowFolderList,
      setData,
      getFloderList,
    ],
  );

  const handleFolderClick = useCallback(
    (e, item) => {
      if (
        e.target.closest('.checkbox-container') ||
        e.target.closest('input[type="text"]')
      ) {
        return;
      }

      if (
        editingKey === item.key ||
        item.type !== ResourceEnum.文件夹 ||
        isAddingFolder
      ) {
        return;
      }

      if (isSearchMode) {
        handleMutateGetMaterialResourceSearch(item.key, '', () => {
          setBreadcrumbPath((prev) => [
            ...prev,
            {
              title: item.title,
              key: item.key,
              isSearch: true,
              keyword: '',
            },
          ]);
        });
        return;
      }
      if (isHasTree) {
        onSelectBreadcrumb(item.key);
      } else {
        const isRoot = item.key === rootDirResCode.current;

        if (isFirstShowFolderList && isRoot) {
          //根目录特殊接口调用
          getFloderList();
        } else {
          setData({ dirResCode: item.key });
        }
      }
    },
    [
      isSearchMode,
      editingKey,
      isAddingFolder,
      isHasTree,
      isFirstShowFolderList,
      onSelectBreadcrumb,
      setData,
      getFloderList,
      setBreadcrumbPath,
      handleMutateGetMaterialResourceSearch,
    ],
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <div className="mb-[12px] flex items-center" style={{ flexWrap: 'wrap' }}>
        {breadcrumbPath?.map((item, index) => {
          return (
            <div key={item?.key} className="flex items-center">
              <Typography.Text
                className="cursor-pointer text-[14px]"
                style={{
                  color:
                    index === breadcrumbPath.length - 1 ? 'inherit' : '#1677ff',
                }}
                onClick={() => handleBreadcrumbFolderClick(item, index)}
              >
                <Tooltip title={item?.title}>
                  <span>{truncateText(item?.title, 10)}</span>
                </Tooltip>
              </Typography.Text>
              {index < breadcrumbPath.length - 1 ? (
                <Typography.Text className="mx-2 text-[14px]">
                  &nbsp;&nbsp;/&nbsp;&nbsp;
                </Typography.Text>
              ) : null}
            </div>
          );
        })}
      </div>
      {hasAuth ? renderFunctionBtn : <></>}

      <Flex justify="space-between">
        <Flex justify="space-between" className="w-full">
          <Space size={16}>
            {renderSelectAllCheckbox}
            <Flex
              gap={4}
              align="center"
              className="cursor-pointer"
              onClick={() => handleSortClick('time')}
            >
              创建时间
              <Flex vertical gap={4}>
                <span
                  style={{
                    borderBottomColor:
                      sortConfig.type === 'time' && sortConfig.order === 'asc'
                        ? '#1677FF'
                        : '#BFBFBF',
                  }}
                  className="inline-block h-0 w-0 border-b-[5px] border-l-[5px] border-r-[5px] border-l-transparent border-r-transparent"
                />
                <span
                  style={{
                    borderTopColor:
                      sortConfig.type === 'time' && sortConfig.order === 'desc'
                        ? '#1677FF'
                        : '#BFBFBF',
                  }}
                  className="inline-block h-0 w-0 border-l-[5px] border-r-[5px] border-t-[5px] border-l-transparent border-r-transparent"
                />
              </Flex>
            </Flex>
            <Flex
              gap={4}
              align="center"
              className="cursor-pointer"
              onClick={() => handleSortClick('name')}
            >
              文件名称
              <Flex vertical gap={4}>
                <span
                  style={{
                    borderBottomColor:
                      sortConfig.type === 'name' && sortConfig.order === 'asc'
                        ? '#1677FF'
                        : '#BFBFBF',
                  }}
                  className="inline-block h-0 w-0 border-b-[5px] border-l-[5px] border-r-[5px] border-l-transparent border-r-transparent"
                />
                <span
                  style={{
                    borderTopColor:
                      sortConfig.type === 'name' && sortConfig.order === 'desc'
                        ? '#1677FF'
                        : '#BFBFBF',
                  }}
                  className="inline-block h-0 w-0 border-l-[5px] border-r-[5px] border-t-[5px] border-l-transparent border-r-transparent"
                />
              </Flex>
            </Flex>
          </Space>

          <Flex className="mr-[20px]" gap={15}>
            {isShowBtns('search') ? (
              <>
                <Input
                  allowClear
                  placeholder="请输入文件/文件夹名称回车搜索"
                  style={{ borderRadius: '6px', width: '240px' }}
                  prefix={<SearchOutlined />}
                  value={searchKey}
                  onChange={(e) => {
                    setSearchKey(e.target.value);
                  }}
                  onPressEnter={handleSearch}
                />
                <Button type="primary" onClick={handleSearch}>
                  {' '}
                  查询
                </Button>
              </>
            ) : null}
          </Flex>
        </Flex>
      </Flex>

      <div
        className="overflow-y mt-[15px] w-full"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
        }}
      >
        <Flex gap={14} className={` `} wrap="wrap">
          <>
            <Condition visible={loading}>
              <div className="absolute left-[50%] top-[50%] z-[990]">
                <Spin spinning={loading}> </Spin>
              </div>
            </Condition>
            <Condition visible={isAddingFolder}>
              <div key="newFolder" className={styles.basic_card}>
                <Flex
                  vertical
                  align="center"
                  style={{ height: '100%', width: '100%' }}
                >
                  <Flex
                    vertical
                    className="h-[96px] w-full"
                    align="center"
                    justify="flex-end"
                  >
                    <MaterialImg type={ResourceEnum.文件夹} />
                  </Flex>
                  <Input
                    onPressEnter={handleFolderNameBlur}
                    size="small"
                    ref={inputRef}
                    value={newFolderName}
                    className="mt-sm w-full rounded-sm"
                    onChange={handleFolderNameChange}
                    onBlur={handleFolderNameBlur}
                  />
                </Flex>
              </div>
            </Condition>
            <Condition visible={showMaterialList}>
              {data.materialList?.map((item) => (
                <div
                  key={item.key}
                  className={cx(styles.basic_card, styles.material_card)}
                  onMouseEnter={() => setTooltipKey(item.key)}
                  onMouseLeave={() => setTooltipKey(null)}
                  onClick={(e) => handleFolderClick(e, item)}
                >
                  <div className="checkbox-container absolute z-[100] pl-[8px] pt-[8px]">
                    {renderMaterialCheckbox(item.key, item)}
                  </div>
                  <Flex vertical style={{ height: '100%', width: '100%' }}>
                    <Flex
                      vertical
                      className="h-[96px] w-full"
                      align="center"
                      justify="flex-end"
                    >
                      <MaterialImg
                        type={item.type}
                        fileSuffix={item.fileSuffix}
                        url={item.url}
                        extra={item.extra}
                        loading={uncompressingId === item.key}
                      />
                    </Flex>

                    {editingKey === item.key ? (
                      <Input
                        ref={inputRef}
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        style={{ marginTop: '4px' }}
                        onBlur={(e) => {
                          e.stopPropagation();
                          handleFolderNameBlur();
                        }}
                        onPressEnter={(e) => {
                          e.stopPropagation();
                          handleFolderNameBlur();
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <div
                        ref={(el) => {
                          if (!el) {
                            return;
                          }

                          const lineHeight = parseInt(
                            getComputedStyle(el).lineHeight,
                          );
                          const isMultiline =
                            el.scrollHeight > lineHeight * 1.5;
                          el.style.textAlign = isMultiline ? 'left' : 'center';
                        }}
                        style={{
                          width: '100%',
                          display: '-webkit-box',
                          WebkitBoxOrient: 'vertical',
                          WebkitLineClamp: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          wordBreak: 'break-all',

                          lineHeight: '1.5',
                          marginTop: '4px',
                        }}
                        // className="line-clamp-2 w-full text-ellipsis whitespace-nowrap px-[2px] text-center"
                      >
                        <Tooltip title={`${item.title}`}>
                          {item.type === ResourceEnum.文件夹 ? (
                            <>{item.title}</>
                          ) : (
                            <>{`${item.title}.${item.fileSuffix}`}</>
                          )}
                        </Tooltip>
                      </div>
                    )}
                  </Flex>
                  {hasAuth && tooltipKey === item.key
                    ? renderTooltipContent(item)
                    : null}
                </div>
              ))}
            </Condition>
            <Condition visible={showEmpty}>
              <Flex justify="center" align="center" className="w-full">
                {customEmptyContent}
              </Flex>
            </Condition>
          </>
        </Flex>
      </div>
    </div>
  );
};
