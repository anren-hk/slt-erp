import { useRef, useEffect } from 'react';
import { Modal } from '@slt/base-ui';
import type { FormInstance } from '@slt/base-ui';
import type { PurchaseInWarehouseBillDetailInfo } from '../../types';
import type { PurchaseBillGoodsDTO } from '@slt/services';

interface UseFieldChangeConfirmOptions {
  /** 表单实例 */
  form: FormInstance<PurchaseInWarehouseBillDetailInfo>;
  /** 当前值 */
  currentValue?: string | number;
  /** 字段名称 */
  fieldName: string;
  /** 数据源 */
  dataSource?: PurchaseBillGoodsDTO[];
  /** 判断是否需要确认的条件 */
  shouldConfirm?: (dataSource: any[]) => boolean;
  /** 确认后的回调 */
  onConfirm?: () => void;
  /** 取消后的回调 */
  onCancel?: () => void;
  /** 提示文案 */
  confirmMessage?: string;
}

export const useFieldChangeConfirm = ({
  form,
  currentValue,
  fieldName,
  dataSource = [],
  shouldConfirm = (data) => data?.some((item) => item.orderId),
  onConfirm,
  onCancel,
  confirmMessage = '切换后，将清除与原单的关联，是否继续？',
}: UseFieldChangeConfirmOptions) => {
  const previousValueRef = useRef<string | number>();

  useEffect(() => {
    const previousValue = previousValueRef.current;

    if (previousValue) {
      const isChanged = previousValue !== currentValue;
      if (isChanged) {
        previousValueRef.current = currentValue;
      }

      if (isChanged && dataSource?.length > 0 && shouldConfirm(dataSource)) {
        Modal.confirm({
          title: '提示',
          content: confirmMessage,
          onCancel: () => {
            form.setFieldsValue({
              [fieldName]: previousValue,
            });
            previousValueRef.current = previousValue;
            onCancel?.();
          },
          onOk: () => {
            previousValueRef.current = currentValue;
            onConfirm?.();
          },
        });
      }
    } else {
      previousValueRef.current = currentValue;
    }
  }, [currentValue, dataSource, fieldName, form]);
};
