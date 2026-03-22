import {
  ColumnWidth,
  Flex,
  GoodsImage,
  InputNumber,
  inputNumberProps,
  Typography,
  type CollectionProps,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import type { CommonRecord, ValueType } from '@slt/base-utils';
import {
  basicBrandListTenantBrand,
  basicTagListTenantTag,
  BasicTagType,
  bossBookPublisherSelectInput,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import {
  DistributionTypeEnum,
  GoodsCombineType,
  maxInputDecimal,
  PLACEHOLDER,
} from '@slt/utils';
import { GoodsNoContent } from './GoodsNoContent';
import { isNil } from 'lodash-es';
import { GoodsSkuDistributionType } from '@/components/biz';

export const goodsSelectModalTabsMap = Object.freeze<
  Record<GoodsSkuDistributionType, string>
>({
  [GoodsSkuDistributionType['商品']]: '商品',
  [GoodsSkuDistributionType['分销']]: '分销',
  [GoodsSkuDistributionType['组合']]: '组合',
  [GoodsSkuDistributionType['分销组合']]: '分销组合',
});

export const queryParamsByTabsType = {
  [GoodsSkuDistributionType['商品']]: {
    distributionType: DistributionTypeEnum.Owned,
    type: GoodsCombineType['普通'],
  },
  [GoodsSkuDistributionType['分销']]: {
    distributionType: DistributionTypeEnum.Distribution,
    type: GoodsCombineType['普通'],
  },
  [GoodsSkuDistributionType['组合']]: { type: GoodsCombineType['组合'] },
  [GoodsSkuDistributionType['分销组合']]: { type: GoodsCombineType['组合'] },
};

export const getModalTableSearchColumns = (options: {
  isCombine?: boolean;
  activeKey?: GoodsSkuDistributionType;
  isSpuDimension?: boolean;
  showDisabled?: boolean;
  showDistributionSearch?: boolean;
}): QueryFormListItem[] => {
  const {
    isCombine: isCom,
    activeKey,
    isSpuDimension,
    showDisabled,
    showDistributionSearch,
  } = options;
  const isCombine = isNil(isCom)
    ? activeKey === GoodsSkuDistributionType['组合'] ||
      activeKey === GoodsSkuDistributionType['分销组合']
    : isCom;

  let hideNames: string[] = [];
  if (isSpuDimension || isCombine) {
    hideNames = isCombine
      ? ['goodsSkuNoList', 'isbns', 'bookName']
      : ['goodsSkuNoList'];
  }

  const nameOptions: CollectionProps['nameOptions'] = [
    {
      type: 'input',
      formItemProps: {
        label: '快速查询',
        name: 'commonQuery',
      },
      fieldProps: {
        placeholder: `请输入${isCombine ? '组合名称' : '商品名称/规格名称/ISBN'}查询`,
        allowClear: true,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: isCombine ? '组合编码' : '商品编码',
        name: 'goodsNo',
      },
      fieldProps: {
        placeholder: `请输入${isCombine ? '组合' : '商品'}编码`,
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '规格编码',
        name: 'goodsSkuNoList',
      },
      fieldProps: {
        placeholder: '请输入规格编码',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: 'ISBN',
        name: 'isbns',
      },
      fieldProps: {
        placeholder: '请输入ISBN',
        allowClear: true,
        showConfig: false,
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '图书名称',
        name: 'bookName',
      },
      fieldProps: {
        placeholder: '请输入图书名称',
        allowClear: true,
      },
    },
  ];

  const baseColumn = [
    {
      type: 'collection',
      fieldProps: {
        nameOptions: nameOptions.filter((r) => {
          return !hideNames.includes(r?.formItemProps?.name ?? '');
        }),
      },
    },
  ];

  const enableColumn = [
    {
      formItemProps: {
        label: '状态',
        name: 'enable',
      },
      key: 'enable',
      type: 'select',
      fieldProps: {
        allowClear: true,
        options: [
          { label: '启用', value: 1 },
          { label: '停用', value: 0 },
        ],
      },
    },
  ];

  const supplierIdListColumn = [
    {
      key: 'supplierIds',
      type: 'supplierTableSelect',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierIds',
        hidden: !showDistributionSearch,
      },
    },
  ];

  if (activeKey !== GoodsSkuDistributionType['商品']) {
    return showDisabled
      ? [...baseColumn, ...enableColumn, ...supplierIdListColumn]
      : [...baseColumn, ...supplierIdListColumn];
  }

  return [
    ...baseColumn,
    {
      type: 'apiSelect',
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
      formItemProps: {
        label: '商品品牌',
        name: 'brandIds',
      },
      key: 'brandIds',
      type: 'apiSelect',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        searchKey: 'brandName',
        request: basicBrandListTenantBrand,
        fieldNames: { label: 'brandName', value: 'id' },
      },
    },
    {
      formItemProps: {
        label: '商品标签',
        name: 'productTagIds',
      },
      key: 'productTagIds',
      type: 'goodsTagSelect',
    },
    {
      type: 'input',
      formItemProps: {
        label: '商品备注',
        name: 'goodsRemarks',
      },
    },
    ...(showDisabled ? enableColumn : []),
    ...supplierIdListColumn,
  ];
};

export const getTableSelectColumns = (isSpuDimension: boolean) => {
  const basicColumns: TableColumnType<BasicGoodsPageSkuDTO>[] = [
    {
      width: ColumnWidth.Common,
      key: 'goodsName',
      title: '商品名称',
    },
    {
      width: ColumnWidth.BillNo,
      key: 'goodsNo',
      title: '商品编码',
      render: (_, record) => <GoodsNoContent record={record} smallSize />,
    },
    {
      width: ColumnWidth.Common,
      key: 'goodsSkuName',
      title: '规格名称',
      render: (text, record) => {
        return (
          <Typography.Text>
            {record.type === GoodsCombineType['组合'] ? PLACEHOLDER : text}
          </Typography.Text>
        );
      },
    },
    {
      width: ColumnWidth.BillNo,
      key: 'goodsSkuNo',
      title: '规格编码',
      render: (text, record) => {
        return (
          <Typography.Text>
            {record.type === GoodsCombineType['组合'] ? PLACEHOLDER : text}
          </Typography.Text>
        );
      },
    },
    {
      width: ColumnWidth.Number,
      key: 'enable',
      title: '状态',
      render: (_, record) => {
        // NOTE:注意！！在使用ApiTableSelect组件，因为需要重新渲染，所以text会是一个元素，所以这里需要从record中取值
        const { enable } = record;
        if (isNil(enable)) {
          return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
        }

        const txt = Number(enable) === 1 ? '启用' : '停用';
        return <Typography.Text title={txt}>{txt}</Typography.Text>;
      },
    },
  ];
  // 商品维度时不展示[规格名称、规格编码]字段
  return basicColumns.filter(
    (r) => !isSpuDimension || !['goodsSkuNo', 'goodsSkuName'].includes(r.key),
  );
};

export const getModalTableColumns = (props: {
  /** 商品维度 */
  isSpuDimension?: boolean;
  /** 自有组合/分销组合tab */
  combineTab?: boolean;
  /** 分销商品tab */
  distributionTab?: boolean;
  /**支出录入数量 */
  showGoodsNumInput?: boolean;
  /**数量字段名 */
  goodsNumFieldName?: string;
  getCurrentGoodsNum?: (record: CommonRecord) => ValueType | null;
  onGoodsNumChange?: (value: ValueType | null, record: CommonRecord) => void;
}) => {
  const {
    isSpuDimension,
    combineTab,
    distributionTab,
    showGoodsNumInput = false,
    goodsNumFieldName = 'goodsNum',
    getCurrentGoodsNum,
    onGoodsNumChange,
  } = props;

  /**数量列 */
  const goodsNumColumn: TableColumnType<BasicGoodsPageSkuDTO> = {
    title: '数量',
    key: goodsNumFieldName,
    render: (_: number, record: BasicGoodsPageSkuDTO) => {
      return (
        <Flex onClick={(e) => e.stopPropagation()}>
          <InputNumber
            size="small"
            {...inputNumberProps.int}
            min={0}
            max={maxInputDecimal}
            value={getCurrentGoodsNum?.(record)}
            onChange={(value) => {
              onGoodsNumChange?.(value, record);
            }}
          />
        </Flex>
      );
    },
  };

  if (combineTab) {
    const combineColumns: TableColumnType<BasicGoodsPageSkuDTO>[] = [
      {
        title: '主图',
        key: 'firstMainPicUrl',
        render: (url: string) => {
          if (!url) {
            return PLACEHOLDER;
          }

          return <GoodsImage size="small" key={url} src={url} />;
        },
      },
      {
        title: '组合名称',
        key: 'goodsName',
        width: 150,
      },
      {
        title: '组合编码',
        key: 'goodsNo',
        width: 150,
      },
      {
        title: '组合条码',
        key: 'barcode',
        width: 100,
      },
      {
        key: 'enable',
        title: '状态',
        render: (_, record) => {
          const { enable } = record;
          if (isNil(enable)) {
            return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
          }

          const txt = Number(enable) === 1 ? '启用' : '停用';
          return <Typography.Text title={txt}>{txt}</Typography.Text>;
        },
      },
    ];

    /**商品数量输入框列 */
    showGoodsNumInput && combineColumns.splice(0, 0, goodsNumColumn);

    return combineColumns;
  }

  if (distributionTab) {
    const distributionColumns: TableColumnType<BasicGoodsPageSkuDTO>[] = [
      {
        title: isSpuDimension ? '主图' : '规格图',
        key: 'picUrl',
        render: (_, record: BasicGoodsPageSkuDTO) => {
          const { mainPicUrlList = [], specPicUrlList = [] } = record;
          const src = isSpuDimension
            ? mainPicUrlList?.[0]?.url
            : specPicUrlList?.[0]?.url;
          return src ? <GoodsImage src={src} size="small" /> : PLACEHOLDER;
        },
      },
      {
        title: '商品名称',
        key: 'goodsName',
      },
      {
        title: '商品编码',
        key: 'goodsNo',
        render: (_, record) => (
          <GoodsNoContent
            record={record}
            combineTab={combineTab}
            distributionTab={distributionTab}
          />
        ),
      },
      {
        title: '规格名称',
        key: 'goodsSkuName',
        render: (text, record) => {
          return (
            <Typography.Text>
              {record.type === GoodsCombineType['组合'] ? PLACEHOLDER : text}
            </Typography.Text>
          );
        },
      },
      {
        title: '规格编码',
        key: 'goodsSkuNo',
        render: (text, record) => {
          return (
            <Typography.Text>
              {record.type === GoodsCombineType['组合'] ? PLACEHOLDER : text}
            </Typography.Text>
          );
        },
      },
      { title: '供应商', key: 'supplierName' },
      {
        title: '库存',
        key: 'quantityNo',
        render: (_, record) => {
          const { distributionType, quantityNo, supplierStock } = record;
          // 分销商品取供应商库存
          switch (distributionType) {
            case DistributionTypeEnum.Distribution:
              return supplierStock ?? 0;
            case DistributionTypeEnum.Owned:
              return quantityNo ?? 0;
            default:
              return 0;
          }
        },
      },
      { title: '标准售价', key: 'standardPrice' },
      { title: 'ISBN', key: 'isbn' },
      { title: '图书名称', key: 'bookName' },
      { title: '定价', key: 'price' },
      { title: '出版社', key: 'publisherName' },
      { title: '作者', key: 'author' },
      { title: '商品类型', key: 'goodsTypeName' },
      { title: '所属分类', key: 'categoryName' },
      { title: '商品条码', key: 'barcode' },
      {
        key: 'enable',
        title: '状态',
        render: (_, record) => {
          const { enable } = record;
          if (isNil(enable)) {
            return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
          }

          const txt = Number(enable) === 1 ? '启用' : '停用';
          return <Typography.Text title={txt}>{txt}</Typography.Text>;
        },
      },
    ];

    /**商品数量输入框列 */
    showGoodsNumInput && distributionColumns.splice(0, 0, goodsNumColumn);

    return distributionColumns;
  }

  // 自由商品专属
  const basicColumns: TableColumnType<BasicGoodsPageSkuDTO>[] = [
    {
      title: isSpuDimension ? '主图' : '规格图',
      key: 'picUrl',
      render: (_, record: BasicGoodsPageSkuDTO) => {
        const { mainPicUrlList = [], specPicUrlList = [] } = record;
        const src = isSpuDimension
          ? mainPicUrlList?.[0]?.url
          : specPicUrlList?.[0]?.url;
        return src ? <GoodsImage src={src} size="small" /> : PLACEHOLDER;
      },
    },
    {
      title: '规格编码',
      key: 'goodsSkuNo',
      render: (text, record) => {
        return (
          <Typography.Text>
            {record.type === GoodsCombineType['组合'] ? PLACEHOLDER : text}
          </Typography.Text>
        );
      },
    },
    {
      title: '规格名称',
      key: 'goodsSkuName',
      render: (text, record) => {
        return (
          <Typography.Text>
            {record.type === GoodsCombineType['组合'] ? PLACEHOLDER : text}
          </Typography.Text>
        );
      },
    },
    {
      title: '商品编码',
      key: 'goodsNo',
      render: (_, record) => (
        <GoodsNoContent
          record={record}
          combineTab={combineTab}
          distributionTab={distributionTab}
        />
      ),
    },
    {
      title: '商品名称',
      key: 'goodsName',
    },
    {
      title: '商品简名',
      key: 'goodsShortName',
    },
    { title: 'ISBN', key: 'isbn' },
    { title: '出版社', key: 'publisherName' },
    { title: '定价', key: 'price' },
    { title: '图书名称', key: 'bookName' },
    { title: '作者', key: 'author' },
    {
      title: '商品品牌',
      key: 'brandName',
      render: (_, record) =>
        record.brandInfoList?.map((brand) => brand.brandName).join(','),
    },
    {
      title: '商品标签',
      key: 'productTagName',
      render: (_, record) =>
        record.tagInfoList?.map((tag) => tag.productTagName).join(','),
    },
    {
      title: '默认供应商',
      key: 'supplierName',
      render: (_, record) => {
        const defaultSupplier = record.skuSupplierInfoList?.find(
          (item) => item.preset,
        );
        return defaultSupplier?.supplierName;
      },
    },
    { title: '商品备注', key: 'goodsRemarks' },
    { title: '商品条码', key: 'barcode' },
    { title: '标准售价', key: 'standardPrice' },
    { title: '商品类型', key: 'goodsTypeName' },
    { title: '商家自建分类', key: 'categoryName' },
    {
      key: 'enable',
      title: '状态',
      render: (_, record) => {
        const { enable } = record;
        if (isNil(enable)) {
          return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
        }

        const txt = Number(enable) === 1 ? '启用' : '停用';
        return <Typography.Text title={txt}>{txt}</Typography.Text>;
      },
    },
  ];

  // 商品维度时不展示[规格名称、规格编码]字段
  const columns = basicColumns.filter(
    (r) => !isSpuDimension || !['goodsSkuNo', 'goodsSkuName'].includes(r.key),
  );

  /**商品数量输入框列 */
  showGoodsNumInput && columns.splice(0, 0, goodsNumColumn);

  return columns;
};
