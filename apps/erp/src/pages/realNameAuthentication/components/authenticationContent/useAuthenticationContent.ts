import { Form, msgSuccess } from '@slt/base-ui';
import type { UploadFile } from '@slt/upload-core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useActions } from '@/store/system';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import {
  fundAnonOcrBusinessLicense,
  fundAnonVerificationDetail,
  fundAnonVerificationQuery,
  fundAnonVerificationSubmit,
  fundPayMemberCenterVerificationSubmit,
  type AnonOcrIdentificationDTO,
  type AnonVerificationQueryParams,
} from '@slt/services';
import type { SubmitConfirmModalRef } from '../submitConfirmModal/SubmitConfirmModal.types';
import type { SubscribeWeEasyManagementModalRef } from '@/pages/accountCenter/components/subscribeWeEasyManagementModal/SubscribeWeEasyManagementModal.types';
import type {
  AuthenticationContentProps,
  RealNameAuthFormValues,
} from './AuthenticationContent.types';
import { PersonSexEnum } from '@slt/utils';
import { VerificationStatus } from '@/pages/accountCenter/data';
import { echoUploadImg } from '@slt/utils';

const OCR_SUCCESS_MSG = '识别成功，请检测识别内容是否准确，如有误差请手动修改';

export const useAuthenticationContent = (props: AuthenticationContentProps) => {
  const {
    userId,
    memberVerificationId,
    needLogin = true,
    containerRef,
    onUrlExpired,
  } = props;

  const [form] = Form.useForm<RealNameAuthFormValues>();

  const { closeActiveTab } = useActions();

  const [alreadySubmit, setAlreadySubmit] = useState(false);

  /** 提交确认信息弹窗 */
  const confirmModalRef = useRef<SubmitConfirmModalRef>(null);
  /** 微易管弹窗 */
  const weEasyMgmtModalRef = useRef<SubscribeWeEasyManagementModalRef>(null);

  const { mutate: saveAsync, isMutating: saveLoading } = useMutation(
    fundPayMemberCenterVerificationSubmit,
  );
  const { mutate: saveWithoutLoginAsync, isMutating: saveWithoutLoginLoading } =
    useMutation(fundAnonVerificationSubmit);
  const { mutate: getSubmitResultAsync } = useMutation(
    fundAnonVerificationQuery,
  );
  const { mutate: echoSubmitInfoAsync } = useMutation(
    fundAnonVerificationDetail,
  );

  const { mutate: ocrBusinessLicenseAsync } = useMutation(
    fundAnonOcrBusinessLicense,
  );

  const handleClose = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const handleSubmit = useCallback(() => {
    void form.validateFields().then(() => {
      confirmModalRef.current?.showModal();
    });
  }, [form]);

  const handleOCRTime = useCallback((startDate?: string, endDate?: string) => {
    if (startDate && endDate) {
      const realStartDate =
        startDate.slice(0, 4) +
        '-' +
        startDate.slice(4, 6) +
        '-' +
        startDate.slice(6, 8);
      /** 证件是否长期有效 */
      const longValid = endDate === '长期';
      if (longValid) {
        return { start: realStartDate, longValid };
      } else {
        const realEndDate =
          endDate.slice(0, 4) +
          '-' +
          endDate.slice(4, 6) +
          '-' +
          endDate.slice(6, 8);
        return {
          start: realStartDate,
          end: realEndDate,
        };
      }
    } else {
      return undefined;
    }
  }, []);

  const handleEnterpriseLicensePicChange = useCallback(
    async (fileList?: UploadFile[]) => {
      const { url } = fileList?.[0] || {};
      if (url) {
        const res = await ocrBusinessLicenseAsync({ url });
        if (res.success && res.data) {
          const {
            companyName,
            creditCode,
            businessScope,
            businessAddress,
            validFromDate,
            validToDate,
          } = res.data;
          form.setFieldsValue({
            enterpriseName: companyName,
            enterpriseLicenseCode: creditCode,
            enterpriseLicenseContent: businessScope,
            enterpriseLicenseAddress: businessAddress,
            licenseDate: handleOCRTime(validFromDate, validToDate),
          });
          msgSuccess(OCR_SUCCESS_MSG);
        } else {
          // 营业执照OCR识别失败，清空已上传的图片
          form.setFieldsValue({ enterpriseLicensePic: undefined });
        }
      }
    },
    [form, handleOCRTime, ocrBusinessLicenseAsync],
  );

  /** 身份证识别成功 */
  const handleOcrIdentificationSuccess = useCallback(
    (data: AnonOcrIdentificationDTO, isFace: boolean) => {
      msgSuccess(OCR_SUCCESS_MSG);
      if (isFace) {
        // 识别身份证人像面
        const { name, num, sex, address } = data;
        form.setFieldsValue({
          legalPersonRealName: name,
          legalPersonCardNo: num,
          legalPersonAddress: address,
          legalPersonSex: sex === '男' ? PersonSexEnum.男 : PersonSexEnum.女,
        });
      } else {
        // 识别身份证国徽面
        const { start_date, end_date, issue } = data;
        form.setFieldsValue({
          idCardDate: handleOCRTime(start_date, end_date),
          legalPersonCardSignOrganization: issue,
        });
      }
    },
    [form, handleOCRTime],
  );

  const handleConfirmSubmit = useCallback(async () => {
    const {
      enterpriseLicensePic,
      publicationLicensePic,
      idCard,
      licenseDate,
      idCardDate,
      ...rest
    } = form.getFieldsValue();

    const { front, back } = idCard || {};
    const { start: licenseDateStart = '', end: licenseDateEnd = '' } =
      licenseDate || {};
    const { start: idCardDateStart = '', end: idCardDateEnd = '' } =
      idCardDate || {};
    const params = {
      ...rest,
      realName: rest.enterpriseName,
      enterpriseLicensePic: enterpriseLicensePic[0]?.url || '',
      publicationLicensePic: publicationLicensePic[0]?.url || '',
      legalPersonCardFrontPic: front?.url || '',
      legalPersonCardBackPic: back?.url || '',
      enterpriseLicenseExpirationStartDate: licenseDateStart,
      enterpriseLicenseExpirationEndDate: licenseDate?.longValid
        ? '长期'
        : licenseDateEnd,
      legalPersonCardExpirationStartDate: idCardDateStart,
      legalPersonCardExpirationEndDate: idCardDate?.longValid
        ? '长期'
        : idCardDateEnd,
    };

    let res: NetQueryDataType<boolean>;
    if (userId && memberVerificationId) {
      //  iwatch2新增实名
      res = await saveWithoutLoginAsync({
        ...params,
        userId,
        memberVerificationId,
      });
    } else {
      res = await saveAsync(params);
    }
    if (res.success) {
      weEasyMgmtModalRef.current?.showModal();
    }
  }, [form, memberVerificationId, saveAsync, saveWithoutLoginAsync, userId]);

  const handleWeEasyFailed = useCallback(() => {
    setAlreadySubmit(false);
    weEasyMgmtModalRef.current?.onCancel();
  }, []);

  const handleWeEasyClose = useCallback((failed?: boolean) => {
    if (failed) {
      setAlreadySubmit(false);
    }
  }, []);

  const handleEchoSubmitInfo = useCallback(async () => {
    if (userId && memberVerificationId) {
      setAlreadySubmit(true);
      const { success, data } = await echoSubmitInfoAsync({
        userId,
        memberVerificationId,
      });
      if (success && data) {
        const {
          legalPersonCardFrontPic,
          legalPersonCardBackPic,
          enterpriseLicensePic: enterprisePic,
          publicationLicensePic: publicationPic,
          enterpriseLicenseExpirationStartDate: licenseStart,
          enterpriseLicenseExpirationEndDate: licenseEnd,
          legalPersonCardExpirationStartDate: idCardStart,
          legalPersonCardExpirationEndDate: idCardEnd,
          ...rest
        } = data;

        form.setFieldsValue({
          ...rest,
          enterpriseLicensePic: [echoUploadImg(enterprisePic)],
          publicationLicensePic: [echoUploadImg(publicationPic)],
          idCard: {
            front: echoUploadImg(legalPersonCardFrontPic),
            back: echoUploadImg(legalPersonCardBackPic),
          },
          licenseDate: {
            start: licenseStart,
            longValid: licenseEnd === '长期',
            end: licenseEnd === '长期' ? undefined : licenseEnd,
          },
          idCardDate: {
            start: idCardStart,
            longValid: idCardEnd === '长期',
            end: idCardEnd === '长期' ? undefined : idCardEnd,
          },
        });

        weEasyMgmtModalRef.current?.showModal();
      }
    }
  }, [echoSubmitInfoAsync, form, memberVerificationId, userId]);

  /** iwatch2新增实名-查询实名认证结果 */
  const handleGetSubmitResultWithoutLogin = useCallback(
    async (params: AnonVerificationQueryParams) => {
      const { success, data } = await getSubmitResultAsync(params);
      if (success && data) {
        if (data.expire) {
          // 分享链接已失效
          onUrlExpired?.(true);
          return;
        }

        if (data.status) {
          const newStatus = data.status as VerificationStatus;
          switch (newStatus) {
            case VerificationStatus.认证通过:
            case VerificationStatus.待确认授权支付协议:
            case VerificationStatus.预校验成功:
            case VerificationStatus.已注销: {
              void handleEchoSubmitInfo();
              break;
            }
            case VerificationStatus.待预校验完成: {
              if (userId && memberVerificationId) {
                // iwatch2多实名认证，认证信息已提交且状态为待预校验完成时刷新页面
                window.location.reload();
              }

              break;
            }
          }
        }
      }
    },
    [
      getSubmitResultAsync,
      handleEchoSubmitInfo,
      memberVerificationId,
      onUrlExpired,
      userId,
    ],
  );

  useEffect(() => {
    if (userId && memberVerificationId) {
      // iwatch2-用户管理新增实名认证
      const params = {
        userId,
        memberVerificationId,
      };
      void handleGetSubmitResultWithoutLogin(params);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, memberVerificationId]);

  return {
    form,
    confirmModalRef,
    weEasyMgmtModalRef,
    confirmLoading: saveLoading || saveWithoutLoginLoading,
    userId,
    memberVerificationId,
    needLogin,
    containerRef,
    alreadySubmit,
    handleClose,
    handleSubmit,
    handleConfirmSubmit,
    handleWeEasyFailed,
    handleWeEasyClose,
    handleOcrIdentificationSuccess,
    handleEnterpriseLicensePicChange,
  };
};
