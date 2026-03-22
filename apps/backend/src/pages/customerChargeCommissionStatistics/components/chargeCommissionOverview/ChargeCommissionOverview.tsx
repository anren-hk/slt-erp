import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  omsCommissionDrawListPage,
  omsCommissionDrawSummary,
  type OmsCommissionDrawListPageDTO,
  type OmsCommissionDrawListPageParams,
  type OmsCommissionDrawSummaryDTO,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { getColumns, getSearchColumns } from './columns';
import { useMutation } from '@slt/net-query';
import type { CheckDetailsParams } from '../chargeCommissionDetails/ChargeCommissionDetails.types';
import { formatDateAndTime } from '@slt/base-utils';
import { Form } from '@slt/base-ui';
import type { ChargeCommissionOverviewSearchValues } from './ChargeCommissionOverview.types';

const TABLE_ID = '1754360930480';

type Props = {
  onCheckDetails: (data: CheckDetailsParams) => void;
};

/** 客户抽佣总览 */
export const ChargeCommissionOverview = (props: Props) => {
  const { onCheckDetails } = props;
  const { mutate: querySummary } = useMutation(omsCommissionDrawSummary);

  const [summary, setSummary] = useState<OmsCommissionDrawSummaryDTO>();
  const [form] = Form.useForm<ChargeCommissionOverviewSearchValues>();
  const tableRef = useRef<BizTableRef<OmsCommissionDrawListPageDTO>>(null);

  const handleCheckDetails = useCallback(
    (record: OmsCommissionDrawListPageDTO) => {
      const { tenantName = '', tenantId = '' } = record;
      const params: CheckDetailsParams = {
        customer: { label: tenantName, value: tenantId },
      };

      const { createTime } = form.getFieldsValue();
      const [start, end] = createTime || [];
      if (start && end) {
        params.createTime = createTime;
        params.createTimeStart = formatDateAndTime(start, 'YMDStart');
        params.createTimeEnd = formatDateAndTime(end, 'YMDEnd');
      }

      onCheckDetails?.(params);
    },
    [form, onCheckDetails],
  );

  const searchColumns = useMemo(() => getSearchColumns(), []);
  const columns = useMemo(
    () => getColumns({ handleCheckDetails }),
    [handleCheckDetails],
  );

  const handleQueryCommissionDrawSummary = useCallback(
    async (params: OmsCommissionDrawListPageParams) => {
      const res = await querySummary(params);
      if (res.success && res.data) {
        setSummary(res.data);
      }
    },
    [querySummary],
  );

  return (
    <BizTable
      requestConfig={{
        api: omsCommissionDrawListPage,
        beforeData: {
          beforeSearchData: (params) => {
            const {
              tenantTags,
              businessManagers,
              businessSpecialists,
              customer,
              ...rest
            } = params;
            const customerId = customer ? customer.value : undefined;

            let tenantTagList: string[] = [],
              businessManagerUserList: string[] = [],
              businessSpecialistUserList: string[] = [];
            if (tenantTags?.length) {
              // 客户标签，参数内容为标签名称
              tenantTagList = tenantTags.map((r) => r?.label).filter(Boolean);
            }
            if (businessManagers?.length) {
              // 商务经理，参数内容为商务经理名称
              businessManagerUserList = businessManagers
                .map((r) => r?.label)
                .filter(Boolean);
            }
            if (businessSpecialists?.length) {
              // 商务专员，参数内容为商务专员名称
              businessSpecialistUserList = businessSpecialists
                .map((r) => r?.label)
                .filter(Boolean);
            }

            const newParams = {
              ...rest,
              customerId,
              tenantTagList,
              businessManagerUserList,
              businessSpecialistUserList,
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
        rowKey: 'id',
        rowSelection: false,
        wrapperClassName: 'px-xs',
        tableRef,
      }}
      summaryData={{
        commissionDrawAmount: summary?.commissionDrawAmountSummary || 0,
      }}
      exportConfig={{
        businessType: ExportBusinessType.客户抽佣总览,
        authId: '2323',
        tableId: TABLE_ID,
      }}
    />
  );
};
