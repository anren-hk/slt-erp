import type { PersonCardUploadProps } from './PersonCardUpload.types';
import { usePersonCardUpload } from './PersonCardUpload.biz';
import {
  CloseCircleFilled,
  Flex,
  Image,
  SingleImageUpload,
  Spin,
} from '@slt/base-ui';
import { imgUrl } from './data';

const DEL_ICON_CLASS =
  'absolute right-[-3px] top-[-3px] cursor-pointer text-[20px] text-error opacity-0 group-hover:opacity-100';

const UPLOAD_PLACEHOLDER_CLASS =
  'h-[140px] w-[200px] rounded-sm border border-dashed bg-fill-quaternary text-[#d9d9d9]';

/** 身份证上传 */
export const PersonCardUpload = (props: PersonCardUploadProps) => {
  const {
    disabled,
    frontValue,
    backValue,
    ocrLoading,
    handleFrontChange,
    handleBackChange,
    handleDelete,
  } = usePersonCardUpload(props);

  return (
    <Spin spinning={ocrLoading}>
      <Flex gap={8} className="relative mb-xs">
        <SingleImageUpload
          imageSize={{ width: 200, height: 140 }}
          canCrop={false}
          readonly={disabled}
          deleteIcon={<CloseCircleFilled className={DEL_ICON_CLASS} />}
          imagePlaceholder={
            <Flex
              align="center"
              justify="center"
              className={UPLOAD_PLACEHOLDER_CLASS}
            >
              <Image
                preview={false}
                src={imgUrl.portraitSide}
                width={88}
                height={88}
              />
            </Flex>
          }
          customUploadType={{
            'image/png': ['.png'],
            'image/jpeg': ['.jpg', '.jpeg'],
          }}
          checkAfterUpload
          checkRules={{
            acceptSuffix: ['.png', '.jpg', '.jpeg'],
          }}
          value={backValue}
          onChange={handleBackChange}
          onCustomDelete={() => handleDelete(true)}
        />

        <SingleImageUpload
          imageSize={{ width: 200, height: 140 }}
          canCrop={false}
          readonly={disabled}
          deleteIcon={<CloseCircleFilled className={DEL_ICON_CLASS} />}
          imagePlaceholder={
            <Flex
              align="center"
              justify="center"
              className={UPLOAD_PLACEHOLDER_CLASS}
            >
              <Image
                preview={false}
                src={imgUrl.nationalEmblemSide}
                width={88}
                height={88}
              />
            </Flex>
          }
          customUploadType={{
            'image/png': ['.png'],
            'image/jpeg': ['.jpg', '.jpeg'],
          }}
          checkAfterUpload
          checkRules={{
            acceptSuffix: ['.png', '.jpg', '.jpeg'],
          }}
          value={frontValue}
          onChange={handleFrontChange}
          onCustomDelete={() => handleDelete(false)}
        />
      </Flex>
    </Spin>
  );
};
