import { PlatformRollout, type PlatformRolloutRef } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Condition,
  DownOutlined,
  Dropdown,
  Flex,
  FullSpin,
  message,
  Space,
  Typography,
  type DropdownMenuProps,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import { BatchDropdown, BizTable, ExportBusinessType } from '@slt/biz-ui';
import { net } from '@slt/net';
import {
  basicGoodsPageSkuUrlV2,
  basicGoodsPageSpuUrlV2,
  goodsBatchDisableSpu,
  goodsBatchEnableSpu,
  PlatformRolloutWayEnum,
} from '@slt/services';
import {
  DistributionOperationType,
  windowOpen,
  type RawValue,
} from '@slt/utils';
import { useCallback, useMemo, useRef, useState } from 'react';
import { SelectedDimension } from '../constants';
import { useColumns } from './useColumns';
import useStyles from '@/pages/goodsStoreInfo/styles';
import type { CommonRecord } from '@slt/base-utils';
import { authIdsMap } from '@/constants/authIds';
import { UpdateDistributionImage } from '@/components/biz/platformRollout/updateDistributionImage';

const DistributionGoodsMgmt = () => {
  const platformRolloutRef = useRef<PlatformRolloutRef>(null);
  const { styles } = useStyles();
  const {
    columns,
    searchColumns,
    selectedDimension,
    tableRef,
    onDelete,
    reloadTable,
  } = useColumns({ platformRolloutRef });
  const [fullLoading, setFullLoading] = useState(false);

  const onBatchEnable = useCallback(async (ids: RawValue[]) => {
    return await net.fetch(goodsBatchEnableSpu(ids.join(',')));
  }, []);

  const onBatchDisable = useCallback(
    async (
      ids: RawValue[],
      _rows: any,
      _selectedRowKeys: any,
      extraParams?: CommonRecord,
    ) => {
      return await net.fetch(
        goodsBatchDisableSpu({
          ids: ids.join(','),
          continueFlag: extraParams?.continueFlag ? true : undefined,
        }),
      );
    },
    [],
  );

  const onBatchDelete = useCallback(
    async (ids: RawValue[]) => {
      return await onDelete(ids as string[]);
    },
    [onDelete],
  );

  const onClickBatchRollout = useCallback(
    (isUpdateRollout = false) => {
      const selectedRow = tableRef.current?.getSelectedRows().selectedRows;
      if (selectedRow?.length) {
        const ids = selectedRow?.map((item) => item.id);

        platformRolloutRef.current?.begin({
          targetIds: ids as string[],
          isUpdateRollout,
        });
      } else {
        message.error('请选择商品');
      }
    },
    [tableRef],
  );

  const { openTab } = useOpenTab();

  const batchRolloutItems: DropdownMenuProps['items'] = useMemo(() => {
    return [
      {
        key: 'updateRollout',
        authId: authIdsMap.distributionGoodsMgmt.batchUpdateRollout,
        label: (
          <Typography.Text
            key="batchRollout"
            authId={authIdsMap.distributionGoodsMgmt.batchUpdateRollout}
            onClick={() => onClickBatchRollout(true)}
          >
            更新铺货
          </Typography.Text>
        ),
      },
      {
        key: 'updateMainPic',
        authId: authIdsMap.distributionGoodsMgmt.batchUpdateRollout,
        label: (
          <UpdateDistributionImage
            modalTitle="更新主图"
            rolloutWay={PlatformRolloutWayEnum.分销商品管理}
            description="说明:系统取商品对应平台铺货资料中的主图进行更新，目前仅支持淘宝、天猫、京东、拼多多平台"
            tableRef={tableRef}
            optType={DistributionOperationType.更新主图}
            setFullLoading={setFullLoading}
          />
        ),
      },
      {
        key: 'updateDetailPic',
        authId: authIdsMap.distributionGoodsMgmt.batchUpdateRollout,
        label: (
          <UpdateDistributionImage
            rolloutWay={PlatformRolloutWayEnum.分销商品管理}
            modalTitle="更新详情图"
            optType={DistributionOperationType.更新详情图}
            description="说明:系统取商品对应平台铺货资料中的详情图进行更新，目前仅支持淘宝、天猫、京东、拼多多平台"
            tableRef={tableRef}
            setFullLoading={setFullLoading}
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
  }, [onClickBatchRollout, tableRef]);
  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <Condition visible={selectedDimension === SelectedDimension['按商品']}>
          <Dropdown.Button
            overlayClassName={styles.dropdown}
            key="batchRollout"
            icon={<DownOutlined />}
            menu={{ items: batchRolloutItems }}
            buttonAuthId={authIdsMap.distributionGoodsMgmt.batchRollout}
          >
            <Typography.Text
              key="batchRollout"
              authId={authIdsMap.distributionGoodsMgmt.batchRollout}
              onClick={() => onClickBatchRollout()}
            >
              批量铺货
            </Typography.Text>
          </Dropdown.Button>
        </Condition>
        {/* <ImportButton /> */}
        <Condition visible={selectedDimension === SelectedDimension['按商品']}>
          <BatchDropdown
            tableRef={tableRef}
            reload={reloadTable}
            enableProps={{
              batchResult: true,
              tableId: 'goodsInfoListEnable',
              onConfirm: onBatchEnable,
              authId: '73',
            }}
            disableProps={{
              batchResult: true,
              tableId: 'goodsInfoListDisable',
              onConfirm: onBatchDisable,
              authId: '72',
              copyKey: 'code',
              getTableColumns: () => [
                {
                  title: '商品编码',
                  dataIndex: 'code',
                  key: 'code',
                },
                {
                  title: '商品名称',
                  dataIndex: 'name',
                  key: 'name',
                  width: 80,
                },
                {
                  title: '失败原因',
                  dataIndex: 'failureReason',
                  key: 'failureReason',
                },
              ],
            }}
            deleteProps={{
              batchResult: true,
              tableId: 'goodsInfoListDelete',
              authId: '71',
              getTableColumns: () => [
                {
                  title: '商品编码',
                  dataIndex: 'code',
                  key: 'code',
                },
                {
                  title: '商品名称',
                  dataIndex: 'name',
                  key: 'name',
                  width: 80,
                },
                {
                  title: '失败原因',
                  dataIndex: 'failureReason',
                  key: 'failureReason',
                },
              ],
              copyKey: 'code',
              onConfirm: onBatchDelete,
            }}
          />
        </Condition>
        <div>
          <Typography.Text type="secondary">
            说明：分销商品均来源于供应商并且实时同步，如果直接铺货，请提前维护好各平台的
          </Typography.Text>
          <Typography.Link
            onClick={() => {
              openTab(routerMap.storeSettings.route, {
                tabSearch: {},
              });
            }}
          >
            【铺货设置】
          </Typography.Link>
        </div>
      </Space>
    );
  }, [
    selectedDimension,
    styles.dropdown,
    batchRolloutItems,
    tableRef,
    reloadTable,
    onBatchEnable,
    onBatchDisable,
    onBatchDelete,
    onClickBatchRollout,
    openTab,
  ]);

  const tableId = useMemo(() => {
    return 'goodsInfoList' + selectedDimension;
  }, [selectedDimension]);

  const beforeSearchData = (data: CommonRecord) => {
    const { bookCategoryId } = data;
    if (bookCategoryId) {
      return {
        ...data,
        bookCategoryId: (bookCategoryId as CommonRecord)?.key as string,
      };
    }
    return data;
  };

  return (
    <Flex vertical gap={16} className="h-full w-full">
      <FullSpin spinning={fullLoading} />
      <Condition visible={selectedDimension === SelectedDimension['按商品']}>
        <BizTable
          requestConfig={{
            api: {
              url: basicGoodsPageSpuUrlV2,
            },
            extraParams: {
              distributionType: 2,
              type: 1,
            },
            needHandleBatchQuery: true,
            beforeData: {
              beforeSearchData,
            },
          }}
          exportConfig={{
            businessType: ExportBusinessType.分销商品管理按商品导出,
            authId: '2180',
            tableId,
          }}
          table={{
            id: tableId,
            columns,
            tableRef,
            rowKey: 'id',
            rowSelection: {
              type: 'checkbox',
              fixed: 'left',
            },
            wrapperClassName: 'px-[12px]',
            batchCopyTooltip: '批量复制当前页数据',
          }}
          search={{
            searchColumns: searchColumns as QueryFormListItem[],
            className: 'px-[8px]',
            enableQuerySettings: true,
            initialValues: {
              enable: 1,
            },
          }}
          toolbar={{
            left: leftToolbar,
          }}
        />
      </Condition>
      <Condition visible={selectedDimension === SelectedDimension['按规格']}>
        <BizTable
          requestConfig={{
            api: {
              url: basicGoodsPageSkuUrlV2,
            },
            extraParams: {
              distributionType: 2,
              type: 1,
            },
            needHandleBatchQuery: false,
            beforeData: {
              beforeSearchData,
            },
          }}
          exportConfig={{
            businessType: ExportBusinessType.分销商品管理按规格导出,
            authId: '2180',
            tableId,
          }}
          table={{
            id: tableId,
            tableRef,
            rowKey: 'id',
            columns,
            rowSelection: {
              type: 'checkbox',
            },
            wrapperClassName: 'px-[12px]',
            batchCopyTooltip: '批量复制当前页数据',
          }}
          search={{
            searchColumns: searchColumns as QueryFormListItem[],
            enableQuerySettings: true,
          }}
          toolbar={{
            left: leftToolbar,
          }}
        />
      </Condition>
      <PlatformRollout
        ref={platformRolloutRef}
        rolloutWay={PlatformRolloutWayEnum['分销商品管理']}
        authCheck={false}
        maskArea="tabPage"
        preCheckKey="actualGoodsSpuId"
      />
    </Flex>
  );
};

export default DistributionGoodsMgmt;
