import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type IDomEditor,
  type IEditorConfig,
  type IToolbarConfig,
} from '@wangeditor/editor';
import { Editor, Toolbar } from '@wangeditor/editor-for-react';
import { v4 as uuidv4 } from 'uuid';
import OSS from 'ali-oss';
import dayjs from 'dayjs';
import { message } from 'antd';
import { useMutation } from '@slt/net-query';
import {
  queryFileUploadOssConfig,
  type FileUploadOssConfig,
} from '@slt/services';
import type { WangEditorProps } from './WangEditor.types';
import '@wangeditor/editor/dist/css/style.css'; // 引入 css
import { useStyles } from './WangEditor.styles';
import { decryptAES_ECB } from '@slt/utils';

const DEFAULT_HEIGHT = 500;
const DEFAULT_IMAGE_ACCEPT = ['.jpg', '.jpeg', '.png'];

/** 富文本编辑器 */
export const WangEditor = (props: WangEditorProps) => {
  const {
    editorId,
    uploadImgMaxSize = 1,
    uploadImgMaxLen = 1,
    uploadImgAccept = DEFAULT_IMAGE_ACCEPT,
    uploadImgParams = {},
    value = '',
    height = DEFAULT_HEIGHT,
    editorInsertKeys = [],
    autoFocus = true,
    readOnly = false,
    hideToolbar = false,
    showBorder = true,
    needScroll = true,
    plainTextMaxLength,
    onChange,
  } = props;
  const { styles } = useStyles();

  // editor 实例
  const [editor, setEditor] = useState<IDomEditor | null>(null);
  // 编辑器内容
  const [html, setHtml] = useState('');

  useEffect(() => {
    setHtml(value ? value : '');
  }, [value]);

  // 及时销毁 editor ，重要！
  useEffect(() => {
    return () => {
      if (editor == null) {
        return;
      }

      editor.destroy();
      setEditor(null);
    };
  }, [editor]);

  const { mutate: getFileUploadOssConfig } = useMutation(
    queryFileUploadOssConfig,
  );

  /** 获取上传到阿里云OSS需要的数据 */
  const getBatchUploadInfo = useCallback(async () => {
    const res = await getFileUploadOssConfig();
    const { success, data } = res;
    if (success && data) {
      const decryptedData: FileUploadOssConfig = decryptAES_ECB(data);
      return {
        ...decryptedData,
        stsToken: decryptedData?.token,
      };
    }
  }, [getFileUploadOssConfig]);

  /** 编辑器内容改变 */
  const handleChange = useCallback(
    (editor: IDomEditor | null) => {
      const content = editor?.getHtml() || '';

      setHtml(content);
      onChange?.(content);
    },
    [onChange],
  );

  const handleUploadingTips = useCallback(() => {
    message.destroy();
    message.loading('上传中...', 1);
  }, []);

  /** 工具栏配置 */
  const toolbarConfig: Partial<IToolbarConfig> = useMemo(
    () => ({
      insertKeys: {
        index: 21,
        keys: ['uploadImage', ...editorInsertKeys],
      },
      excludeKeys: [
        'group-image',
        'insertVideo',
        'insertImage',
        'insertTable',
        'codeBlock',
      ],
    }),
    [editorInsertKeys],
  );

  const editorConfig: Partial<IEditorConfig> = useMemo(
    () => ({
      placeholder: '请输入内容',
      autoFocus,
      readOnly,
      maxLength: plainTextMaxLength,
      MENU_CONF: {
        uploadImage: {
          // 服务端地址
          // server: action,
          // form-data fieldName
          fieldName: '_file',
          // 单个文件的最大体积限制，默认为 1M
          maxFileSize: uploadImgMaxSize * 1024 * 1024,
          withCredentials: true,
          // 最多可上传几个文件，默认为 11
          maxNumberOfFiles: uploadImgMaxLen,
          // 选择文件时的类型限制，如不想限制则设置为 []
          allowedFileTypes: uploadImgAccept,
          // 将 meta 拼接到 url 参数中，默认 false
          metaWithUrl: false,
          // 自定义上传参数，例如传递验证的 token 等。参数会被添加到 formData 中，一起上传到服务端。
          meta: uploadImgParams,
          async customUpload(file: File, insertFn: (url: string) => void) {
            const { name = '' } = file || {};
            const index = name.lastIndexOf('.');
            const suffix = name.substring(index + (index < 0 ? 1 : 0));
            if (!uploadImgAccept.includes(suffix)) {
              message.warning(
                `请选择 ${uploadImgAccept.join('，')} 格式的文件`,
              );
              return;
            }

            /** #{uid}_#{年月日时分秒}_#{随机数4位}.#{文件格式} */
            const randomNumber = uuidv4().slice(0, 4);
            const time = dayjs().format('YYYYMMDDHHmmss');
            const fileName = `${uuidv4()}_${time}_${randomNumber}${suffix}`;

            try {
              const ossData = await getBatchUploadInfo();
              if (ossData) {
                const client = new OSS(ossData);
                const uploadName = `/${ossData?.uploadDir}${fileName}`;
                const res = await client
                  .multipartUpload(uploadName, file, {})
                  .finally(() => {
                    handleUploadingTips();
                  });

                const { status } = res.res || {};
                if (status === 200) {
                  const { cdnHost = '' } = ossData || {};
                  insertFn(`https://${cdnHost}${res?.name}`);
                  handleUploadingTips();
                }
              }
            } catch (error) {
              handleUploadingTips();
            }
          },
        },
      },
    }),
    [
      autoFocus,
      readOnly,
      plainTextMaxLength,
      uploadImgMaxSize,
      uploadImgMaxLen,
      uploadImgAccept,
      uploadImgParams,
      getBatchUploadInfo,
      handleUploadingTips,
    ],
  );

  return (
    // 绑定id让表单能定位滚动
    <span id={props?.id}>
      {/*  zIndex: 1001 --> 书链通左侧菜单 层级为1000 要高于它才能完整显示 */}
      <div
        id={editorId}
        style={{
          border: showBorder ? '1px solid #D9D9D9' : 'none',
          zIndex: 1001,
        }}
      >
        {hideToolbar ? null : (
          <Toolbar
            editor={editor}
            defaultConfig={toolbarConfig}
            mode="simple"
            className="border-b border-solid border-border"
          />
        )}
        <Editor
          mode="simple"
          value={html}
          defaultConfig={editorConfig}
          className={styles.editor}
          onCreated={setEditor}
          onChange={handleChange}
          style={{
            overflowY: 'hidden',
            height: needScroll ? height : 'auto',
          }}
        />
      </div>
    </span>
  );
};
