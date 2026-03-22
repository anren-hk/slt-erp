import {
  EllipsisOutlined,
  Flex,
  PlusOutlined,
  TreeSelect,
  Typography,
  type BaseSelectRef,
  type TreeDataNode,
  type TreeSelectProps,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { basicGoodsCategorySpuQueryTree } from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import {
  AddGoodsCategoryModal,
  type AddGoodsCategoryModalRef,
} from '../../addGoodsCategoryModal/AddGoodsCategoryModal';
import { createStyles } from 'antd-style';
import { CategoryTreeTypeEnum } from '@/constants/common';

type MerchantCreateCategorySelectProps = Omit<
  TreeSelectProps,
  'value' | 'onChange'
> & {
  type: CategoryTreeTypeEnum;
  title?: string;
  value?: { label?: string; value?: string };
  /**最大名称长度 */
  maxLabelLength?: number;
  /** 是否展示未分类 */
  showUnCategorized?: boolean;
  onChange?: (value?: { label?: string; value?: string }) => void;
};

/** 商家自建分类下拉选择 */
export const MerchantCreateCategorySelect = (
  props: MerchantCreateCategorySelectProps,
) => {
  const {
    type = CategoryTreeTypeEnum.Goods,
    title = '商家自建分类',
    value,
    maxLabelLength = 20,
    showUnCategorized = false,
    onChange,
  } = props;
  const { styles } = useStyles();
  const treeSelectRef = useRef<BaseSelectRef>(null);
  const addGoodsCategoryModalRef = useRef<AddGoodsCategoryModalRef>(null);

  const {
    data,
    reload: bookCategoryDataReload,
    isLoading: bookCategoryDataLoading,
  } = useQuery<Array<TreeDataNode>>(
    basicGoodsCategorySpuQueryTree({
      goodsType: type as number,
      searchInputTree: true,
      tenantType: 1,
    }),
  );

  const bookCategoryData = useMemo(() => {
    if (!data) {
      return;
    }

    if (!showUnCategorized) {
      return data;
    }

    const newData = [...data, { title: '未分类', key: '-2' }];
    return newData;
  }, [data, showUnCategorized]);

  const onBookCategoryChange = useCallback(() => {
    void bookCategoryDataReload();
  }, [bookCategoryDataReload]);

  const handleShowModal = useCallback(() => {
    addGoodsCategoryModalRef.current?.showModal();
  }, [addGoodsCategoryModalRef]);

  return (
    <>
      <TreeSelect
        ref={treeSelectRef}
        showSearch
        placeholder="请选择"
        allowClear
        labelInValue
        treeData={bookCategoryData}
        treeNodeFilterProp="title"
        onDropdownVisibleChange={onBookCategoryChange}
        loading={bookCategoryDataLoading}
        fieldNames={{ label: 'title', value: 'key' }}
        suffixIcon={<EllipsisOutlined onClick={handleShowModal} />}
        dropdownRender={(originNode) => {
          return (
            <Flex vertical>
              {originNode}
              <Flex className={styles.trigger_link}>
                <Typography.Link onClick={handleShowModal}>
                  <PlusOutlined className="mr-xxs" />
                  新增
                </Typography.Link>
              </Flex>
            </Flex>
          );
        }}
        {...props}
      />
      <AddGoodsCategoryModal
        type={type}
        ref={addGoodsCategoryModalRef}
        title={title}
        value={value}
        maxLabelLength={maxLabelLength}
        onChange={onChange}
      />
    </>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  trigger_link: css`
    padding-top: ${token.paddingXS}px;
    border-top: 1px solid ${token.colorBorderSecondary};
    justify-content: center;
  `,
}));
