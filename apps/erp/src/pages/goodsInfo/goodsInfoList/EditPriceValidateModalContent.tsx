import {
  ColumnWidth,
  Flex,
  GoodsImage,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { SelectedDimension } from '../constants';

type EditPriceValidateModalContentProps = {
  type: SelectedDimension;
  validateFailRows: BasicGoodsPageSkuDTO[];
  priceType: CalculatePriceInputBasicPrice;
  priceTypeText: string;
};

const getColumns = (options: {
  priceType: CalculatePriceInputBasicPrice;
  type: SelectedDimension;
}) => {
  const { priceType, type } = options;
  switch (priceType) {
    case CalculatePriceInputBasicPrice.成本价: {
      const columns: TableColumnType<BasicGoodsPageSkuDTO>[] = [
        {
          width: ColumnWidth.RowIndex,
          title: '行号',
          dataIndex: 'rowIndex',
          key: 'rowIndex',
        },
        {
          width: ColumnWidth.Remark,
          title: '图片',
          dataIndex: 'skuPic',
          key: 'skuPic',
          render: (_, record) => {
            const { specPicUrlList, mainPicUrlList } = record;
            const urlList =
              type === SelectedDimension.按商品
                ? mainPicUrlList
                : specPicUrlList;
            if (!urlList || urlList.length === 0) {
              return PLACEHOLDER;
            }

            const url = urlList[0].url;
            return <GoodsImage size="small" key={url} src={url} />;
          },
        },
        {
          width: ColumnWidth.Remark,
          title: '商品名称',
          dataIndex: 'goodsName',
          key: 'goodsName',
        },
        {
          width: ColumnWidth.Remark,
          title: '商品编码',
          dataIndex: 'goodsNo',
          key: 'goodsNo',
        },
        ...(type === SelectedDimension.按商品
          ? []
          : [
              {
                width: ColumnWidth.Remark,
                title: '规格名称',
                dataIndex: 'goodsSkuName',
                key: 'goodsSkuName',
              },
              {
                width: ColumnWidth.Remark,
                title: '规格编码',
                dataIndex: 'goodsSkuNo',
                key: 'goodsSkuNo',
              },
            ]),
      ];

      return columns;
    }
    default:
      return [];
  }
};

/** 修改价格前的校验提示弹窗 */
export const EditPriceValidateModalContent = (
  props: EditPriceValidateModalContentProps,
) => {
  const { priceType, priceTypeText, validateFailRows, type } = props;

  return (
    <Flex vertical>
      <Typography.Text className="mb-xs">
        {`以下商品公式修改后${priceTypeText}为空或为负数，保存将过滤该商品，是否继续?`}
      </Typography.Text>
      <Flex>
        <Table
          className="h-full w-full"
          scroll={{ y: 500 }}
          id="editPriceValidateModalContent"
          columns={getColumns({ priceType, type })}
          dataSource={validateFailRows}
          pagination={false}
        />
      </Flex>
    </Flex>
  );
};
