import { Form, msgSuccess } from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';

import { announcementDetail, announcementSaveUpdate } from '@slt/services';

import { closeAndRefreshPrevTab } from '@/store/effects';
import { useTabSearchParams } from '@/store/system';
import { useEffect, useMemo } from 'react';
import { createCtx } from '@slt/utils';
import { net } from '@slt/net';
import dayjs from 'dayjs';
import { useSltRequest } from '@slt/biz-ui';
import { isEmpty } from 'lodash-es';

export const useAnnouncementForm = () => {
  const [form] = Form.useForm<any>();
  const { mutate: mutateAnnouncementSaveUpdate } = useMutation(
    announcementSaveUpdate,
  );
  // const {
  //   data: announcementDetailData,
  //   runAsync,
  //   loading: queryLoading,
  // } = useSltRequest(announcementDetail, {
  //   options: {
  //     manual: true,
  //   },
  // });
  const searchParams = useTabSearchParams();
  const editId = searchParams.get('id');
  const {
    data: announcementDetailData,
    isLoading,
    reload,
  } = useQuery(announcementDetail({ id: editId }), {
    queryOptions: {
      enabled: !!editId,
    },
  });

  const isScheduledPush = Form.useWatch('scheduledPush', { form });

  const handleSave = () => {
    form.validateFields().then(async (values) => {
      let paramsObj: Record<string, any> = {};

      if (editId) {
        paramsObj.id = editId;
      }

      if (values.scheduledPush) {
        paramsObj.scheduledTime = dayjs(values.scheduledTime).format(
          'YYYY-MM-DD HH:mm:ss',
        );
      }

      const { data } = await mutateAnnouncementSaveUpdate({
        ...values,
        ...paramsObj,
        autoPopup: values.autoPopup ? 1 : 0,
        scheduledPush: values.scheduledPush ? 1 : 0,
      });

      if (data) {
        if (!!!editId) {
          msgSuccess('公告新增成功');
        } else {
          msgSuccess('公告修改成功');
        }
        closeAndRefreshPrevTab();
      }
    });
  };

  useEffect(() => {
    if (announcementDetailData) {
      form.setFieldsValue({
        ...announcementDetailData,
        scheduledTime: dayjs(announcementDetailData.scheduledTime),
        pushPages: JSON.parse(announcementDetailData.pushPage),
      });
    }
  }, [announcementDetailData]);

  const isPublish = useMemo(() => {
    return announcementDetailData?.publishStatus === 1;
  }, [announcementDetailData]);

  return {
    isScheduledPush,
    form,
    handleSave,
    isPublish,
  };
};
