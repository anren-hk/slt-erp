import type { BasicShopSearchInputDTO } from '@slt/services';
import { useDetailListContext } from '../../utils/PageContext';
import {
  Divider,
  Flex,
  Select,
  Typography,
  useAuthProps,
  type FormInstance,
} from '@slt/base-ui';
import { AddShopModal, BasicShopType } from '@/components/biz';
import { useCallback, useState } from 'react';
import type { StockSaleTargetCreateDetailFormValue } from '../../types';
import {
  AssessmentDimensionEnumObj,
  type StockSaleTargetCreateParamsFormValue,
} from '@/pages/salesTargetManagement/types';
import { cloneDeep } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';

interface ShopSelectProps {
  record: StockSaleTargetCreateDetailFormValue;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  value?: BasicShopSearchInputDTO[];
  onChange?: (value?: BasicShopSearchInputDTO[]) => void;
}

export const ShopSelect = (props: ShopSelectProps) => {
  const { value, record, form, onChange } = props;
  const { hasAuth } = useAuthProps({ authId: '172' });

  const [open, setOpen] = useState(false);
  const {
    shopTypeList,
    updateShopSelection,
    removeShopOptions,
    getShopOptions,
    reloadShopOptions,
  } = useDetailListContext();

  const handleSetDetailList = useCallback(
    (newValue: BasicShopSearchInputDTO[]) => {
      if (!newValue || newValue.length === 0) {
        // 没有值说明是清空操作，直接移除已选的部门
        onChange?.();
        removeShopOptions(value);
        return;
      }

      // NOTE：为了解决编辑时，在现有数据添加新数据，导致已选tag没有新追加一行的问题
      if (!form) {
        updateShopSelection(newValue);
        onChange?.(newValue);
        return;
      }

      if (newValue.length === 1) {
        // 只选择了一个数据，就直接通过onChange更新
        updateShopSelection(newValue);
        onChange?.(newValue);
        return;
      }

      // 以下不走onChange，通过form更新，即不会触发handleSave
      const copyValue = cloneDeep(newValue);
      const firstShopItem = copyValue.shift();
      const { assessDimension, decomposeShop, detailList } =
        form.getFieldsValue();

      updateShopSelection(newValue);
      // 处理部门分解到店铺的情况
      if (
        decomposeShop &&
        assessDimension === AssessmentDimensionEnumObj.部门
      ) {
        const newDetailList = detailList.map((item) => {
          const childrenUid = item.children?.map((child) => child.uid) || [];
          if (!childrenUid.includes(record.uid)) {
            return item;
          }

          const children =
            item.children?.map((child) => {
              if (child.uid === record.uid) {
                return {
                  ...child,
                  objectId: [firstShopItem],
                  shopId: [firstShopItem],
                } as StockSaleTargetCreateDetailFormValue;
              }
              return child;
            }) ?? [];

          // 先从children中找到店铺id不存的序号位置
          const currentIndex = children.findIndex(
            (item) => !item.shopId || item.shopId.length === 0,
          );

          if (currentIndex === -1) {
            // 表示没有空店铺行，则直接追加数据
            copyValue.forEach((shopItem) => {
              children.push({
                uid: uuidv4(),
                shopId: [shopItem],
                objectId: [shopItem],
              });
            });
          } else {
            // 在空行前面追加数据
            copyValue.forEach((shopItem, index) => {
              children.splice(currentIndex + index, 0, {
                uid: uuidv4(),
                shopId: [shopItem],
                objectId: [shopItem],
              });
            });
          }

          return {
            ...item,
            children,
          };
        });
        form.setFieldValue('detailList', newDetailList);
        return;
      }

      // 先从dataSource中找到店铺id不存在的序号位置
      const currentIndex = detailList.findIndex(
        (item) => !item.shopId || item.shopId.length === 0,
      );

      // 先从detailList中找到对应的店铺
      const newDetailList = detailList.map((item) => {
        if (item.uid === record.uid) {
          return {
            ...item,
            shopId: [firstShopItem],
          } as StockSaleTargetCreateDetailFormValue;
        }
        return item;
      });

      if (currentIndex === -1) {
        // 表示没有空店铺行，则直接追加数据
        copyValue.forEach((shopItem) => {
          newDetailList.push({
            uid: uuidv4(),
            shopId: [shopItem],
          });
        });
      } else {
        // 在空行前面追加数据
        copyValue.forEach((shopItem, index) => {
          newDetailList.splice(currentIndex + index, 0, {
            uid: uuidv4(),
            shopId: [shopItem],
          });
        });
      }

      form.setFieldValue('detailList', newDetailList);
    },
    [record, value, form, updateShopSelection, removeShopOptions, onChange],
  );

  return (
    <Select<BasicShopSearchInputDTO[]>
      showSearch
      optionFilterProp="key"
      value={value}
      placeholder="请选择店铺"
      labelInValue
      open={open}
      mode="multiple"
      allowClear
      options={getShopOptions(value)}
      onChange={handleSetDetailList}
      fieldNames={{
        label: 'key',
        value: 'value',
      }}
      onDropdownVisibleChange={(open: boolean) => {
        setOpen(open);
      }}
      dropdownRender={(menus) => {
        return (
          <>
            {menus}
            {hasAuth ? (
              <>
                <Divider style={{ margin: '8px 0' }} />
                <Flex
                  align="center"
                  justify="center"
                  onClick={() => setOpen(false)}
                >
                  <AddShopModal
                    authId="172"
                    triggerButtonProps={{ type: 'primary' }}
                    basicShopType={BasicShopType.SimpleShop}
                    shopTypeList={shopTypeList}
                    onReload={() => {
                      void reloadShopOptions();
                    }}
                    trigger={(onClick) => (
                      <Typography.Link onClick={onClick}>
                        新增店铺
                      </Typography.Link>
                    )}
                  />
                </Flex>
              </>
            ) : undefined}
          </>
        );
      }}
    />
  );
};
