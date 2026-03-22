import { forwardRef, useCallback, useState } from 'react';
import { createStyles } from 'antd-style';
import { v4 as uuidv4 } from 'uuid';
import { Flex, Space, TreeSelect, type TreeSelectProps } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { basicShopPullDownShow } from '@slt/services';
import { PlatformShopTreeSelectV2 } from '../platformShopTreeSelectV2/PlatformShopTreeSelectV2';

type Props = {
  value?: string[];
  onChange?: (
    value?: string[] | { key: string; label: string; value: string }[],
  ) => void;
  /**显示店铺选择弹窗 */
  showShopSelectModal?: boolean;
} & Omit<TreeSelectProps, 'value' | 'oonChange'>;

type TreeDataDTO = {
  title: string;
  value: string | number;
  platformImage?: string;
  children?: Omit<TreeDataDTO, 'platformImage'>[];
};

/**
 * @name 平台店铺树形下拉选择
 */
export const PlatformShopTreeSelect = forwardRef((props: Props, ref) => {
  const {
    showShopSelectModal = false,
    value,
    labelInValue = false,
    onChange,
    ...rest
  } = props;
  const { styles } = useStyles();

  const { mutate: mutateSearch } = useMutation(basicShopPullDownShow);
  const [treeData, setTreeData] = useState<TreeDataDTO[]>([]);
  const [treeExpandedKeys, setTreeExpandedKeys] = useState<string[]>([]);

  const handleSearchData = useCallback(
    async (search?: string) => {
      const params = {
        enable: 1,
        shopTypes: [1, 2, 4],
        shopName: search || '',
      };
      const res = await mutateSearch(params);
      const { success, data } = res;
      if (success && data) {
        const newTreeData = data.reduce((total: TreeDataDTO[], r) => {
          const { shopVOList, platformName: title } = r;
          if (shopVOList?.length) {
            // 当前平台下有店铺数据
            const children = shopVOList.map((o) => {
              return { ...o, title: o.shopName, value: o.id };
            });
            total.push({ ...r, title, value: uuidv4(), children });
          }

          return total;
        }, []);

        // 所有节点均展开
        const newTreeExpandedKeys = newTreeData.map((r) => r.value) as string[];
        setTreeExpandedKeys(newTreeExpandedKeys);
        setTreeData(newTreeData);
      }
    },
    [mutateSearch],
  );

  const handleDropdownVisibleChange = useCallback(
    (open: boolean) => {
      if (open) {
        void handleSearchData();
      }
    },
    [handleSearchData],
  );

  const handleChange = useCallback(
    (value: string[] | { value: string; label: { key?: string } }[]) => {
      const result = labelInValue
        ? ((value as { value: string; label?: { key?: string } }[])?.map(
            (item) => {
              return {
                label: item?.label?.key,
                key: item?.label?.key,
                value: item?.value,
              };
            },
          ) as { key: string; label: string; value: string }[])
        : (value as string[]);
      onChange?.(result);
    },
    [labelInValue, onChange],
  );

  const onShopSelectChange = useCallback(
    (value?: { key: string; value: string }[]) => {
      const result = labelInValue
        ? value?.map((item) => {
            return {
              ...item,
              label: item.key,
            };
          })
        : value?.map((item) => item.value);
      onChange?.(result);
    },
    [labelInValue, onChange],
  );

  return (
    <Space.Compact className="w-full">
      <TreeSelect
        ref={ref}
        allowClear={!showShopSelectModal}
        treeCheckable
        showSearch
        placeholder="请选择"
        maxTagCount="responsive"
        popupClassName={styles.platform_shop_tree_select}
        value={value}
        treeData={treeData}
        treeExpandedKeys={treeExpandedKeys}
        showCheckedStrategy={TreeSelect.SHOW_CHILD}
        labelInValue={labelInValue}
        onDropdownVisibleChange={handleDropdownVisibleChange}
        onChange={handleChange}
        onTreeExpand={(expandedKeys) => {
          setTreeExpandedKeys(expandedKeys as string[]);
        }}
        treeTitleRender={(r) => {
          return (
            <Flex align="center" gap={8} key={r?.title as string}>
              {r?.platformImage ? (
                <img src={r.platformImage} className="h-[20px]" />
              ) : null}
              {r?.title || ''}
            </Flex>
          );
        }}
        filterTreeNode={(input, treeNode) => {
          if (typeof treeNode?.title === 'string') {
            return (
              treeNode?.title.toLowerCase().indexOf(input.toLowerCase()) > -1
            );
          }
          return false;
        }}
        {...rest}
      />
      {showShopSelectModal ? (
        <Flex className="h-[32px] w-[32px] items-center justify-center border border-border">
          <PlatformShopTreeSelectV2
            value={value}
            onChange={onShopSelectChange}
          />
        </Flex>
      ) : null}
    </Space.Compact>
  );
});

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    platform_shop_tree_select: css`
      .${prefixCls}-select-tree-list {
        .${prefixCls}-select-tree-treenode.filter-node {
          .${prefixCls}-select-tree-node-content-wrapper
            .${prefixCls}-select-tree-title {
            color: inherit;
            font-weight: normal;
          }
        }
      }
    `,
  };
});
