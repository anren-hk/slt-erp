import type { FormInstance } from '@slt/base-ui';
import type { UploadFile } from '@slt/upload-core';
import { UploadStatus } from '@slt/upload-core';
import { commonRegExp, echoUploadImg } from '@slt/utils';

/**上传组件名称 */
export const uploadComponentName = 'uploadComponentName';

type Props = {
  form: FormInstance;
  /**输入框表单名称 */
  inputName: string;
  /**上传组件表单名称
   * @default uploadComponentName
   */
  uploadName?: string;
};

/**图片上传后将url回显到input框,
 * input框输入图片地址后回显图片
 */

export const useEchoImgUrl = (props: Props) => {
  const { form, inputName, uploadName = uploadComponentName } = props;

  const onInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const url = e.target.value;
    let value = undefined;
    /**判断是否是一个url图片地址 */
    if (commonRegExp.imageUrl.test(url)) {
      value = [echoUploadImg(url)];
    }

    form.setFieldValue(uploadName, value);
  };

  const onUploadChange = (list: UploadFile[]) => {
    let value = undefined;

    if (list.length) {
      const item = list?.[0];
      if (item?.status === UploadStatus.Done && item?.url) {
        value = item.url;
      }
    }

    form.resetFields([inputName]);
    form.setFieldValue(inputName, value);
  };

  return {
    onInputBlur,
    onUploadChange,
  };
};
