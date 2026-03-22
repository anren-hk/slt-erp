import React from 'react';
import { ResourceEnum } from '../../data';
import { materialFileIcon } from '@slt/utils';
import {
  IconFont,
  Image,
  LoadingOutlined,
  Spin,
  Typography,
} from '@slt/base-ui';
import { iconType } from '@/components/biz/globalMaterialUpload/constant';

type Props = {
  type: ResourceEnum;
  fileSuffix?: keyof typeof iconType;
  url?: string;
  extra?: string;
  loading?: boolean;
};

/** 素材包管理-素材图标 */
export const MaterialImg = (props: Props) => {
  const { type, fileSuffix, url = '', extra = '', loading } = props;

  const renderContent = () => {
    switch (ResourceEnum[type]) {
      case '文件夹':
        return (
          <Image
            src={materialFileIcon}
            width={62}
            height={48}
            data-image="true"
            preview={false}
          />
        );
      case '视频':
        return <IconFont type="icon-ColorVideo" style={{ fontSize: 48 }} />;
      case '图片':
        return (
          <div
            className="relative"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <Image
              width={72}
              height={72}
              className="object-cover"
              src={`${url}?x-oss-process=image/resize,m_lfit,h_200,w_200/quality,q_70/format,webp`}
              data-image="true"
              loading="lazy"
              preview={{ src: url }}
            />
            <div
              className="absolute bottom-0 left-0 right-0 flex h-[20px] items-center justify-center bg-black/50"
              style={{ pointerEvents: 'none' }}
            >
              <Typography.Text className="text-xs !text-white">
                {`${JSON.parse(extra)?.w}*${JSON.parse(extra)?.h}`}
              </Typography.Text>
            </div>
          </div>
        );
      case 'office文件':
      case '压缩包文件':
        return (
          <IconFont
            type={fileSuffix ? iconType[fileSuffix] : ''}
            style={{ fontSize: 48 }}
          />
        );
      default:
        return null;
    }
  };
  return (
    <div className="relative">
      {renderContent()}
      {loading ? (
        <div className="absolute inset-0 flex items-center justify-center rounded-sm bg-black/30">
          <Spin
            indicator={
              <LoadingOutlined style={{ fontSize: 24, color: '#fff' }} spin />
            }
          />
        </div>
      ) : null}
    </div>
  );
};
