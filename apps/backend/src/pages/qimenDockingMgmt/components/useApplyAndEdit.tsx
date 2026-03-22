import {
  Form,
  msgSuccess,
  Tag,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import {
  echoUploadImg,
  QimenConfigTypeEnum,
  QimenDockingStatusEnum,
} from '@slt/utils';
import { useMutation } from '@slt/net-query';
import {
  hubDockingQimenOperateApply,
  hubDockingQimenOperateUpdate,
  hubDockingQimenQueryOperate,
  type HubDockingQimenOperateUpdateParams,
} from '@slt/services';
import { UploadStatus, type UploadFile } from '@slt/upload-core';

import { useCallback, useEffect, useMemo, useState } from 'react';

export const useApplyAndEdit = (props: {
  id: string;
  type: 'edit' | 'online' | 'confirm';
  status: QimenDockingStatusEnum;
  configType: string;
  reload: () => void;
}) => {
  const { id, status, configType, type, reload } = props;

  const [form] = Form.useForm<HubDockingQimenOperateUpdateParams>();
  const [formData, setFormData] =
    useState<HubDockingQimenOperateUpdateParams>();

  const { mutate: queryOperate, isMutating } = useMutation(
    hubDockingQimenQueryOperate,
  );

  const { mutate: update, isMutating: isUpdating } = useMutation(
    hubDockingQimenOperateUpdate,
  );

  const { mutate: apply, isMutating: isApplying } = useMutation(
    hubDockingQimenOperateApply,
  );

  const applyImgUrl = Form.useWatch('applyImgUrl', form);
  const applyImg = Form.useWatch('applyImg', form);

  useEffect(() => {
    const imgField =
      configType === QimenConfigTypeEnum['OMS'] && type === 'online'
        ? 'onlineImg'
        : 'applyImg';

    if (applyImgUrl && applyImgUrl.length > 0) {
      const [applyImgFile] = applyImgUrl;
      if (applyImgFile.url) {
        form.setFieldValue(imgField, applyImgFile.url);
      }
    }
  }, [applyImgUrl, configType, form, type]);

  const handleInit = useCallback(async () => {
    const res = await queryOperate({ id });
    const { dockingAppNameVO, applyImg, onlineImg, ...rest } = res.data || {};
    const { appName, configType, appKey } = dockingAppNameVO || {};
    setFormData({
      ...rest,
      id,
      applyImg,
      onlineImg,
      dockingAppName: appName ? `${appName}${configType}(${appKey})` : '-',
      applyImgUrl: applyImg ? [echoUploadImg(applyImg)] : undefined,
      onlineImgUrl: onlineImg ? [echoUploadImg(onlineImg)] : undefined,
    });
    setTimeout(() => {
      form.resetFields();
    }, 0);

    return true;
  }, [form, id, queryOperate]);

  const handleCopy = useCallback(() => {
    if (applyImg) {
      copyToClipboard(applyImg);
      msgSuccess('复制成功');
    }
  }, [applyImg]);

  const handleOk = useCallback(
    async (cb: () => void) => {
      const values = await form.validateFields();
      const request = type === 'edit' ? update : apply;
      const res = await request({
        ...values,
        id,
        status,
        configType,
      });
      if (res.success) {
        msgSuccess('操作成功');
        reload();
        cb();
      }
    },
    [configType, form, id, reload, status, type, apply, update],
  );

  const statusTag = useMemo(() => {
    const colorMap: Record<QimenDockingStatusEnum, string> = {
      [QimenDockingStatusEnum['待确认']]: 'warning',
      [QimenDockingStatusEnum['待上线']]: 'processing',
      [QimenDockingStatusEnum['已上线']]: 'success',
      [QimenDockingStatusEnum['已取消']]: 'default',
    };
    return (
      <Tag
        className="absolute right-lg top-[80px] text-[16px] leading-normal"
        color={colorMap[status]}
      >
        {QimenDockingStatusEnum[status]}
      </Tag>
    );
  }, [status]);

  const commonConfigList: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        type: 'plainText',
        formItemProps: {
          label: '客户名称',
          name: 'userName',
        },
      },
      {
        type: 'plainText',
        formItemProps: {
          label: '仓库ID',
          name: 'warehouseId',
          hidden: configType === QimenConfigTypeEnum['WMS'],
        },
      },
      {
        type: 'plainText',
        formItemProps: {
          label: '对接系统',
          name: 'dockingAppName',
        },
      },
      {
        type:
          type === 'edit' && status === QimenDockingStatusEnum['待确认']
            ? 'input'
            : 'plainText',
        formItemProps: {
          label: '商家名称',
          name: 'sellerName',
        },
      },
    ];
  }, [status, type, configType]);

  //编辑表单配置
  const editConfigList: FormItemConfigDTO[] = useMemo(() => {
    const imgFieldName =
      configType === QimenConfigTypeEnum['OMS'] ? 'onlineImg' : 'applyImg';
    const imgFieldLabel =
      configType === QimenConfigTypeEnum['OMS'] ? '上线截图' : '申请截图';

    return [
      ...commonConfigList,
      {
        type: configType === QimenConfigTypeEnum['WMS'] ? 'input' : 'plainText',
        formItemProps: {
          label: '货主编码',
          name: 'ownerNo',
          hidden: status !== QimenDockingStatusEnum['已上线'],
        },
      },
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入图片链接',
          suffix: <Typography.Link onClick={handleCopy}>复制</Typography.Link>,
        },
        formItemProps: {
          label: imgFieldLabel,
          name: imgFieldName,
          extra: '支持直接粘贴图片生成图片链接',
          rules:
            status === QimenDockingStatusEnum['待上线']
              ? [{ required: true, message: '请输入图片链接' }]
              : [],
        },
      },
      {
        type: 'mediaUpload',
        fieldProps: {
          showPasteArea: true,
          onChange: (fileList: UploadFile[]) => {
            fileList.length > 0 &&
              form.setFieldValue(imgFieldName, fileList[0]?.url);
          },
        },
        formItemProps: {
          label: null,
          name: `${imgFieldName}Url`,
          showPasteArea: true,
          // hidden: status !== QimenDockingStatusEnum['待上线'],
          rules:
            status == QimenDockingStatusEnum['待上线']
              ? [
                  {
                    validator: (_, value: UploadFile[]) => {
                      if (!value) {
                        return Promise.resolve();
                      }

                      const isAllSuccess = value.every(
                        (file) => file.status === UploadStatus.Done,
                      );
                      if (!isAllSuccess) {
                        return Promise.reject(
                          new Error('存在图片没有上传成功'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]
              : [],
        },
      },
    ];
  }, [commonConfigList, configType, handleCopy, status, form]);

  const confirmConfigList: FormItemConfigDTO[] = useMemo(() => {
    return [
      ...commonConfigList,
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入图片链接',
          suffix: <Typography.Link onClick={handleCopy}>复制</Typography.Link>,
        },
        formItemProps: {
          label: '申请截图',
          name: 'applyImg',
          extra: '支持直接粘贴图片生成图片链接',
          rules: [{ required: true, message: '请输入图片链接' }],
        },
      },
      {
        type: 'mediaUpload',
        fieldProps: {
          showPasteArea: true,
          onChange: (fileList: UploadFile[]) => {
            fileList.length > 0 &&
              form.setFieldValue('applyImg', fileList[0]?.url);
          },
        },
        formItemProps: {
          label: null,
          name: 'applyImgUrl',
          hidden: status === QimenDockingStatusEnum['待上线'],
          rules: [
            {
              validator: (_, value: UploadFile[]) => {
                if (!value) {
                  return Promise.resolve();
                }

                const isAllSuccess = value.every(
                  (file) => file.status === UploadStatus.Done,
                );
                if (!isAllSuccess) {
                  return Promise.reject(new Error('存在图片没有上传成功'));
                }
                return Promise.resolve();
              },
            },
          ],
        },
      },
    ];
  }, [commonConfigList, handleCopy, status, form]);

  const onlineConfigList: FormItemConfigDTO[] = useMemo(() => {
    return [
      ...commonConfigList,
      {
        type: configType === QimenConfigTypeEnum['WMS'] ? 'input' : 'plainText',
        formItemProps: {
          label: '货主编码',
          name: 'ownerNo',
        },
      },
      {
        type: 'input',
        fieldProps: {
          placeholder: '请输入图片链接',
          suffix: <Typography.Link onClick={handleCopy}>复制</Typography.Link>,
        },
        formItemProps: {
          label: '上线截图',
          name: 'onlineImg',
          extra: '支持直接粘贴图片生成图片链接',
          hidden: configType === QimenConfigTypeEnum['WMS'],
          rules:
            configType === QimenConfigTypeEnum['WMS']
              ? []
              : [{ required: true, message: '请输入图片链接' }],
        },
      },
      {
        type: 'mediaUpload',
        fieldProps: {
          showPasteArea: true,
          onChange: (fileList: UploadFile[]) => {
            fileList.length > 0 &&
              form.setFieldValue('onlineImg', fileList[0]?.url);
          },
        },
        formItemProps: {
          label: null,
          name: 'applyImgUrl',
          hidden: configType === QimenConfigTypeEnum['WMS'],
          rules:
            configType === QimenConfigTypeEnum['WMS']
              ? [
                  {
                    validator: (_, value: UploadFile[]) => {
                      if (!value) {
                        return Promise.resolve();
                      }

                      const isAllSuccess = value.every(
                        (file) => file.status === UploadStatus.Done,
                      );
                      if (!isAllSuccess) {
                        return Promise.reject(
                          new Error('存在图片没有上传成功'),
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]
              : [],
        },
      },
      {
        type: 'plainText',
        fieldProps: {
          width: 100,
          height: 100,
          type: 'image',
        },
        formItemProps: {
          label: '申请截图',
          name: 'applyImg',
          hidden: configType === QimenConfigTypeEnum['OMS'],
        },
      },
    ];
  }, [commonConfigList, configType, handleCopy, form]);

  return {
    form,
    isMutating,
    formData,
    statusTag,
    editConfigList,
    confirmConfigList,
    onlineConfigList,
    handleInit,
    handleOk,
    isUpdating,
    isApplying,
  };
};
