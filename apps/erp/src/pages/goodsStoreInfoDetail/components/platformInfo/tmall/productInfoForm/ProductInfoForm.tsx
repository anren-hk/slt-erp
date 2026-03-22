import {
  Alert,
  Flex,
  Form,
  msgInfo,
  Tabs,
  Typography,
  type ModalRef,
  type NewFormInstance,
  type TabsProps,
} from '@slt/base-ui';
import { type RefObject } from 'react';
import { InputSearchProducts } from './InputSearchProducts';
import { CategorySearchProducts } from './CategorySearchProducts';
import { createStyles } from 'antd-style';
import { twMerge } from 'tailwind-merge';
import type { TmallProductFormValues } from '../type';
import { tmallUrlConfig } from '../../constants';

const LABEL_WIDTH = 100;

interface Props {
  defaultIsbn?: string;
  categoryModalRef: RefObject<ModalRef>;
  form: NewFormInstance<TmallProductFormValues>;
  categories: Record<string, { categoryName: string; categoryId: string }[][]>;
  setCategories: (
    categories: Record<
      string,
      { categoryName: string; categoryId: string }[][]
    >,
  ) => void;
}

export const ProductInfoForm = (props: Props) => {
  const { form, defaultIsbn, categoryModalRef, categories, setCategories } =
    props;

  const { styles } = useStyles();

  const items: TabsProps['items'] = [
    {
      key: 'search',
      label: '搜索发品',
      children: <InputSearchProducts defaultIsbn={defaultIsbn} />,
    },
    {
      key: 'category',
      label: '选择类目发品',
      children: (
        <CategorySearchProducts
          defaultIsbn={defaultIsbn}
          categoryModalRef={categoryModalRef}
          categories={categories}
          setCategories={setCategories}
        />
      ),
    },
  ];

  const handleActiveChange = (acitve: string) => {
    if (acitve === 'category') {
      // 切换到类目发品，如果存在选中需要情况
      const selectedRows = form.getFieldValue('selectedProducts');

      form.setFieldValue('selectedProducts', []);

      if (selectedRows.length) {
        msgInfo('选择类目发品后需要重新选择标品');
      }
    }
  };

  return (
    <Flex vertical className="h-full w-full">
      <Alert
        type="info"
        className="mx-sm mt-sm"
        message={
          <>
            <Typography.Text className="font-strong">
              天猫图书类目商品发布规则说明：
            </Typography.Text>
            <br />
            已改造类目：发布商品支持选择多个标品，标品和SKU挂钩，并且每个标品都会自动生成一个商品规格
            <br />
            未改造类目：发布商品仅支持选择1个标品，标品和SPU挂钩，规格支持自定义添加
            相关平台公告及文档：
            <Typography.Link
              className="mr-xs"
              href={tmallUrlConfig.upgradeNotice}
              target="_blank"
            >
              关于图书类目商品发布升级的公告
            </Typography.Link>
            <Typography.Link
              href={tmallUrlConfig.upgradeManual}
              target="_blank"
            >
              图书类目商品发布升级操作手册
            </Typography.Link>
          </>
        }
      />
      <Flex className="h-0 flex-1">
        <Form
          id="1736425453725"
          form={form}
          preserve={false}
          autoFocusField
          labelCol={{ flex: `${LABEL_WIDTH}px` }}
          className="h-full w-full"
          initialValues={{
            // 默认需要产品
            needProduct: true,
            selectedProducts: [],
          }}
        >
          <Flex vertical className="h-full w-full px-sm pt-sm">
            <Tabs
              type="card"
              items={items}
              className={twMerge('tabs-full-height', styles.productInfoTabs)}
              onChange={handleActiveChange}
            />
          </Flex>
        </Form>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => ({
  productInfoTabs: css`
    > .ant-tabs-nav {
      .ant-tabs-nav-list {
        width: 100%;

        .ant-tabs-tab {
          flex: 1;
          justify-content: center;
        }
      }
    }
  `,
}));
