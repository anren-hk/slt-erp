import { useTopScrollMessage } from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { getPageRouteByBillType } from '@/utils/bill';
import {
  ColumnWidth,
  DatePicker,
  Flex,
  Modal,
  TableOperationGroup,
  Tag,
  Typography,
  useAuthProps,
  type DatePickerProps,
  type TableColumnType,
} from '@slt/base-ui';
import { defaultDateFormat, formatDateAndTime } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicBillTypeQuery,
  basicExpiredModifyUpdate,
  type RequestExpiredModifyData,
  type ResponseExpiredData,
} from '@slt/services';
import {
  CreditAvailableStatusEnum,
  enumToOptions,
  SystemLogType,
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';

interface Options {
  tableRef: React.RefObject<BizTableRef<ResponseExpiredData>>;
}

export const useColumns = (options: Options) => {
  const { tableRef } = options;
  const { openTab } = useOpenTab();
  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const { data: typesList } = useQuery(basicBillTypeQuery());
  const [currentExpiredTimeId, setCurrentExpiredTimeId] = useState<string>();
  const { hasAuth: canEditExpiredTime } = useAuthProps({ authId: '814' });

  const { refreshScrollMessage } = useTopScrollMessage();

  const { mutate: updateExpiredTime } = useMutation(basicExpiredModifyUpdate);

  const handleUpdateExpiredTime = (
    record: ResponseExpiredData,
    value?: DatePickerProps['value'],
  ) => {
    const params: RequestExpiredModifyData = { ids: [record.id] };
    if (value) {
      params.expiredTime = formatDateAndTime(value, 'YMDEnd');
      const isBefore = dayjs(Date.now()).isBefore(dayjs(value)); // 新到期时间是否大于当前时间
      if (!isBefore) {
        // 新到期时间小于当前时间，不显示弹窗，直接调接口
        void updateExpiredTime(params)
          .then((res) => {
            if (res.success) {
              tableRef.current?.reload();
              void refreshScrollMessage({ delay: true });
            }
          })
          .finally(() => setCurrentExpiredTimeId(void 0));
        return;
      }
    }

    Modal.confirm({
      title: '提示',
      icon: null,
      content: (
        <Typography.Text type="secondary">
          修改到期时间后，如果当前单据未超期，则单据会从超期应收列表中移除，可到应收账款汇总中查看此单据。
        </Typography.Text>
      ),
      onOk: () => {
        void updateExpiredTime(params)
          .then((res) => {
            if (res.success) {
              tableRef.current?.reload();
              void refreshScrollMessage({ delay: true });
            }
          })
          .finally(() => setCurrentExpiredTimeId(void 0));
      },
      onCancel: () => setCurrentExpiredTimeId(void 0),
    });
  };

  // 跳转单据详情
  const handleToDetailByBillTypes = (record: ResponseExpiredData) => {
    const billType = record.billType;
    const pageRoute = getPageRouteByBillType(billType);
    if (pageRoute) {
      openTab(pageRoute, {
        search: { id: record.billId },
      });
    }
  };

  const handleOpenExpiredTime = (record: ResponseExpiredData) => {
    if (canEditExpiredTime) {
      setCurrentExpiredTimeId(record.id);
    }
  };

  const expiredTimeLinkStyle = useMemo(() => {
    if (canEditExpiredTime) {
      return undefined;
    }
    return {
      color: '#000000',
      cursor: 'default',
    };
  }, [canEditExpiredTime]);

  const searchColumns: QueryFormListItem[] = [
    {
      type: 'rangePicker',
      key: 'billDateRange',
      formItemProps: {
        label: '单据日期',
        name: 'billDateRange',
      },
      fieldProps: {
        needMinDate: true,
        placeholder: '请选择时间范围',
        format: defaultDateFormat.time,
        allowClear: true,
        showTime: true,
        fieldNames: {
          start: 'billStartTime',
          end: 'billEndTime',
        },
      },
    },
    {
      type: 'clientTableSelect',
      key: 'customers',
      formItemProps: {
        label: '客户',
        name: 'customers',
      },
      fieldProps: {
        mode: 'multiple',
        manual: true,
        labelInValue: true,
      },
    },
    {
      type: 'select',
      key: 'creditAvailableStatus',
      formItemProps: {
        label: '信用可用状态',
        name: 'creditAvailableStatus',
      },
      fieldProps: {
        placeholder: '请选择',
        options: enumToOptions(CreditAvailableStatusEnum),
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      type: 'select',
      key: 'billTypes',
      formItemProps: {
        label: '单据类型',
        name: 'billTypes',
      },
      fieldProps: {
        mode: 'multiple',
        options: typesList?.expiredEnums || [],
        maxTagCount: 'responsive',
        onChange: (keys: string[]) => {
          const { expiredEnums = [] } = typesList || {};
          if (!expiredEnums?.length || keys.length === 0) {
            setBusinessTypes([]);
            return;
          }

          const selectedBillTypes = keys
            .map((key) => expiredEnums.find((item) => item.value === key))
            .filter((r) => Boolean(r)) as BillTypeDataValue[];
          const businessTypes = selectedBillTypes.map((r) => r.children).flat();
          setBusinessTypes(businessTypes as CommonSelectEnumString[]);
        },
      },
    },
    {
      type: 'select',
      key: 'businessTypes',
      formItemProps: {
        label: '业务类型',
        name: 'businessTypes',
      },
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 'responsive',
        options: businessTypes,
      },
    },
    {
      type: 'staffTableSelect',
      key: 'salesManIds',
      formItemProps: {
        label: '业务员',
        name: 'salesManIds',
      },
      fieldProps: {
        mode: 'multiple',
        manual: true,
      },
    },
    {
      type: 'rangePicker',
      key: 'expiredDateRange',
      formItemProps: {
        label: '还款到期时间',
        name: 'expiredDateRange',
      },
      fieldProps: {
        needMinDate: true,
        placeholder: '请选择时间范围',
        allowClear: true,
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
        fieldNames: {
          start: 'expiredStartTime',
          end: 'expiredEndTime',
        },
      },
    },
  ];

  const tableColumns: TableColumnType<ResponseExpiredData>[] = [
    {
      width: 'time',
      title: '录单时间',
      key: 'billDateTime',
    },
    {
      width: 'number',
      title: '单据类型',
      key: 'billTypeName',
    },
    {
      width: 'billNo',
      title: '单据编号',
      key: 'billNo',
      render: (text: string, record: ResponseExpiredData) => (
        <Typography.Link onClick={() => handleToDetailByBillTypes(record)}>
          {text}
        </Typography.Link>
      ),
    },
    {
      width: 'action',
      title: '业务类型',
      key: 'businessName',
    },
    {
      title: '客户',
      key: 'customerName',
    },
    {
      title: '信用可用状态',
      key: 'creditAvailableStatusName',
      render: (_, record) => {
        return record?.creditAvailableStatus ? (
          <Tag color="green">生效中</Tag>
        ) : (
          <Tag color="red">已冻结</Tag>
        );
      },
    },
    {
      width: 'number',
      title: '单据金额',
      key: 'receivableAmount',
    },
    {
      width: 'number',
      title: '已收金额',
      key: 'receivedAmount',
    },
    {
      width: 'number',
      title: '待收款金额',
      key: 'receivableArrearsAmount',
    },
    {
      width: 'time',
      title: '还款到期时间',
      key: 'expiredTime',
      render: (value: string, record: ResponseExpiredData) => {
        return (
          <Flex>
            {currentExpiredTimeId === record.id ? (
              <DatePicker
                defaultPickerValue={dayjs(value)}
                defaultValue={dayjs(value)}
                minDate={dayjs('1990')}
                open
                onOpenChange={(open) => {
                  if (!open) {
                    setCurrentExpiredTimeId(void 0);
                  }
                }}
                onChange={(value) => {
                  if (value) {
                    handleUpdateExpiredTime(record, value);
                  } else {
                    // 清空到期时间
                    handleUpdateExpiredTime(record);
                  }
                }}
              />
            ) : (
              <Typography.Link
                onClick={() => handleOpenExpiredTime(record)}
                style={expiredTimeLinkStyle}
              >
                {formatDateAndTime(value, 'YMD')}
              </Typography.Link>
            )}
          </Flex>
        );
      },
    },
    {
      width: 'number',
      title: '超期天数',
      key: 'expiredDays',
    },
    {
      width: 'action',
      title: '操作',
      dataIndex: 'operation',
      key: 'operation',
      fixed: 'right',
      needExport: false,
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <OperationLogModal
                    id={record.id}
                    operateModule={routerMap.overdueReceivables.name}
                    searchSource={SystemLogType.ERP}
                    tableId="1742378097"
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];

  return {
    searchColumns,
    tableColumns,
    setBusinessTypes,
  };
};
