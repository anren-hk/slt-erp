import {
  Flex,
  FormOutlined,
  Typography,
  Image,
  SaveOutlined,
  MinusCircleFilled,
  msgSuccess,
  IconFont,
  CheckOutlined,
} from '@slt/base-ui';
import CommonFunctionsAddModal from './CommonFunctionsAddModal';
import { useCallback, useEffect, useState } from 'react';
import { useMutation, useQuery } from '@slt/net-query';
import {
  commonFunctionsAddOrEdit,
  commonFunctionsList,
  type CommonFunctionsListDTO,
  type MenuItemDTO,
} from '@slt/services';
import { cloneDeep, debounce } from 'lodash-es';
import {
  orderManagement,
  supplerManagement,
  customerManagement,
  commodityInformation,
  platformDistributionInformation,
  accountsReceivable,
} from '@slt/utils';

enum CommonFunctionsIcon {
  '订单处理' = orderManagement,
  '供应商管理' = supplerManagement,
  '客户管理' = customerManagement,
  '商品信息' = commodityInformation,
  '平台铺货资料' = platformDistributionInformation,
  '期初应收应付' = accountsReceivable,
}

type Props = {
  /** 菜单数据 */
  menuList?: MenuItemDTO[];
  /** 点击常用功能 */
  onClickFunc?: (router: string) => void;
};

export const CommonFunctions = (props: Props) => {
  const { menuList = [], onClickFunc } = props;

  const [isEdit, setIsEdit] = useState(false);
  const { mutate: commonFunctionsAddOrEdiMutate } = useMutation(
    commonFunctionsAddOrEdit,
  );
  const [commonFunctionsListData, setCommonFunctionsListData] = useState<
    CommonFunctionsListDTO[]
  >([]);
  const { data, reload: commonFunctionsListReload } = useQuery(
    commonFunctionsList(),
    { noCache: true },
  );

  const findMenuItemByResourceId = useCallback(
    (menus: MenuItemDTO[], resourceId: string): MenuItemDTO | undefined => {
      for (const menu of menus) {
        if (menu.menuCode === resourceId) {
          return menu;
        }
        if (menu.children) {
          const found = findMenuItemByResourceId(menu.children, resourceId);
          if (found) {
            return found;
          }
        }
      }
      return undefined;
    },
    [],
  );

  useEffect(() => {
    if (data?.length) {
      const arr = cloneDeep(data);
      arr.sort((a, b) => a.sort - b.sort);
      const updatedData = arr.map((item) => {
        const menuItem = findMenuItemByResourceId(menuList, item.resourceId);
        return {
          ...item,
          pagePath: menuItem?.pagePath,
        };
      });

      setCommonFunctionsListData(updatedData);
    }
  }, [data, findMenuItemByResourceId, menuList]);

  const del = (id: string | number) => {
    setCommonFunctionsListData((prev) => {
      return prev.filter((val) => val.id !== id);
    });
  };

  const save = async () => {
    const resData = await commonFunctionsAddOrEdiMutate({
      functionsList: commonFunctionsListData,
    });
    if (resData.code === 200) {
      msgSuccess('保存成功');
      setIsEdit(!isEdit);
      commonFunctionsListReload();
    }
  };

  const handleClickFunc = useCallback(
    (pagePath?: string) => {
      if (!pagePath) {
        return;
      }

      onClickFunc?.(pagePath);
    },
    [onClickFunc],
  );

  const renderFunctionItem = useCallback((item: CommonFunctionsListDTO) => {
    const { resourceName = '', iconCode } = item;
    const imgSrc: string | undefined =
      CommonFunctionsIcon[resourceName as keyof typeof CommonFunctionsIcon];

    if (imgSrc) {
      return <Image src={imgSrc} width={48} height={48} preview={false} />;
    } else {
      return iconCode ? (
        <IconFont type={iconCode} className="text-[48px]" />
      ) : (
        <Image
          src={platformDistributionInformation}
          width={48}
          height={48}
          preview={false}
        />
      );
    }
  }, []);

  return (
    <>
      <Flex
        justify="space-between"
        align="center"
        gap="small"
        className="pr-sm"
      >
        <Typography.Title level={4}>常用功能</Typography.Title>
        {isEdit ? (
          <CheckOutlined
            className="cursor-pointer text-[18px] text-primary"
            onClick={debounce(save, 200)}
          />
        ) : (
          <FormOutlined
            className="cursor-pointer text-[18px]"
            onClick={() => setIsEdit(!isEdit)}
          />
        )}
      </Flex>
      <Flex className="mt-[12px] w-full" align="center" wrap="wrap">
        {commonFunctionsListData?.map((val) => {
          return (
            <Flex key={val.id} className="mb-xs h-[98px] w-[12.5%] pr-sm">
              <Flex
                vertical
                className="flex-1 cursor-pointer rounded-sm border-b-[2px] border-solid border-b-white py-sm hover:border-b-primary-border hover:bg-fill-quaternary"
                gap={4}
                justify="center"
                align="center"
                onClick={() => handleClickFunc(val.pagePath)}
              >
                <div className="relative">
                  {renderFunctionItem(val)}
                  {isEdit ? (
                    <MinusCircleFilled
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        del(val.id);
                      }}
                      className="absolute right-[-4px] top-[-6px] z-[999] text-red"
                    />
                  ) : null}
                </div>

                <Typography.Text className="text-base" ellipsis>
                  {val.resourceName}
                </Typography.Text>
              </Flex>
            </Flex>
          );
        })}
        <Flex
          justify="center"
          className={`h-[98px] pr-sm ${commonFunctionsListData?.length ? 'w-[12.5%]' : ''}`}
        >
          <CommonFunctionsAddModal
            menuList={menuList}
            selectList={commonFunctionsListData}
            reload={commonFunctionsListReload}
          />
        </Flex>
      </Flex>
    </>
  );
};
