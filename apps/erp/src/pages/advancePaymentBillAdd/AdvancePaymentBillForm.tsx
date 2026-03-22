import {
  BillSynergyTipsModal,
  DynamicDataEditableTable,
  MerchantSelectWithSynergy,
  ReceiptWatermark,
} from '@/components/biz';
import { useUserInfo } from '@/store/system';
import {
  Alert,
  AttachmentUpload,
  Button,
  ColumnWidth,
  Condition,
  ConfigForm,
  Flex,
  Form,
  Partition,
  Select,
  type EditableTableColumnType,
  type FormItemConfigDTO,
  type IOption,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  toNumber,
  type CommonRecord,
} from '@slt/base-utils';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  userLikeName,
  type BillDetailListDTO,
} from '@slt/services';
import { BillTypeEnum, FinanceBillStatusType, MerchantType } from '@slt/utils';
import { createStyles } from 'antd-style';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useMemo } from 'react';
import type { AdvancePaymentBillFormProps } from './AdvancePaymentBillForm.types';
import { useAdvancePaymentBillForm } from './useAdvancePaymentBillForm';
import { UploadStatus, type UploadFile } from '@slt/upload-core';

export const AdvancePaymentBillForm = (props: AdvancePaymentBillFormProps) => {
  const {
    form,
    departmentOptions,
    isAdd,
    isDetail,
    echoLoading,
    saveLoading,
    checkLoading,
    isAdvancePayment,
    editableTableRef,
    repeatedBillNo,
    repeatBillNoChange,
    initInfo,
    totalAmount,
    synergyBillModalRef,
    synergyInfo,
    billOperateInfo,
    merchantSelectRef,
    rules,
    handleCancel,
    handleSubmit,
    handleSelectedAccount,
    handleDetailPageClickAdd,
    handleDetailPageClickEdit,
    handleValuesChange,
    handleFinish,
    handleSaveDraft,
    handleSave,
    getFormatValues,
    handleAfterUpload,
  } = useAdvancePaymentBillForm(props);

  const {
    primaryBtn,
    billBtnShowMap,
    isSynergyWaitAudit,
    isSynergyAuditReject,
    roleTextDuringAudit,
    handleSynergyPass,
    handleSynergyReject,
  } = billOperateInfo;
  const userInfo = useUserInfo();
  const { styles } = useStyles();

  const billType = useMemo(
    () =>
      isAdvancePayment ? BillTypeEnum['预付款单'] : BillTypeEnum['预收款单'],
    [isAdvancePayment],
  );

  const merchantType = useMemo(
    () => (isAdvancePayment ? MerchantType.SUPPLIER : MerchantType.DISTRIBUTOR),
    [isAdvancePayment],
  );

  const merchantText = useMemo(
    () => (isAdvancePayment ? '供应商' : '客户'),
    [isAdvancePayment],
  );

  const baseInfoConfigs = useMemo(() => {
    const configs: FormItemConfigDTO[] = [
      {
        key: 'billNo',
        type: 'input',
        fieldProps: {
          disabled: isDetail,
          placeholder: '请输入',
          maxLength: 20,
        },
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
          rules: [
            { required: true, message: '请输入' },
            {
              validator: (_, value: string) => {
                if (repeatedBillNo) {
                  const isSame = value === repeatedBillNo;
                  if (repeatBillNoChange && isSame) {
                    // 上一次保存时判断为重复编号，手动修改内容还是为重复编号
                    return Promise.reject(new Error('编号重复，请重新填写'));
                  } else if (isSame) {
                    return Promise.reject(new Error('请重新填写单据编号'));
                  }
                }

                return Promise.resolve();
              },
            },
          ],
        },
      },
      {
        key: 'billDateTime',
        type: 'datePicker',
        fieldProps: {
          showTime: true,
          disabled: isDetail,
          needMinDate: true,
          format: defaultDateFormat.time,
        },
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
          initialValue: dayjs(),
          rules: [{ required: true, message: '请选择' }],
        },
      },
      {
        key: 'customer',
        formItemProps: {
          name: 'customer',
          label: merchantText,
          rules: [{ required: true, message: '请选择' }],
        },
        renderFormItem: () => (
          <MerchantSelectWithSynergy
            ref={merchantSelectRef}
            disabled={isDetail || isSynergyWaitAudit || isSynergyAuditReject}
            merchantType={merchantType}
            billType={billType}
            params={{
              ...(isAdvancePayment
                ? { enable: true, supplierType: 2 } // 供应商需查询物流数据
                : { enable: true }),
            }}
            request={
              isAdvancePayment
                ? basicSupplierMerchantSelectInput
                : basicDistributorMerchantSelectInput
            }
          />
        ),
      },
      {
        key: 'salesMan',
        type: 'staffSelect',
        fieldProps: {
          placeholder: '请选择',
          labelInValue: true,
          disabled: isDetail,
          request: userLikeName,
        },
        formItemProps: {
          label: '业务员',
          name: 'salesMan',
        },
      },
      {
        key: 'departmentIdList',
        type: 'cascader',
        fieldProps: {
          placeholder: '请选择',
          disabled: isDetail,
          options: departmentOptions,
          changeOnSelect: true,
          fieldNames: {
            label: 'title',
            value: 'key',
            children: 'children',
          },
        },
        formItemProps: {
          label: '部门',
          name: 'departmentIdList',
        },
      },
      {
        key: 'remark',
        type: 'input',
        fieldProps: {
          placeholder: '请输入',
          disabled: isDetail,
          maxLength: 200,
        },
        formItemProps: {
          label: '单据备注',
          name: 'remark',
        },
      },
    ];
    return configs;
  }, [
    departmentOptions,
    isAdvancePayment,
    isDetail,
    repeatedBillNo,
    repeatBillNoChange,
    isSynergyWaitAudit,
    isSynergyAuditReject,
    merchantSelectRef,
    merchantType,
    merchantText,
    billType,
  ]);

  const columns = useMemo(
    (): EditableTableColumnType<BillDetailListDTO>[] => [
      {
        title: '账户名称',
        key: 'account',
        valueType: 'bankAccountSelect',
        width: 280,
        formItemProps: {
          rules: [
            {
              required: true,
              message: '请选择账户名称',
            },
          ],
          validateTrigger: ['onChange', 'onBlur'],
          style: { width: '100%' },
        },
        fieldProps: {
          disabled: isDetail,
          labelInValue: true,
          allowClear: false,
          placeholder: '请选择',
          request: financeSettleAccountSelectInput,
          params: {
            enable: true,
          },
        },
        fieldPropsWithRecord: (record) => {
          return {
            onSelect: (option: IOption) => {
              handleSelectedAccount(option?.value || '', record?.key || '');
            },
            customizeOptions: (data: CommonRecord[]) => {
              const dataSource = form.getFieldValue('detailData') || [];

              return data.map((item) => {
                const isDisabled = Boolean(
                  dataSource.find((r) => {
                    return (
                      r?.account?.value === item.value &&
                      record?.account?.value !== item.value
                    );
                  }),
                );
                return (
                  <Select.Option
                    {...item}
                    disabled={isDisabled}
                    value={item.value}
                    key={item.value}
                  >
                    {item.key}
                  </Select.Option>
                );
              });
            },
          };
        },
      },
      {
        title: '账户编码',
        key: 'accountNo',
        width: 280,
        editable: false,
      },
      {
        title: '结算方式',
        key: 'settleType',
        valueType: 'settlementMethodSelect',
        width: 280,
        fieldProps: {
          placeholder: '请选择',
          labelInValue: true,
          disabled: isDetail,
          request: financeSettleTypeConfigSelectInput,
          params: {
            enable: true,
          },
        },
        formItemProps: {
          style: { width: '100%' },
        },
      },
      {
        title: '金额',
        key: 'amount',
        width: 280,
        valueType: 'inputNumberPrice',
        fieldProps: {
          disabled: isDetail,
          max: 9999999999,
          min: -9999999999,
        },
        formItemProps: {
          validateFirst: true,
          rules: [
            {
              required: true,
              message: '请输入金额',
            },
            {
              validator: (_, value) => {
                if (!isNil(value) && toNumber(value) === 0) {
                  return Promise.reject('金额不能为0');
                }
                return Promise.resolve();
              },
            },
          ],
          validateTrigger: ['onChange', 'onBlur'],
          style: { width: '100%' },
        },
      },
      {
        title: '明细备注',
        key: 'remark',
        width: 280,
        valueType: 'input',
        fieldProps: { maxLength: 200, disabled: isDetail },
        formItemProps: {
          style: { width: '100%' },
        },
      },
    ],
    [isDetail, handleSelectedAccount, form],
  );

  return (
    <Flex vertical className="h-full w-full overflow-hidden">
      <Flex vertical className={styles.advance_payment_bill_form}>
        <Form
          autoFocusField={false}
          enableUnsavedWarning={!isDetail}
          form={form}
          loading={echoLoading}
          id="advancePaymentBillForm"
          initialValues={initInfo}
          labelWidth={80}
          onValuesChange={handleValuesChange}
        >
          <Flex vertical className="h-full w-full" gap={8}>
            <Partition
              title="基本信息"
              className="relative"
              titleJustify="flex-start"
              extraNode={
                synergyInfo?.rejectReason ? (
                  <Alert
                    showIcon
                    type="error"
                    message={`${roleTextDuringAudit}拒绝当前协同单据，拒绝原因：${synergyInfo.rejectReason}`}
                    className="flex-1"
                  />
                ) : null
              }
            >
              <ReceiptWatermark
                showWatermark={isDetail}
                sceneType="finance"
                billStatus={initInfo?.billStatus}
              />
              <ConfigForm proportion={4} list={baseInfoConfigs} />
            </Partition>
            <Partition title={isAdvancePayment ? '预付明细' : '预收明细'}>
              <Form.Item
                name="detailData"
                rules={rules}
                wrapperCol={{ span: 24 }}
              >
                <DynamicDataEditableTable
                  editableTableRef={editableTableRef}
                  showAddDelBtn={!isDetail}
                  showRowSelection={!isDetail}
                  tableProps={{
                    id: `${billType}_setAnomalyPriorityTable`,
                    columns,
                    summaryData: { amount: totalAmount },
                    scroll: { y: 220 },
                    virtual: true,
                    resizableHeader: true,
                    showIndex: true,
                  }}
                />
              </Form.Item>
            </Partition>
            <Partition title="单据附件" className="flex-1">
              <Form.Item
                name="billAttachmentList"
                wrapperCol={{ span: 24 }}
                className="mb-0"
                rules={[
                  {
                    validator: (_, value: UploadFile[]) => {
                      if (!value) {
                        return Promise.resolve();
                      }

                      const hasNoSuccess = value.some((file) => {
                        return file.status !== UploadStatus.Done;
                      });
                      if (hasNoSuccess) {
                        return Promise.reject(
                          new Error('存在附件没有上传成功'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
                validateTrigger={['onChange']}
              >
                <AttachmentUpload
                  maxCount={10}
                  handleAfterUpload={handleAfterUpload}
                />
              </Form.Item>
            </Partition>
          </Flex>
        </Form>
      </Flex>

      <Flex className="items-center justify-between border-t border-solid border-fill bg-white p-sm">
        <Flex gap={24}>
          <span>
            制单人：
            {isAdd ? userInfo?.showName || '' : initInfo?.createUserName || ''}
          </span>
          <Condition visible={!isAdd}>
            <span>制单时间：{initInfo?.gmtCreate || ''}</span>
            <span>保存时间：{initInfo?.gmtModified || ''}</span>
          </Condition>
        </Flex>

        <Flex gap={8}>
          <Button size="large" onClick={handleCancel}>
            {isDetail ? '关闭' : '取消'}
          </Button>

          <Condition visible={billBtnShowMap.edit}>
            <Button
              size="large"
              type={primaryBtn === 'edit' ? 'primary' : 'default'}
              onClick={handleDetailPageClickEdit}
            >
              编辑
            </Button>
          </Condition>
          <Condition visible={billBtnShowMap.add}>
            <Button
              size="large"
              type={primaryBtn === 'add' ? 'primary' : 'default'}
              onClick={handleDetailPageClickAdd}
            >
              新增
            </Button>
          </Condition>

          <Condition visible={billBtnShowMap.synergyTempSave}>
            <Button
              size="large"
              type={primaryBtn === 'synergyTempSave' ? 'primary' : 'default'}
              onClick={() => handleSubmit(FinanceBillStatusType['暂存'])}
            >
              暂存
            </Button>
          </Condition>

          <Condition visible={billBtnShowMap.synergyAudit}>
            <Button size="large" onClick={handleSynergyReject}>
              拒绝
            </Button>
            <Button size="large" type="primary" onClick={handleSynergyPass}>
              通过
            </Button>
          </Condition>

          <Condition visible={billBtnShowMap.saveDraft}>
            <Button
              size="large"
              loading={saveLoading || checkLoading}
              onClick={handleSaveDraft}
            >
              保存成草稿
            </Button>
          </Condition>
          <Condition visible={billBtnShowMap.save}>
            <Button
              size="large"
              type="primary"
              loading={saveLoading || checkLoading}
              onClick={() => handleSubmit()}
            >
              保存
            </Button>
          </Condition>
        </Flex>
      </Flex>
      <BillSynergyTipsModal
        ref={synergyBillModalRef}
        merchantType={merchantType}
        onFinish={handleFinish}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ prefixCls, token, css }) => {
  return {
    advance_payment_bill_form: css`
      flex: 1;
      overflow-y: auto;
      /* background-color: ${token.colorWhite}; */

      .${prefixCls}-spin-nested-loading {
        height: 100%;
        .${prefixCls}-spin-container {
          height: 100%;

          .${prefixCls}-form {
            height: 100%;
            display: flex;
            flex-direction: column;
          }
        }
      }
    `,
  };
});
