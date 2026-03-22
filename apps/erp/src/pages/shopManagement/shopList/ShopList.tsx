import { AddShopModal, BasicShopType } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import { Button, Space } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { basicQueryShopList } from '@slt/services';
import { useCallback, useMemo } from 'react';
import { useShopList, type ShopListDTO } from '../../../hooks/useShopList';
import { getColumns, getSearchColumns } from './columns';
import type { CommonRecord } from '@slt/base-utils';
import { AuthorizeExpiredShopList } from '../components/authorizeExpiredShopList/AuthorizeExpiredShopList';

const ShopList = () => {
  const userInfo = useUserInfo();
  const {
    tableRef,
    shopTypeList,
    platformMappingList,
    onEnable,
    onReload,
    onDeleteShop,
    onAuthorize,
    onOrderServices,
  } = useShopList();
  const { openTab } = useOpenTab();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns({ platformMappingList }),
      initialValues: {
        enable: 1,
      },
    };
  }, [platformMappingList]);

  const columns = useMemo(() => {
    return getColumns({
      onEnable,
      onReload,
      onDeleteShop,
      onAuthorize,
      onOrderServices,
      isAdmin: userInfo?.admin,
    });
  }, [
    onAuthorize,
    onDeleteShop,
    onEnable,
    onOrderServices,
    onReload,
    userInfo?.admin,
  ]);

  const handleToMallDeduction = useCallback(() => {
    openTab(routerMap.mallDeduction.route);
  }, [openTab]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <AddShopModal
          authId="172"
          triggerButtonProps={{ type: 'primary' }}
          basicShopType={BasicShopType.SimpleShop}
          shopTypeList={shopTypeList}
          onReload={onReload}
        />
        <AddShopModal
          authId="173"
          basicShopType={BasicShopType.ExpressShop}
          shopTypeList={shopTypeList}
          onReload={onReload}
        />
        <Button onClick={handleToMallDeduction} authId="177">
          商城扣费设置
        </Button>
      </Space>
    );
  }, [onReload, shopTypeList, handleToMallDeduction]);

  const toolbarRight = useMemo(() => {
    return (
      <Space className="mr-base">
        <AuthorizeExpiredShopList />
      </Space>
    );
  }, []);

  return (
    <div className="flex-1">
      <BizTable<ShopListDTO, CommonRecord>
        requestConfig={{
          api: basicQueryShopList({}),
        }}
        search={search}
        table={{
          id: 'shopList',
          rowKey: 'id',
          tableRef,
          columns,
          wrapperClassName: 'px-sm',
        }}
        toolbar={{ left: toolbarLeft, right: toolbarRight }}
      />
    </div>
  );
};

export default ShopList;
