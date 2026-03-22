import { useMemo } from 'react';
import { useGoodsStoreInfoContext } from '../../context';
import { DataImageNumberType, echoUploadImg } from '@slt/utils';
import {
  Flex,
  Modal,
  msgInfo,
  Typography,
  type FormInstance,
  type UploadFile,
} from '@slt/base-ui';

const { confirm } = Modal;

interface Props {
  type: 'mainImages' | 'detailImages' | 'specImages';
  form: FormInstance<any>;
  updateFields: Array<string | number> | string | number;
  /**
   * 支持多规格的平台的规格图需要传递
   */
  specId?: string;
  /**
   * 支持多规格的平台的规格图需要传递
   */
  skuField?: string;
  classname?: string;
}

/**
 * 重新引用通用平台资料
 */
export const ReferenceCommonPlatformImage = (props: Props) => {
  const { type, form, updateFields, specId, skuField, classname } = props;

  const { platformInfo } = useGoodsStoreInfoContext();

  const typeLabel = useMemo(() => {
    switch (type) {
      case 'mainImages':
        return '主图';
      case 'detailImages':
        return '详情图';
      case 'specImages':
        return '规格图';
    }
  }, [type]);

  const { mainImages, detailImages, specImages } = useMemo(() => {
    if (!platformInfo) {
      return {
        mainImages: [],
        detailImages: [],
        specImages: {},
      };
    }

    const { distributionMaterials = [], distributionSku = [] } = platformInfo;

    const mainImages = distributionMaterials
      .filter((item) => item.materialType === DataImageNumberType.MainImage)
      .map((item) => echoUploadImg(item.url!));

    const detailImages = distributionMaterials
      .filter((item) => item.materialType === DataImageNumberType.DetailImage)
      .map((item) => echoUploadImg(item.url!));

    const specImages: Record<string, UploadFile[]> = {};

    distributionSku.forEach((item) => {
      specImages[item.id!] = item.imageUrl
        ? [echoUploadImg(item.imageUrl)]
        : [];
    });

    return {
      mainImages,
      detailImages,
      specImages,
    };
  }, [platformInfo]);

  const handleClick = () => {
    if (
      (type === 'mainImages' && !mainImages.length) ||
      (type === 'detailImages' && !detailImages.length) ||
      (type === 'specImages' && !Object.keys(specImages).length)
    ) {
      msgInfo(`通用平台资料暂无${typeLabel}，重新引用失败`);
      return;
    }

    confirm({
      title: '温馨提示',
      icon: null,
      closable: true,
      content: (
        <>
          确认重新引用通用平台资料{typeLabel}？
          <br />
          重新引用后，会覆盖当前{typeLabel}信息。
        </>
      ),
      onOk() {
        switch (type) {
          case 'mainImages': {
            form.setFieldValue(updateFields, mainImages);

            return;
          }
          case 'detailImages': {
            form.setFieldValue(updateFields, detailImages);

            return;
          }

          case 'specImages': {
            const specList = form.getFieldValue(updateFields) as {
              id: string;
            }[];

            if (!specId || !skuField) {
              // 后期可能没这块逻辑了，暂时未全部平台改造成多规格
              form.setFieldValue(
                updateFields,
                specList?.map((spec) => {
                  if (spec.id in specImages) {
                    return {
                      ...spec,
                      img: specImages[spec.id],
                    };
                  }

                  return spec;
                }),
              );

              return;
            }

            const skuList = form.getFieldValue(skuField) as {
              props: Record<string, string>;
              skuId?: string;
            }[];

            const targetSpecList: { id: string; img: UploadFile[] }[] = [];

            specList?.forEach((spec) => {
              const targetSku = skuList.find(
                (sku) => sku.props[specId] === spec.id,
              );

              if (targetSku?.skuId && specImages[targetSku.skuId]?.length) {
                // 存在书链通规格
                targetSpecList.push({
                  id: spec.id,
                  img: specImages[targetSku.skuId],
                });
              }
            });

            form.setFieldValue(
              updateFields,
              specList?.map((spec) => {
                const img = targetSpecList.find(
                  (item) => item.id === spec.id,
                )?.img;

                if (img?.length) {
                  return {
                    ...spec,
                    img,
                  };
                }

                return spec;
              }),
            );

            return;
          }
        }
      },
    });
  };

  return (
    <Flex>
      <Typography.Link className={classname} onClick={handleClick}>
        重新引用通用平台资料{typeLabel}
      </Typography.Link>
    </Flex>
  );
};
