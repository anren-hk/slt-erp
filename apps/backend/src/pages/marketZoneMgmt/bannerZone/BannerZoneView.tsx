import {
  Flex,
  Radio,
  Table,
  useAuthProps,
  type TablePaginationConfig,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import type {
  BmsBannerBossPageDTO,
  BmsBannerBossPageParams,
} from '@slt/services';
import {
  bmsBannerBossAddOrUpdate,
  bmsBannerBossDelete,
  bmsBannerBossEnable,
  bmsBannerBossPage,
  bmsBannerCountEnable,
  bmsBannerSort,
  MarketBannerZoneType,
} from '@slt/services';

import {
  defaultAllTablePagination,
  defaultPagination,
  type CommonRecord,
} from '@slt/base-utils';
import { isNil } from 'lodash-es';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useResizeDetector } from 'react-resize-detector';
import { BannerEnableType } from '../types';
import { getBannerZoneTableColumns } from './columns';
import { ConditionalQuery } from './ConditionalQuery';
import { EditModal } from './EditModal';
import { handleMoveParams } from './utils';
import { createStyles } from 'antd-style';

type Props = {
  zoneType: MarketBannerZoneType;
};

/**
 * @description banner专区
 * @author anye
 * @date 2024-12-10
 */
export const BannerZoneView = (props: Props) => {
  const { zoneType } = props;
  const { styles } = useStyles();

  const [enableType, setEnableType] = useState<BannerEnableType>(
    BannerEnableType['启用'],
  );
  const [selectedRows, setSelectedRows] = useState<Array<BmsBannerBossPageDTO>>(
    [],
  );
  const [currentPage, setCurrentPage] = useState(defaultPagination.current);
  const [pageSize, setPageSize] = useState(defaultPagination.pageSize);
  const [totalCount, setTotalCount] = useState(defaultPagination.total);
  const [dataSource, setDataSource] = useState<Array<BmsBannerBossPageDTO>>([]);
  const [extraSearchParams, setExtraSearchParams] = useState<CommonRecord>({});

  const { ref: rootRef, height: rootHeight = 0 } = useResizeDetector();
  const { hasAuth: canEditBanner } = useAuthProps({
    authId: zoneType === MarketBannerZoneType['广告'] ? '846' : '853',
  });
  const { hasAuth: canEnableBanner } = useAuthProps({
    authId: zoneType === MarketBannerZoneType['广告'] ? '847' : '854',
  });
  const { hasAuth: canDisableBanner } = useAuthProps({
    authId: zoneType === MarketBannerZoneType['广告'] ? '848' : '855',
  });
  const { hasAuth: canDeleteBanner } = useAuthProps({
    authId: zoneType === MarketBannerZoneType['广告'] ? '849' : '856',
  });
  const { hasAuth: canSortBanner } = useAuthProps({
    authId: zoneType === MarketBannerZoneType['广告'] ? '850' : '857',
  });

  const { ref: queryContainerRef, height: queryContainerHeight = 0 } =
    useResizeDetector();

  const isEnable = useMemo((): boolean | undefined => {
    switch (enableType) {
      case BannerEnableType['启用']: {
        return true;
      }
      case BannerEnableType['停用']: {
        return false;
      }
      default: {
        return undefined;
      }
    }
  }, [enableType]);

  const queryParams = useMemo((): BmsBannerBossPageParams => {
    return {
      ...extraSearchParams,
      page: defaultAllTablePagination.currentPage,
      pageSize: defaultAllTablePagination.pageSize,
      type: zoneType,
      enable: isEnable,
    };
  }, [extraSearchParams, isEnable, zoneType]);

  const {
    data: pageData,
    isLoading: pageDataLoading,
    reload: reloadPageData,
  } = useQuery(bmsBannerBossPage(queryParams), { noCache: true });

  const { mutate: mutateBannerBossEnable } = useMutation(bmsBannerBossEnable);

  const { mutate: mutateBannerBossDelete } = useMutation(bmsBannerBossDelete);

  const { mutate: mutateBannerAddOrUpdate } = useMutation(
    bmsBannerBossAddOrUpdate,
  );

  const { mutate: mutateBannerCountEnable, data: enabledBanner } =
    useMutation(bmsBannerCountEnable);

  const { mutate: mutateBannerSort } = useMutation(bmsBannerSort);

  const reload = useCallback(async () => {
    await reloadPageData();
  }, [reloadPageData]);

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((r) => r.id);
  }, [selectedRows]);

  const renderEditActionNode = useCallback(
    (record: BmsBannerBossPageDTO) => {
      return (
        <EditModal
          record={record}
          zoneType={zoneType}
          reload={reload}
          mutateBannerAddOrUpdate={mutateBannerAddOrUpdate}
        />
      );
    },
    [mutateBannerAddOrUpdate, reload, zoneType],
  );

  const onChangePagination = useCallback(
    (currentPage: number, pageSize: number) => {
      setCurrentPage(currentPage);
      setPageSize(pageSize);
    },
    [],
  );

  /** 置顶/上移/下移 */
  const handleMove = useCallback(
    async (p: {
      record: BmsBannerBossPageDTO;
      index: number;
      opt: 'up' | 'down' | 'top';
    }) => {
      const { record, index, opt } = p;

      const { data } = await mutateBannerSort({
        ...handleMoveParams({ index, opt, dataSource }),
        curIdList: [record.id],
        type: zoneType,
      });

      if (data) {
        reloadPageData();
      }
    },
    [dataSource, mutateBannerSort, reloadPageData, zoneType],
  );

  const tableColumns = useMemo(() => {
    return getBannerZoneTableColumns({
      zoneType,
      totalCount,
      canEditBanner,
      canEnableBanner,
      canDisableBanner,
      canDeleteBanner,
      canSortBanner,
      reload,
      handleMove,
      renderEditActionNode,
      mutateBannerBossDelete,
      mutateBannerBossEnable,
    });
  }, [
    canDeleteBanner,
    canDisableBanner,
    canEditBanner,
    canEnableBanner,
    canSortBanner,
    handleMove,
    mutateBannerBossDelete,
    mutateBannerBossEnable,
    reload,
    renderEditActionNode,
    totalCount,
    zoneType,
  ]);

  const pagination = useMemo((): TablePaginationConfig => {
    return {
      ...defaultPagination,
      current: currentPage,
      pageSize,
      total: totalCount,
      rootClassName: '********** bg-white !m-0 pb-[16px]',
      onChange: onChangePagination,
    };
  }, [currentPage, onChangePagination, pageSize, totalCount]);

  useEffect(() => {
    if (!isNil(pageData?.list)) {
      setDataSource(pageData.list);
      setTotalCount(pageData.total);
    }
  }, [pageData?.list, pageData?.total]);

  useEffect(() => {
    if (enableType === BannerEnableType['启用']) {
      mutateBannerCountEnable({ type: zoneType });
    }
  }, [enableType, mutateBannerCountEnable, zoneType]);

  return (
    <Flex vertical className={styles.banner_zone} ref={rootRef}>
      <div className="bg-white px-xs pt-xs">
        <Radio.Group
          value={enableType}
          options={[
            {
              label: `启用${!isNil(enabledBanner?.data) ? ` (${enabledBanner.data})` : ''}`,
              value: BannerEnableType['启用'],
            },
            { label: '停用', value: BannerEnableType['停用'] },
            { label: '全部', value: BannerEnableType['全部'] },
          ]}
          optionType="button"
          buttonStyle="outline"
          onChange={(e) => {
            setEnableType(e.target.value);
            setSelectedRows([]);
          }}
        />
      </div>

      <div ref={queryContainerRef}>
        <ConditionalQuery
          zoneType={zoneType}
          selectedRows={selectedRows}
          selectedRowKeys={selectedRowKeys}
          canEnableBanner={canEnableBanner}
          canDisableBanner={canDisableBanner}
          canDeleteBanner={canDeleteBanner}
          setSelectedRows={setSelectedRows}
          reload={reload}
          setExtraSearchParams={setExtraSearchParams}
          mutateBannerAddOrUpdate={mutateBannerAddOrUpdate}
          mutateBannerCountEnable={mutateBannerCountEnable}
          mutateBannerBossEnable={mutateBannerBossEnable}
          mutateBannerBossDelete={mutateBannerBossDelete}
        />
      </div>

      <div className={styles.banner_zone_table}>
        <Table
          id="1733834446"
          dataSource={dataSource}
          columns={tableColumns}
          pagination={pagination}
          loading={pageDataLoading}
          scroll={{ y: `${rootHeight - queryContainerHeight - 120}px` }}
          rowKey="id"
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys,
            onChange: (_keys, rows) => {
              setSelectedRows(rows);
            },
          }}
        />
      </div>
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => {
  return {
    banner_zone: css`
      width: 100%;
      height: 100%;
    `,
    banner_zone_table: css`
      flex: 1;
      padding: 0 12px;
      background: #fff;

      .ant-table-wrapper {
        .ant-spin-nested-loading {
          .ant-spin-container {
            display: flex;
            flex-direction: column;

            .ant-table {
              flex: 1;
            }
          }
        }
      }
    `,
  };
});
