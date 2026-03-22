import { useActions } from '@/store/system';
import {
  Button,
  Checkbox,
  Condition,
  CustomAnchor,
  Descriptions,
  Flex,
  Form,
  Modal,
  msgError,
  msgSuccess,
  RightOutlined,
  Table,
  Typography,
  useAnchor,
  usePageContext,
  type EditableTableRef,
  type TableColumnType,
  type UploadFile,
} from '@slt/base-ui';
import { isEmptyValue, type CommonRecord } from '@slt/base-utils';
import {
  basicGoodsAddOrUpdate,
  bossBooksQueryByIsbn,
  OfficialGoodsType,
  type GoodsSpuVO,
  type BooksVO,
  basicGoodsGetSkuMatchDataSkuByGoodsId,
  ExtraAutoCorrectImagesType,
} from '@slt/services';
import { DataImageType, FieldCustomBusinessType, IsVolume } from '@slt/utils';
import { createStyles } from 'antd-style';
import clsx from 'clsx';
import { isNil, toNumber } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BaseInfo } from './components/baseInfo/BaseInfo';
import { BookInfo } from './components/bookInfo/BookInfo';
import { GoodsType } from './components/goodsType/GoodsType';
import { useGoodsType } from './components/goodsType/useGoodsType';
import { SaleInfo } from './components/saleInfo/SaleInfo';
import type {
  ModifiedType,
  SpecChanges,
  SpecificationDetailsRef,
} from './components/specificationDetails/SpecificationDetails';
import { anchorItems } from './constants/anchorItem';
import { useBookInfoDetail } from './hooks/useBookInfoDetail';
import { useEditableTable } from './hooks/useEditableTable';
import { useFormData } from './hooks/useFormData';
import { useGoodsInfoDetail } from './hooks/useGoodsInfoDetail';
import {
  BooksState,
  MatchingPlatformDistributionSku,
  type SelectedBookDTO,
} from './types';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@slt/net-query';
import { ImgInfo } from './components/imgInfo/ImgInfo';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useFieldCustom } from '@/components/biz';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

type ChangeConfirmProps = {
  changes: SpecChanges;
  matchItemSkuNoList: string[];
  syncNewToPlatform: boolean;
  setSyncNewToPlatform: (value: boolean) => void;
};

export type GoodsSpuVOFormValues = GoodsSpuVO & {
  resource?: { id: string; name: string };
};

type Props = {
  type: 'add' | 'edit' | 'view';
  distributionType: string;
};

const ChangeConfirmContent = ({
  changes,
  matchItemSkuNoList,
  syncNewToPlatform,
  setSyncNewToPlatform,
}: ChangeConfirmProps) => {
  const [currentModifiedDataSource, setCurrentModifiedDataSource] = useState<
    SpecChanges['modified']
  >([]);
  const { openTab } = useOpenTab();
  let sectionNumber = 1;
  const [addedDataSource, setAddedDataSource] = useState<SpecChanges['added']>(
    [],
  );

  const formatValue = useCallback((val: any, key: string) => {
    if (typeof val === 'string') {
      return val.trim();
    }
    if (['weight'].includes(key)) {
      return toNumber(val)?.toFixed(6);
    }
    return toNumber(val)?.toFixed(2);
  }, []);

  const renderModifiedCell = (field: string, record: CommonRecord) => {
    // 查找对应的修改记录
    const modification = changes.modified.find((mod) => mod.key === record.key);

    if (!modification?.changes[field]) {
      let value = '空值';

      if (!isEmptyValue(record[field] as string)) {
        value = formatValue(record[field], field);
      }

      return (
        <span
          className={clsx({
            ['text-text-quaternary']: isEmptyValue(record[field] as string),
          })}
        >
          {value}
        </span>
      );
    }

    let originalValue = '空值';
    let currentValue = '空值';

    if (!isEmptyValue(modification.original[field])) {
      originalValue = formatValue(modification.original[field], field);
    }

    if (!isEmptyValue(modification.current[field])) {
      currentValue = formatValue(modification.current[field], field);
    }

    return (
      <Flex vertical>
        {originalValue !== currentValue ? (
          <Typography.Text
            className="text-text-quaternary"
            ellipsis
            delete
            title={originalValue}
          >
            {originalValue}
          </Typography.Text>
        ) : null}
        <Typography.Text ellipsis className="text-error" title={currentValue}>
          {currentValue}
        </Typography.Text>
      </Flex>
    );
  };

  const modifyColumns: TableColumnType<CommonRecord>[] = [
    {
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      width: 150,
      render: (_, record, index) => {
        return record.rowIndex ? record.rowIndex : index + 1;
      },
    },
    {
      title: '规格编码',
      key: 'goodsSkuNo',
      render: (_, record) => renderModifiedCell('goodsSkuNo', record),
    },
    {
      title: '规格名称',
      key: 'goodsSkuName',
      render: (_, record) => renderModifiedCell('goodsSkuName', record),
    },
    {
      title: '重量(kg)',
      key: 'weight',
      render: (_, record) => renderModifiedCell('weight', record),
    },
    {
      title: '标准售价',
      key: 'standardPrice',
      render: (_, record) => renderModifiedCell('standardPrice', record),
    },
    {
      title: '最低售价',
      key: 'lowestPrice',
      render: (_, record) => renderModifiedCell('lowestPrice', record),
    },
    {
      title: '基础分销价',
      key: 'basicDistributionPrice',
      render: (_, record) =>
        renderModifiedCell('basicDistributionPrice', record),
    },
    {
      title: '1级分销价',
      key: 'l1',
      render: (_, record) => renderModifiedCell('l1', record),
    },
    {
      title: '2级分销价',
      key: 'l2',
      render: (_, record) => renderModifiedCell('l2', record),
    },
    {
      title: '3级分销价',
      key: 'l3',
      render: (_, record) => renderModifiedCell('l3', record),
    },
    {
      title: '4级分销价',
      key: 'l4',
      render: (_, record) => renderModifiedCell('l4', record),
    },
    {
      title: '5级分销价',
      key: 'l5',
      render: (_, record) => renderModifiedCell('l5', record),
    },
  ];

  const handleToStoreGoods = (matchItemSkuNoList: string[]) => {
    openTab(routerMap.storeGoods.route, {
      tabSearch: {
        goodsSkuNoList: matchItemSkuNoList,
      },
    });
  };

  useEffect(() => {
    setCurrentModifiedDataSource(
      changes.modified.map((mod) => {
        const { current } = mod;
        return {
          ...current,
        };
      }),
    );

    setAddedDataSource(
      changes.added.map((mod) => {
        return {
          ...mod,
        };
      }),
    );
  }, [changes]);

  return (
    <div className="change-confirm">
      以下商品信息规格存在变动，请确认：
      {addedDataSource.length ? (
        <>
          <Flex gap={16}>
            <div>
              {sectionNumber++}、
              <span className="text-info">{addedDataSource.length}</span>
              个规格将
              <span className="text-info">新增</span>
              至商品信息
            </div>
            <Checkbox
              checked={syncNewToPlatform}
              onChange={(e) => setSyncNewToPlatform(e.target.checked)}
            >
              新增规格同步至关联的平台资料
            </Checkbox>
          </Flex>
          <Table
            columnsSetting
            className="mt-[16px]"
            rowKey="id"
            id="id"
            columns={modifyColumns}
            dataSource={addedDataSource}
            pagination={false}
          />
        </>
      ) : null}
      {currentModifiedDataSource.length ? (
        <>
          <div>
            {sectionNumber++}、
            <span className="text-info">
              {currentModifiedDataSource.length}
            </span>
            个规格将
            <span className="text-info">修改</span>
            以下信息，商品已关联平台铺货资料，将同步修改对应平台铺货资料规格
          </div>
          <Table
            columnsSetting
            className="mt-[16px]"
            rowKey="id"
            id="id"
            columns={modifyColumns}
            dataSource={currentModifiedDataSource}
            pagination={false}
          />
          <Flex>
            <Typography.Text className="text-info">
              (划线代表修改前内容，标红代表修改后内容，黑色代表未做修改)
            </Typography.Text>
          </Flex>
        </>
      ) : null}
      {matchItemSkuNoList.length ? (
        <Flex>
          <Typography.Text>
            {sectionNumber++}、
            <Typography.Text className="text-info">
              {matchItemSkuNoList.length}
            </Typography.Text>
            个修改规格编码的规格已被店铺商品手动绑定，如需解除映射请前往店铺商品管理手动解绑
            <Typography.Link
              className="ml-md"
              onClick={() => handleToStoreGoods(matchItemSkuNoList)}
            >
              前往解绑
              <RightOutlined className="ml-[2px]" />
            </Typography.Link>
          </Typography.Text>
        </Flex>
      ) : null}
    </div>
  );
};

export const GoodsInfoDetail = (props: Props) => {
  const { type, distributionType } = props;

  const [searchParams] = useSearchParams();

  const { transformCustomFieldValueParams } = useFieldCustom(
    FieldCustomBusinessType.商品,
  );

  const isDraftProductInformation = searchParams.get(
    'isDraftProductInformation',
  );

  const { id } = usePageContext();

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const [selectedBook, setSelectedBook] = useState<SelectedBookDTO | undefined>(
    undefined,
  );

  const [alreadyCited, setAlreadyCited] = useState<number>(0);

  const [draftGoodsId, setDraftGoodsId] = useState<string | undefined>(
    undefined,
  );
  const [matchItemSkuNoList, setMatchItemSkuNoList] = useState<string[]>([]);

  const { styles } = useStyles();

  const [form] = Form.useForm<GoodsSpuVOFormValues>();

  const containerRef = useRef<HTMLDivElement>(null);
  const { onAutoCorrectImages } = useAutoCorrectImages(
    form,
    ExtraAutoCorrectImagesType.商品信息,
  );

  const specificationDetailsRef = useRef<SpecificationDetailsRef>(null);
  const saleInfoEditableTableRef = useRef<EditableTableRef>(null);

  const { getCurrentAnchor, onChange } = useAnchor();

  const [showFailedModal, setShowFailedModal] = useState(false);
  const [failedList, setFailedList] = useState<CommonRecord[]>([]);
  const [savedParams, setSavedParams] = useState<{
    isbn?: string;
    draft?: number;
  }>({});

  const { mutate: checkAssociateStoreInfo, isMutating: checkAssociateLoading } =
    useMutation(basicGoodsGetSkuMatchDataSkuByGoodsId);

  const { mutate: saveGoodsInfo, isMutating: saveGoodsInfoLoading } =
    useMutation(basicGoodsAddOrUpdate);

  const { mutate: isbnRepeat, isMutating: checkIsbnRepeatLoading } =
    useMutation(bossBooksQueryByIsbn);

  const {
    goodsType,
    goodsTypeOptions,
    selectedGoodsTypeOption,
    isBookType,
    isQuasiBookType,
    isNotBookType,
    onAddGoodsType,
    onSelectGoodsType,
  } = useGoodsType({ setSelectedBook });

  const { isAdd, isEdit, isView } = useMemo(
    () => ({
      isAdd: type === 'add',
      isEdit: type === 'edit',
      isView: type === 'view',
    }),
    [type],
  );
  /** 图书类商品 */
  const isBookGoods = useMemo(
    () => goodsType === OfficialGoodsType.图书,
    [goodsType],
  );

  const isSelectedBookInfo = useMemo(() => {
    return (
      !!selectedBook &&
      selectedGoodsTypeOption?.value === OfficialGoodsType.图书
    );
  }, [selectedBook, selectedGoodsTypeOption]);

  const {
    dataSource: editableTableDataSource,
    selectedRowKeys,
    onVolumeTableChange,
    onAddVolume,
    onDeleteVolume,
    onSelectedRowKeys,
  } = useEditableTable({ form });
  const [specPicUrlListSourceData, setSpecPicUrlListSourceData] = useState<
    CommonRecord[]
  >([]);
  const {
    handleTimeValue,
    handleLabelInValue,
    getBooksVolumeList,
    handleSkuInfo,
  } = useFormData({
    dataSource: editableTableDataSource,
    type,
    specPicUrlListSourceData,
  });

  const [syncNewToPlatform, setSyncNewToPlatform] = useState(false);

  const {
    goodsId,
    isDraft,
    isAlreadySelectedBookInfo,
    isAlreadyBookGoods,
    detailIsLoading,
    createSource,
    goodsInfo,
    isViewOnly,
  } = useGoodsInfoDetail({
    form,
    type,
    setSelectedBook,
    onSelectGoodsType,
    onVolumeTableChange,
    onAddGoodsType,
    setSpecPicUrlListSourceData,
  });

  const {
    bookId,
    fetchBookInfoLoading,
    fetchData: fetchBookInfo,
    handleSetForm: handleSetBookInfo,
  } = useBookInfoDetail({
    type,
    form,
    setSelectedBook,
    onSelectGoodsType,
    onVolumeTableChange,
  });

  /** 保存按钮loading */
  const saveBtnLoading = useMemo(
    () =>
      checkAssociateLoading ||
      saveGoodsInfoLoading ||
      checkIsbnRepeatLoading ||
      detailIsLoading,
    [
      checkAssociateLoading,
      checkIsbnRepeatLoading,
      saveGoodsInfoLoading,
      detailIsLoading,
    ],
  );

  const [changeModalVisible, setChangeModalVisible] = useState(false);
  const [specChanges, setSpecChanges] = useState<SpecChanges>({
    added: [],
    modified: [],
  });

  const handleUpdateBookInfo = useCallback(() => {
    setAlreadyCited(1);
  }, []);

  const handleSelectedBookInfo = useCallback(
    async (value: string, selected: BooksVO) => {
      const response = await fetchBookInfo(selected.id);
      setSelectedBook({
        id: selected.id,
        isbn: response?.isbn ?? '',
        name: response?.bookName ?? '',
        bookState: response?.status === 2 ? 1 : response?.status,
        auditReason: response?.auditReason,
      });
    },
    [fetchBookInfo],
  );

  const getSaveGoodsId = useCallback(() => {
    if (draftGoodsId) {
      return draftGoodsId;
    } else if (isEdit) {
      return goodsId;
    }
    return undefined;
  }, [draftGoodsId, goodsId, isEdit]);

  const onSaveSuccess = useCallback(
    (isbn?: string, draft?: number) => {
      const autoSubmit = isbn && !selectedBook && !draft && isBookGoods;
      if (autoSubmit) {
        msgSuccess(`${isEdit ? '编辑' : '新建'}成功并自动提交1条待审核标品`);
      } else {
        msgSuccess(`${isEdit ? '编辑' : '新建'}成功`);
      }

      setShowFailedModal(false);
      closeAndRefreshPrevTab();
    },
    [selectedBook, isBookGoods, closeAndRefreshPrevTab, isEdit],
  );

  const handleSave = useCallback(
    async (
      values: GoodsSpuVOFormValues & CommonRecord,
      draft?: number,
      notClose?: boolean,
      syncNew = false,
    ) => {
      const {
        category,
        tagInfoList,
        publishDate,
        printTime,
        mainImage,
        mainVideo,
        subImage,
        materialImage,
        copyrightImage,
        detailImage,
        skuInfoList,
        mainPicUrlList,
        detailPicInfoList,
        isVolume,
        bookCategory,
        publisher,
        binding,
        format,
        language,
        paperType,
        resource,
        brandInfoList,
        customFieldValueRequestMap,
        ...rest
      } = values;

      const updatedSkuInfoList = skuInfoList?.map((skuItem) => {
        const matchedItem = goodsInfo?.skuInfoList?.find(
          (infoItem: { goodsSkuNo: string }) =>
            infoItem?.goodsSkuNo === skuItem?.goodsSkuNo,
        ) as { id: string } | undefined;

        if (matchedItem) {
          return {
            ...skuItem,
            id: matchedItem?.id,
          };
        }

        return skuItem;
      });

      const realMainPicUrlList = mainPicUrlList
        ?.filter((item) => Boolean(item?.url))
        .map((item, index) => {
          return {
            url: item.url,
            order: index,
            materialType: Number(DataImageType.MainImage),
          };
        });
      const realDetailPicUrlList = detailPicInfoList
        ?.filter((item) => Boolean(item?.url))
        .map((item, index) => {
          return {
            url: item.url,
            order: index,
            materialType: Number(DataImageType.DetailImage),
          };
        });
      const newValues = {
        syncNewSku: syncNew ? 1 : 0,
        id: getSaveGoodsId(),
        draft,
        goodsTypeId: selectedGoodsTypeOption?.value,
        goodsTypeName: selectedGoodsTypeOption?.key,
        isVolume: isVolume ?? IsVolume.否,
        ...rest,
        publishDate: handleTimeValue(publishDate),
        printTime: handleTimeValue(printTime),
        categoryCode: category?.value,
        bookCategoryId: bookCategory?.key as string, // 取末级id
        publisherId: publisher?.value as string,
        bindingId: binding?.value as string,
        format: format,
        language: language,
        paperTypeId: paperType?.value as string,
        tagInfoList: tagInfoList?.map((item) =>
          handleLabelInValue(
            item as { label: string; value: string },
            'productTag',
          ),
        ),
        skuInfoList: updatedSkuInfoList
          ?.filter((item: CommonRecord) => {
            const {
              imageUrl,
              goodsSkuNo,
              goodsSkuName,
              weight,
              stock,
              costPrice,
              standardPrice,
              lowestPrice,
              basicDistributionPrice,
              l1,
              l2,
              l3,
              l4,
              l5,
            } = item;
            return (
              imageUrl?.length ||
              Boolean(goodsSkuNo) ||
              Boolean(goodsSkuName) ||
              Boolean(weight) ||
              Boolean(stock) ||
              Boolean(costPrice) ||
              Boolean(standardPrice) ||
              Boolean(lowestPrice) ||
              Boolean(basicDistributionPrice) ||
              !isNil(l1) ||
              !isNil(l2) ||
              !isNil(l3) ||
              !isNil(l4) ||
              !isNil(l5)
            );
          })
          .map((item: CommonRecord, index: number) =>
            handleSkuInfo(
              item,
              index,
              mainPicUrlList?.[0]
                ? [mainPicUrlList?.[0] as UploadFile]
                : undefined,
            ),
          )
          .map((item) => {
            const { order, ...rest } = item;
            return { ...rest, orderDesc: order };
          }),
        booksVolumeList: getBooksVolumeList(Boolean(isVolume)),
        booksId: isSelectedBookInfo ? selectedBook?.id : undefined,
        mainPicUrlList: realMainPicUrlList,
        detailPicInfoList: realDetailPicUrlList,
        createSource,
        distributionType,
        alreadyCited,
        resourceId: resource?.id as string,
        brandInfoList: brandInfoList?.map((item) => ({
          ...item,
          brandId: item?.id || item?.value,
        })),
        customFieldValueRequests: transformCustomFieldValueParams(
          customFieldValueRequestMap,
        ),
      };
      const response = await saveGoodsInfo(newValues);

      if (response.success) {
        if (notClose) {
          return response.data?.goodsId;
        } else {
          if (response?.data?.failedList?.length) {
            setFailedList(response?.data?.failedList);
            setSavedParams({ isbn: values?.isbn, draft });
            setShowFailedModal(true);
            return;
          } else {
            onSaveSuccess(values?.isbn, draft);
          }
        }
      } else {
        //
      }
    },
    [
      getSaveGoodsId,
      selectedGoodsTypeOption?.value,
      selectedGoodsTypeOption?.key,
      handleTimeValue,
      getBooksVolumeList,
      isSelectedBookInfo,
      selectedBook?.id,
      createSource,
      distributionType,
      alreadyCited,
      transformCustomFieldValueParams,
      saveGoodsInfo,
      goodsInfo?.skuInfoList,
      handleLabelInValue,
      handleSkuInfo,
      onSaveSuccess,
    ],
  );

  const onSaveToDraft = useCallback(() => {
    const values = form.getFieldsValue();
    handleSave(values, 1);
  }, [form, handleSave]);

  const handleIsbnRepeat = useCallback(
    async (isbn: string) => {
      const response = await isbnRepeat({ isbn });
      if (response.success) {
        if (response.data) {
          const responseData = response.data;
          Modal.confirm({
            title: '根据填写的ISBN已匹配到书链通图书标品，请引用后再保存商品',
            width: 600,
            content: (
              <Descriptions
                bordered
                colon={false}
                size="small"
                labelStyle={{ width: 100 }}
                items={[
                  {
                    key: 'isbn',
                    label: 'ISBN',
                    children: responseData.isbn,
                    span: 12,
                  },
                  {
                    key: 'bookName',
                    label: '图书名称',
                    children: responseData.bookName,
                    span: 12,
                  },
                  {
                    key: 'publisherName',
                    label: '出版社',
                    children: responseData?.publisherName,
                    span: 12,
                  },
                  {
                    key: 'status',
                    label: '审核状态',
                    children: BooksState[responseData.status],
                    span: 12,
                  },
                ]}
              />
            ),
            okText: '引用',
            onOk: async () => {
              handleSetBookInfo(responseData);
              setSelectedBook({
                id: responseData?.id,
                isbn: responseData?.isbn,
                name: responseData?.bookName ?? '',
                bookState: response?.data?.status,
                auditReason: response?.data?.auditReason,
              });
            },
          });
          return true;
        } else {
          return false;
        }
      }
      return true;
    },
    [handleSetBookInfo, isbnRepeat],
  );

  const onSave = useCallback(
    (syncNew = false) => {
      void form.validateFields().then(async (values) => {
        const { isbn } = values;
        if (isbn && isBookGoods && !selectedBook) {
          const isRepeat = await handleIsbnRepeat(isbn);
          if (isRepeat) {
            return;
          }
        }

        void specificationDetailsRef.current
          ?.validateFields?.()
          .then((success: boolean) => {
            if (success) {
              handleSave(values, 0, undefined, syncNew);
            } else {
              msgError('规格信息存在错误');
            }
          });
      });
    },
    [form, isBookGoods, selectedBook, handleIsbnRepeat, handleSave],
  );

  const onSaveToDraftAndNotClose = useCallback(async () => {
    const values = form.getFieldsValue();
    const tempGoodsId = await handleSave(values, 1, true);
    setDraftGoodsId(tempGoodsId);
    return tempGoodsId;
  }, [form, handleSave]);

  const onCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  /** 编辑保存判断是否修改规格信息并提示 */
  const handleEditSaveWithConfirm = useCallback(
    (matchItemSkuIdList?: string[]) => {
      const changes = specificationDetailsRef.current?.getChanges();
      const { added = [], modified = [] } = changes || {};
      const modifyGoodsSkuNoList = modified
        .filter((item) => {
          return item.changes?.goodsSkuNo && item.current?.id;
        })
        .map((i) => i.current.id);

      const filterModified = modified.reduce(
        (
          total: ModifiedType[],
          item: {
            original: CommonRecord;
            current: CommonRecord;
          },
        ) => {
          const { current, original } = item;
          const {
            imageUrl: currentImageUrl,
            syncStock: currentSyncStock,

            ...currentRest
          } = current;
          const {
            imageUrl: originalImageUrl,
            syncStock: originalSyncStock,
            matchingPlatformDistributionSku,
            ...originalRest
          } = original;
          if (
            JSON.stringify(currentRest) !== JSON.stringify(originalRest) &&
            matchingPlatformDistributionSku ===
              MatchingPlatformDistributionSku.已同步
          ) {
            // 除规格图、库存同步外，其他规格信息有变动
            total.push(item as ModifiedType);
          }

          return total;
        },
        [],
      );

      // NOTE:modifyGoodsSkuNoList表示只有修改了规格编码才有的提示
      if (matchItemSkuIdList && modifyGoodsSkuNoList.length > 0) {
        const newMatchItemSkuNoList: string[] = [];
        matchItemSkuIdList.forEach((id) => {
          const originalItem = filterModified.find(
            (item) => item?.original?.id === id,
          );
          if (
            originalItem &&
            modifyGoodsSkuNoList.includes(originalItem.current.id)
          ) {
            newMatchItemSkuNoList.push(originalItem?.original?.goodsSkuNo);
          }
        });
        setMatchItemSkuNoList(newMatchItemSkuNoList);
      }

      if (added.length > 0 || filterModified.length > 0) {
        setSpecChanges({ added, modified: filterModified });
        setChangeModalVisible(true);
      } else {
        onSave();
      }
    },
    [onSave],
  );

  /** 点击保存 */
  const handleClickSave = useCallback(async () => {
    if (isEdit && !isDraftProductInformation && goodsId) {
      // 编辑商品且商品不是草稿箱商品
      const res = await checkAssociateStoreInfo(goodsId);
      const { success, data } = res;
      if (success && data?.matchDisSkuIdList?.length) {
        // 商品已关联平台铺货资料，新增或修改规格信息才提示
        handleEditSaveWithConfirm(data?.matchItemSkuIdList ?? []);
        return;
      }
    }

    onSave();
  }, [
    isEdit,
    isDraftProductInformation,
    goodsId,
    onSave,
    checkAssociateStoreInfo,
    handleEditSaveWithConfirm,
  ]);

  const finalAnchorItems = useMemo(() => {
    if (isNotBookType) {
      const newAnchorItems = anchorItems
        .filter((item) => item.key !== 'bookInfo')
        .map((item) => ({
          ...item,
          key: item.key + id,
          href: item.href + id,
        }));
      return newAnchorItems;
    }

    const newAnchorItems = anchorItems.map((item) => ({
      ...item,
      key: item.key + id,
      href: item.href + id,
    }));
    return newAnchorItems;
  }, [isNotBookType, id]);

  const handleValuesChange = useCallback(() => {
    onAutoCorrectImages();
  }, [onAutoCorrectImages]);

  return (
    <Flex vertical className={styles.rootContainer}>
      <Flex className={styles.container}>
        <CustomAnchor
          showRightBorder={false}
          items={finalAnchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
        <Flex
          ref={containerRef}
          vertical
          className={styles.formContainer}
          gap="middle"
        >
          <Form
            id="goodsInfoDetail"
            autoFocusField={false}
            enableUnsavedWarning={!isView}
            scrollToFirstError={{ block: 'center' }}
            form={form}
            labelWidth={84}
            loading={detailIsLoading || fetchBookInfoLoading}
            initialValues={{ isVolume: IsVolume.否, ...goodsInfo }}
            validateTrigger={['onBlur']}
            onValuesChange={handleValuesChange}
          >
            <Flex vertical gap="small">
              <GoodsType
                type={type}
                onSelectGoodsType={onSelectGoodsType}
                goodsType={goodsType}
                goodsTypeOptions={goodsTypeOptions}
                selectedBook={selectedBook}
                isSelectedBookInfo={isSelectedBookInfo}
                isDraft={isDraft}
                handleSelectedBookInfo={handleSelectedBookInfo}
                isAlreadySelectedBookInfo={isAlreadySelectedBookInfo}
                isAlreadyBookGoods={isAlreadyBookGoods}
                distributionType={distributionType}
              />
              <BaseInfo
                goodsId={goodsId}
                form={form}
                type={type}
                isBookType={isBookType}
                isQuasiBookType={isQuasiBookType}
                isNotBookType={isNotBookType}
                distributionType={distributionType}
                selectedBook={selectedBook}
                saleInfoEditableTableRef={saleInfoEditableTableRef}
              />
              {!isNotBookType ? (
                <BookInfo
                  isSelectedBookInfo={isSelectedBookInfo}
                  saleInfoEditableTableRef={saleInfoEditableTableRef}
                  form={form}
                  type={type}
                  selectedBook={selectedBook}
                  dataSource={editableTableDataSource}
                  selectedRowKeys={selectedRowKeys}
                  distributionType={distributionType}
                  draftGoodsId={draftGoodsId}
                  goodsId={goodsId}
                  onVolumeTableChange={onVolumeTableChange}
                  onAddVolume={onAddVolume}
                  onDeleteVolume={onDeleteVolume}
                  onSelectedRowKeys={onSelectedRowKeys}
                  isBookType={isBookType}
                  handleUpdateBookInfo={handleUpdateBookInfo}
                  handleSelectedBookInfo={(value, selected) => {
                    void handleSelectedBookInfo(value, selected as BooksVO);
                  }}
                  onSaveToDraftAndNotClose={onSaveToDraftAndNotClose}
                />
              ) : null}
              <SaleInfo
                type={type}
                distributionType={distributionType}
                specificationDetailsRef={specificationDetailsRef}
                editableTableRef={saleInfoEditableTableRef}
              />
              <ImgInfo type={type} />
            </Flex>
          </Form>
        </Flex>
      </Flex>
      <Modal
        type="view"
        title="提示"
        cancelText="返回修改"
        okText="确定"
        size="l"
        open={changeModalVisible}
        onOk={() => {
          setChangeModalVisible(false);
          onSave(syncNewToPlatform);
        }}
        onCancel={() => setChangeModalVisible(false)}
      >
        <ChangeConfirmContent
          changes={specChanges}
          matchItemSkuNoList={matchItemSkuNoList}
          syncNewToPlatform={syncNewToPlatform}
          setSyncNewToPlatform={setSyncNewToPlatform}
        />
      </Modal>

      <Modal
        title="提示"
        open={showFailedModal}
        closeIcon={false}
        destroyOnClose
        type="view"
        footer={() => {
          return (
            <Button
              type="primary"
              onClick={() => {
                onSaveSuccess(savedParams?.isbn || '', savedParams.draft);
              }}
            >
              确定
            </Button>
          );
        }}
      >
        <Typography.Text>以下数据删除失败，具体明细如下</Typography.Text>
        <Table
          className="mt-[10px]"
          rowKey="id"
          id="id"
          columns={[
            { title: '规格编码', key: 'goodsSkuNo' },
            { title: '规格名称', key: 'goodsSkuName' },
            { title: '失败原因', key: 'failedReason' },
          ]}
          dataSource={failedList}
          pagination={false}
        />
      </Modal>

      <Flex justify="end" gap="small" className={styles.bottomContainer}>
        {isViewOnly ? (
          <Button
            size="large"
            onClick={() => {
              closeActiveTab();
            }}
          >
            关闭
          </Button>
        ) : (
          <Condition visible>
            <Button size="large" onClick={onCancel}>
              关闭
            </Button>
            <Condition visible={isAdd || (isEdit && isDraft)}>
              <Button
                size="large"
                loading={saveBtnLoading}
                onClick={onSaveToDraft}
              >
                保存成草稿
              </Button>
            </Condition>
            <Condition visible={!isView}>
              <Button
                size="large"
                type="primary"
                loading={saveBtnLoading}
                onClick={handleClickSave}
              >
                保存
              </Button>
            </Condition>
          </Condition>
        )}
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  rootContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  container: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  formContainer: css`
    overflow: auto;
    width: 100%;
    padding-right: ${token.paddingXS}px;
  `,
  bottomContainer: css`
    padding: ${token.paddingSM}px;
    background-color: ${token.colorWhite};
    border-top: 1px solid ${token.colorBorder};
    .ant-btn {
      font-size: ${token.fontSizeLG}px;
    }
  `,
}));
