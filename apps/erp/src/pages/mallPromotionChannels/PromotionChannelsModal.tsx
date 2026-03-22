import { useUserInfo } from '@/store/system';
import { Form, Input, message, Modal, Select } from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  iacUserSelectInputMore,
  promotionChannelDetail,
  promotionChannelSaveOrUpdate,
  type UserSelectInputMoreItemDTO,
} from '@slt/services';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';

type Props = {
  reload?: () => Promise<void>;
  submitSuccessAfterFunction?: () => void;
};

interface ChannelDetailItem {
  channelName: string;
  contactId: number;
  contactMobile: string;
}

interface ChannelDetailData {
  data?: ChannelDetailItem;
}

export const PromotionChannelsModal = forwardRef(
  (props: Props, ref: Ref<{ openModal: () => void }>) => {
    const { reload, submitSuccessAfterFunction } = props;

    const [modalOpen, setModalOpen] = useState(false);
    const editIdRef = useRef(null);

    const [contactsOptions, setContactsOptions] = useState<
      Array<{ label: string; value: string }>
    >([]);
    const contactsOptionsRef = useRef<UserSelectInputMoreItemDTO[]>([]);

    const [form] = Form.useForm();

    const userInfo = useUserInfo();

    const { mutate: iacUserSelectInputMoreMutate } = useMutation(
      iacUserSelectInputMore,
    );

    const { mutate: promotionChannelSaveOrUpdateMutate } = useMutation(
      promotionChannelSaveOrUpdate,
    );

    const { mutate: promotionChannelDetailMutate } = useMutation(
      promotionChannelDetail,
    );

    useImperativeHandle(ref, () => ({
      openModal: (id = null) => {
        setModalOpen(true);

        editIdRef.current = id;
      },
    }));

    const setConcatPhone = useCallback(
      (tableList: UserSelectInputMoreItemDTO[], id: string) => {
        const userData = tableList.find((item) => item.value === id);
        if (userData) {
          form.setFieldsValue({
            contactId: id,
            contactMobile: userData?.contactMobile,
          });
        }
      },
      [form],
    );

    const getContactsOptions = useCallback(
      (searchKey = '') => {
        iacUserSelectInputMoreMutate({
          searchKey,
          pageQuery: true,
          enable: true,
        })
          .then((result) => {
            const { data } = result;
            if (data?.tableList.length) {
              const options = data.tableList.map((val) => {
                return {
                  label: val.label,
                  value: val.value,
                };
              });
              setContactsOptions(options);
              contactsOptionsRef.current = data.tableList;
              !editIdRef.current &&
                setConcatPhone(data.tableList, String(userInfo?.userId));
            }
          })
          .catch(() => {});
      },
      [iacUserSelectInputMoreMutate, setConcatPhone, userInfo?.userId],
    );

    const getFormDetail = useCallback(async () => {
      const result: ChannelDetailData = await promotionChannelDetailMutate({
        id: editIdRef.current,
        source: 0,
      });

      const { channelName, contactId, contactMobile } = result.data || {};

      form.setFieldsValue({
        channelName,
        contactId,
        contactMobile,
      });
    }, [form, promotionChannelDetailMutate]);

    useEffect(() => {
      if (modalOpen) {
        getContactsOptions();
      }
    }, [getContactsOptions, modalOpen]);

    useEffect(() => {
      if (editIdRef.current) {
        getFormDetail();
      }
    }, [editIdRef.current]);

    const closeModal = useCallback(() => {
      setModalOpen(false);
      form.resetFields();

      editIdRef.current = null;
    }, [form]);

    const onFormFinish = useCallback(
      async (values: ChannelDetailItem) => {
        const res = await promotionChannelSaveOrUpdateMutate({
          id: editIdRef.current,
          ...values,
          contactId: Number(values.contactId),
        });

        if (res?.data) {
          message.success(`${editIdRef.current ? '编辑' : '新增'}成功`);
          reload?.();
          submitSuccessAfterFunction?.();
          closeModal();
        }
      },
      [
        closeModal,
        promotionChannelSaveOrUpdateMutate,
        reload,
        submitSuccessAfterFunction,
      ],
    );

    return (
      <Modal
        type="edit"
        title={`${editIdRef.current ? '编辑' : '新增'}推广渠道`}
        open={modalOpen}
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
        destroyOnClose
      >
        <Form
          id="PromotionChannelsModalForm"
          className="w-full"
          form={form}
          labelCol={{ span: 4 }}
          onFinish={onFormFinish}
        >
          <Form.Item
            label="渠道名称"
            name="channelName"
            rules={[{ required: true, message: '请输入渠道名称' }]}
          >
            <Input placeholder="请输入渠道名称" maxLength={16} />
          </Form.Item>
          <Form.Item
            label="联系人"
            name="contactId"
            rules={[{ required: true, message: '请选择联系人' }]}
          >
            <Select
              placeholder="请选择联系人"
              disabled={!!editIdRef.current}
              // labelInValue
              allowClear
              showSearch
              options={contactsOptions}
              filterOption={(input, option) =>
                (option?.label ?? '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
              onChange={(item) => {
                setConcatPhone(contactsOptionsRef.current, item);
              }}
            />
          </Form.Item>
          <Form.Item
            label="手机号"
            name="contactMobile"
            rules={[
              {
                required: true,
                message: '请输入手机号',
              },
              {
                pattern: mobileRegexp,
                message: '不符合手机号码格式',
              },
            ]}
            style={{ marginBottom: 20 }}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>
        </Form>
      </Modal>
    );
  },
);
