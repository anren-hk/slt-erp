import { useCallback, useState } from 'react';
import { msgSuccess, msgWarn, type RadioChangeEvent } from '@slt/base-ui';
import {
  basicShopTbAfterSaleQuery,
  basicSubShopDefault,
  basicSubShopGenerateAuthorizationUrl,
  basicSubShopQuery,
  type BasicShopTbAfterSaleQueryDTO,
  type BasicSubShopQueryDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import {
  tmallSubAccountAuthOperateDoc,
  tmallSubAccountCreateUrl,
} from './constants';

export const useTmallSubAccountAuth = () => {
  const [shopList, setShopList] = useState<BasicShopTbAfterSaleQueryDTO[]>([]);
  const [accountList, setAccountList] = useState<BasicSubShopQueryDTO[]>([]);
  /**子账号列表本地搜索 */
  const [filterAccountList, setFilterAccountList] = useState<
    BasicSubShopQueryDTO[]
  >([]);
  const [shopId, setShopId] = useState<string | undefined>(undefined);
  const [shopName, setShopName] = useState('');
  const [accountName, setAccountName] = useState('');

  const { mutate: queryShopList, isMutating: isShopListLoading } = useMutation(
    basicShopTbAfterSaleQuery,
  );
  const { mutate: queryAccountList, isMutating: isAccountListLoading } =
    useMutation(basicSubShopQuery);
  const { mutate: setDefaultAccount } = useMutation(basicSubShopDefault);
  const { mutate: queryShopAuthUrl } = useMutation(
    basicSubShopGenerateAuthorizationUrl,
  );

  const onFilterAccountName = useCallback(
    (list: BasicSubShopQueryDTO[]) => {
      const newList =
        list?.filter((item) => item.subShopNick.includes(accountName)) || [];
      setFilterAccountList(newList);
    },
    [accountName],
  );

  const getAccountList = useCallback(
    async (shopId?: string) => {
      if (shopId) {
        const res = await queryAccountList(shopId);
        if (res.success) {
          setAccountList(res.data || []);
          onFilterAccountName(res.data || []);
        }
      } else {
        msgWarn('请先选中店铺');
      }
    },
    [onFilterAccountName, queryAccountList],
  );

  const onReload = useCallback(() => {
    getAccountList(shopId);
  }, [getAccountList, shopId]);

  const getShopList = useCallback(
    async (shopName?: string) => {
      const params = {
        shopName,
      };
      const res = await queryShopList(params);
      if (res.success) {
        setShopList(res.data || []);
        //默认选中第一个店铺
        const { shopId } = res.data?.[0] || {};
        if (shopId) {
          setShopId(shopId);
          getAccountList(shopId);
        }
      }
    },
    [getAccountList, queryShopList],
  );

  const afterOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        getShopList();
      } else {
        setShopList([]);
        setAccountList([]);
        setFilterAccountList([]);
        setShopName('');
        setAccountName('');
        setShopId(undefined);
      }
    },
    [getShopList],
  );

  const handleQueryShopName = useCallback(() => {
    getShopList(shopName);
  }, [getShopList, shopName]);

  const handleQueryAccountName = useCallback(() => {
    onFilterAccountName(accountList);
  }, [accountList, onFilterAccountName]);

  const handleRadioChange = useCallback(
    (e: RadioChangeEvent) => {
      setAccountName('');
      setShopId(e.target.value);
      getAccountList(e.target.value);
    },
    [getAccountList],
  );

  const handleShopNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setShopName(e.target.value);
    },
    [],
  );

  const handleAccountNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setAccountName(e.target.value);
    },
    [],
  );

  const handleSetDefault = useCallback(
    async (id?: string) => {
      if (id) {
        const res = await setDefaultAccount(id);
        if (res.success) {
          msgSuccess('操作成功');
          onReload();
        }
      }
    },
    [onReload, setDefaultAccount],
  );

  const handleAuth = useCallback(
    async (id?: string) => {
      if (id) {
        const res = await queryShopAuthUrl(id);
        if (res.success && res.data) {
          window.open(res.data);
        }
      }
    },
    [queryShopAuthUrl],
  );

  const linkToOperateDoc = useCallback(() => {
    window.open(tmallSubAccountAuthOperateDoc);
  }, []);

  const linkToTmallShop = useCallback(() => {
    window.open(tmallSubAccountCreateUrl);
  }, []);

  return {
    shopList,
    filterAccountList,
    shopId,
    shopName,
    accountName,
    isShopListLoading,
    isAccountListLoading,
    afterOpenChange,
    handleQueryShopName,
    handleQueryAccountName,
    handleShopNameChange,
    handleAccountNameChange,
    handleRadioChange,
    handleSetDefault,
    handleAuth,
    linkToOperateDoc,
    linkToTmallShop,
    onReload,
  };
};
