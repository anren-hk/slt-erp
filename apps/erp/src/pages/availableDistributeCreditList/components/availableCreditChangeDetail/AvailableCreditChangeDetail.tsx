import {
  Button,
  Condition,
  ConfigForm,
  Empty,
  Flex,
  Form,
  IconFont,
  Input,
  ReloadOutlined,
  Typography,
  // SysTooltip,
  // TableOperationGroup,
  type FormItemConfigDTO,
  type InputProps,
  type NewFormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  enumTransformArray,
  type CommonRecord,
} from '@slt/base-utils';
import {
  BizTable,
  type BizTableColumnType,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  financeAccountChangeReportDistributionChanges,
  financeAccountChangeReportSupplierChanges,
  type FinanceAccountChangeReportCommonParams,
  type FinanceAccountChangeReportDTO,
  type FinanceAccountChangeReportSupplierChangesDTO,
  type FinanceAccountChangesDetailVO,
} from '@slt/services';
import {
  // BillTypeEnum,
  CooperativeStatusEnum,
  getDateTimeRangesMap,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef, useState } from 'react';
// import { CheckRelevanceBillModal } from '../checkRelevanceBillModal/CheckRelevanceBillModal';
import {
  billTypeOptions,
  DirectionType,
  EntryChangeType,
  ExpenditureChangeType,
  referBillTypeOptions,
} from '../../data';
import { AvailableCreditInfo } from '../availableCreditInfo/AvailableCreditInfo';
import type { CreditChangeDetailFormValues } from '../creditChangeDetail/CreditChangeDetail.types';
import { StatisticsItem } from '@/components/biz/StatisticsItem';
import { DetailStatistics } from '../detailStatistics/DetailStatistics';
import type { DetailStatisticsDTO } from '../detailStatistics/DetailStatistics.type';

type Props = {
  isDistributor: boolean;
  customerId?: string;
  form: NewFormInstance<CreditChangeDetailFormValues>;
  creditInfo?: FinanceAccountChangeReportDTO;
  refreshLoading: boolean;
  onGetCreditInfo: () => void;
};

type ChangeDetailDTO = FinanceAccountChangeReportSupplierChangesDTO;

const borderLessInputProps: InputProps = {
  disabled: true,
  placeholder: '',
  variant: 'borderless',
  className: 'w-[100px] !cursor-default !text-red',
};

/**
 * @name 可用额度变动明细
 */
export const AvailableCreditChangeDetail = (props: Props) => {
  const {
    isDistributor,
    customerId,
    form,
    creditInfo,
    refreshLoading,
    onGetCreditInfo,
  } = props;

  const { styles } = useStyles();
  const tableRef = useRef<BizTableRef<ChangeDetailDTO>>(null);

  const [tableSearchForm] =
    Form.useForm<FinanceAccountChangeReportCommonParams>();
  const [statisticsInfo, setStatisticsInfo] = useState<DetailStatisticsDTO>();

  const customerText = useMemo(
    () => (isDistributor ? '分销商' : '供应商'),
    [isDistributor],
  );

  const searchColumns = useMemo(
    () =>
      [
        {
          type: 'quickRangePicker',
          formItemProps: { label: '额度创建时间', name: 'gmtCreate' },
          fieldProps: {
            needMinDate: true,
            showTime: true,
            allowClear: true,
            fieldNames: {
              start: 'startTime',
              end: 'endTime',
            },
          },
        },
        {
          type: 'select',
          formItemProps: { label: '入账类型', name: 'entryType' },
          fieldProps: {
            placeholder: '请选择',
            options: enumTransformArray(EntryChangeType),
          },
        },
        {
          type: 'select',
          formItemProps: { label: '支出类型', name: 'expenditureType' },
          fieldProps: {
            placeholder: '请选择',
            options: enumTransformArray(ExpenditureChangeType),
          },
        },
        ...(isDistributor
          ? [
              {
                type: 'select',
                formItemProps: { label: '单据类型', name: 'billType' },
                fieldProps: {
                  placeholder: '请选择',
                  options: billTypeOptions,
                },
              },
              {
                type: 'input',
                formItemProps: { label: '单据编号', name: 'billNo' },
                fieldProps: { placeholder: '请输入' },
              },
              {
                key: 'shopId',
                type: 'shopSelect',
                fieldProps: {
                  placeholder: '请选择店铺',
                },
                formItemProps: { label: '店铺', name: 'shopId' },
              },
              {
                type: 'input',
                formItemProps: { label: '线上交易单号', name: 'referBillNo' },
                fieldProps: {
                  placeholder: '请输入',
                },
              },
            ]
          : [
              {
                type: 'select',
                formItemProps: { label: '内部单据类型', name: 'referBillType' },
                fieldProps: {
                  placeholder: '请选择',
                  options: referBillTypeOptions,
                },
              },
              {
                type: 'input',
                formItemProps: { label: '内部单据编号', name: 'billNo' },
                fieldProps: { placeholder: '请输入' },
              },
            ]),
      ] as QueryFormListItem[],
    [isDistributor],
  );

  const columns = useMemo(
    () =>
      [
        { title: '单据编号', key: 'billNo' },
        ...(isDistributor
          ? []
          : [
              { title: '内部关联单据编号', key: 'referBillNo' },
              { title: '内部关联单据类型', key: 'referBillTypeDesc' },
            ]),
        { title: '线上交易单号', key: 'onlinePayBillNo' },
        {
          title: '单据类型',
          key: 'billTypeDesc',
        },
        { title: '单据时间', key: 'billDateTime' },
        { title: '额度创建时间', key: 'created' },
        { title: '类型', key: 'changeTypeName' },
        { title: '可用信用额度变化', key: 'creditChangeAmount', width: 140 },
        {
          title: `可用预${isDistributor ? '收' : '付'}额度变化`,
          key: 'advanceChangeAmount',
          width: 140,
        },
        { title: '变化后可用额度', key: 'availableTotalAmount', width: 140 },
      ] as BizTableColumnType<ChangeDetailDTO>[],
    [isDistributor],
  );

  const initialValues = useMemo(() => {
    const last7Days = getDateTimeRangesMap().last7Days;
    return {
      gmtCreate: last7Days,
      startTime: last7Days[0].format(defaultDateFormat.startTime),
      endTime: last7Days[1].format(defaultDateFormat.lastTime),
    };
  }, []);

  const basicConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        type: 'clientTableSelect',
        formItemProps: {
          label: '分销商',
          name: 'distributorId',
          style: { margin: 0 },
          hidden: !isDistributor,
        },
        fieldProps: {
          placeholder: '请选择',
          allowClear: false,
          params: {
            cooperationStatus: CooperativeStatusEnum.已合作,
            doubleBillSynergy: true,
            permission: false,
          },
          selectTableProps: {
            selectField: 'key',
          },
          request: basicDistributorMerchantSelectInput,
        },
      },
      {
        type: 'supplierTableSelect',
        formItemProps: {
          label: '供应商',
          name: 'supplierId',
          style: { margin: 0 },
          hidden: isDistributor,
        },
        fieldProps: {
          placeholder: '请选择',
          allowClear: false,
          selectTableProps: {
            selectField: 'key',
          },
          params: {
            cooperationStatus: CooperativeStatusEnum.已合作,
            doubleBillSynergy: true,
            permission: false,
          },
          request: basicSupplierMerchantSelectInput,
        },
      },
      {
        colProps: { span: 18 },
        needFormItemWrap: false,
        renderFormItem: () => (
          <Flex>
            <Form.Item
              label="合作状态"
              name="collaborateStatus"
              style={{ margin: 0 }}
            >
              <Input {...borderLessInputProps} />
            </Form.Item>
            <Form.Item
              label="财务协同"
              name="financeSynergy"
              style={{ margin: 0 }}
            >
              <Input {...borderLessInputProps} />
            </Form.Item>
            <AvailableCreditInfo
              creditInfo={creditInfo}
              extraNode={
                <>
                  {isDistributor ? null : (
                    <span className="text-red">
                      注：以下可用额度变动明细数据均取自供应商系统
                    </span>
                  )}
                  <Flex className="flex-1" justify="flex-end">
                    <Button
                      color="primary"
                      variant="link"
                      className="p-0 text-base"
                      icon={<ReloadOutlined />}
                      loading={refreshLoading}
                      onClick={onGetCreditInfo}
                    />
                  </Flex>
                </>
              }
            />
          </Flex>
        ),
      },
    ];
    return configs;
  }, [isDistributor, creditInfo, refreshLoading, onGetCreditInfo]);

  const handleTableSearchFormChange = useCallback(
    (changed: CommonRecord) => {
      if ('entryType' in changed && changed?.entryType) {
        // 选择入账类型，需要重置出账类型
        tableSearchForm.resetFields(['expenditureType']);
      } else if ('expenditureType' in changed && changed?.expenditureType) {
        // 选择出账类型，需要重置入账类型
        tableSearchForm.resetFields(['entryType']);
      }
    },
    [tableSearchForm],
  );

  return (
    <Flex vertical className="h-full">
      <Form
        form={form}
        labelWidth={70}
        requiredMark={false}
        enableUnsavedWarning={false}
        className="mb-xs bg-white px-[18px] py-sm"
      >
        <ConfigForm proportion={4} list={basicConfigs} />
      </Form>
      <Flex vertical className="h-0 flex-1 bg-white">
        <Condition visible={!!customerId}>
          <BizTable
            isTableFullScreen={false}
            className={styles.detail_table}
            search={{
              form: tableSearchForm,
              searchColumns,
              initialValues,
              onValuesChange: handleTableSearchFormChange,
            }}
            table={{
              id: 'availableCreditChangeDetailTable',
              rowKey: 'id',
              columns,
              tableRef,
              rowSelection: false,
              extraScrollY: 24,
            }}
            requestConfig={{
              extraParams: { merchantId: customerId },
              api: isDistributor
                ? financeAccountChangeReportDistributionChanges
                : financeAccountChangeReportSupplierChanges,
              transformTableData: (data) => {
                const {
                  inCount = 0,
                  inAmount = '0.00',
                  outCount = 0,
                  outAmount = '0.00',
                } = data as FinanceAccountChangesDetailVO;
                setStatisticsInfo({
                  inCount,
                  inAmount,
                  outCount,
                  outAmount,
                });
                return data.page;
              },
              beforeData: {
                beforeSearchData: (params) => {
                  // 入账类型和出账类型使用同一个字段传给后端
                  const { entryType, expenditureType, ...restParams } = params;
                  const hasEntryValue = !!entryType && !expenditureType;
                  return {
                    ...restParams,
                    changeType: hasEntryValue ? entryType : expenditureType,
                    direction: hasEntryValue
                      ? DirectionType.入账类型
                      : DirectionType.支出类型,
                  };
                },
              },
            }}
            toolbar={{
              left: (
                <DetailStatistics
                  statisticsInfo={statisticsInfo}
                  isDistributor={isDistributor}
                />
              ),
            }}
          />
        </Condition>
        <Condition visible={!customerId}>
          <Empty description={`请先选择${customerText}`} />
        </Condition>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    detail_table: css`
      .${prefixCls}-form {
        padding-bottom: 0 !important;
        margin-bottom: 0 !important;
      }
    `,
  };
});
