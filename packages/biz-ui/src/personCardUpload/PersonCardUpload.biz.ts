import { useCallback, useEffect } from 'react';
import type {
  PersonCardUploadProps,
  PersonCardValue,
} from './PersonCardUpload.types';
import { useRefState } from '@slt/base-utils';
import type { UploadFile } from '@slt/upload-core';
import {
  fundAnonOcrIdentification,
  type AnonOcrIdentificationParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';

export const usePersonCardUpload = (props: PersonCardUploadProps) => {
  const { disabled, value, onChange, onOcrSuccess } = props;

  const { mutate: ocrIdentification, isMutating: ocrLoading } = useMutation(
    fundAnonOcrIdentification,
  );

  const [frontValue, setFrontValue, frontValueRef] = useRefState<
    [UploadFile] | undefined
  >(undefined); // 身份证-国徽面

  const [backValue, setBackValue, backValueRef] = useRefState<
    [UploadFile] | undefined
  >(undefined); // 身份证-人像面

  useEffect(() => {
    if (value?.front) {
      setFrontValue([value.front]);
    } else {
      setFrontValue(undefined);
    }
  }, [setFrontValue, value?.front]);

  useEffect(() => {
    if (value?.back) {
      setBackValue([value.back]);
    } else {
      setBackValue(undefined);
    }
  }, [setBackValue, value?.back]);

  /** 身份证识别 */
  const handleOcrIdentification = useCallback(
    async (params: AnonOcrIdentificationParams, value: PersonCardValue) => {
      const res = await ocrIdentification(params);
      if (res.success && res.data) {
        onChange?.(value);
        onOcrSuccess?.(res.data, params.face);
      }
    },
    [ocrIdentification, onChange, onOcrSuccess],
  );

  /** 国徽面上传 */
  const handleFrontChange = useCallback(
    (fileList: UploadFile[]) => {
      const backItem = backValueRef.current?.[0];
      const frontItem = fileList[0];
      if (!backItem && !frontItem) {
        onChange?.();
        return;
      }

      if (frontItem?.url && frontItem?.type) {
        // 回显照片时没有type，不再识别
        void handleOcrIdentification(
          { url: frontItem.url, face: false },
          { back: backItem, front: frontItem },
        );
      }
    },
    [backValueRef, handleOcrIdentification, onChange],
  );

  /** 人像面上传 */
  const handleBackChange = useCallback(
    (fileList: UploadFile[]) => {
      const backItem = fileList[0];
      const frontItem = frontValueRef.current?.[0];
      if (!backItem && !frontItem) {
        onChange?.();
        return;
      }

      if (backItem?.url && backItem?.type) {
        // 回显照片时没有type，不再识别
        void handleOcrIdentification(
          { url: backItem.url, face: true },
          { back: backItem, front: frontItem },
        );
      }
    },
    [frontValueRef, handleOcrIdentification, onChange],
  );

  const handleDelete = useCallback(
    (isFace: boolean) => {
      const frontItem = frontValueRef.current?.[0];
      const backItem = backValueRef.current?.[0];
      if (isFace) {
        // 删除人像面
        onChange?.({ front: frontItem, back: undefined });
      } else {
        // 删除国徽面
        onChange?.({ front: undefined, back: backItem });
      }
    },
    [backValueRef, frontValueRef, onChange],
  );

  return {
    disabled,
    frontValue,
    backValue,
    ocrLoading,
    handleFrontChange,
    handleBackChange,
    handleDelete,
  };
};
