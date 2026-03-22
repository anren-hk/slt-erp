import type { AfterSaleOrderDetailDTO } from '@slt/services';
import type { BillTypeEnum } from '@slt/utils';
import { Flex, TypographyV2 } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
export const BillNoRenderer = ({
  record,
  billNoKey,
  billIdKey,
  billType,
}: {
  record: AfterSaleOrderDetailDTO;
  billNoKey: keyof NonNullable<AfterSaleOrderDetailDTO['afterSaleOrderExtVO']>;
  billIdKey: keyof NonNullable<AfterSaleOrderDetailDTO['afterSaleOrderExtVO']>;
  billType: BillTypeEnum;
}) => {
  const { openBillDetailTabByBillType } = useOpenTab();
  const { [billNoKey]: billNo, [billIdKey]: billId } =
    record?.afterSaleOrderExtVO || {};
  const billNoArray = billNo?.split(',');
  const billIdArray = billId?.split(',');
  return (
    <Flex title={billNo} className="inline-flex w-[100%] items-center">
      {!billNoArray || billNoArray?.length === 0
        ? '-'
        : billNoArray?.map((item: string, index: number) => (
            <TypographyV2.Link
              ellipsis
              key={item}
              onClick={() => {
                billIdArray?.[index] &&
                  openBillDetailTabByBillType(billIdArray[index], billType);
              }}
            >
              {item}
              {index === billNoArray.length - 1 ? null : '，'}
            </TypographyV2.Link>
          ))}
    </Flex>
  );
};
