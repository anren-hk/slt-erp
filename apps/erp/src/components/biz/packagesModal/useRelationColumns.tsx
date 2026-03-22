import {
  ColumnWidth,
  Flex,
  Form,
  Image,
  msgSuccess,
  Radio,
  SysTooltip,
  Typography,
  type NewFormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import { ParsingResultModal } from './ParsingResultModal';
import { RelatedPackageModal } from './RelatedPackageModal';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { basicResourceAssociateGetFolderParse } from '@slt/services';
import { GoodsCombineType } from '@slt/utils';
import { materialFileIcon, ResourceAssociateEnum } from '@slt/utils';
import { useMemo } from 'react';
import type { GoodsPackageAutoRelationFormValues, RelationItem } from './type';

export const useRelationColumns = (
  type: ResourceAssociateEnum,
  form: NewFormInstance<GoodsPackageAutoRelationFormValues>,
  isPackageToGoods: boolean,
  goodsType?: GoodsCombineType,
): TableColumnType<any>[] => {
  const relationList = Form.useWatch(['relationList'], form);
  const isCombineGoods = useMemo(
    () => goodsType === GoodsCombineType.组合,
    [goodsType],
  );
  const typeText = useMemo(() => {
    let text = '商品信息';

    if (type === ResourceAssociateEnum.平台铺货资料) {
      text = '平台铺货资料';
    }
    if (isCombineGoods) {
      text = '组合商品';
    }
    return text;
  }, [type, isCombineGoods]);

  const isAllNotCover = useMemo(() => {
    const list =
      relationList?.filter((item: RelationItem) => item.folderId) || [];

    if (list.length === 0) {
      return false;
    }

    return list.every((item: RelationItem) => !item.cover);
  }, [relationList]);

  const isAllCover = useMemo(() => {
    const list =
      relationList?.filter((item: RelationItem) => item.folderId) || [];

    if (list.length === 0) {
      return false;
    }

    return list.every((item: RelationItem) => item.cover);
  }, [relationList]);

  const handleChangeAllCover = (cover: boolean) => {
    form.setFieldValue(
      'relationList',
      relationList?.map((item: RelationItem) => ({
        ...item,
        cover,
      })) || [],
    );
  };

  const { runAsync } = useRequest(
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

  const handleSelectPackage = (id: string, basicInfo: RelationItem) => {
    runAsync(id)
      .then(({ data }) => {
        if (data) {
          form.setFieldsValue({
            relationList: relationList?.map((item: RelationItem) => {
              if (item.goodsId === basicInfo.goodsId) {
                return {
                  ...basicInfo,
                  folderId: data.folderId,
                  folderName: data.folderName,
                  cover: false,
                  mainImage: data.parsedMainPicList.map((item) => ({
                    id: item.id,
                    url: item.url,
                  })),
                  detailImage: data.parsedDetailPicList.map((item) => ({
                    id: item.id,
                    url: item.url,
                  })),
                };
              }
              return item;
            }),
          });

          msgSuccess('素材包关联成功');
        }
      })
      .catch(() => {});
  };

  return [
    ...(isPackageToGoods
      ? [
          {
            title: '文件夹名称',
            key: 'folderName',
            width: 200,
            render: (_: any, _record: any, index: number) => {
              const relation = relationList?.[index];
              const { folderName } = relation ?? {};

              return (
                <Flex align="center" gap={8}>
                  <Image
                    src={materialFileIcon}
                    width={24}
                    height={24}
                    preview={false}
                  />
                  <Flex flex={1} className="w-0">
                    <Typography.Text ellipsis={{ tooltip: true }}>
                      {folderName || '-'}
                    </Typography.Text>
                  </Flex>
                </Flex>
              );
            },
          },
        ]
      : []),
    {
      title: isCombineGoods ? '关联组合品' : '关联商品',
      key: 'goodsName',
      width: 200,
      ellipsis: true,
      render: (_: any, _record: any, index: number) => {
        const relation = relationList?.[index];
        const { goodsCode, goodsName } = relation ?? {};
        return (
          <Flex vertical className="w-[200px]">
            <Typography.Text ellipsis={{ tooltip: true }}>
              {isCombineGoods ? '组合商品名称' : '商品名称'}：{' '}
              {goodsName || '-'}
            </Typography.Text>
            <Typography.Text ellipsis={{ tooltip: true }}>
              {isCombineGoods ? '组合商品编码' : '商品编码'}：{goodsCode || '-'}
            </Typography.Text>
          </Flex>
        );
      },
    },
    ...(!isPackageToGoods
      ? [
          {
            title: '文件夹名称',
            key: 'folderName',
            width: 200,
            render: (_: any, _record: any, index: number) => {
              const relation = relationList?.[index];
              const { folderName, folderId, goodsId, goodsCode, goodsName } =
                relation ?? {};

              return (
                <Flex justify="space-between" align="center" gap={8}>
                  {folderId ? (
                    <Flex flex={1} align="center" gap={8}>
                      <Image
                        src={materialFileIcon}
                        width={24}
                        height={24}
                        preview={false}
                      />
                      <Flex flex={1} className="w-[80px]">
                        <Typography.Text ellipsis={{ tooltip: true }}>
                          {folderName || '-'}
                        </Typography.Text>
                      </Flex>
                    </Flex>
                  ) : (
                    <Typography.Text type="secondary">
                      未匹配到素材包
                    </Typography.Text>
                  )}
                  <Flex flex="none">
                    <RelatedPackageModal
                      trigger={
                        <Typography.Link>
                          {folderId ? '更换素材包' : '去关联'}
                        </Typography.Link>
                      }
                      code={goodsCode}
                      onOk={(id) => {
                        handleSelectPackage(id, {
                          goodsId,
                          goodsCode,
                          goodsName,
                        });
                      }}
                    />
                  </Flex>
                </Flex>
              );
            },
          },
        ]
      : []),
    {
      title: '图片解析结果',
      key: 'imageParseResult',
      width: 200,
      render: (_: any, _record: any, index: number) => {
        const relation = relationList?.[index];
        const { folderId, mainImage = [], detailImage = [] } = relation ?? {};

        if (!folderId) {
          return '-';
        }

        return (
          <Flex vertical>
            <Flex>
              <Typography.Text>主&emsp;图：</Typography.Text>
              {mainImage.length ? (
                <Typography.Text className="text-success">
                  解析成功{mainImage.length}张
                </Typography.Text>
              ) : (
                <Typography.Text className="text-error">
                  解析失败
                </Typography.Text>
              )}
            </Flex>
            <Flex>
              <Typography.Text>详情图：</Typography.Text>
              {detailImage.length ? (
                <Typography.Text className="text-success">
                  解析成功{detailImage.length}张
                </Typography.Text>
              ) : (
                <Typography.Text className="text-error">
                  解析失败
                </Typography.Text>
              )}
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: '图片预览',
      key: 'imagePreview',
      width: 150,
      render: (_: any, _record: any, index: number) => {
        const relation = relationList?.[index];
        const {
          folderId,
          folderName,
          goodsId,
          goodsCode,
          goodsName,
          mainImage = [],
          detailImage = [],
        } = relation ?? {};

        if (!folderId) {
          return '-';
        }

        return (
          <ParsingResultModal
            goodsInfo={{
              id: goodsId || '',
              code: goodsCode || '',
              name: goodsName || '',
            }}
            goodsType={goodsType}
            packageInfo={{
              id: folderId,
              name: folderName || '',
            }}
            mainImage={mainImage}
            detailImage={detailImage}
            onOk={({ mainImage, detailImage }) => {
              form.setFieldValue(
                ['relationList', index, 'mainImage'],
                mainImage,
              );
              form.setFieldValue(
                ['relationList', index, 'detailImage'],
                detailImage,
              );
            }}
          />
        );
      },
    },
    {
      title: '不覆盖',
      key: 'notCover',
      width: ColumnWidth.Remark,
      titleRender: (text) => {
        return (
          <Flex>
            <Radio
              checked={isAllNotCover}
              onChange={() => handleChangeAllCover(false)}
            >
              {text}
            </Radio>
            <SysTooltip
              title={`选择不覆盖时，则当前${typeText}仅和素材包关联，不会覆盖${typeText}现有的主图、详情图`}
            />
          </Flex>
        );
      },
      render: (_: any, _record: any, index: number) => {
        const relation = relationList?.[index];
        const { cover, folderId } = relation ?? {};

        if (!folderId) {
          return '-';
        }

        return (
          <Flex>
            <Radio
              checked={!cover}
              onChange={() => {
                form.setFieldValue(['relationList', index, 'cover'], false);
              }}
            />
          </Flex>
        );
      },
    },
    {
      title: '覆盖更新',
      key: 'cover',
      width: ColumnWidth.Remark,
      titleRender: (text) => {
        return (
          <Flex>
            <Radio
              checked={isAllCover}
              onChange={() => handleChangeAllCover(true)}
            >
              {text}
            </Radio>
            <SysTooltip
              title={`选择覆盖更新时，则当前${typeText}和素材包关联，并且会将图片解析的结果中的主图、详情图全部覆盖现有${typeText}的图片信息`}
            />
          </Flex>
        );
      },
      render: (_: any, _record: any, index: number) => {
        const relation = relationList?.[index];
        const { cover, folderId } = relation ?? {};

        if (!folderId) {
          return '-';
        }

        return (
          <Flex>
            <Radio
              checked={cover}
              onChange={() => {
                form.setFieldValue(['relationList', index, 'cover'], true);
              }}
            />
          </Flex>
        );
      },
    },
  ];
};
