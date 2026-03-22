import {
  AttachmentUpload,
  ConfigForm,
  Flex,
  Form,
  Partition,
  type FormItemConfigDTO,
  type IOption,
} from '@slt/base-ui';
import { useAdjustmentBillForm } from './useAdjustmentBillForm';
import type { AdjustmentBillFormProps } from './AdjustmentBillForm.type';
import { useCallback, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  BillTypeEnum,
  FinanceBillStatusType,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  iacUserSelectInputMore,
} from '@slt/services';
import { useDepartments } from '@slt/biz-ui';
import {
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { DetailInfoEditableTable } from './DetailInfoEditableTable';
import { businessTypeOptions } from '@/constants/billTypeAndBusinessTypeOptions';
import { createStyles } from 'antd-style';
import { ResultModal } from '@/components/biz/receipt/components/resultModal/ResultModal';
import { UploadStatus, type UploadFile } from '@slt/upload-core';

export const AdjustmentBillForm = (props: AdjustmentBillFormProps) => {
  const {
    type,
    isView,
    form,
    isPayment,
    receiptTypeText,
    initInfo,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    btnLoading,
    formLoading,
    uneditableTipsModalOpen,
    uneditableReasonList,
    tabSearch,
    handleReset,
    handleLinkToListPage,
    handleGetBeforeAdjustAmount,
    toAddBillPage,
    toEditBillPage,
    handleSave,
    handleSaveDraft,
    handleFormatFormValues,
    handleSaveBill,
    onCancelTabPage,
    handleBusinessTypeChange,
    handleSaveContinue,
    handleRegenerateBillNo,
    handleManualEditBillNo,
    onSalesManChange,
    handleAfterUpload,
  } = useAdjustmentBillForm(props);
  const { departmentOptions } = useDepartments();
  const { styles } = useStyles();

  /** 客户/供应商下拉传参 */
  const customerQueryParams = useMemo(() => {
    if (isPayment) {
      return {
        enable: true,
        supplierType: 2,
        merchantSupplierTypeList: [
          TenantQueryNamePrintingType.普通供应商,
          TenantQueryNamePrintingType.出版社,
          TenantQueryNamePrintingType.印刷厂,
        ],
      };
    } else {
      return {
        enable: true,
      };
    }
  }, [isPayment]);

  const basicInfoConfigs = useMemo(
    (): FormItemConfigDTO[] => [
      {
        type: 'input',
        key: 'billNo',
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
          rules: [
            { required: true, message: '请输入' },
            {
              validator(_, value) {
                if (!value || !billNoRepeatRef.current) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(billNoRepeatRef.current));
              },
            },
          ],
        },
        fieldProps: {
          disabled: isView,
          placeholder: '请输入',
          maxLength: 20,
          onChange: () => {
            billNoRepeatRef.current = undefined;
          },
        },
      },
      {
        type: 'datePicker',
        key: 'billDateTime',
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
          initialValue: dayjs(),
          rules: [{ required: true, message: '请选择' }],
        },
        fieldProps: {
          disabled: isView,
          showTime: true,
          needMinDate: true,
        },
      },
      {
        type: 'select',
        key: 'businessType',
        formItemProps: {
          label: '业务类型',
          name: 'businessType',
          rules: [{ required: true, message: '请选择' }],
        },
        fieldProps: {
          disabled: isView || tabSearch?.statementId,
          options: businessTypeOptions['TZ31000'],
          onChange: handleBusinessTypeChange,
        },
      },
      {
        type: 'apiSelect',
        key: 'customer',
        formItemProps: {
          label: '调账对象',
          name: 'customer',
          rules: [{ required: true, message: '请选择' }],
        },
        fieldProps: {
          disabled: isView || tabSearch?.statementId,
          labelInValue: true,
          allowClear: false,
          params: customerQueryParams,
          request: isPayment
            ? basicSupplierMerchantSelectInput
            : basicDistributorMerchantSelectInput,
          onChange: handleGetBeforeAdjustAmount,
        },
      },
      {
        type: 'staffSelect',
        key: 'salesMan',
        formItemProps: {
          label: '业务员',
          name: 'salesMan',
        },
        fieldProps: {
          disabled: isView,
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          params: { enable: true },
          request: iacUserSelectInputMore,
        },
      },
      {
        type: 'cascader',
        key: 'departmentIdList',
        formItemProps: {
          label: '部门',
          name: 'departmentIdList',
        },
        fieldProps: {
          disabled: isView,
          placeholder: '请选择',
          allowClear: true,
          changeOnSelect: true,
          fieldNames: { label: 'title', value: 'key' },
          options: departmentOptions,
        },
      },
      {
        type: 'input',
        key: 'remark',
        formItemProps: {
          label: '单据备注',
          name: 'remark',
        },
        fieldProps: {
          disabled: isView,
          maxLength: 200,
        },
      },
    ],
    [
      isView,
      handleBusinessTypeChange,
      customerQueryParams,
      isPayment,
      handleGetBeforeAdjustAmount,
      departmentOptions,
      billNoRepeatRef,
      tabSearch,
    ],
  );

  return (
    <Flex vertical className={styles.bill_form}>
      <Form
        enableUnsavedWarning={!isView}
        id="adjustmentBillForm"
        form={form}
        initialValues={initInfo}
        labelWidth={80}
        loading={formLoading}
        onValuesChange={onSalesManChange}
      >
        <Flex vertical className="h-full w-full" gap={8}>
          <Partition title="调账单">
            <ConfigForm list={basicInfoConfigs} proportion={4} />
            <ReceiptWatermark
              showWatermark={!!(isView && initInfo?.billStatus)}
              billStatus={initInfo?.billStatus}
            />
          </Partition>
          <Partition title="调账明细">
            <Form.Item name="detailData" noStyle>
              <DetailInfoEditableTable
                type={type}
                form={form}
                receiptTypeText={receiptTypeText}
                editableTableRef={editableTableRef}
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
                      return Promise.reject(new Error('存在附件没有上传成功'));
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
      <ReceiptFooter
        billType={BillTypeEnum['调账单']}
        pageType={type}
        detailInfo={initInfo}
        saveLoading={btnLoading}
        saveDraftLoading={btnLoading}
        addAuthId={authIdsMap.adjustmentBill.add}
        editAuthId={authIdsMap.adjustmentBill.edit}
        handleAdd={toAddBillPage}
        handleEdit={toEditBillPage}
        handleSave={handleSave}
        handleCancel={onCancelTabPage}
      />
      <SaveFailedReasonModal
        ref={saveFailedReasonModalRef}
        onSaveContinue={handleSaveContinue}
        onCreateReceiptNo={handleRegenerateBillNo}
        onEditReceiptNo={handleManualEditBillNo}
      />
      <ResultModal
        title="该单据不允许编辑，原因如下"
        visible={uneditableTipsModalOpen}
        resultList={uneditableReasonList}
        handleClose={handleReset}
        handleLink={handleLinkToListPage}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    bill_form: css`
      width: 100%;
      height: 100%;

      .${prefixCls}-spin-nested-loading {
        flex: 1;
        .${prefixCls}-spin-container {
          height: 100%;
          .${prefixCls}-form {
            height: 100%;
            overflow: hidden;
          }
        }
      }
    `,
  };
});
