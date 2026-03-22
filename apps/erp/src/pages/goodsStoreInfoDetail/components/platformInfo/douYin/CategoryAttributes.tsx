import {
  Alert,
  ConfigForm,
  DownOutlined,
  Flex,
  Form,
  RangePicker,
  SearchOutlined,
  Spin,
  Tag,
  Typography,
  UpOutlined,
  type FormItemConfigDTO,
  type FormItemConfigType,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  ddRolloutInvokeListSpu,
  type DdRolloutInvokeProductCatPropertyDTO,
  type DdRolloutInvokeSpuItem,
} from '@slt/services';
import { useRequest } from 'ahooks';
import { useEffect, useMemo, useRef, useState, type FocusEvent } from 'react';
import { formatCategoryAttributes } from './utils';
import { douYinUrlConfig } from '../constants';
import { ISBNGoodsModal } from './ISBNGoodsModal';

const formatFormItem = (
  item: DdRolloutInvokeProductCatPropertyDTO,
  isShow: boolean,
  platformFields: string[],
): FormItemConfigDTO => {
  const {
    type,
    required,
    options: propsOptions,
    propertyId,
    propertyName,
  } = item;

  let valueType: FormItemConfigType = 'input';

  if (type === 'select' || type === 'multi_select') {
    valueType = 'select';
  } else if (type === 'timestamp') {
    valueType = 'datePicker';
  }

  let options = propsOptions?.map((item: any) => ({
    label: item.name,
    value: Number(item.value),
  }));

  if (propertyId === '1687') {
    options = [{ label: '无品牌', value: 596120136 }];
  }

  const disabled = platformFields.some((item) => item === propertyId);

  return {
    type: valueType,
    formItemProps: {
      label: disabled ? (
        <Flex gap={4}>
          {propertyName}
          <Tag className="mr-0" color="blue">
            平台标品
          </Tag>
        </Flex>
      ) : (
        propertyName
      ),
      name: ['categoryAttributes', propertyId],
      labelCol: { flex: '140px' },
      wrapperCol: { flex: 1 },
      rules:
        required === '1'
          ? [{ required: true, message: `${propertyName}必填` }]
          : [],
    },
    colProps: {
      style: { display: isShow ? '' : 'none' },
    },
    fieldProps: {
      labelInValue: true,
      options,
      disabled,
      showSearch: valueType === 'select' ? true : undefined,
      allowClear: valueType === 'select' ? true : undefined,
      placeholder: valueType === 'select' ? '请选择' : '请输入',
    },
    ...(type === 'timerange'
      ? {
          renderFormItem: () => <RangePicker disabled={disabled} />,
        }
      : {}),
  };
};

const isbnId = '1618';
const bookNameId = '1831';

interface Props {
  data?: DdRolloutInvokeProductCatPropertyDTO[];
}

export const CategoryAttributes = (props: Props) => {
  const { data } = props;

  const [isCollapsed, setIsCollapsed] = useState(true);

  const lastIsbnRef = useRef<string>('');
  const isFirstLoadRef = useRef(true);

  const isbnLabel = data?.find(
    (item) => item.propertyId === isbnId,
  )?.propertyName;
  const bookNameLabel = data?.find(
    (item) => item.propertyId === bookNameId,
  )?.propertyName;

  const {
    data: platformSpuList,
    loading,
    runAsync,
  } = useRequest(
    (isbn: string) =>
      net.fetch(
        ddRolloutInvokeListSpu({
          isbn,
        }),
      ),
    {
      manual: true,
    },
  );

  const { major, other } = useMemo(() => {
    return {
      major: data?.filter(
        (item) =>
          item.required === '1' &&
          ![isbnId, bookNameId].includes(item.propertyId),
      ),
      other: data?.filter((item) => item.required === '0'),
    };
  }, [data]);

  const form = Form.useFormInstance();

  const categoryId = Form.useWatch('categoryList', form)?.at(-1)?.value;
  const isbn = Form.useWatch(['categoryAttributes', isbnId], form);
  const spuId = Form.useWatch('platformSpuId', { form, preserve: true });

  const [platformSpuFields, setPlatformSpuFields] = useState<string[]>([]);

  useEffect(() => {
    if (!isFirstLoadRef.current) {
      return;
    }

    if (isbn && spuId) {
      isFirstLoadRef.current = false;

      lastIsbnRef.current = isbn;

      runAsync(isbn).then((res) => {
        if (res.data?.dataList) {
          const targetSpu = res.data.dataList.find(
            (item) => item.spuId === spuId,
          );

          if (targetSpu?.propertyInfos) {
            setPlatformSpuFields(
              targetSpu.propertyInfos.map((item) => item.propertyId),
            );
          }
        }
      });
    }
  }, [isbn, spuId, runAsync]);

  const handleIsbnChange = (ev: FocusEvent<HTMLInputElement>) => {
    if (lastIsbnRef.current !== ev.target.value) {
      // 重置书名数据
      form.setFieldValue(['categoryAttributes', bookNameId], undefined);
      setPlatformSpuFields([]);

      const isError = !!form.getFieldError(['categoryAttributes', isbnId])
        .length;

      if (!isError) {
        runAsync(ev.target.value).then((res) => {
          if (res.data) {
            const { dataList, categoryMap } = res.data;

            // 查询到单个标品时，自动选择
            if (dataList.length === 1) {
              const categoryAttributes = formatCategoryAttributes(
                data ?? [],
                dataList[0],
              );

              form.setFieldsValue({
                categoryAttributes,
                platformSpuId: dataList[0].spuId,
              });

              if (dataList[0]?.propertyInfos) {
                setPlatformSpuFields(
                  dataList[0].propertyInfos.map((item) => item.propertyId),
                );
              }

              if (categoryId !== dataList[0].categoryLeafId) {
                form.setFieldValue(
                  'categoryList',
                  categoryMap[dataList[0].categoryLeafId]?.map((item: any) => ({
                    label: item.categoryName,
                    value: item.categoryId,
                  })),
                );
              }
            }
          }
        });
      }
    }

    lastIsbnRef.current = ev.target.value;
  };

  const handleBookNameChange = (value: string) => {
    const { dataList, categoryMap } = platformSpuList?.data ?? {};

    const platformSpu = dataList?.find((item) => item.spuId === value);

    if (!platformSpu) {
      return;
    }

    const categoryAttributes = formatCategoryAttributes(
      data ?? [],
      platformSpu,
    );

    form.setFieldsValue({
      categoryAttributes,
      platformSpuId: platformSpu.spuId,
    });

    if (platformSpu?.propertyInfos) {
      setPlatformSpuFields(
        platformSpu.propertyInfos.map((item) => item.propertyId),
      );
    }

    if (categoryId !== platformSpu.categoryLeafId) {
      form.setFieldValue(
        'categoryList',
        categoryMap?.[platformSpu.categoryLeafId]?.map((item: any) => ({
          label: item.categoryName,
          value: item.categoryId,
        })),
      );
    }

    lastIsbnRef.current = categoryAttributes[isbnId];
  };

  const handleSelectedSpu = (
    platformSpu: DdRolloutInvokeSpuItem,
    categoryList: Array<{ value: string; label: string }>,
  ) => {
    const categoryAttributes = formatCategoryAttributes(
      data ?? [],
      platformSpu,
    );

    form.setFieldsValue({
      categoryAttributes,
      platformSpuId: platformSpu.spuId,
    });

    if (platformSpu?.propertyInfos) {
      setPlatformSpuFields(
        platformSpu.propertyInfos.map((item) => item.propertyId),
      );
    }

    if (categoryId !== platformSpu.categoryLeafId) {
      form.setFieldValue('categoryList', categoryList);
    }

    if (platformSpu?.propertyInfos) {
      setPlatformSpuFields(
        platformSpu.propertyInfos.map((item) => item.propertyId),
      );

      const isbn = platformSpu.propertyInfos.find(
        (item) => item.propertyId === isbnId,
      )?.propertyValues?.[0].valueName;
      isbn && runAsync(isbn);
    }
  };

  return (
    <Flex vertical gap={12}>
      <Flex gap={4}>
        <Typography.Text className="w-[100px] text-right">
          类目属性
        </Typography.Text>
        <Typography.Text className="text-description">
          错误填写类目、属性，可能会引起商品下架，影响您的正常销售，请认真填写
        </Typography.Text>
      </Flex>
      <Flex
        vertical
        gap={12}
        className="relative my-sm ml-[84px] mr-[28px] bg-fill-quaternary p-sm"
      >
        <Flex vertical gap={16}>
          {!platformSpuList?.data?.dataList.length ? (
            <Alert
              className="px-sm py-xs"
              message={
                <Typography.Text>
                  根据您输入的ISBN编号系统未检测到标品信息，请前往
                  <Typography.Link
                    href={douYinUrlConfig.createSpu}
                    target="_blank"
                  >
                    新建标品
                  </Typography.Link>
                </Typography.Text>
              }
              type="warning"
              showIcon
            />
          ) : null}
          <Flex gap={8} align="center" className="w-full">
            <Flex gap={20}>
              <Typography.Text className="text-base font-strong">
                重要属性
              </Typography.Text>
              <Typography.Text>标品关键属性</Typography.Text>
            </Flex>
            <ISBNGoodsModal
              isbn={isbn}
              trigger={
                <Typography.Link className="flex gap-xxs">
                  <SearchOutlined />
                  搜索标品
                </Typography.Link>
              }
              onConfirm={handleSelectedSpu}
            />
          </Flex>
          <Flex vertical>
            <ConfigForm
              proportion={2}
              list={[
                {
                  type: 'input',
                  formItemProps: {
                    label: isbnLabel,
                    name: ['categoryAttributes', isbnId],
                    labelCol: { flex: '140px' },
                    wrapperCol: { flex: 1 },
                    required: true,
                    rules: [
                      {
                        validator: (_, value) => {
                          if (!value) {
                            return Promise.reject('ISBN必填');
                          }

                          // ISBN-10: 9位数字 + 1位数字或X
                          const isValidISBN10 = /^\d{9}[\dX]$/i.test(value);

                          // ISBN-13: 13位数字
                          const isValidISBN13 = /^\d{13}$/.test(value);

                          if (!isValidISBN10 && !isValidISBN13) {
                            return Promise.reject(
                              '该编号无效，应仅为10位或13位阿拉伯数字',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ],
                  },
                  fieldProps: {
                    onBlur: handleIsbnChange,
                  },
                },
                {
                  type: 'select',
                  formItemProps: {
                    label: bookNameLabel,
                    name: ['categoryAttributes', bookNameId],
                    labelCol: { flex: '140px' },
                    wrapperCol: { flex: 1 },
                    rules: [{ required: true, message: '书名必填' }],
                  },
                  fieldProps: {
                    options: platformSpuList?.data?.dataList?.map((item) => ({
                      label: item.spuName,
                      value: item.spuId,
                    })),
                    allowClear: true,
                    onChange: handleBookNameChange,
                  },
                },
              ]}
            />
            <ConfigForm
              proportion={2}
              list={
                major?.map((item) =>
                  formatFormItem(item, true, platformSpuFields),
                ) || []
              }
            />
          </Flex>
        </Flex>
        <Flex vertical gap={16}>
          <Flex>
            <Typography.Text className="text-base font-strong">
              其他属性
            </Typography.Text>
          </Flex>
          <ConfigForm
            proportion={2}
            list={
              other?.map((item, index) => {
                if (!isCollapsed) {
                  return formatFormItem(item, true, platformSpuFields);
                }

                return formatFormItem(
                  item,
                  index < 2 ? true : false,
                  platformSpuFields,
                );
              }) || []
            }
          />
        </Flex>
        <Flex justify="center">
          <Typography.Link
            className="flex gap-xxs"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? '展开全部' : '收起'}
            {isCollapsed ? <DownOutlined /> : <UpOutlined />}
          </Typography.Link>
        </Flex>
        {loading ? (
          <Flex
            justify="center"
            align="center"
            className="absolute bottom-0 left-0 right-0 top-0 bg-black/10"
          >
            <Spin />
          </Flex>
        ) : null}
      </Flex>
    </Flex>
  );
};
