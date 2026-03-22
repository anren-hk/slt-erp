import { Descriptions, type DescriptionsProps } from '@slt/base-ui';
import { useGoodsDetailContext } from '../goodsDetailProvider/GoodsDetailProvider';
import { createStyles } from 'antd-style';
import { IsVolume } from '@slt/utils';

export const OtherDetailTab = () => {
  const { goodsDetail } = useGoodsDetailContext();
  const { styles } = useStyles();

  const items: DescriptionsProps['items'] = [
    {
      label: '装帧',
      key: 'bindingName',
      children: goodsDetail?.spuInfo?.bindingName ?? '-',
    },
    {
      label: '是否套装',
      key: 'isVolume',
      children: goodsDetail?.spuInfo?.isVolume
        ? IsVolume[goodsDetail?.spuInfo?.isVolume]
        : '-',
    },
    {
      label: '开本',
      key: 'formatName',
      children: goodsDetail?.spuInfo?.formatName ?? '-',
    },
    {
      label: '页数',
      key: 'pageCount',
      children: goodsDetail?.spuInfo?.pageCount ?? '-',
    },
    {
      label: '字数（千字）',
      key: 'wordCount',
      children: goodsDetail?.spuInfo?.wordCount ?? '-',
    },
    {
      label: '印张',
      key: 'printCount',
      children: goodsDetail?.spuInfo?.printCount ?? '-',
    },
    {
      label: '语种',
      key: 'languageName',
      children: goodsDetail?.spuInfo?.languageName ?? '-',
    },
    {
      label: '版次',
      key: 'edition',
      children: goodsDetail?.spuInfo?.edition ?? '-',
    },
    {
      label: '印刷时间',
      key: 'printTime',
      children: goodsDetail?.spuInfo?.printTime ?? '-',
    },
    {
      label: '印次',
      key: 'impression',
      children: goodsDetail?.spuInfo?.impression ?? '-',
    },
    {
      label: '印刷单位',
      key: 'printingCompany',
      children: goodsDetail?.spuInfo?.printingCompany ?? '-',
    },
    {
      label: '发行单位',
      key: 'publishingCompany',
      children: goodsDetail?.spuInfo?.publishingCompany ?? '-',
    },
    {
      label: '用纸规格',
      key: '用纸规格',
      children: `${goodsDetail?.spuInfo?.paperSpecificationLength ?? '-'}*${
        goodsDetail?.spuInfo?.paperSpecificationWidth ?? '-'
      }`,
    },
    {
      label: '成品尺寸',
      key: '成品尺寸',
      children: `${goodsDetail?.spuInfo?.productLength ?? '-'}*${
        goodsDetail?.spuInfo?.productWidth ?? '-'
      }`,
    },
    {
      label: '用纸类型',
      key: 'paperTypeName',
      children: goodsDetail?.spuInfo?.paperTypeName ?? '-',
    },
    {
      label: '重量（kg）',
      key: 'weight',
      children: goodsDetail?.spuInfo?.weight ?? '-',
    },
    {
      label: '价格说明',
      key: 'priceDescription',
      children: (
        <div
          className={styles.rich_text_item}
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: goodsDetail?.spuInfo?.priceDescription ?? '-',
          }}
        />
      ),
      span: 'filled',
    },
  ];

  return <Descriptions style={{ padding: '8px 12px' }} items={items} />;
};

const useStyles = createStyles(({ css }) => {
  return {
    rich_text_item: css`
      ul,
      ol {
        margin-left: 1.5em;
      }
    `,
  };
});
