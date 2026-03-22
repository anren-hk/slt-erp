import {
  AddGoodsSkuModal,
  GoodsSkuDistributionType,
  ShopAuthStatus,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  DownOutlined,
  Dropdown,
  Flex,
  Form,
  GoodsImage,
  Image,
  Modal,
  msgError,
  msgSuccess,
  msgWarn,
  Select,
  TableOperationGroup,
  Tag,
  ExclamationCircleOutlined,
  type TableColumnType,
  Alert,
  Tooltip,
  QuestionCircleOutlined,
  TypographyV2,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { enumTransformArray, type CommonRecord } from '@slt/base-utils';
import {
  batchOperationConfirm,
  BizTable,
  ExportBusinessType,
  GoodsCodeWithTag,
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicItemBatchDelete,
  basicItemMatchingBatchBind,
  basicItemMatchingBatchUnbinding,
  basicItemMatchingPageQueryApi,
  basicQueryShopList,
  type BasicItemMatchingDTO,
} from '@slt/services';
import { EnableGoodsEnum, SystemLogType } from '@slt/utils';
import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { CorrespondingRuleConfiguration } from './components/CorrespondingRuleConfiguration';
import { DownloadStoreGoods } from './components/DownloadStoreGoods';
import { ListingAndOffGoods } from './components/ListingAndOffGoods';
import {
  DeleteFlag,
  itemSaleStatusOptions,
  MatchingStatus,
  matchingStatusOptions,
  matchStyleOptions,
} from './enum';
import useStyles from './styles';
import CorrespondingStateTipsModal from './components/CorrespondingStateTipsModal';
import BatchGenLocalGoods from './components/BatchGenLocalGoods';
import GenLocalGoodSetting, {
  type GenLocalGoodSettingRef,
} from './components/GenLocalGoodSetting';
import { useTabSearch } from '@/store/system';
import { authIdsMap } from '@/constants/authIds';
import ModifyStoreSpecificationCode from './components/ModifyStoreSpecificationCode';

interface QueryParams {
  shopId?: string;
  batchInput?: string[] | string;
  platformSkuName?: string;
  matchingStatus?: number;
  platformItemNoList?: string[] | string;
  platformItemName?: string;
  platformItemIdList?: string[] | string;
  platformSkuIdList?: string[] | string;
  goodsNoList?: string[] | string;
  goodsName?: string;
  goodsSkuNoList?: string[] | string;
  goodsSkuName?: string;
  matchStyle?: number;
  deleteFlagList?: number[];
}

const downloadTooltip = (
  <>
    店铺商品下载后，系统会通过店铺规格编码，与系统内商品（含商品信息、自有组合、分销组合、分销商品）自动匹配并建立对应关系，具体规则如下：
    <br />
    1.优先匹配商品信息规格编码和自有组合商品编码，匹配成功则自动对应；
    <br />
    2.若未匹配到，继续匹配分销商品规格编码和分销组合商品编码：
    <br />
    ——匹配到一个时，自动对应；
    <br />
    ——匹配到多个时，需手动对应：点击【未对应】，系统会列出所有匹配结果，可快速完成对应；
    <br />
    3.若未匹配到任何系统商品，该店铺商品处于“未对应”状态，需手动绑定系统商品或生成本地商品。
  </>
);

const generateLocalTooltip = (
  <>
    下载商品时，若店铺规格编码在系统商品（含商品信息、自有组合、分销组合、分销商品）中不存在，系统会自动生成本地商品并建立对应关系；若编码已存在，则不重复生成。
  </>
);

enum BindType {
  /** 覆盖更新 */
  Coverage = 1,
  /** 跳过 */
  Skip = 2,
}

export default function StoreGoods() {
  const tableRef = useRef<BizTableRef<BasicItemMatchingDTO>>(null);
  const { styles } = useStyles();
  const genLocalGoodSettingRef = useRef<GenLocalGoodSettingRef>(null);
  const { openTab } = useOpenTab();
  const { tabSearch, clear } = useTabSearch();
  const [form] = Form.useForm<QueryParams>();
  const { hasAuth: hasManualDownloadBtn } = useAuthProps({
    authId: authIdsMap.shopGoodsManagement.manualDownload,
  });

  // 展开/收起状态管理
  const [isRuleExpanded, setIsRuleExpanded] = useState(true);

  // 从本地存储读取展开状态
  useEffect(() => {
    const savedState = localStorage.getItem('storeGoods_ruleExpanded');
    if (savedState !== null) {
      setIsRuleExpanded(JSON.parse(savedState));
    }
  }, []);

  useEffect(() => {
    if (tabSearch) {
      if (tabSearch.openGenLocalGoodSetting) {
        genLocalGoodSettingRef.current?.showModal();
      }

      form.setFieldsValue(tabSearch);
      tableRef.current?.reload();
      clear();
    }
  }, [tabSearch, form, clear, tableRef]);

  // 切换展开/收起状态并保存到本地存储
  const toggleRuleExpanded = useCallback(() => {
    const newState = !isRuleExpanded;
    setIsRuleExpanded(newState);
    localStorage.setItem('storeGoods_ruleExpanded', JSON.stringify(newState));
  }, [isRuleExpanded]);

  const { mutate: batchBind } = useMutation(basicItemMatchingBatchBind);
  const { mutate: batchUnbind } = useMutation(basicItemMatchingBatchUnbinding);
  const { mutate: batchDelete } = useMutation(basicItemBatchDelete);

  const runBatchBind = useCallback(
    async (
      platformItemSkuInfoList: Array<{
        platformSkuId: string;
        shopId: string;
      }>,
      goodsSkuId: string,
      bindType: number,
    ) => {
      const { success, data: resData } = await batchBind({
        platformItemSkuInfoList,
        goodsSkuId,
        bindType,
      });

      if (success && resData) {
        msgSuccess('绑定成功');
        tableRef.current?.reload();
      }
    },
    [batchBind],
  );

  const handleBatchBind = useCallback(
    ({ id }: CommonRecord) => {
      const selectedRows = tableRef.current?.getSelectedRows();

      const list =
        selectedRows?.selectedRows.map((item) => ({
          platformSkuId: item.platformSkuId,
          shopId: item.shopId,
        })) ?? [];

      const isAllBind = selectedRows?.selectedRows.every(
        (item) => item.matchingStatus === MatchingStatus.Matched,
      );

      if (isAllBind) {
        // 所有的数据均已绑定
        Modal.confirm({
          title: '温馨提示',
          content: '当前勾选的数据中，均和系统商品存在对应关系，确定重新绑定?',
          onOk: () => {
            void runBatchBind(list, id, BindType.Coverage);
          },
        });

        return;
      }

      const isExistBind = selectedRows?.selectedRows.some(
        (item) => item.matchingStatus === MatchingStatus.Matched,
      );

      if (isExistBind) {
        // 存在绑定数据
        Modal.confirm({
          title: '温馨提示',
          content:
            '当前勾选的数据中，有部分和系统商品存在对应关系，可以选择覆盖更新或跳过已有绑定关系的商品。',
          okText: '跳过有绑定关系的商品',
          cancelText: '覆盖更新',
          onOk: () => {
            void runBatchBind(list, id, BindType.Skip);
          },
          onCancel: () => {
            void runBatchBind(list, id, BindType.Coverage);
          },
        });

        return;
      }

      void runBatchBind(list, id, BindType.Skip);
    },
    [runBatchBind],
  );

  const handleBind = useCallback(
    (
      { id }: CommonRecord,
      data: {
        platformSkuId: string;
        shopId: string;
      },
    ) => {
      void runBatchBind([data], id, BindType.Skip);
    },
    [runBatchBind],
  );

  const runBatchUnBind = useCallback(
    (
      data: Array<{
        platformSkuId: string;
        shopId: string;
      }>,
    ) => {
      Modal.confirm({
        title: '提示',
        content: '是否确认解绑所选数据',
        onOk: async () => {
          const { success, data: resData } = await batchUnbind({
            platformItemSkuInfoList: data,
          });

          if (success && resData) {
            msgSuccess('解绑成功');
            tableRef.current?.reload();
          }
        },
      });
    },
    [batchUnbind],
  );

  const handleUnbind = useCallback(
    (data: { platformSkuId: string; shopId: string }) => {
      runBatchUnBind([data]);
    },
    [runBatchUnBind],
  );

  const handleBatchUnbind = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows();

    const data =
      selectedRows?.selectedRows.map((item) => ({
        platformSkuId: item.platformSkuId,
        shopId: item.shopId,
      })) ?? [];

    runBatchUnBind(data);
  }, [runBatchUnBind]);

  const handleDelete = useCallback(
    (
      params:
        | { isBatch: true }
        | { isBatch: false; record: BasicItemMatchingDTO },
    ) => {
      Modal.confirm({
        title: '提示',
        content: '确认删除所选店铺规格吗？',
        onOk: async () => {
          const deletePlatformSkuInfoList = params.isBatch
            ? (tableRef.current
                ?.getSelectedRows()
                ?.selectedRows.map((item) => ({
                  shopId: item.shopId,
                  platformSkuId: item.platformSkuId,
                })) ?? [])
            : [
                {
                  shopId: params.record.shopId,
                  platformSkuId: params.record.platformSkuId,
                },
              ];

          const res = await batchDelete({
            deletePlatformSkuInfoList,
          });

          if (res.success) {
            if (params.isBatch) {
              batchOperationConfirm({
                response: res,
                tableId: '1743478803',
                reload: () => tableRef.current?.reload(),
              });
            } else {
              if (res.data?.allSuccess) {
                msgSuccess('删除成功');
                tableRef.current?.reload();
              } else {
                msgError(res.data?.failList?.[0]?.errorMsg ?? '删除失败');
              }
            }
          }
        },
      });
    },
    [batchDelete],
  );

  const handleIsSelectedRows = useCallback((cb: () => void) => {
    const selectedRows = tableRef.current?.getSelectedRows();

    if (!selectedRows?.selectedRows.length) {
      msgWarn('请先勾选数据');
      return;
    }

    cb();
  }, []);

  const queryColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'shopSelect',
        key: 'shopId',
        formItemProps: {
          label: '店铺名称',
          name: 'shopId',
        },
        fieldProps: {
          fieldNames: {
            searchKey: 'shopName',
            currentPage: 'page',
          },
          params: {
            shopTypes: [1, 3],
            extStatuses: [ShopAuthStatus.Authorized, ShopAuthStatus.Expired],
          },
          request: basicQueryShopList,
          customizeOptions: (
            data: { platformLogoUrl: string; id: string; shopName: string }[],
          ) => {
            return data.map((item) => {
              return (
                <Select.Option {...item} value={item.id} key={item.id}>
                  <Flex gap={4} align="center">
                    <Flex className="flex-none">
                      <Image
                        src={item.platformLogoUrl}
                        className="flex rounded-full object-cover"
                        width={16}
                        height={16}
                        preview={false}
                      />
                    </Flex>
                    <Typography.Text ellipsis>{item.shopName}</Typography.Text>
                  </Flex>
                </Select.Option>
              );
            });
          },
        },
      },
      {
        type: 'batchInput',
        key: 'platformSkuNoList',
        formItemProps: {
          label: '店铺规格编码',
          name: 'platformSkuNoList',
        },
      },
      {
        type: 'input',
        key: 'platformSkuName',
        formItemProps: {
          label: '店铺规格名称',
          name: 'platformSkuName',
        },
      },
      {
        type: 'select',
        key: 'matchingStatus',
        formItemProps: {
          label: '对应状态',
          name: 'matchingStatus',
        },
        fieldProps: {
          options: matchingStatusOptions,
        },
      },
      {
        type: 'batchInput',
        key: 'platformItemNoList',
        formItemProps: {
          label: '店铺商品编码',
          name: 'platformItemNoList',
        },
      },
      {
        type: 'input',
        key: 'platformItemName',
        formItemProps: {
          label: '店铺商品名称',
          name: 'platformItemName',
        },
      },
      {
        type: 'batchInput',
        key: 'platformItemIdList',
        formItemProps: {
          label: '店铺商品ID',
          name: 'platformItemIdList',
        },
      },
      {
        type: 'batchInput',
        key: 'platformSkuIdList',
        formItemProps: {
          label: '店铺规格ID',
          name: 'platformSkuIdList',
        },
      },
      {
        type: 'batchInput',
        key: 'goodsNoList',
        formItemProps: {
          label: '本地商品编码',
          name: 'goodsNoList',
        },
      },
      {
        type: 'input',
        key: 'goodsName',
        formItemProps: {
          label: '本地商品名称',
          name: 'goodsName',
        },
      },
      {
        type: 'batchInput',
        key: 'goodsSkuNoList',
        formItemProps: {
          label: '本地规格编码',
          name: 'goodsSkuNoList',
        },
      },
      {
        type: 'input',
        key: 'goodsSkuName',
        formItemProps: {
          label: '本地规格名称',
          name: 'goodsSkuName',
        },
      },
      {
        type: 'select',
        key: 'matchStyle',
        formItemProps: {
          label: '对应方式',
          name: 'matchStyle',
        },
        fieldProps: {
          options: matchStyleOptions,
        },
      },
      {
        type: 'select',
        key: 'itemSaleStatus',
        formItemProps: {
          label: '状态',
          name: 'itemSaleStatus',
        },
        fieldProps: {
          options: itemSaleStatusOptions,
        },
      },
      {
        type: 'select',
        key: 'deleteFlagList',
        formItemProps: {
          label: '平台删除状态',
          name: 'deleteFlagList',
        },
        fieldProps: {
          mode: 'multiple',
          options: enumTransformArray(DeleteFlag),
        },
      },
    ],
    [],
  );

  const tableColumns: TableColumnType<BasicItemMatchingDTO>[] = useMemo(
    () => [
      {
        title: '图片',
        key: 'platformItemImage',
        render: (img?: string) => {
          if (!img) {
            return null;
          }

          return <GoodsImage src={img} size="small" />;
        },
      },
      {
        title: '店铺名称',
        key: 'siteShopName',
        sort: true,
        render: (text: string, record) => {
          const { platformLogoUrl } = record;

          if (!platformLogoUrl) {
            return text;
          }

          return (
            <Flex gap={4} align="center">
              <Flex className="flex-none">
                <Image
                  src={platformLogoUrl}
                  width={18}
                  height={18}
                  className="flex rounded-full object-cover"
                  preview={false}
                />
              </Flex>
              <TypographyV2.Text ellipsis className="flex-1" title={text}>
                {text}
              </TypographyV2.Text>
            </Flex>
          );
        },
      },
      {
        title: '店铺商品ID',
        key: 'platformItemId',
        batchCopy: true,
        sort: true,
        render: (text: string) => {
          return text ? (
            <TypographyV2.Text copyable>{text}</TypographyV2.Text>
          ) : null;
        },
      },
      {
        title: '店铺商品编码',
        key: 'platformItemNo',
        batchCopy: true,
        width: 140,
        sort: true,
        render: (text: string) => {
          return text ? (
            <TypographyV2.Text copyable>{text}</TypographyV2.Text>
          ) : null;
        },
      },
      {
        title: '店铺商品名称',
        key: 'platformItemName',
        sort: true,
      },
      {
        title: '店铺规格ID',
        key: 'platformSkuId',
        batchCopy: true,
        sort: true,
        render: (text: string) => {
          return text ? (
            <TypographyV2.Text copyable>{text}</TypographyV2.Text>
          ) : null;
        },
      },
      {
        title: '店铺规格编码',
        key: 'platformSkuNo',
        batchCopy: true,
        sort: true,
        render: (text: string, record) => {
          if (record.deleteFlag === DeleteFlag.已删除) {
            if (text) {
              return (
                <Flex title={text} className="w-full">
                  <Tag color="red">平台已删</Tag>
                  <TypographyV2.Text
                    className="w-0 flex-1"
                    copyable
                    title={text}
                  >
                    {text}
                  </TypographyV2.Text>
                </Flex>
              );
            }

            return <Tag color="red">平台已删</Tag>;
          }

          return (
            <TypographyV2.Text
              className=""
              copyable={Boolean(text)}
              title={text}
            >
              {text ? text : '-'}
            </TypographyV2.Text>
          );
        },
      },
      {
        title: '店铺规格名称',
        key: 'platformSkuName',
        sort: true,
      },
      {
        title: '店铺商品标签',
        key: 'platformSkuName',
        sort: true,
        render: (_, record) =>
          record.tagList?.map((tag) => tag.tagName).join(','),
      },
      {
        title: '状态',
        key: 'platformStateDesc',
        sort: true,
        render: (_, record) => {
          const currentStatus = itemSaleStatusOptions.find(
            (item) => item.value === record.platformState,
          );
          return currentStatus?.label;
        },
      },
      {
        title: '对应方式',
        key: 'matchingTypeDesc',
        sort: true,
        render: (_, record) => {
          const currentStatus = matchStyleOptions.find(
            (item) => item.value === record.matchingType,
          );
          return currentStatus?.label;
        },
      },
      {
        title: '对应状态',
        key: 'matchingStatus',
        sort: true,
        exportKey: 'matchingStatusDesc',
        render: (_, record) => {
          const currentStatus = matchingStatusOptions.find(
            (item) => item.value === record.matchingStatus,
          );
          /**
           * multiSkuMatched 匹配到多个规格 0-否 1-是
           */
          if (
            currentStatus?.type === 'success' ||
            record?.multiSkuMatched === 0
          ) {
            return (
              <Tag className="rounded-sm" color={currentStatus?.type}>
                {currentStatus?.label}
              </Tag>
            );
          } else {
            return (
              <CorrespondingStateTipsModal tableRef={tableRef}>
                {(onClick) => {
                  return (
                    <Tag
                      className="cursor-pointer rounded-sm"
                      onClick={() =>
                        onClick(
                          record?.platformSkuId,
                          record?.shopId,
                          record?.platformSkuNo || '',
                        )
                      }
                      color={currentStatus?.type}
                    >
                      <Flex gap={3}>
                        <ExclamationCircleOutlined />
                        {currentStatus?.label}
                      </Flex>
                    </Tag>
                  );
                }}
              </CorrespondingStateTipsModal>
            );
          }
        },
      },
      {
        title: '本地商品图片',
        key: 'goodsSkuImage',
        render: (img?: string) => {
          if (!img) {
            return null;
          }

          return <GoodsImage src={img} size="small" />;
        },
      },
      {
        title: '本地商品编码',
        key: 'goodsItemNo',
        batchCopy: true,
        sort: true,
        render: (text: string, record) => {
          return (
            <GoodsCodeWithTag
              text={text}
              textProps={{ copyable: true }}
              distributionType={record.distributionType}
              combineType={record.itemType}
            />
          );
        },
      },
      {
        title: '本地商品名称',
        key: 'goodsItemName',
        sort: true,
      },
      {
        title: '本地规格编码',
        key: 'goodsSkuNo',
        batchCopy: true,
        sort: true,
        render: (text: string) => {
          return text ? (
            <TypographyV2.Text copyable>{text}</TypographyV2.Text>
          ) : null;
        },
      },
      {
        title: '本地规格名称',
        key: 'goodsSkuName',
        sort: true,
      },
      {
        title: '店铺商品创建时间',
        key: 'platformSkuGmtCreate',
        sort: true,
      },
      {
        title: '店铺商品修改时间',
        key: 'platformSkuGmtModified',
        sort: true,
      },
      {
        title: '下载时间',
        key: 'platformSkuDownGmtCreate',
        sort: true,
      },
      {
        title: '更新下载时间',
        key: 'platformSkuDownGmtModified',
        sort: true,
      },
      {
        title: '操作',
        key: 'action',
        fixed: 'right',
        width: 140,
        needExport: false,
        render: (_: any, record) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <AddGoodsSkuModal
                      title="商品选择"
                      tableId="1731480716221"
                      selectionType="radio"
                      distributionTypes={[
                        GoodsSkuDistributionType.商品,
                        GoodsSkuDistributionType.组合,
                        GoodsSkuDistributionType.分销,
                        GoodsSkuDistributionType.分销组合,
                      ]}
                      extraParams={{
                        enable: EnableGoodsEnum.启用,
                      }}
                      trigger={(onClick) => (
                        <TypographyV2.Link onClick={onClick} authId="91">
                          绑定
                        </TypographyV2.Link>
                      )}
                      onOk={(data) => {
                        const [item] = data;

                        handleBind(item, {
                          platformSkuId: record.platformSkuId,
                          shopId: record.shopId,
                        });
                      }}
                    />
                  ),
                  key: 'bind',
                  authId: '91',
                  show: record.matchingStatus !== MatchingStatus.Matched,
                },
                {
                  label: (
                    <TypographyV2.Link
                      authId="92"
                      onClick={() =>
                        handleUnbind({
                          platformSkuId: record.platformSkuId,
                          shopId: record.shopId,
                        })
                      }
                    >
                      解绑
                    </TypographyV2.Link>
                  ),
                  key: 'unbind',
                  authId: '92',
                  show: record.matchingStatus === MatchingStatus.Matched,
                },
                {
                  label: (
                    <TypographyV2.Link
                      onClick={() => handleDelete({ isBatch: false, record })}
                    >
                      删除
                    </TypographyV2.Link>
                  ),
                  key: 'delete',
                  authId: '2111',
                  show: true,
                },
                {
                  label: (
                    <OperationLogModal
                      operateModule={routerMap.storeGoods.name}
                      searchSource={SystemLogType.ERP}
                      id={record.platformSkuId}
                      tableId="1736304406"
                    />
                  ),
                  key: 'log',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ],
    [handleBind, handleDelete, handleUnbind],
  );

  const toolbar = useMemo(
    () => ({
      left: (
        <Flex gap={8}>
          <Dropdown.Button
            type="primary"
            placement="bottom"
            className={`${styles.dropdownBtn}`}
            menu={{
              items: [
                {
                  label: (
                    <DownloadStoreGoods
                      tableRef={tableRef}
                      title="下载并生成本地商品"
                      generateLocalItem={1}
                      trigger={
                        <Typography.Text
                          authId={
                            authIdsMap.shopGoodsManagement.downloadStoreGoods
                          }
                          className={`${hasManualDownloadBtn ? 'text-[#000000]' : 'text-white'}`}
                        >
                          下载并生成本地商品
                          <Tooltip title={generateLocalTooltip}>
                            <QuestionCircleOutlined className="ml-xxs" />
                          </Tooltip>
                        </Typography.Text>
                      }
                    />
                  ),
                  key: 'batchDown',
                  authId: authIdsMap.shopGoodsManagement.downloadStoreGoods,
                },
              ],
            }}
            icon={<DownOutlined />}
            buttonAuthId={authIdsMap.shopGoodsManagement.manualDownload}
          >
            <DownloadStoreGoods
              tableRef={tableRef}
              generateLocalItem={0}
              trigger={
                <Typography.Text
                  className="px-[15px] text-white"
                  authId={{
                    authId: authIdsMap.shopGoodsManagement.manualDownload,
                    authType: 'disabled',
                    tip: '无该按钮权限，请联系管理员开通',
                  }}
                >
                  手工下载
                  <Tooltip title={downloadTooltip}>
                    <QuestionCircleOutlined className="ml-xxs" />
                  </Tooltip>
                </Typography.Text>
              }
            />
          </Dropdown.Button>

          <Dropdown.Button
            className={`${styles.dropdownBtn}`}
            menu={{
              items: [
                {
                  label: (
                    <GenLocalGoodSetting
                      ref={genLocalGoodSettingRef}
                      trigger={
                        <Button
                          type="text"
                          authId={
                            authIdsMap.shopGoodsManagement.genLocalGoodsSetting
                          }
                        >
                          生成本地商品设置
                        </Button>
                      }
                      tableRef={tableRef}
                    />
                  ),
                  key: 'batchDown',
                  authId: authIdsMap.shopGoodsManagement.genLocalGoodsSetting,
                },
              ],
            }}
            icon={<DownOutlined />}
            buttonAuthId={authIdsMap.shopGoodsManagement.batchGenLocalGoods}
          >
            <BatchGenLocalGoods
              wrapClassName="px-[15px]"
              tableRef={tableRef}
              tableColumns={tableColumns}
            />
          </Dropdown.Button>

          <Dropdown.Button
            overlayClassName={styles.dropdown}
            menu={{
              items: [
                {
                  label: (
                    <ListingAndOffGoods type="offSale" tableRef={tableRef}>
                      {(onClick) => (
                        <Typography.Text authId="89" onClick={onClick}>
                          批量下架
                        </Typography.Text>
                      )}
                    </ListingAndOffGoods>
                  ),
                  key: 'batchDown',
                  authId: '89',
                },
                {
                  label: (
                    <Typography.Text
                      authId="951"
                      onClick={() => {
                        openTab(routerMap.productListingMgmt.route, {
                          search: {
                            activeTab: 'storeProductListingRecords',
                          },
                        });
                      }}
                    >
                      上/下架记录
                    </Typography.Text>
                  ),
                  key: 'listingRecords',
                  authId: '951',
                },
              ],
            }}
            icon={<DownOutlined />}
            buttonAuthId="88"
          >
            <ListingAndOffGoods type="listing" tableRef={tableRef}>
              {(onClick) => (
                <Typography.Text authId="88" onClick={onClick}>
                  批量上架
                </Typography.Text>
              )}
            </ListingAndOffGoods>
          </Dropdown.Button>
          <Dropdown
            overlayClassName={styles.dropdown}
            menu={{
              items: [
                {
                  label: <ModifyStoreSpecificationCode tableRef={tableRef} />,
                  key: 'modify',
                  authId:
                    authIdsMap.shopGoodsManagement.modifyStoreSpecificationCode,
                },
                {
                  label: (
                    <AddGoodsSkuModal
                      title="商品选择"
                      tableId="1731480716221"
                      selectionType="radio"
                      distributionTypes={[
                        GoodsSkuDistributionType.商品,
                        GoodsSkuDistributionType.组合,
                        GoodsSkuDistributionType.分销,
                        GoodsSkuDistributionType.分销组合,
                      ]}
                      trigger={(onClick) => (
                        <Typography.Link
                          onClick={() => handleIsSelectedRows(onClick)}
                        >
                          绑定
                        </Typography.Link>
                      )}
                      onOk={(data) => {
                        const [item] = data;

                        handleBatchBind(item);
                      }}
                    />
                  ),
                  key: 'bind',
                  authId: '91',
                },
                {
                  label: (
                    <Typography.Text
                      onClick={() => handleIsSelectedRows(handleBatchUnbind)}
                    >
                      解绑
                    </Typography.Text>
                  ),
                  key: 'unbind',
                  authId: '92',
                },
                {
                  label: (
                    <Typography.Text
                      onClick={() =>
                        handleIsSelectedRows(() =>
                          handleDelete({ isBatch: true }),
                        )
                      }
                    >
                      删除
                    </Typography.Text>
                  ),
                  key: 'delete',
                  authId: '2111',
                },
              ],
            }}
          >
            <Button icon={<DownOutlined />} iconPosition="end">
              批量操作
            </Button>
          </Dropdown>

          <CorrespondingRuleConfiguration
            tableRef={tableRef}
            trigger={<Button authId="93">对应规则配置</Button>}
          />
        </Flex>
      ),
    }),
    [
      styles.dropdown,
      openTab,
      handleIsSelectedRows,
      handleBatchBind,
      handleBatchUnbind,
      handleDelete,
      tableColumns,
    ],
  );

  const getExportParams = useCallback(() => {
    const params = {
      queryCondition: {
        ...(form.getFieldsValue(true) as QueryParams),
      },
    };
    return params;
  }, [form]);

  return (
    <Flex vertical className="h-full overflow-x-hidden">
      <Alert
        type="info"
        className="m-xs"
        message={
          <Flex vertical>
            <Flex justify="space-between" align="center">
              <div>
                1、目前系统支持按【店铺规格编码自动对应】和【手工对应】两种来建立线上商品规格与本地商品规格的关系，默认按规格编码自动对应，可手工修改对应规则
                <CorrespondingRuleConfiguration
                  tableRef={tableRef}
                  trigger={
                    <Typography.Link className="!pl-sm" authId="93">
                      修改对应规则
                    </Typography.Link>
                  }
                />
              </div>
              <Typography.Link
                onClick={toggleRuleExpanded}
                className="flex-shrink-0"
              >
                {isRuleExpanded ? '收起说明' : '展开说明'}
                <DownOutlined
                  className={`ml-[4px] transition-transform duration-200 ${
                    isRuleExpanded ? 'rotate-180' : ''
                  }`}
                />
              </Typography.Link>
            </Flex>
            {isRuleExpanded ? (
              <>
                <div>
                  2、当对应规则=按【店铺规格编码自动对应】时，系统会自动将线上【规格编码】与本地【规格编码】相同的商品建立对应（即映射）关系，后续订单发货按该关系扣减库存
                  <br />
                  <Typography.Text type="danger" className="pl-md">
                    注：线上规格编码变更、本地商品规格编码变更时，会自动解绑对应关系，按新的规格编码重新执行对应逻辑
                  </Typography.Text>
                </div>
                <div>
                  3、当对应规则=【手工对应】时，需用户自己去手工绑定商品建立对应（即映射）关系，不会根据规格编码自动对应，后续订单发货按该关系扣减库存
                  <br />
                  <Typography.Text type="danger" className="pl-md">
                    注：线上规格编码变更时，会自动解绑对应关系；本地商品规格编码变更，不会自动解绑
                  </Typography.Text>
                </div>
              </>
            ) : null}
          </Flex>
        }
      />
      <BizTable<BasicItemMatchingDTO, QueryParams>
        search={{
          searchColumns: queryColumns,
          form,
          enableQuerySettings: true,
        }}
        exportConfig={{
          businessType: ExportBusinessType['店铺商品管理导出'],
          authId: '2182',
          getParams: getExportParams,
        }}
        requestConfig={{
          api: () => ({
            url: basicItemMatchingPageQueryApi,
          }),
        }}
        toolbar={toolbar}
        table={{
          id: '1731293625674',
          columns: tableColumns,
          tableRef,
          wrapperClassName: 'px-sm',
          rowKey: 'onlyId',
          rowSelection: {
            type: 'checkbox',
          },
          batchCopyTooltip: '批量复制当前页数据',
        }}
      />
    </Flex>
  );
}
