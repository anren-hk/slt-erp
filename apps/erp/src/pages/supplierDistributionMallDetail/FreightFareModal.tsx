import { FareTemplateIncomeSelect } from '@/components/biz/appConfigForm/formComponents/FareTemplateIncomeSelect';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Divider,
  Flex,
  Form,
  message,
  Modal,
  Radio,
  Space,
  Tag,
  Typography,
  type TagProps,
} from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import {
  BmsDistributionMallUpdateType,
  fareTemplateSelectInputAll,
  type BmsDistributionMallUpdateParams,
  type DistributionMallVO,
} from '@slt/services';
import { Fragment, useCallback, useState, type ReactElement } from 'react';
import { TemplateTypeEnum } from '../fareTemplate/utils';
import type { FreightFareModalFormData } from './types';

type Props = {
  mallInfo: DistributionMallVO | undefined;
  children: (onClick: () => void) => ReactElement;
  mutateDistributionMallUpdate: (
    params: BmsDistributionMallUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
  reloadDistributionMallInfo: () => Promise<
    NetQueryDataType<DistributionMallVO>
  >;
};

/**
 * @description 设置运费收入模板
 * @author anye
 * @date 2024-12-05
 */
export const FreightFareModal = (props: Props) => {
  const {
    mallInfo,
    children,
    mutateDistributionMallUpdate,
    reloadDistributionMallInfo,
  } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form] = Form.useForm<FreightFareModalFormData>();
  const { openTab } = useOpenTab();

  const echoData = useCallback(() => {
    const values: FreightFareModalFormData = {
      defaultFareTemplateId: mallInfo?.defaultFareTemplateId,
      // 默认选择：自有运费收入模板
      distributionGoodsFareTemplateType:
        mallInfo?.distributionGoodsFareTemplateType || 2,
    };

    form.setFieldsValue(values);
  }, [
    form,
    mallInfo?.defaultFareTemplateId,
    mallInfo?.distributionGoodsFareTemplateType,
  ]);

  /** 跳转内容 */
  const renderGoToContent = useCallback(
    (p: {
      tagLabel: string;
      tagColor: TagProps['color'];
      title: string;
      content: string;
      onClickJump: () => void;
    }): ReactElement => {
      const { tagLabel, tagColor, title, content, onClickJump } = p;

      return (
        <Flex
          className="bg-fill-tertiary p-xs"
          vertical={false}
          align="center"
          justify="space-between"
        >
          <Flex vertical>
            <Space>
              <Tag className="m-0 select-none" color={tagColor}>
                {tagLabel}
              </Tag>

              <Typography.Text>{title}</Typography.Text>
            </Space>

            <Typography.Text className="mt-xxs text-description">
              {content}
            </Typography.Text>
          </Flex>

          <Button
            type="primary"
            size="small"
            authId={{ authId: '827', authType: 'disabled' }}
            onClick={onClickJump}
          >
            前往设置
          </Button>
        </Flex>
      );
    },
    [],
  );

  const showModal = useCallback(() => {
    setModalOpen(true);

    echoData();
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onFormFinish = useCallback(
    async (values: FreightFareModalFormData) => {
      const { defaultFareTemplateId, distributionGoodsFareTemplateType } =
        values;

      setConfirmLoading(true);
      const { data } = await mutateDistributionMallUpdate({
        updateType: BmsDistributionMallUpdateType['修改分销运费'],
        defaultFareTemplateId,
        distributionGoodsFareTemplateType,
      });
      setConfirmLoading(false);

      if (data) {
        message.success('保存成功');
        reloadDistributionMallInfo();
        closeModal();
      }
    },
    [closeModal, mutateDistributionMallUpdate, reloadDistributionMallInfo],
  );

  return (
    <Fragment>
      {children(showModal)}

      <Modal
        type="edit"
        title="设置运费收入模板"
        open={modalOpen}
        size="m"
        destroyOnClose
        confirmLoading={confirmLoading}
        okText="保存"
        onOk={() => {
          form.submit();
        }}
        onCancel={closeModal}
      >
        <Form
          className="bg-fill-tertiary p-xs"
          form={form}
          enableUnsavedWarning={false}
          layout="vertical"
          onFinish={onFormFinish}
        >
          <Flex vertical gap={12}>
            <Form.Item
              className="mb-0"
              label={
                <Typography.Text>
                  默认运费收入模板
                  <Typography.Text className="text-description">
                    （确保订单都能匹配上运费，方便分销商顺利推单）
                  </Typography.Text>
                </Typography.Text>
              }
              name="defaultFareTemplateId"
              rules={[{ required: true, message: '请选择运费收入模板' }]}
              extra={
                <div className="pt-xxs">
                  <Typography.Text className="text-description">
                    支持从【高】【中】【低】中选择任意模板，默认模板仅读取模板的运费规则
                  </Typography.Text>
                </div>
              }
            >
              <FareTemplateIncomeSelect request={fareTemplateSelectInputAll} />
            </Form.Item>

            <Form.Item
              className="mb-0"
              label="分销商品运费收入模板"
              name="distributionGoodsFareTemplateType"
              rules={[
                { required: true, message: '请选择分销商品运费收入模板' },
              ]}
            >
              <Radio.Group
                options={[
                  { label: '自有运费收入模板', value: 1 },
                  { label: '供应商运费模板', value: 2 },
                ]}
              />
            </Form.Item>
          </Flex>
        </Form>

        <Divider type="horizontal" plain>
          <Typography.Text className="text-description">
            您还可以针对运费进行更精细化的设置
          </Typography.Text>
        </Divider>

        <Flex vertical gap={12}>
          {renderGoToContent({
            tagLabel: '低',
            tagColor: 'green',
            title: '按平台资料设置运费收入模板',
            content:
              '支持不同的商品设置不同的运费模板，一个商品只能关联一个运费模板',
            onClickJump: () => {
              openTab(routerMap.fareTemplate.route, {
                tabSearch: { type: TemplateTypeEnum['Platform'] },
              });
            },
          })}
          {renderGoToContent({
            tagLabel: '中',
            tagColor: 'orange',
            title: '按分销商设置运费收入模板',
            content:
              '支持不同的分销商设置不同的运费模板，一个分销商只能关联一个运费模板',
            onClickJump: () => {
              openTab(routerMap.fareTemplate.route, {
                tabSearch: { type: TemplateTypeEnum['Distributor'] },
              });
            },
          })}
          {renderGoToContent({
            tagLabel: '高',
            tagColor: 'red',
            title: '指定分销商及平台资料设置运费收入模板',
            content: '支持分销商 + 平台资料维度运费模板',
            onClickJump: () => {
              openTab(routerMap.fareTemplate.route, {
                tabSearch: { type: TemplateTypeEnum['DistributorAndPlatform'] },
              });
            },
          })}
        </Flex>

        <Typography.Text className="mt-sm text-warning">
          当分销商查看分销商城或选择市场上架商品的运费规则时，或者分销商推送订单时，将根据上述优先级从高到低取对应的运费模板，如果没有取到则取默认运费模板
        </Typography.Text>
      </Modal>
    </Fragment>
  );
};
