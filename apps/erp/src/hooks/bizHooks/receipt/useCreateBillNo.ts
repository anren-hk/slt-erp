import { useCallback, useEffect } from 'react';
import { type FormInstance } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { YTRequest } from '@slt/net';

type CreateBillNoProps = {
  /**根据业务类型生成单据编号接口 */
  request: (businessType: string) => YTRequest<{ billNo: string }>;
  /**是否需要生成-新增才需要生成 */
  needCreate: boolean;
  /**当前业务类型 */
  businessType: string;
  form: FormInstance;
  /**单据编号-表单名称 */
  billNoFormItemName: string;
};

/** 根据业务类型生成单据编号-接口生成 */
export const useCreateBillNo = (props: CreateBillNoProps) => {
  const { needCreate, businessType, form, billNoFormItemName, request } = props;

  const { mutate: queryBillNoInfo } = useMutation(request);

  const initReceiptNumber = useCallback(
    async (businessType: string) => {
      const res = await queryBillNoInfo(businessType);
      if (res.success && res.data) {
        const { billNo } = res.data;
        if (form && billNoFormItemName) {
          form?.setFieldValue(billNoFormItemName, billNo);
        }
      }
    },
    [billNoFormItemName, form, queryBillNoInfo],
  );

  useEffect(() => {
    if (needCreate && businessType) {
      void initReceiptNumber(businessType);
    }
  }, [initReceiptNumber, businessType, needCreate]);

  return { initReceiptNumber };
};
