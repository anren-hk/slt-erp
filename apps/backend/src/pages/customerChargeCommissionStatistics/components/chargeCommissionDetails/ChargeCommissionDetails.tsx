import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  forwardRef,
  useCallback,
  useMemo,
  useState,
  useImperativeHandle,
  useRef,
} from 'react';
import { getColumns, getSearchColumns } from './columns';
import { Flex, Form, type StrOption } from '@slt/base-ui';
import {
  basicShopPullDownShowByTenantId,
  omsCommissionDrawDetailListPage,
  omsCommissionDrawDetailSummary,
  type OmsCommissionDrawDetailListPageDTO,
  type OmsCommissionDrawDetailListPageParams,
  type OmsCommissionDrawDetailSummaryDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type {
  ChargeCommissionDetailsRef,
  ChargeCommissionDetailsSearchValues,
  CheckDetailsParams,
  ShopOption,
} from './ChargeCommissionDetails.types';

const TABLE_ID = '1754374203964';

export const ChargeCommissionDetails = forwardRef<ChargeCommissionDetailsRef>(
  (_, ref) => {
    const { mutate: querySummary } = useMutation(
      omsCommissionDrawDetailSummary,
    );
    const { mutate: queryShopByTenantId } = useMutation(
      basicShopPullDownShowByTenantId,
    );

    const [shopList, setShopList] = useState<ShopOption[]>([]);
    const [summary, setSummary] = useState<OmsCommissionDrawDetailSummaryDTO>();
    const tableRef =
      useRef<BizTableRef<OmsCommissionDrawDetailListPageDTO>>(null);

    const [form] = Form.useForm<ChargeCommissionDetailsSearchValues>();

    /** 选择客户，查询客户对应的店铺数据 */
    const handleTenantChange = useCallback(
      async (item?: StrOption) => {
        if (item?.value) {
          const res = await queryShopByTenantId(item.value);
          if (res.success && res.data) {
            const newShopList = res.data?.reduce(
              (total: ShopOption[], item) => {
                const { shopVOList = [] } = item;
                shopVOList.forEach((r) => {
                  total.push({
                    value: r.id,
                    label: r?.shopName ?? '',
                    logoUrl: r?.platformLogoUrl ?? '',
                  });
                });

                return total;
              },
              [],
            );

            setShopList(newShopList);
          }
        } else {
          setShopList([]);
        }
      },
      [queryShopByTenantId],
    );

    const handleQueryCommissionDrawSummary = useCallback(
      async (params: OmsCommissionDrawDetailListPageParams) => {
        const res = await querySummary(params);
        if (res.success && res.data) {
          setSummary(res.data);
        }
      },
      [querySummary],
    );

    const handleReload = useCallback(() => {
      tableRef.current?.reload();
    }, []);

    const handleCheckDetails = useCallback(
      (data: CheckDetailsParams) => {
        form.resetFields();
        const { customer } = data;
        if (customer?.value) {
          // 查询客户对应的店铺数据
          handleTenantChange(customer);
        }

        form.setFieldsValue({ commissionDetailsTime: 'createTime' });
        // 延迟执行，保证切换的FormItem注册后再赋值
        setTimeout(() => {
          form.setFieldsValue({ ...data });
          handleReload();
        });
      },
      [form, handleReload, handleTenantChange],
    );

    useImperativeHandle(ref, () => ({
      checkDetails: handleCheckDetails,
      onReload: handleReload,
    }));

    const searchColumns = useMemo(
      () => getSearchColumns({ shopList, handleTenantChange }),
      [shopList, handleTenantChange],
    );
    const columns = useMemo(() => getColumns(), []);

    return (
      <Flex vertical className="h-full w-full">
        <BizTable
          manualRequest
          requestConfig={{
            api: omsCommissionDrawDetailListPage,
            beforeData: {
              beforeSearchData: (params) => {
                const { customer, ...rest } = params;
                const newParams = {
                  ...rest,
                  customerId: customer ? customer?.value : undefined,
                };

                handleQueryCommissionDrawSummary(newParams);

                return newParams;
              },
            },
          }}
          search={{ form, searchColumns }}
          table={{
            id: TABLE_ID,
            columns,
            tableRef,
            rowKey: 'id',
            wrapperClassName: 'px-xs',
            rowSelection: false,
          }}
          summaryData={{
            commissionDrawAmount: summary?.commissionDrawAmountSummary,
            displayCommissionDrawDisAmount:
              summary?.commissionDrawDisAmountSummary,
            displayCommissionDrawSelfAmount:
              summary?.commissionDrawSelfAmountSummary,
            displayCommissionDrawSupplierAmount:
              summary?.commissionDrawSupplierAmountSummary,
            displayDisAmount: summary?.disAmountSummary,
            displayPurchaseAmount: summary?.purchaseAmountSummary,
            displaySaleAmount: summary?.saleAmountSummary,
          }}
          exportConfig={{
            businessType: ExportBusinessType.客户抽佣明细,
            authId: '2323',
            tableId: TABLE_ID,
          }}
        />
      </Flex>
    );
  },
);
