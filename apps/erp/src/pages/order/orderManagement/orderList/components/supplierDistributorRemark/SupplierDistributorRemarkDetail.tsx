import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Button,
  EditOutlined,
  Flex,
  GoodsImage,
  Modal,
  msgWarn,
  Space,
  Typography,
  TypographyV2,
  Image,
} from '@slt/base-ui';
import {
  omsOrderTenantMarkQuery,
  type OmsOrderTenantMarkQueryDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import {
  EditSupplierDistributorRemark,
  type EditSupplierDistributorRemarkRef,
} from './EditSupplierDistributorRemark';
import { BusinessType } from '../../../constants';

type Props = {
  /**订单id */
  saleOrderId: string;
  /**订单业务类型 */
  businessType: number;
  /**备注图片 */
  tenantMarkPic?: string[];
  /**备注内容 */
  tenantMarkContent?: string;
};

/**供分销备注 */
export const SupplierDistributorRemarkDetail = (props: Props) => {
  const {
    saleOrderId,
    businessType,
    tenantMarkPic = [],
    tenantMarkContent,
  } = props;
  const [visible, setVisible] = useState(false);
  const [remarkList, setRemarkList] = useState<OmsOrderTenantMarkQueryDTO[]>(
    [],
  );

  const editSupplierDistributorRemarkRef =
    useRef<EditSupplierDistributorRemarkRef>(null);

  const newTenantMarkPic = useMemo(
    () => tenantMarkPic?.filter(Boolean),
    [tenantMarkPic],
  );

  const { onReload } = useOrderContext();

  const { mutate: orderTenantMarkQuery, isMutating } = useMutation(
    omsOrderTenantMarkQuery,
  );

  const showEditRemarkModal = useCallback(() => {
    editSupplierDistributorRemarkRef?.current?.showModal();
  }, []);

  const getRemarkList = useCallback(async () => {
    if (saleOrderId) {
      const res = await orderTenantMarkQuery(saleOrderId);
      if (res.success) {
        setRemarkList(res.data || []);
      }
    }
  }, [orderTenantMarkQuery, saleOrderId]);

  const showModal = useCallback(
    (e: React.MouseEvent<HTMLSpanElement>) => {
      e.stopPropagation();
      if (
        [
          BusinessType.普通订单,
          BusinessType.换货订单,
          BusinessType.补发订单,
          BusinessType.线下订单,
        ].includes(businessType)
      ) {
        msgWarn('只有分销、代销、供销订单可以添加供分销备注');
        return;
      }
      if (newTenantMarkPic?.length || tenantMarkContent) {
        setVisible(true);
        void getRemarkList();
      } else {
        showEditRemarkModal();
      }
    },
    [
      businessType,
      getRemarkList,
      showEditRemarkModal,
      tenantMarkContent,
      newTenantMarkPic,
    ],
  );

  const handleCancel = useCallback(() => {
    setVisible(false);
    setRemarkList([]);
  }, []);

  const onReloadMarkList = useCallback(() => {
    void getRemarkList();
  }, [getRemarkList]);

  const title = useMemo(() => {
    return (
      <>
        供分销备注
        <Typography.Text className="pl-xs font-[400] text-description">
          供分销双方实时共享
        </Typography.Text>
      </>
    );
  }, []);

  const footer = useCallback(() => {
    return (
      <Space>
        <Button onClick={handleCancel}>取消</Button>
        <Button type="primary" onClick={showEditRemarkModal}>
          编辑我方备注
        </Button>
      </Space>
    );
  }, [handleCancel, showEditRemarkModal]);

  return (
    <>
      <Flex className="w-full" align="center">
        {newTenantMarkPic?.length > 0 ? (
          <Image.PreviewGroup items={newTenantMarkPic}>
            <GoodsImage
              src={newTenantMarkPic?.[0]}
              size="small"
              wrapperClassName="mr-[4px]"
            />
          </Image.PreviewGroup>
        ) : null}
        {tenantMarkContent ? (
          <TypographyV2.Text title={tenantMarkContent} className="mr-[4px]">
            {tenantMarkContent}
          </TypographyV2.Text>
        ) : null}
        <TypographyV2.Link
          onClick={showModal}
          title="供分销备注"
          className="min-w-[12px]"
        >
          <EditOutlined />
        </TypographyV2.Link>
      </Flex>
      <Modal
        type="edit"
        size="s"
        title={title}
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        footer={footer}
      >
        <Flex gap={20} vertical>
          {remarkList?.map((item, idx) => {
            const { tenantName, markContent, gmtCreateFormat, markPicList } =
              item;
            return (
              <Flex key={idx} vertical gap={8}>
                <Flex justify="space-between">
                  <TypographyV2.Text className="!text-base font-[500]">
                    {tenantName}
                  </TypographyV2.Text>
                  <TypographyV2.Text className="text-description">
                    {gmtCreateFormat}
                  </TypographyV2.Text>
                </Flex>
                <Flex className="text-sm font-[400]">{markContent}</Flex>
                <Space>
                  {markPicList?.map((item) => (
                    <GoodsImage key={item} src={item} size={84} />
                  ))}
                </Space>
              </Flex>
            );
          })}
        </Flex>
      </Modal>
      <EditSupplierDistributorRemark
        title={title}
        ref={editSupplierDistributorRemarkRef}
        saleOrderId={saleOrderId}
        remarkList={remarkList}
        onReload={onReload}
        onReloadMarkList={onReloadMarkList}
      />
    </>
  );
};
