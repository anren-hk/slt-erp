import BatchImportImgModal from '@/pages/goodsInfo/goodsInfoList/BatchImportImgModal';
import { routerMap } from '@/router/routerMap';
import type { DropdownMenuProps } from '@slt/base-ui';
import {
  Button,
  DownOutlined,
  Dropdown,
  msgInfo,
  Popover,
  Typography,
  UpOutlined,
} from '@slt/base-ui';
import { BatchDropdown } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionBatchEnable,
  basicDistributionBatchRemove,
  basicDistributionBatchStop,
  basicDistributionImport,
  basicDistributionBatchModifyGoodsName,
  type BasicDistributionBatchModifyGoodsNameParams,
  PlatformRolloutWayEnum,
} from '@slt/services';
import {
  DistributionOperationType,
  GoodsInfoSyncConfigType,
  PlatformTypeEnum,
  windowOpen,
} from '@slt/utils';
import { useCallback, useMemo, useState } from 'react';
import { AddStoreMethod } from '../components/AddStoreMethod';
import { CancelRelatedPackage } from '../components/CancelRelatedPackage';
import { CommodityPrice } from '../components/CommodityPrice';
import { DeliverySettings } from '../components/DeliverySettings';
import { EditPrice } from '../components/EditPrice';
import { LevelDistributionPrice } from '../components/LevelDistributionPrice';
import { OfflineGoodsModal } from '../components/OfflineGoodsModal';
import { OnlineGoodsModal } from '../components/OnlineGoodsModal';
import { RelatedPackage } from '../components/RelatedPackage';
import { SettingBanPlatform } from '../components/SettingBanPlatform';
import { SettingFareTemplate } from '../components/SettingFareTemplate';
import { SettingSelectionRules } from '../components/SettingSelectionRules';
import { SettingVisibleRules } from '../components/SettingVisibleRules';
import { BatchSyncFieldsInfoModal } from '../components/batchSyncFieldsInfoModal/BatchSyncFieldsInfoModal';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import useStyles from '../styles';
import type { GoodsStoreInfoType } from '../type';
import { getAddGoodsNameFixConfigs } from '../utils/formConfig';
import { AddGoodsPrefixOrSuffixModal } from '@/components/biz/addGoodsPrefixOrSuffixModal/AddGoodsPrefixOrSuffixModal';
import { BatchProductSSelection } from '../components/batchProductSSelection/BatchProductSSelection';
import type { CommonRecord } from '@slt/base-utils';
import { authIdsMap } from '@/constants/authIds';
import GenerateStockMaterial from '../components/generateStockMaterial/GenerateStockMaterial';
import { UpdateDistributionImage } from '@/components/biz/platformRollout/updateDistributionImage';
import ImportGoodsButton from '../components/ImportGoodsButton';

export const useToolbar = (props: { type: GoodsStoreInfoType }) => {
  const { type } = props;

  const { styles } = useStyles();

  const [addOpen, setAddOpen] = useState(false);

  const { getContainer, tableRef, platformRolloutRef, searchParamsRef } =
    useGoodsStoreInfoContext();

  const handleTransformData = useCallback(
    (data: BasicDistributionBatchModifyGoodsNameParams) => {
      const selectedRows =
        tableRef.current?.getSelectedRows().selectedRows || [];
      if (!selectedRows || selectedRows.length === 0) {
        return;
      }

      const spuIdList = selectedRows
        .map((item: CommonRecord) => item.id as string)
        .filter((item) => item !== undefined);
      return {
        ...data,
        spuIdList,
      };
    },
    [tableRef],
  );

  const operationItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'editBasicPrice',
        label: (
          <EditPrice authId="77" title="基础分销价" basePrice={1} type={type} />
        ),
        authId: '77',
      },
      {
        key: 'editLevelPrice',
        label: <LevelDistributionPrice authId="77" type={type} />,
        authId: '77',
      },
      {
        key: 'editStandardPrice',
        label: (
          <EditPrice authId="77" title="标准售价" basePrice={4} type={type} />
        ),
        authId: '77',
      },
      {
        key: 'editLowestPrice',
        label: (
          <EditPrice authId="77" title="最低售价" basePrice={3} type={type} />
        ),
        authId: '77',
      },
      {
        key: 'batchImportImg',
        label: (
          <BatchImportImgModal
            authId="77"
            pageType="distributionGoods"
            importApi={basicDistributionImport}
          />
        ),
        authId: '77',
      },
      ...(type === 'material'
        ? [
            {
              key: 'batchProductSelection',
              label: <BatchProductSSelection tableRef={tableRef} />,
              authId: '77',
            },
          ]
        : []),
      {
        key: 'addGoodsFix',
        label: (
          <AddGoodsPrefixOrSuffixModal
            triggerText="添加资料名称前后缀"
            formItemList={getAddGoodsNameFixConfigs()}
            tableRef={tableRef}
            request={basicDistributionBatchModifyGoodsName}
            transformData={handleTransformData}
            initialValues={{ modifyType: 1 }}
          />
        ),
        authId: '77',
      },
      {
        key: 'syncGoodsInfo',
        label: (
          <BatchSyncFieldsInfoModal
            tableRef={tableRef}
            goodsIdKey="goodsId"
            goodsSkuNoKey="skuCode"
          />
        ),
        authId: '77',
      },
      {
        key: 'syncStoreInfo',
        label: (
          <BatchSyncFieldsInfoModal
            syncType={GoodsInfoSyncConfigType['平台铺货资料']}
            tableRef={tableRef}
            goodsSkuNoKey="skuCode"
          />
        ),
        authId: '77',
      },
    ];
  }, [tableRef, type, handleTransformData]);

  const distributesSettingItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'deliverySettings',
        label: <DeliverySettings authId="84" />,
        authId: '84',
      },
      {
        key: 'commodityPrice',
        label: (
          <CommodityPrice tableRef={tableRef} authId="712" type="material" />
        ),
        authId: '712',
      },
      {
        key: 'settingBanPlatform',
        label: <SettingBanPlatform authId="709" />,
        authId: '709',
      },
      {
        key: 'settingVisibleRules',
        label: <SettingVisibleRules authId="707" />,
        authId: '707',
      },
      {
        key: 'settingSelectionRules',
        label: <SettingSelectionRules authId="708" />,
        authId: '708',
      },
      {
        key: 'settingFareTemplate',
        label: <SettingFareTemplate authId="710" />,
        authId: '710',
      },
    ];
  }, [tableRef]);

  const generateStockMaterialItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'tb',
        label: (
          <GenerateStockMaterial
            tableRef={tableRef}
            linkText="淘宝"
            platformType={PlatformTypeEnum['淘宝']}
          />
        ),
      },
      {
        key: 'jd',
        label: (
          <GenerateStockMaterial
            tableRef={tableRef}
            linkText="京东"
            platformType={PlatformTypeEnum['京东']}
          />
        ),
      },
      {
        key: 'pdd',
        label: (
          <GenerateStockMaterial
            tableRef={tableRef}
            linkText="拼多多"
            platformType={PlatformTypeEnum['拼多多']}
          />
        ),
      },
    ];
  }, [tableRef]);

  const relationPackageItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'relatedPackage',
        authId: '2110',
        label: (
          <RelatedPackage
            trigger={<Typography.Text>批量关联素材包</Typography.Text>}
          />
        ),
      },
      {
        key: 'cancelRelatedPackage',
        authId: '2110',
        label: (
          <CancelRelatedPackage
            trigger={<Typography.Text>批量取消关联</Typography.Text>}
          />
        ),
      },
    ];
  }, []);
  const handleBatchRollout = useCallback(
    (isUpdateRollout = false) => {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;
      if (!selectedRowKeys?.length) {
        msgInfo('请先勾选数据');
        return false;
      }

      platformRolloutRef.current?.begin({
        targetIds: selectedRowKeys,
        isUpdateRollout,
      });
    },
    [platformRolloutRef, tableRef],
  );

  const { setGoodsStoreInfoFullLoading } = useGoodsStoreInfoContext();

  const batchRolloutItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'updateRollout',
        authId: authIdsMap.goodsStoreInfo.batchUpdateRollout,
        label: (
          <Typography.Text
            key="batchRollout"
            authId={authIdsMap.goodsStoreInfo.batchUpdateRollout}
            onClick={() => handleBatchRollout(true)}
          >
            更新铺货
          </Typography.Text>
        ),
      },
      {
        key: 'updateMainPic',
        authId: authIdsMap.goodsStoreInfo.batchUpdateRollout,
        label: (
          <UpdateDistributionImage
            modalTitle="更新主图"
            rolloutWay={PlatformRolloutWayEnum.通用铺货资料}
            description="说明:系统取商品对应平台铺货资料中的主图进行更新，目前仅支持淘宝、天猫、京东、拼多多平台"
            tableRef={tableRef}
            optType={DistributionOperationType.更新主图}
            setFullLoading={setGoodsStoreInfoFullLoading}
          />
        ),
      },
      {
        key: 'updateDetailPic',
        authId: authIdsMap.goodsStoreInfo.batchUpdateRollout,
        label: (
          <UpdateDistributionImage
            rolloutWay={PlatformRolloutWayEnum.通用铺货资料}
            modalTitle="更新详情图"
            optType={DistributionOperationType.更新详情图}
            description="说明:系统取商品对应平台铺货资料中的详情图进行更新，目前仅支持淘宝、天猫、京东、拼多多平台"
            tableRef={tableRef}
            setFullLoading={setGoodsStoreInfoFullLoading}
          />
        ),
      },
      {
        key: 'rolloutResult',
        authId: '951',
        label: (
          <Typography.Text
            key="rolloutResult"
            authId="951"
            onClick={() => {
              windowOpen({
                route: routerMap.productListingMgmt.route,
                params: { activeTab: 'eCommercePlatformListingRecords' },
              });
            }}
          >
            铺货记录
          </Typography.Text>
        ),
      },
    ];
  }, [handleBatchRollout, setGoodsStoreInfoFullLoading, tableRef]);

  const addStoreMethod = useMemo(() => {
    return (
      <Popover
        key="add"
        placement="bottomLeft"
        trigger={['click']}
        open={addOpen}
        onOpenChange={setAddOpen}
        overlayClassName="w-[calc(100%-24px)]"
        overlayInnerStyle={{ borderRadius: 6 }}
        getPopupContainer={getContainer}
        content={<AddStoreMethod setAddOpen={setAddOpen} />}
      >
        <Button
          type="primary"
          authId="76"
          iconPosition="end"
          icon={addOpen ? <UpOutlined /> : <DownOutlined />}
        >
          新增
        </Button>
      </Popover>
    );
  }, [addOpen, getContainer]);

  const { mutate: mutateBatchEnable } = useMutation(
    basicDistributionBatchEnable,
  );

  const { mutate: mutateBatchDisable } = useMutation(
    basicDistributionBatchStop,
  );

  const { mutate: mutateBatchDelete } = useMutation(
    basicDistributionBatchRemove,
  );

  const batchOperation = useMemo(() => {
    if (type === 'material') {
      return (
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            authId: '80',
            batchResult: false,
            onConfirm: (ids) => {
              return mutateBatchEnable({
                ids: ids as string[],
              });
            },
          }}
          disableProps={{
            authId: '79',
            batchResult: false,
            onConfirm: (ids) => {
              return mutateBatchDisable({ ids: ids as string[] });
            },
          }}
          deleteProps={{
            authId: '78',
            batchResult: true,
            tableId: '1734934720541',
            copyKey: 'distributionSpuCode',
            getTableColumns: () => [
              {
                title: '商品编码',
                key: 'distributionSpuCode',
                dataIndex: 'distributionSpuCode',
                width: 100,
              },
              {
                title: '资料名称',
                key: 'distributionSpuName',
                dataIndex: 'distributionSpuName',
                width: 100,
              },
              {
                title: '失败原因',
                key: 'message',
                dataIndex: 'message',
              },
            ],
            onConfirm: (ids) => {
              return mutateBatchDelete({ ids: ids as string[] });
            },
          }}
          customItems={{
            before: operationItems,
          }}
        />
      );
    }

    return (
      <BatchDropdown
        tableRef={tableRef}
        customItems={{
          before: operationItems,
        }}
      />
    );
  }, [
    mutateBatchDelete,
    mutateBatchDisable,
    mutateBatchEnable,
    operationItems,
    tableRef,
    type,
  ]);

  const materialLeftToolbar = useMemo(() => {
    return [
      addStoreMethod,
      <ImportGoodsButton
        key="import"
        scene={type}
        searchParamsRef={searchParamsRef}
      />,
      <Dropdown.Button
        overlayClassName={styles.dropdown}
        key="batchRollout"
        icon={<DownOutlined />}
        menu={{ items: batchRolloutItems }}
        buttonAuthId={authIdsMap.goodsStoreInfo.batchRollout}
      >
        <Typography.Text
          key="batchRollout"
          authId={authIdsMap.goodsStoreInfo.batchRollout}
          onClick={() => handleBatchRollout()}
        >
          批量铺货
        </Typography.Text>
      </Dropdown.Button>,
      <Dropdown
        overlayClassName={styles.dropdown}
        key="generateDistributionMaterial"
        menu={{ items: generateStockMaterialItems }}
      >
        <Button
          icon={<DownOutlined />}
          authId={authIdsMap.goodsStoreInfo.generateDistributionMaterial}
          iconPosition="end"
        >
          一键生成铺货资料
        </Button>
      </Dropdown>,
      <Dropdown.Button
        key="batchDown"
        overlayClassName={styles.dropdown}
        menu={{
          items: [
            {
              label: (
                <OfflineGoodsModal
                  trigger={<Typography.Text>批量下架选品市场</Typography.Text>}
                  tableRef={tableRef}
                />
              ),
              authId: '954',
              key: 'batchDown',
            },
          ],
        }}
        icon={<DownOutlined />}
        buttonAuthId="953"
      >
        <OnlineGoodsModal
          trigger={<Typography.Text>批量上架选品市场</Typography.Text>}
          tableRef={tableRef}
        />
      </Dropdown.Button>,
      <Dropdown
        overlayClassName={styles.dropdown}
        key="distributesSetting"
        menu={{ items: distributesSettingItems }}
      >
        <Button icon={<DownOutlined />} iconPosition="end">
          分销设置
        </Button>
      </Dropdown>,
      <Dropdown
        overlayClassName={styles.dropdown}
        key="relationPackage"
        menu={{ items: relationPackageItems }}
      >
        <Button icon={<DownOutlined />} iconPosition="end">
          批量关联素材包
        </Button>
      </Dropdown>,
      batchOperation,
    ];
  }, [
    addStoreMethod,
    batchOperation,
    batchRolloutItems,
    distributesSettingItems,
    generateStockMaterialItems,
    handleBatchRollout,
    relationPackageItems,
    searchParamsRef,
    styles.dropdown,
    tableRef,
    type,
  ]);

  const specificationLeftToolbar = useMemo(() => {
    return [
      addStoreMethod,
      <ImportGoodsButton
        key="import"
        scene={type}
        searchParamsRef={searchParamsRef}
      />,
      <CommodityPrice
        tableRef={tableRef}
        authId="712"
        key="price"
        type="specification"
      />,
      batchOperation,
    ];
  }, [addStoreMethod, batchOperation, searchParamsRef, tableRef, type]);

  return { materialLeftToolbar, specificationLeftToolbar };
};
