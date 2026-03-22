import { TreeSelect, msgError } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { bossGoodsCategoryQueryTree, OfficialGoodsType } from '@slt/services';

type TreeSelectProps = React.ComponentProps<typeof TreeSelect>;

type Props = {
  /*** 是否只选择叶子节点
   * @default false
   */
  onlyChooseLeafNode?: boolean;
  onlyEnable?: boolean;
  onChange?: (value: number | number[]) => void;
} & Omit<TreeSelectProps, 'onChange'>;

export const GoodsCategorySelect = (props: Props) => {
  const {
    multiple = false,
    value,
    onChange,
    treeData: customTreeData,
    onlyChooseLeafNode = false,
    labelInValue = true,
    onlyEnable = true,
    ...otherProps
  } = props;

  const { data: treeData } = useQuery(
    bossGoodsCategoryQueryTree({
      goodsTypeId: OfficialGoodsType.图书,
      tenantType: 1,
      onlyEnable,
      searchInputTree: true,
    }),
  );

  // 检查节点是否为叶子节点
  const isLeafNode = (nodeKey: unknown): boolean => {
    const findLeaf = (nodes: any[]): boolean => {
      for (const node of nodes) {
        if (node.key === nodeKey) {
          return !node.children || node.children.length === 0;
        }
        if (node.children && node.children.length > 0) {
          if (findLeaf(node.children)) {
            return true;
          }
        }
      }
      return false;
    };
    return findLeaf(treeData || []);
  };

  /** 包装一下 onChange*/
  const handleChange = (
    value: unknown,
    //以下两个暂时用不上
    // labelList: React.ReactNode[],
    // extra: any,
  ) => {
    if (onlyChooseLeafNode) {
      let selectedValues: any;
      if (!multiple) {
        selectedValues = Array.isArray(value) ? value[0] : value;
        if (
          !isLeafNode(labelInValue ? selectedValues?.value : selectedValues)
        ) {
          value && msgError('请选择最后一级目录');
          onChange?.([]);
        } else {
          onChange?.([selectedValues] as number[]);
        }
      } else {
        selectedValues = Array.isArray(value) ? value : [];
        const filteredValues = selectedValues.filter((val: any) =>
          isLeafNode(labelInValue ? val.value : val),
        );
        if (filteredValues.length !== selectedValues.length) {
          filteredValues && msgError('请选择最后一级目录');
        }

        onChange?.(filteredValues);
      }
    } else {
      onChange?.(value as number | number[]);
    }
  };

  return (
    <TreeSelect
      style={{ width: '100%' }}
      value={value}
      dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
      placeholder="请选择所属类目"
      multiple={multiple}
      onChange={handleChange}
      treeData={treeData}
      allowClear
      labelInValue={labelInValue}
      fieldNames={{
        value: 'key',
        label: 'title',
      }}
      {...otherProps}
    />
  );
};
