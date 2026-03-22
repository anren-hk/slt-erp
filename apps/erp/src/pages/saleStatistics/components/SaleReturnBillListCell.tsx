import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Flex, TypographyV2 } from '@slt/base-ui';
import type { ResponseSaleReportDetailListData } from '@slt/services';

const { Text, Link } = TypographyV2;

type Props = {
  value: ResponseSaleReportDetailListData['saleReturnBillList'];
  copyable?: boolean;
};

const SaleReturnBillListCell = ({ value, copyable = false }: Props) => {
  const { openTab } = useOpenTab();

  if (!(Array.isArray(value) && value.length > 0)) {
    return null;
  }

  const billList = value.filter((item) => item.saleReturnBillNo);
  const saleReturnBillNoStr = billList
    .map((item) => item.saleReturnBillNo)
    .join(',');

  const tooltip = billList.map((item) => (
    <Flex key={item.saleReturnBillNo}>{item.saleReturnBillNo}</Flex>
  ));

  return (
    <Text
      ellipsis={{ tooltip: <Flex vertical>{tooltip}</Flex> }}
      copyable={copyable ? { text: saleReturnBillNoStr } : undefined}
    >
      {billList.map((item, i, arr) => (
        <Text key={item.saleReturnBillNo}>
          <Link
            onClick={() => {
              if (!item?.saleReturnBillId) {
                return;
              }

              openTab(routerMap.salesReturnedDetail.route, {
                search: { id: item.saleReturnBillId },
              });
            }}
            authId={{
              authId: '2050',
              authType: 'text',
            }}
          >
            {item.saleReturnBillNo}
          </Link>
          {i < arr.length - 1 ? <span className="px-xxs">;</span> : null}
        </Text>
      ))}
    </Text>
  );
};

export default SaleReturnBillListCell;
