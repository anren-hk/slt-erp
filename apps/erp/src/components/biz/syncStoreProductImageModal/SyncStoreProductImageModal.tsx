import {
  Alert,
  ApiSelect,
  Checkbox,
  Condition,
  Flex,
  Form,
  Image,
  Modal,
  msgInfo,
  Select,
  Typography,
} from '@slt/base-ui';
import { type BizTableRef } from '@slt/biz-ui';
import { basicQueryShopList, type BasicGoodsPageSkuDTO } from '@slt/services';
import type { GoodsCombineType } from '@slt/utils';
import {
  defaultEmptySelectMessage,
  enumToOptions,
  TaskManagementType,
} from '@slt/utils';

import {
  Fragment,
  useCallback,
  useMemo,
  useState,
  type ReactElement,
} from 'react';

import { ShopAuthStatus, ShopType } from '../addShopModal/constants';

import { useAsyncPolling } from '@/hooks/useCreatePolling';

enum PicInfoOptionsEnum {
  '主图' = 'mainPic',
  '详情图' = 'detailPic',
  '规格图' = 'specPic',
}

type PicInfoValue = 'mainPic' | 'detailPic' | 'specPic';

export const SyncStoreProductImageModal = (props: {
  descriptionContent?: React.ReactNode;
  authId: string;
  tableRef: React.RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
  isShowPicInfo?: Array<PicInfoValue>;
  type: GoodsCombineType;
  goodsIdFiledName?: keyof BasicGoodsPageSkuDTO;
}) => {
  const {
    authId,
    tableRef,
    descriptionContent,
    isShowPicInfo = ['mainPic', 'detailPic', 'specPic'],
    type,
    goodsIdFiledName = 'id',
  } = props;

  const [form] = Form.useForm();

  const { handleCreatePolling } = useAsyncPolling();

  const [selectedRows, setSelectedRows] = useState<BasicGoodsPageSkuDTO[]>([]);

  const [modalOpen, setModalOpen] = useState(false);

  const picInfoOptions = useMemo(() => {
    return enumToOptions(PicInfoOptionsEnum).filter((option) =>
      isShowPicInfo.includes(option.value as PicInfoValue),
    );
  }, [isShowPicInfo]);

  const showModal = useCallback(() => {
    form.resetFields();
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows?.length) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    setSelectedRows(selectedRows);
    setModalOpen(true);
  }, [form, tableRef]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleFinish = useCallback(
    (values: {
      shopId: { value: string; label: ReactElement };
      picInfo: PicInfoValue[];
    }) => {
      const { shopId, picInfo } = values;

      void handleCreatePolling({
        taskCode: TaskManagementType.同步店铺商品图片,
        condition: {
          shopId: shopId.value,
          goodsIdList: selectedRows.map((val) => val[goodsIdFiledName]),
          type,
          syncMainImage: picInfo.includes(PicInfoOptionsEnum.主图),
          syncDetailImage: picInfo.includes(PicInfoOptionsEnum.详情图),
          syncSpecImage: picInfo.includes(PicInfoOptionsEnum.规格图),
        },
        isOpenStart: true,
      });
      closeModal();
    },
    [closeModal, goodsIdFiledName, handleCreatePolling, selectedRows, type],
  );

  return (
    <Fragment>
      <Typography.Text onClick={showModal} authId={authId}>
        同步店铺商品图片
      </Typography.Text>
      <Modal
        type="edit"
        title="同步店铺商品图片"
        open={modalOpen}
        size="m"
        destroyOnClose
        onOk={() => form.submit()}
        okText="立即同步"
        onCancel={closeModal}
      >
        <Condition visible={!!descriptionContent}>
          <Alert
            type="info"
            className="px-base py-xs"
            description={descriptionContent}
          />
        </Condition>

        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={handleFinish}
          wrapperCol={{ span: 12 }}
          initialValues={{
            picInfo: picInfoOptions.map((option) => option.value),
          }}
        >
          <Flex className="mb-base mt-base">
            <h3>同步店铺</h3>
          </Flex>
          <Form.Item
            name="shopId"
            label="选择店铺"
            rules={[
              {
                required: true,
                message: '店铺必填',
              },
            ]}
          >
            <ApiSelect
              onClick={(e) => e.stopPropagation()}
              maxTagCount={1}
              labelInValue
              request={basicQueryShopList}
              params={{
                shopTypes: [ShopType.OnlineShop, ShopType.ExpressShop],
                extStatuses: [ShopAuthStatus.Authorized],
              }}
              fieldNames={{
                label: 'shopName',
                value: 'id',
                searchKey: 'shopName',
              }}
              customizeOptions={(
                data: {
                  platformLogoUrl: string;
                  id: string;
                  shopName: string;
                }[],
              ) => {
                return data.map((item) => {
                  return (
                    <Select.Option {...item} value={item.id} key={item.id}>
                      <Flex gap={4} align="center">
                        <Flex className="flex-none">
                          <Image
                            src={item.platformLogoUrl}
                            className="flex rounded-full object-cover"
                            width={16}
                            height={16}
                            preview={false}
                          />
                        </Flex>
                        <Typography.Text ellipsis>
                          {item.shopName}
                        </Typography.Text>
                      </Flex>
                    </Select.Option>
                  );
                });
              }}
              placeholder="请选择"
            />
          </Form.Item>
          <Flex className="mb-base mt-base">
            <h3>同步内容</h3>
          </Flex>
          <Form.Item
            name="picInfo"
            label="图片信息"
            rules={[
              {
                required: true,
                message: '请至少选择一个同步内容',
              },
            ]}
          >
            <Checkbox.Group options={picInfoOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </Fragment>
  );
};
