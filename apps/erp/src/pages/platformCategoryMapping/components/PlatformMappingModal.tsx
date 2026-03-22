import { PlatformGoodsCategories } from '@/pages/goodsStoreInfoDetail/components/platformInfo/PlatformGoodsCategories';

import { Flex, Form, message, Modal, Typography } from '@slt/base-ui';

import { GoodsCategoryCascader } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicPlatformCategoryMappingAdd,
  basicPlatformCategoryMappingDetail,
  basicPlatformCategoryMappingUpdate,
  basicPlatformCategoryMappingValidate,
} from '@slt/services';
import type { PlatformTypeEnum } from '@slt/utils';
import { useSetState } from 'ahooks';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from 'react';

type Props = {
  reload?: () => Promise<void>;
  submitSuccessAfterFunction?: () => void;
  platformType?: PlatformTypeEnum;
};

interface FormDetailData {
  innerCategoryId?: number | string;
  outerLink?: Array<{ categoryId: number; categoryName: string }>;
}

interface FormValues {
  innerCategoryId?: number | string;
  outerCategoryId?: Array<{ value: number; label: string }>;
}

export const PlatformMappingModal = forwardRef(
  (props: Props, ref: Ref<{ openModal: () => void }>) => {
    const { reload, platformType } = props;

    const [modalOpen, setModalOpen] = useState(false);
    const [tipsModalOpen, setTipsModalOpen] = useState(false);
    const editIdRef = useRef(null);

    const coverageUpdateIdRef = useRef(null);

    const [validateData, setValidateData] = useSetState({
      innerLink: [],
      outerCategoryLink: [],
    });

    const [form] = Form.useForm();

    const { mutate: basicPlatformCategoryMappingAddMutate } = useMutation(
      basicPlatformCategoryMappingAdd,
    );
    const { mutate: basicPlatformCategoryMappingValidateMutate } = useMutation(
      basicPlatformCategoryMappingValidate,
    );

    const { mutate: basicPlatformCategoryMappingDetailMutate } = useMutation(
      basicPlatformCategoryMappingDetail,
    );

    const { mutate: basicPlatformCategoryMappingUpdateMutate } = useMutation(
      basicPlatformCategoryMappingUpdate,
    );

    useImperativeHandle(ref, () => ({
      openModal: (id = null) => {
        setModalOpen(true);

        editIdRef.current = id;
      },
    }));

    const getFormDetail = useCallback(async () => {
      const res = await basicPlatformCategoryMappingDetailMutate(
        editIdRef.current,
      );
      const { data } = res as { data: FormDetailData };

      form.setFieldsValue({
        innerCategoryId: data?.innerCategoryId,
        outerCategoryId: data?.outerLink?.map((item) => ({
          value: item.categoryId,
          label: item.categoryName,
        })),
      });
    }, [basicPlatformCategoryMappingDetailMutate, form]);

    useEffect(() => {
      if (editIdRef.current) {
        getFormDetail();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [getFormDetail, editIdRef.current]);

    const closeModal = useCallback(() => {
      setModalOpen(false);
      form.resetFields();

      editIdRef.current = null;
    }, [form]);

    const closeTipsModal = useCallback(() => {
      setTipsModalOpen(false);
    }, []);

    const handleEdit = useCallback(
      async (
        params: { innerCategoryId?: number | string; outerCategoryId?: number },
        id: string,
        successMsg = '修改成功',
      ) => {
        const { data } = await basicPlatformCategoryMappingUpdateMutate({
          ...params,
          id,
        });
        if (data) {
          message.success(successMsg);
          reload?.();
          closeTipsModal();
          closeModal();
        }
      },
      [
        basicPlatformCategoryMappingUpdateMutate,
        closeModal,
        closeTipsModal,
        reload,
      ],
    );

    const onFormFinish = useCallback(
      async (values: FormValues) => {
        const params = {
          ...values,
          outerCategoryId: values.outerCategoryId?.at(-1)?.value,
          platformType,
        };

        if (editIdRef.current) {
          handleEdit(params, editIdRef.current);
        } else {
          const { data: validateData } =
            await basicPlatformCategoryMappingValidateMutate({
              innerCategoryId: values.innerCategoryId,
              platformType,
            });

          if (validateData) {
            setValidateData({
              innerLink: validateData.innerLink,
              outerCategoryLink: validateData.outerLink,
            });
            coverageUpdateIdRef.current = validateData.id;
            setTipsModalOpen(true);
            return;
          }

          const { data } = await basicPlatformCategoryMappingAddMutate({
            ...params,
          });
          if (data) {
            message.success(`新增成功`);
            reload?.();
            closeModal();
          }
        }
      },
      [
        basicPlatformCategoryMappingAddMutate,
        basicPlatformCategoryMappingValidateMutate,
        closeModal,
        handleEdit,
        platformType,
        reload,
        setValidateData,
      ],
    );

    const coverageUpdate = useCallback(() => {
      const values = form.getFieldsValue() || {};
      const params = {
        ...values,
        outerCategoryId: values.outerCategoryId?.at(-1)?.value,
        platformType,
      };

      handleEdit(params, coverageUpdateIdRef.current, '覆盖更新');
    }, [form, handleEdit, platformType]);

    const generateCategoryLink = useCallback(
      (linkArray: Array<{ categoryName: string }>) => {
        if (!linkArray.length) {
          return <></>;
        }

        const categoryNames = linkArray.map((item) => item.categoryName);
        return (
          <Typography.Text type="secondary">
            {categoryNames.join(' > ')}
          </Typography.Text>
        );
      },
      [],
    );

    const validateInnerLink = useMemo(() => {
      return generateCategoryLink(validateData.innerLink);
    }, [validateData, generateCategoryLink]);

    const validateOuterCategoryLink = useMemo(() => {
      return generateCategoryLink(validateData.outerCategoryLink);
    }, [validateData, generateCategoryLink]);

    return (
      <Modal
        type="edit"
        title={`${editIdRef.current ? '编辑' : '新增'}映射`}
        open={modalOpen}
        size="m"
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
        destroyOnClose
      >
        <Form
          id="PlatformMappingModalForm"
          className="w-full"
          form={form}
          labelCol={{ span: 4 }}
          onFinish={onFormFinish}
        >
          <Form.Item
            label="选品市场分类"
            name="innerCategoryId"
            rules={[{ required: true, message: '请选择选品市场分类' }]}
          >
            <GoodsCategoryCascader
              showSearch
              disabled={!!editIdRef.current}
              labelInValue={false}
            />
          </Form.Item>
          <Form.Item
            label="平台类目"
            name="outerCategoryId"
            rules={[{ required: true, message: '请选择平台类目' }]}
          >
            <PlatformGoodsCategories platformType={platformType} />
          </Form.Item>
        </Form>

        <Modal
          type="edit"
          title="温馨提示"
          open={tipsModalOpen}
          size="m"
          destroyOnClose
          okText="覆盖更新"
          onOk={coverageUpdate}
          onCancel={closeTipsModal}
        >
          <Flex vertical gap={5}>
            <Flex>
              <h3>当前选品市场分类已存在映射关系，是否覆盖更新?</h3>
            </Flex>
            <Flex>
              <Typography.Text type="secondary">原有映射关系:</Typography.Text>
            </Flex>
            <Flex>
              <Typography.Text type="secondary">
                选品市场分类：{validateInnerLink}
              </Typography.Text>
            </Flex>
            <Flex>
              <Typography.Text type="secondary">
                平台类目：{validateOuterCategoryLink}
              </Typography.Text>
            </Flex>
          </Flex>
        </Modal>
      </Modal>
    );
  },
);
