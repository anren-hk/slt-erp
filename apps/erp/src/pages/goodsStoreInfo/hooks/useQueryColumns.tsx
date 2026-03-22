import { Flex, Image, Select, Typography } from '@slt/base-ui';
import { GoodsCategoryCascader, type QueryFormListItem } from '@slt/biz-ui';
import {
  basicQueryShopList,
  basicSupplierMerchantSelectInput,
  bossBookPublisherSelectInput,
  fareTemplateSelectInputPlatformData,
  platformTypeManagementList,
  type PlatformTypeDetail,
  type QueryShopListDTO,
} from '@slt/services';
import {
  enumToOptions,
  GoodsCombineType,
  HaveOrNotEnum,
  PlatformTypeEnum,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { useMemo } from 'react';
import type { GoodsStoreInfoType } from '../type';
import { marketStatusMap } from '../utils/enum';
import { useMaterialEnums } from './useMaterialEnums';
import { ShopAuthStatus } from '@/components/biz';

interface Props {
  value: GoodsStoreInfoType;
  onChange: (value: GoodsStoreInfoType) => void;
}

export const distributionStorePlatformType = [
  PlatformTypeEnum.淘宝,
  PlatformTypeEnum.天猫,
  PlatformTypeEnum.抖音,
  PlatformTypeEnum.京东,
  PlatformTypeEnum.拼多多,
  PlatformTypeEnum.视频号小店,
  PlatformTypeEnum.小红书,
  PlatformTypeEnum.快手,
  PlatformTypeEnum.有赞,
];

export const useQueryColumns = (props: Props) => {
  const { value, onChange } = props;

  const { styles } = useStyles();

  const { status, supplierStatus, sources } = useMaterialEnums();

  const viewpointItems: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'segmented',
        colProps: {
          className: styles.segmentedControl,
        },
        settingsConfig: {
          label: '查询维度',
          ignore: true,
        },
        fieldProps: {
          allowClear: false,
          value,
          onChange,
          block: true,
          options: [
            {
              label: '资料(SPU)',
              value: 'material',
            },
            {
              label: '规格(SKU)',
              value: 'specification',
            },
          ],
        },
      },
    ],
    [onChange, styles.segmentedControl, value],
  );

  // 通用
  const commonItems: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'batchInput',
        key: 'materialCodes',
        formItemProps: {
          label: '商品编码',
          name: 'materialCodes',
        },
      },
      {
        type: 'input',
        key: 'materialName',
        formItemProps: {
          label: '资料名称',
          name: 'materialName',
        },
      },
      {
        type: 'input',
        key: 'goodsName',
        formItemProps: {
          label: '商品名称',
          name: 'goodsName',
        },
      },
      {
        type: 'select',
        key: 'distributionType',
        formItemProps: {
          label: '是否分销',
          name: 'distributionType',
        },
        fieldProps: {
          options: [
            { label: '是', value: 2 },
            { label: '否', value: 1 },
          ],
        },
      },
      {
        type: 'select',
        key: 'type',
        formItemProps: {
          label: '是否组合',
          name: 'type',
        },
        fieldProps: {
          options: [
            { label: '是', value: GoodsCombineType.组合 },
            { label: '否', value: GoodsCombineType.普通 },
          ],
        },
      },
      {
        type: 'batchInput',
        key: 'isbnList',
        formItemProps: {
          label: 'ISBN',
          name: 'isbnList',
        },
      },
      {
        type: 'input',
        key: 'booksName',
        formItemProps: {
          label: '图书名称',
          name: 'booksName',
        },
      },
      {
        type: 'apiSelect',
        key: 'publisherIdList',
        formItemProps: {
          label: '出版社',
          name: 'publisherIdList',
        },
        fieldProps: {
          placeholder: '请选择出版社',
          allowClear: true,
          mode: 'multiple',
          request: bossBookPublisherSelectInput,
        },
      },
      {
        type: 'rangeInputNumber',
        key: 'stock',
        formItemProps: {
          label: '库存',
          name: 'stock',
        },
        fieldProps: {
          fieldNames: {
            start: 'smallStock',
            end: 'maxStock',
          },
        },
      },
    ],
    [],
  );

  //通用
  const statusItem: QueryFormListItem = useMemo(
    () => ({
      formItemProps: {
        label: '状态',
        name: 'enable',
      },
      key: 'enable',
      type: 'select',
      fieldProps: {
        options: [
          {
            label: '启用',
            value: 1,
          },
          {
            label: '停用',
            value: 0,
          },
        ],
      },
    }),
    [],
  );
  // 规格查询
  const specificationItems: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'batchInput',
        key: 'skuCodes',
        formItemProps: {
          label: '规格编码',
          name: 'skuCodes',
        },
      },
      {
        type: 'input',
        key: 'skuName',
        formItemProps: {
          label: '规格名称',
          name: 'skuName',
        },
      },
      {
        formItemProps: {
          label: '选品市场分类',
          name: 'categoryIds',
        },
        key: 'categoryIds',
        renderFormItem: () => (
          <GoodsCategoryCascader
            showSearch
            onlyEnable={false}
            labelInValue={false}
          />
        ),
      },
      ...commonItems,
      {
        type: 'select',
        key: 'supplierStatus',
        formItemProps: {
          label: '供货状态',
          name: 'supplierStatus',
        },
        fieldProps: {
          showSearch: false,
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: supplierStatus,
        },
      },
      statusItem,
      {
        type: 'select',
        key: 'hasPriceControl',
        formItemProps: {
          label: '分销控价',
          name: 'hasPriceControl',
        },
        fieldProps: {
          options: [
            { label: '有控价', value: true },
            { label: '无控价', value: false },
          ],
        },
      },
      {
        type: 'select',
        key: 'source',
        formItemProps: {
          label: '资料来源',
          name: 'source',
        },
        fieldProps: {
          multiple: true,
          maxTagCount: 'responsive',
          options: sources,
        },
      },
      {
        type: 'select',
        key: 'materialStatus',
        formItemProps: {
          label: '资料状态',
          name: 'materialStatus',
        },
        fieldProps: {
          options: status,
        },
      },
    ],
    [commonItems, supplierStatus, statusItem, sources, status],
  );

  // 资料查询
  const materialItems: QueryFormListItem[] = useMemo(
    () => [
      ...commonItems,
      {
        formItemProps: {
          label: '选品市场分类',
          name: 'categoryIds',
        },
        key: 'categoryIds',
        renderFormItem: () => (
          <GoodsCategoryCascader
            showSearch
            onlyEnable={false}
            labelInValue={false}
          />
        ),
      },
      {
        type: 'apiSelect',
        key: 'completedPlatformIdList',
        formItemProps: {
          label: '资料已完善',
          name: 'completedPlatformIdList',
          labelCol: {
            flex: '90px',
          },
        },
        fieldProps: {
          request: platformTypeManagementList,
          searchKey: 'platformName',
          mode: 'multiple',
          customizeOptions: (list: PlatformTypeDetail[]) => {
            return list
              .filter((item) =>
                distributionStorePlatformType.includes(item.platformType),
              )
              .map((item) => {
                return (
                  <Select.Option {...item} value={item.id} key={item.id}>
                    {item.platformName}
                  </Select.Option>
                );
              });
          },
        },
      },
      {
        type: 'apiSelect',
        key: 'unCompletedPlatformIdList',
        formItemProps: {
          label: '资料未完善',
          mode: 'multiple',
          name: 'unCompletedPlatformIdList',
          labelCol: {
            flex: '90px',
          },
        },
        fieldProps: {
          request: platformTypeManagementList,
          searchKey: 'platformName',
          mode: 'multiple',
          customizeOptions: (list: PlatformTypeDetail[]) => {
            return list
              .filter((item) =>
                distributionStorePlatformType.includes(item.platformType),
              )
              .map((item) => {
                return (
                  <Select.Option {...item} value={item.id} key={item.id}>
                    {item.platformName}
                  </Select.Option>
                );
              });
          },
        },
      },
      {
        type: 'shopTableSelect',
        key: 'distributionShopId',
        formItemProps: {
          label: '已铺货店铺',
          name: 'distributionShopId',
        },
        fieldProps: {
          fieldsNames: {
            currentPage: 'page',
          },
          params: {
            shopType: 1,
            platformTypes: distributionStorePlatformType,
            extStatuses: [ShopAuthStatus.Authorized, ShopAuthStatus.Expired],
          },
          enableType: 'number',
          searchKey: 'shopName',
          selectTableProps: {
            selectField: 'shopName',
            selectValueField: 'id',
          },
          request: basicQueryShopList,
          customizeOptions: (data: QueryShopListDTO[]) => {
            return data
              .filter((item) => item.platformType !== PlatformTypeEnum.线下)
              .map((item) => {
                return (
                  <Select.Option {...item} value={item.id} key={item.id}>
                    <Flex gap={4} align="center">
                      <Image
                        src={item.platformLogoUrl}
                        className="flex rounded-full object-cover"
                        width={16}
                        height={16}
                        preview={false}
                      />
                      <Typography.Text ellipsis>
                        {item.shopName}
                      </Typography.Text>
                    </Flex>
                  </Select.Option>
                );
              });
          },
        },
      },
      {
        type: 'shopTableSelect',
        key: 'notDistributionShopId',
        formItemProps: {
          label: '未铺货店铺',
          name: 'notDistributionShopId',
        },
        fieldProps: {
          fieldsNames: {
            currentPage: 'page',
          },
          params: {
            shopType: 1,
            platformTypes: distributionStorePlatformType,
            extStatuses: [ShopAuthStatus.Authorized, ShopAuthStatus.Expired],
          },
          enableType: 'number',
          searchKey: 'shopName',
          selectTableProps: {
            selectField: 'shopName',
            selectValueField: 'id',
          },
          request: basicQueryShopList,
          customizeOptions: (data: QueryShopListDTO[]) => {
            return data
              .filter((item) => item.platformType !== PlatformTypeEnum.线下)
              .map((item) => {
                return (
                  <Select.Option {...item} value={item.id} key={item.id}>
                    <Flex gap={4} align="center">
                      <Image
                        src={item.platformLogoUrl}
                        className="flex rounded-full object-cover"
                        width={16}
                        height={16}
                        preview={false}
                      />
                      <Typography.Text ellipsis>
                        {item.shopName}
                      </Typography.Text>
                    </Flex>
                  </Select.Option>
                );
              });
          },
        },
      },
      {
        type: 'select',
        key: 'marketStatusList',
        formItemProps: {
          label: '选品市场上架状态',
          name: 'marketStatusList',
          labelCol: {
            flex: '100px',
          },
        },
        fieldProps: {
          options: marketStatusMap,
          mode: 'multiple',
          maxTagCount: 'responsive',
        },
      },
      {
        type: 'apiSelect',
        key: 'platformIdList',
        formItemProps: {
          label: '禁售平台',

          name: 'platformIdList',
        },
        fieldProps: {
          mode: 'multiple',
          request: platformTypeManagementList,
          searchKey: 'platformName',
          params: {
            enable: 1,
          },
          customizeOptions: (list: PlatformTypeDetail[]) => {
            const data = [
              { platformName: '无限制', platformLogoUrl: '', id: '-1' },
              ...list,
            ];

            return data.map((item) => {
              return (
                <Select.Option key={item.id} value={item.id}>
                  <Flex gap={4} align="center">
                    {item.platformLogoUrl ? (
                      <Image
                        src={item.platformLogoUrl}
                        className="flex rounded-full object-cover"
                        width={16}
                        height={16}
                        preview={false}
                      />
                    ) : null}
                    <Typography.Text>{item.platformName}</Typography.Text>
                  </Flex>
                </Select.Option>
              );
            });
          },
        },
      },
      {
        type: 'fareTemplateIncomeSelect',
        key: 'shippingTemplateIdList',
        formItemProps: {
          label: '运费收入模板',
          name: 'shippingTemplateIdList',
        },
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          request: fareTemplateSelectInputPlatformData,
        },
      },
      {
        type: 'supplierTableSelect',
        key: 'supplierIds',
        formItemProps: {
          label: '供应商',
          name: 'supplierIds',
        },
        fieldProps: {
          placeholder: '请选择供应商',
          selectTableProps: {
            selectField: 'key',
          },
          request: basicSupplierMerchantSelectInput,
          params: {
            cooperationStatus: 4,
          },
          mode: 'multiple',
        },
      },
      {
        type: 'select',
        key: 'supplierStatus',
        formItemProps: {
          label: '供货状态',
          name: 'supplierStatus',
        },
        fieldProps: {
          showSearch: false,
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: supplierStatus,
        },
      },
      statusItem,
      {
        type: 'select',
        key: 'hasPriceControl',
        formItemProps: {
          label: '分销控价',
          name: 'hasPriceControl',
        },
        fieldProps: {
          options: [
            { label: '有控价', value: true },
            { label: '无控价', value: false },
          ],
        },
      },
      {
        type: 'select',
        key: 'source',
        formItemProps: {
          label: '资料来源',
          name: 'source',
        },
        fieldProps: {
          multiple: true,
          maxTagCount: 'responsive',
          options: sources,
        },
      },
      {
        type: 'select',
        key: 'materialStatus',
        formItemProps: {
          label: '资料状态',
          name: 'materialStatus',
        },
        fieldProps: {
          options: status,
        },
      },
    ],
    [commonItems, supplierStatus, statusItem, sources, status],
  );

  const specificationQueryColumns = useMemo(
    () => [...viewpointItems, ...specificationItems],
    [specificationItems, viewpointItems],
  );

  const materialQueryColumns = useMemo(
    () => [
      ...viewpointItems,
      ...materialItems,
      {
        key: 'hasMainPic',
        type: 'select',
        formItemProps: { name: 'hasMainPic', label: '有无主图' },
        fieldProps: {
          placeholder: '请选择',
          options: enumToOptions(HaveOrNotEnum),
        },
      },
      {
        key: 'hasDetailPic',
        type: 'select',
        formItemProps: { name: 'hasDetailPic', label: '有无详情图' },
        fieldProps: {
          placeholder: '请选择',
          options: enumToOptions(HaveOrNotEnum),
        },
      },
    ],
    [materialItems, viewpointItems],
  );

  return {
    specificationQueryColumns,
    materialQueryColumns,
  };
};

const useStyles = createStyles(({ css }) => ({
  segmentedControl: css`
    .ant-col.ant-form-item-control {
      max-width: initial !important;
    }
  `,
}));
