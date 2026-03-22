import {
  Alert,
  Button,
  Condition,
  ConfigForm,
  Flex,
  Form,
  type ModalRef,
} from '@slt/base-ui';
import { PlatformTypeEnum } from '@slt/utils';
import { PlatformGoodsCategories } from '../../PlatformGoodsCategories';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import {
  getTMProduct,
  getTMProductMatchSchema,
  type TaobaoSchemaDTO,
  type TMProductByNameDTO,
} from '@slt/services';
import { useEffect, useMemo, useState, type RefObject } from 'react';
import { formatSchemaToFormItem } from '../../utils';
import { SearchProductsResult } from './SearchProductsResult';
import RecentlyUsedCategory from '../../../RecentlyUsedCategory';
import { productResultColumns } from './utils';

const ISBN_ID = 'prop_1636953';

interface Props {
  defaultIsbn?: string;
  categoryModalRef: RefObject<ModalRef>;
  categories: Record<string, { categoryName: string; categoryId: string }[][]>;
  setCategories: (
    categories: Record<
      string,
      { categoryName: string; categoryId: string }[][]
    >,
  ) => void;
}

export const CategorySearchProducts = (props: Props) => {
  const { defaultIsbn, categoryModalRef, categories, setCategories } = props;

  const [schemaList, setSchemaList] = useState<TaobaoSchemaDTO[] | undefined>();

  const form = Form.useFormInstance();

  const categoryList = Form.useWatch('categoryList', form);
  const selectedRows =
    Form.useWatch('selectedProducts', {
      form,
      preserve: true,
    }) ?? [];

  const setSelectedRows = (data: TMProductByNameDTO[]) => {
    form.setFieldValue('selectedProducts', data);
  };

  const categoryId = useMemo(() => {
    return categoryList?.at(-1)?.value;
  }, [categoryList]);

  const { runAsync: runProductMatchSchema } = useRequest(
    (platformCategoryId: string) =>
      net.fetch(getTMProductMatchSchema({ platformCategoryId })),
    {
      manual: true,
    },
  );

  const {
    loading: isProductSchemaLoading,
    data,
    runAsync: runProductSchema,
  } = useRequest(
    (platformCategoryId: string, propValues: string) =>
      net.fetch(getTMProduct({ platformCategoryId, propValues })),
    {
      manual: true,
    },
  );

  // 分类变化时，重新请求产品匹配规则
  useEffect(() => {
    if (categoryId) {
      runProductMatchSchema(categoryId).then(({ success, data }) => {
        if (success) {
          setSchemaList(data?.decryptAttributeData);

          const isExistIsbn = data?.decryptAttributeData?.find(
            (item) => item.id === ISBN_ID,
          );

          // 分类是否需要标品
          form.setFieldValue(
            'needProduct',
            !!data?.decryptAttributeData?.length,
          );

          if (isExistIsbn) {
            form.setFieldValue(['product', ISBN_ID], defaultIsbn);
          }
        }
      });
    }
  }, [categoryId, defaultIsbn, form, runProductMatchSchema]);

  const handleSearch = () => {
    form.validateFields().then(async (values) => {
      runProductSchema(
        categoryId,
        JSON.stringify({
          ...values.product,
        }),
      );
    });
  };

  return (
    <Flex vertical className="h-full w-full pt-sm">
      <ConfigForm
        proportion={1}
        list={[
          {
            formItemProps: {
              label: '商品分类',
              name: 'categoryList',
              rules: [
                {
                  required: true,
                  message: '请选择商品分类',
                },
              ],
              wrapperCol: { span: 12 },
              extra: (
                <>
                  <Condition visible={!!schemaList?.length}>
                    <Flex>
                      <Alert
                        type="warning"
                        showIcon
                        message="根据天猫发品规则，该类目下发布商品需要挂靠天猫产品，请完善下方字段后，点击【查询天猫产品】按钮，获取天猫产品信息"
                      />
                    </Flex>
                  </Condition>
                  <RecentlyUsedCategory
                    categories={categories}
                    setCategories={setCategories}
                    onCategorySelect={(
                      category: {
                        categoryName: string;
                        categoryId: string;
                      }[],
                    ) => {
                      form.setFieldValue(
                        'categoryList',
                        category?.map((item) => ({
                          value: item.categoryId,
                          label: item.categoryName,
                        })),
                      );
                    }}
                    platformType={PlatformTypeEnum.天猫}
                  />
                </>
              ),
            },
            renderFormItem: () => (
              <PlatformGoodsCategories
                categories={categories}
                setCategories={setCategories}
                modalRef={categoryModalRef}
                platformType={PlatformTypeEnum.天猫}
              />
            ),
          },
        ]}
      />

      {schemaList?.length ? (
        <ConfigForm
          proportion={1}
          list={[
            ...schemaList.map((schema) => {
              return formatSchemaToFormItem(
                ['product'],
                schema,
                schemaList ?? [],
                {
                  formItemProps: {
                    wrapperCol: { span: 8 },
                  },
                  shouldUpdate: true,
                },
              );
            }),
            {
              formItemProps: { label: ' ' },
              renderFormItem: () => (
                <Button
                  type="primary"
                  loading={isProductSchemaLoading}
                  onClick={handleSearch}
                >
                  查询天猫产品
                </Button>
              ),
            },
          ]}
        />
      ) : null}
      {data ? (
        <SearchProductsResult
          data={data?.data ?? []}
          loading={isProductSchemaLoading}
          columns={productResultColumns}
          selectedRows={selectedRows}
          onSelectedRowsChange={setSelectedRows}
        />
      ) : null}
    </Flex>
  );
};
