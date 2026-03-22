import {
  Flex,
  Form,
  FullSpin,
  Modal,
  Table,
  type ModalRef,
} from '@slt/base-ui';
import { net } from '@slt/net';
import { basicResourceAssociateGetFolderParse } from '@slt/services';
import { useRequest } from 'ahooks';
import { useRelationColumns } from './useRelationColumns';
import { useRef, useState } from 'react';
import { RelatedPackageModal } from './RelatedPackageModal';
import type {
  RelatedResource,
  SingleGoodsRelationModalProps,
  SingleGoodsRelationModalParsedFolder,
  SingleGoodsRelationModalRelationFormRow,
} from './type';
import { GoodsCombineType } from '@slt/utils';

/**
 * 单个商品手动关联素材包弹窗
 */
export const SingleGoodsRelationModal = (
  props: SingleGoodsRelationModalProps,
) => {
  const {
    type,
    basicInfo,
    onOk,
    trigger,
    goodsType = GoodsCombineType.普通,
  } = props;

  const [form] = Form.useForm<any>();
  const modalRef = useRef<ModalRef>(null);
  const [opened, setOpened] = useState(false);

  const columns = useRelationColumns(type, form, false, goodsType);

  const { runAsync, loading: isLoading } = useRequest(
    (id: string) =>
      net.fetch(
        basicResourceAssociateGetFolderParse({
          id,
          source: type,
        }),
      ),
    {
      manual: true,
    },
  );

  const handleOk = async (cb: () => void) => {
    const { relationList } = form.getFieldsValue() as {
      relationList: SingleGoodsRelationModalRelationFormRow[];
    };

    const params: RelatedResource[] = (relationList || [])
      .filter((item) => !!item.folderId)
      .map((item) => ({
        targetId: item.goodsId,
        resourceId: item.folderId as string,
        resourceName: item.folderName as string,
        cover: !!item.cover,
        mainPicList: item.mainImage || [],
        detailPicList: item.detailImage || [],
      }));

    const result = await onOk?.(params);
    if (result) {
      cb();
    }
  };

  const handleSelectPackage = (id: string) => {
    void runAsync(id).then(
      ({ data }: { data?: SingleGoodsRelationModalParsedFolder }) => {
        if (data) {
          form.setFieldsValue({
            relationList: [
              {
                goodsId: basicInfo.id,
                goodsCode: basicInfo.code,
                goodsName: basicInfo.name,
                folderId: data.folderId,
                folderName: data.folderName,
                cover: false,
                mainImage: data.parsedMainPicList.map(
                  (item: { id: string; url: string }) => ({
                    id: item.id,
                    url: item.url,
                  }),
                ),
                detailImage: data.parsedDetailPicList.map(
                  (item: { id: string; url: string }) => ({
                    id: item.id,
                    url: item.url,
                  }),
                ),
              },
            ],
          });
        }
      },
    );
    setOpened(true);
    modalRef.current?.onOpen();
  };

  return (
    <>
      <RelatedPackageModal
        trigger={trigger}
        code={basicInfo.code}
        onOk={handleSelectPackage}
      />
      <Modal
        ref={modalRef}
        title="确认素材包"
        type="edit"
        size="xxl"
        onOk={handleOk}
        afterClose={() => setOpened(false)}
      >
        {opened ? (
          <>
            <Flex vertical gap={12}>
              <Form form={form} enableUnsavedWarning={false}>
                <Form.List name="relationList">
                  {(fields) => (
                    <Table
                      id={`goods-package-relation-table_${basicInfo.id}`}
                      columnsSetting={false}
                      resizableHeader={false}
                      pagination={false}
                      tableLayout="fixed"
                      dataSource={fields}
                      columns={columns}
                    />
                  )}
                </Form.List>
              </Form>
            </Flex>
            <FullSpin spinning={isLoading} />
          </>
        ) : null}
      </Modal>
    </>
  );
};
