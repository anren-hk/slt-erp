import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Form,
  msgSuccess,
  Radio,
  Typography,
  type IUploadFile,
} from '@slt/base-ui';
import { ImportBusinessType, ImportButton } from '@slt/biz-ui';
import { net } from '@slt/net';
import { GoodsCombineType, DistributionTypeEnum, windowOpen } from '@slt/utils';
import { useCallback, useMemo } from 'react';

type Props = {
  authId: string;
  pageType: 'goods' | 'distributionGoods';
  title?: string;
  sceneType?: GoodsCombineType;
  distributionType?: DistributionTypeEnum;
  importApi: (params: {
    fileName: string;
    fileUrl: string;
    fileSize: number;
    fileType: number;
    addType: UpdateMethodType;
    type?: GoodsCombineType;
    distributionType?: DistributionTypeEnum;
  }) => any;
};

type FormValues = {
  importMethod: ImportMethodType;
  updateMethod: UpdateMethodType;
};

enum ImportMethodType {
  'Excel导入抓图链接' = 1,
  'Excel导入图片Url' = 2,
}

enum UpdateMethodType {
  '覆盖更新图片' = 1,
  '追加图片' = 2,
}

const importMethodOptions = [
  {
    label: 'Excel导入抓图链接',
    value: ImportMethodType['Excel导入抓图链接'],
  },
  {
    label: 'Excel导入图片Url',
    value: ImportMethodType['Excel导入图片Url'],
  },
];
const updateMethodOptions = [
  {
    label: '覆盖更新图片',
    value: UpdateMethodType['覆盖更新图片'],
  },
  {
    label: '追加图片',
    value: UpdateMethodType['追加图片'],
  },
];

const downloadUrl = {
  [GoodsCombineType.普通]: {
    [ImportMethodType['Excel导入抓图链接']]:
      'https://staticcdn.shuliantong.cn/import/template/excle%E5%AF%BC%E5%85%A5%E6%8A%93%E5%9B%BE%E9%93%BE%E6%8E%A5.xlsx',
    [ImportMethodType['Excel导入图片Url']]:
      'https://staticcdn.shuliantong.cn/import/template/excel%E5%AF%BC%E5%85%A5%E5%9B%BE%E7%89%87url.xlsx',
  },
  [GoodsCombineType.组合]: {
    [ImportMethodType['Excel导入抓图链接']]:
      'https://staticcdn.shuliantong.cn/import/template/商品导入/excel导入抓图链接.xlsx',
    [ImportMethodType['Excel导入图片Url']]:
      'https://staticcdn.shuliantong.cn/import/template/商品导入/excel导入图片url.xlsx',
  },
};

const goodsBusinessType = {
  [GoodsCombineType.普通]: {
    [ImportMethodType['Excel导入抓图链接']]:
      ImportBusinessType['商品导入抓取图片'],
    [ImportMethodType['Excel导入图片Url']]: ImportBusinessType['商品导入图片'],
  },
  [GoodsCombineType.组合]: {
    [ImportMethodType['Excel导入抓图链接']]:
      ImportBusinessType.组合商品导入抓取图片,
    [ImportMethodType['Excel导入图片Url']]: ImportBusinessType.组合商品导入图片,
  },
};

const distributionGoodsBusinessType = {
  [ImportMethodType['Excel导入抓图链接']]:
    ImportBusinessType['平台铺货资料导入抓取图片'],
  [ImportMethodType['Excel导入图片Url']]:
    ImportBusinessType['平台铺货资料导入图片'],
};

const BatchImportImgModal = (props: Props) => {
  const {
    authId,
    pageType,
    importApi,
    distributionType = DistributionTypeEnum.Owned,
    sceneType = GoodsCombineType.普通,
    title,
  } = props;

  const desText = useMemo(() => {
    return {
      [ImportMethodType['Excel导入抓图链接']]: [
        {
          text: `导入模板只需要包含【${sceneType === GoodsCombineType.组合 ? '组合编码' : '商品编码'}】【抓图链接】字段列，均支持导入`,
          isImportant: true,
        },
        {
          text: '通过链接可抓取主图和详情图;存在只抓取到部分图片的情况',
        },
        {
          text: `抓取需要一定的时间，客户可继续其它操作;抓取成功后，系统后台会自动用抓取到的图片更新${sceneType === GoodsCombineType.组合 ? '组合' : ''}商品的主图及详情图`,
        },
      ],
      [ImportMethodType['Excel导入图片Url']]: [
        {
          text: `导入模板只需要包含【${sceneType === GoodsCombineType.组合 ? '组合编码' : '商品编码'}】【主图url】【详情图url】字段列，均支持导入`,
          isImportant: true,
        },
        {
          text: '多个主图url地址时，用英文逗号分隔',
        },
        {
          text: '多个详情图url地址时，也用英文逗号分隔',
        },
      ],
    };
  }, [sceneType]);
  const [imgForm] = Form.useForm<FormValues>();
  const importMethod = Form.useWatch<ImportMethodType>('importMethod', imgForm);

  const { openTab } = useOpenTab();

  const importDesc = useMemo(() => {
    return desText[importMethod];
  }, [importMethod, desText]);

  const downloadExcelUrl = useMemo(() => {
    return downloadUrl[sceneType][importMethod];
  }, [importMethod, sceneType]);

  const element = useMemo(() => {
    return (
      <Form
        id="BatchImportImgForm"
        className="w-full"
        enableUnsavedWarning={false}
        autoFocusField={false}
        form={imgForm}
        initialValues={{
          importMethod: ImportMethodType['Excel导入图片Url'],
          updateMethod: UpdateMethodType['覆盖更新图片'],
        }}
      >
        <Form.Item label="导入方式：" name="importMethod">
          <Radio.Group options={importMethodOptions} />
        </Form.Item>
        <Form.Item label="更新方式：" name="updateMethod">
          <Radio.Group options={updateMethodOptions} />
        </Form.Item>
      </Form>
    );
  }, [imgForm]);

  const handleImportGoodsList = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      const { importMethod, updateMethod } = imgForm.getFieldsValue();

      if (fileInfo?.url) {
        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          importApi({
            fileName: name,
            fileUrl: url,
            fileSize: size,
            fileType:
              importMethod === ImportMethodType['Excel导入图片Url'] ? 3 : 4,
            addType: updateMethod,
            ...(sceneType === GoodsCombineType.组合
              ? {
                  type: GoodsCombineType.组合,
                  distributionType,
                }
              : {}),
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          imgForm.resetFields();

          setTimeout(() => {
            openTab(routerMap.importResult.route, {
              search: {
                businessType:
                  pageType === 'goods'
                    ? goodsBusinessType[sceneType][importMethod]
                    : distributionGoodsBusinessType[
                        importMethod as keyof typeof distributionGoodsBusinessType
                      ],
              },
            });
          }, 300);
        }
      }
    },
    [imgForm, importApi, openTab, pageType, distributionType, sceneType],
  );

  return (
    <ImportButton
      title={title ?? '批量导入图片'}
      // loading={importLoading}
      customizeElement={element}
      addImportDownloadCustomApi={async () => {
        windowOpen({
          route: `${downloadExcelUrl}?t=${Date.now()}`,
        });
      }}
      importDesc={importDesc}
      customImportElement={(openModal) => {
        return (
          <Typography.Text authId={authId} onClick={openModal}>
            批量导入图片
          </Typography.Text>
        );
      }}
      onOk={handleImportGoodsList}
    />
  );
};

export default BatchImportImgModal;
