import {
  Alert,
  Empty,
  Flex,
  Form,
  FullSpin,
  Modal,
  msgSuccess,
  msgWarn,
  Table,
  Typography,
} from '@slt/base-ui';
import { net, type YTRequest } from '@slt/net';
import type {
  ParseResourceDTO,
  RelatedParsingConfirmParams,
} from '@slt/services';
import { useRequest } from 'ahooks';

import { useRelationColumns } from './useRelationColumns';
import type { ResourceAssociateEnum } from '@slt/utils';
import { useEffect, useState, useMemo } from 'react';
import { GoodsCombineType } from '@slt/utils';

interface Props {
  /**
   * 触发器
   */
  trigger?: React.ReactNode;
  title?: string;
  /**
   * 是否是素材包关联商品
   * @default false
   */
  isPackageToGoods?: boolean;

  type: ResourceAssociateEnum;
  onBeforeTrigger: () => string[] | false;
  /**
   * 自动解析关联接口
   */
  autoAssociate: (data: {
    associateFromIds: string[];
  }) => YTRequest<{ dataList: ParseResourceDTO[] }>;
  /**
   * 确认关联弹窗
   */
  onOk?: (data: RelatedParsingConfirmParams[]) => Promise<boolean>;
  /**商品类型 */
  goodsType?: GoodsCombineType;
}

/**
 * 商品素材包自动关联
 * - 通过素材包关联商品
 * - 通过商品关联素材包
 */
export const GoodsPackageAutoRelationModal = (props: Props) => {
  const {
    trigger,
    title,
    isPackageToGoods = false,
    type,
    autoAssociate,
    onBeforeTrigger,
    onOk,
    goodsType = GoodsCombineType.普通,
  } = props;

  const [count, setCount] = useState(0);
  const [successCount, setSuccessCount] = useState(0);

  const [form] = Form.useForm<any>();

  const [relationList, setRelationList] = useState<any[]>([]);
  const relationListValue = Form.useWatch('relationList', form);
  const goodsNameText = useMemo(() => {
    if (goodsType === GoodsCombineType.组合) {
      return '组合商品';
    }
    return '商品';
  }, [goodsType]);
  useEffect(() => {
    setRelationList(relationListValue || []);
  }, [relationListValue]);

  const columns = useRelationColumns(type, form, isPackageToGoods, goodsType);

  const { runAsync, loading: isLoading } = useRequest(
    (ids: string[]) => net.fetch(autoAssociate({ associateFromIds: ids })),
    {
      manual: true,
    },
  );

  const handleBeforeTrigger = () => {
    setCount(0);
    setSuccessCount(0);

    const ids = onBeforeTrigger();

    if (!ids) {
      return false;
    }

    setCount(ids.length);

    runAsync(ids).then(({ data }) => {
      if (data) {
        setSuccessCount(data.dataList.length);
        const formattedData = data.dataList.map((item) => ({
          goodsId: item.associateToId,
          goodsCode: item.associateToCode,
          goodsName: item.associateToName,
          folderId: item.folderId,
          folderName: item.folderName,
          cover: false,
          mainImage: item.parsedMainPicList.map((item) => ({
            id: item.id,
            url: item.url,
          })),
          detailImage: item.parsedDetailPicList.map((item) => ({
            id: item.id,
            url: item.url,
          })),
        }));
        form.setFieldValue('relationList', formattedData);
        setRelationList(formattedData);
      }
    });

    return true;
  };

  const handleOk = async (cb: () => void) => {
    const { relationList } = form.getFieldsValue();

    if (!relationList) {
      cb();

      return;
    }

    if (!relationList.some((item: any) => item.folderId)) {
      msgWarn(`至少选择一个${goodsNameText}关联素材包`);
      return;
    }

    const params: RelatedParsingConfirmParams[] = relationList
      .filter((item: any) => item.folderId)
      .map((item: any) => ({
        targetId: item.goodsId,
        resourceId: item.folderId,
        cover: item.cover,
        mainPicList: item.mainImage,
        detailPicList: item.detailImage,
      }));

    const result = await onOk?.(params);

    if (result) {
      msgSuccess('自动关联素材包成功');

      cb();
    }
  };

  return (
    <Modal
      type="edit"
      size="xxl"
      title={title}
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={12}>
        <Alert
          type="info"
          className="px-base py-xs"
          description={
            <>
              <Flex>
                <Typography.Text className="text-base text-primary">
                  注意事项
                </Typography.Text>
              </Flex>
              <Flex gap={4}>
                <Flex flex="none" align="center" className="h-md">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                </Flex>
                <Typography.Text className="text-primary">
                  {`文件夹名与${goodsNameText}编码一致，系统自动关联${goodsNameText}与素材包`}
                </Typography.Text>
              </Flex>
              <Flex gap={4}>
                <Flex flex="none" align="center" className="h-md">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                </Flex>
                <Typography.Text>
                  {`已关联素材包的${goodsNameText}，无法再次自动关联`}
                </Typography.Text>
              </Flex>
              <Flex gap={4}>
                <Flex flex="none" align="center" className="h-md">
                  <span className="h-[4px] w-[4px] rounded-full bg-primary" />
                </Flex>
                <Typography.Text>
                  {`系统会自动解析已关联素材包中【主图】【详情图】文件夹内的图片，并可选择解析结果是否覆盖${goodsNameText}现有主图和详情图`}
                </Typography.Text>
              </Flex>
            </>
          }
        />
        {/* 素材包关联商品时，可能会出现空态情况 */}
        {!isPackageToGoods || relationList?.length > 0 ? (
          <>
            {isPackageToGoods ? (
              <Flex>
                <Typography.Text>自动关联资料包：成功</Typography.Text>
                <Typography.Text className="text-success">
                  {successCount}
                </Typography.Text>
                <Typography.Text>个，失败</Typography.Text>
                <Typography.Text className="text-error">
                  {count - successCount}
                </Typography.Text>
                <Typography.Text>个</Typography.Text>
              </Flex>
            ) : null}
            <Form form={form} enableUnsavedWarning={false}>
              <Form.List name="relationList">
                {(fields) => {
                  return (
                    <Table
                      id="goods-package-relation-table_1742971910984"
                      columnsSetting={false}
                      resizableHeader={false}
                      scroll={{ y: 400 }}
                      tableLayout="fixed"
                      dataSource={fields}
                      columns={columns}
                      pagination={false}
                      virtual
                    />
                  );
                }}
              </Form.List>
            </Form>
          </>
        ) : (
          <Flex justify="center" className="w-full">
            <Empty
              description={`"所选文件夹没有匹配到${goodsNameText}，请检查文件夹的名称是否和${goodsNameText}编码一致`}
            />
          </Flex>
        )}
      </Flex>
      <FullSpin spinning={isLoading} />
    </Modal>
  );
};
