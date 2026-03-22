import {
  ConfigForm,
  Flex,
  Form,
  getSpecialCounts,
  interceptExceedFormatter,
  Tag,
  type NewFormInstance,
} from '@slt/base-ui';
import { PlatformTypeEnum } from '@slt/utils';
import { ISBNGoodsInput } from './ISBNGoodsInput';
import { GoodsTitleExtra } from './GoodsTitleExtra';
import { useGoodsStoreInfoContext } from '../../../context';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { ddRolloutInvokeProductCatRecommend } from '@slt/services';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatRecommendCategory, getShowStandardGoodsTag } from './utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import { CategoriesWithRecommend } from '../CategoriesWithRecommend';
import { FormGroupWrapWrapper } from '../FormGroupWrapWrapper';
import RecentlyUsedCategory from '../../RecentlyUsedCategory';

/**
 * 抖音-完善标品信息
 */

const LABEL_WIDTH = 100;

interface Props {
  defaultIsbn?: string;
  form: NewFormInstance<any>;
  categories?: { categoryName: string; categoryId: string }[][];
  setCategories?: (categories: any) => void;
}

export const PerfectionInfoForm = (props: Props) => {
  const { defaultIsbn, form, categories, setCategories } = props;

  const { platformInfo } = useGoodsStoreInfoContext();
  const { data } = usePlatformInfoContext();

  const defaultName = useMemo(() => {
    if (data?.titleCutOff) {
      // 自动截取标题
      return interceptExceedFormatter(platformInfo?.distributionSpuName, 60);
    }

    return platformInfo?.distributionSpuName;
  }, [platformInfo?.distributionSpuName, data?.titleCutOff]);

  const { runAsync: recommendRunAsync, loading: recommendLoading } = useRequest(
    (name: string) => net.fetch(ddRolloutInvokeProductCatRecommend({ name })),
    {
      manual: true,
    },
  );

  const [recommendList, setRecommendList] = useState<
    Array<{ value: string; label: string }>[]
  >([]);

  const lastNameRef = useRef<string>();

  /**
   * 初始化时获取推荐类目
   */
  useEffect(() => {
    if (defaultName) {
      recommendRunAsync(defaultName).then(({ data }) => {
        setRecommendList(formatRecommendCategory(data?.categoryDetails ?? []));
      });
    }
  }, [defaultName, recommendRunAsync]);

  const handleNameBlur = async () => {
    const name = form.getFieldValue('name');

    if (lastNameRef.current !== name) {
      lastNameRef.current = name;

      const { data } = await recommendRunAsync(name);

      setRecommendList(formatRecommendCategory(data?.categoryDetails ?? []));
    }
  };

  return (
    <Form
      id="1736425453715"
      form={form}
      autoFocusField
      labelCol={{ flex: `${LABEL_WIDTH}px` }}
      className="w-full"
    >
      <Flex vertical gap={8} className="w-full bg-fill-tertiary pt-xs">
        <FormGroupWrapWrapper title="商品标题">
          <ConfigForm
            proportion={1}
            list={[
              {
                type: 'specialCountsInput',
                formItemProps: {
                  label: '商品标题',
                  name: 'name',
                  initialValue: defaultName,
                  required: true,
                  rules: [
                    () => ({
                      validator(_, value) {
                        const len = getSpecialCounts(value || '');

                        if (!len) {
                          return Promise.reject(new Error('请输入商品标题'));
                        } else if (len < 16) {
                          return Promise.reject(
                            new Error('商品标题至少填写8个汉字（16个字符）'),
                          );
                        } else if (len > 60) {
                          return Promise.reject(
                            new Error('商品标题最多填写30个汉字（60个字符）'),
                          );
                        }

                        return Promise.resolve();
                      },
                    }),
                  ],
                  extra: <GoodsTitleExtra />,
                  wrapperCol: { span: 12 },
                },
                fieldProps: {
                  showCount: true,
                  maxLength: 60,
                  isExceed: false,
                  onBlur: handleNameBlur,
                },
              },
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
                        platformType={PlatformTypeEnum.抖音}
                      />
                    </>
                  ),
                },
                renderFormItem: () => (
                  <CategoriesWithRecommend
                    categories={categories}
                    setCategories={setCategories}
                    platformType={PlatformTypeEnum.抖音}
                    displayExtra={(value) =>
                      getShowStandardGoodsTag(value?.at(0)?.value ?? '') ? (
                        <Tag color="red">标品</Tag>
                      ) : null
                    }
                    recommendLoading={recommendLoading}
                    recommendData={recommendList}
                  />
                ),
              },
            ]}
          />
        </FormGroupWrapWrapper>
        <FormGroupWrapWrapper title="ISBN">
          <ConfigForm
            proportion={1}
            list={[
              {
                formItemProps: {
                  label: 'ISBN编号',
                  name: 'platformSpu',
                  rules: [{ required: true, message: '请选择标品' }],
                  wrapperCol: { span: 12 },
                },
                renderFormItem: () => (
                  <ISBNGoodsInput defaultValue={defaultIsbn} />
                ),
              },
            ]}
          />
        </FormGroupWrapWrapper>
      </Flex>
    </Form>
  );
};
