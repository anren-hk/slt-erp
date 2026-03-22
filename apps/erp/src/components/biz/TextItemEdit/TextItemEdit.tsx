import {
  Fragment,
  useCallback,
  useMemo,
  useState,
  useRef,
  useEffect,
} from 'react';
import {
  CheckOutlined,
  CloseOutlined,
  ConfigForm,
  CopyOutlined,
  EditOutlined,
  Form,
  FullSpin,
  msgSuccess,
  Tooltip,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { copyToClipboard, type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import type { IOption, TextItemEditProps } from './type';
import { isNil } from 'lodash-es';

/*****
 * @description 文本编辑组件
 * @param {TextItemEditProps} props
 * @remark 表单尽量使用labelInValue
 * @remark 默认值是字符串，如果使用labelInValue，则默认值是{label:'',value:''}
 *
 */

type IOptionAndString = IOption | string | undefined;

export const TextItemEdit = (props: TextItemEditProps) => {
  const {
    value,
    copyable = false,
    isEditAble = true,
    needMsgTip = true,
    onOk,
    updateField,
    ChildrenRender,
    configForm,
    extraParams,
    textClassName,
    labelInValue = false,
    request,
    customSave,
    authId,
    extraContent,
    textRender,
    isAutoBlur = false,
    nilValue = null,
  } = props;
  const { hasAuth } = useAuthProps({
    authId: authId,
  });
  const [editAble, setEditable] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<any>(null);
  const [form] = Form.useForm<CommonRecord>();
  const parentForm = Form.useFormInstance();
  const { mutate: runAsyncRequestList, isMutating: requestLoading } =
    useMutation(request ?? null);
  const onSubmit = useCallback(() => {
    const labelName = (configForm?.formItemProps?.name as string) || '';
    //请求参数组装
    void form.validateFields([labelName]).then(async (values) => {
      if (customSave) {
        await customSave(values);
        setEditable(false);
        return;
      }
      let params = { ...extraParams };
      if (!labelInValue) {
        params = {
          ...extraParams,
          ...values,
          [labelName]:
            values?.[labelName] === null && !isNil(nilValue)
              ? nilValue
              : (values?.[labelName] as IOptionAndString),
        };
      } else {
        if (!values?.[labelName]?.value) {
          setEditable(false);
          return;
        }

        params = {
          ...extraParams,
          [labelName]:
            values?.[labelName]?.value === null && !isNil(nilValue)
              ? nilValue
              : (values?.[labelName]?.value as IOptionAndString),
        };
      }

      if (
        (params?.[labelName] === value && !labelInValue) ||
        (params?.[labelName] ===
          (typeof value === 'object' ? value?.value : value) &&
          labelInValue)
      ) {
        setEditable(false);
        return;
      }

      const res = await runAsyncRequestList(params);
      if (res.success) {
        if (updateField) {
          parentForm.setFieldsValue({
            [updateField]: values[labelName] as IOptionAndString,
          });
        }

        onOk?.(res);
        needMsgTip && msgSuccess('操作成功');
      }

      setEditable(false);
    });
  }, [
    configForm?.formItemProps?.name,
    customSave,
    extraParams,
    form,
    labelInValue,
    needMsgTip,
    onOk,
    parentForm,
    runAsyncRequestList,
    updateField,
    value,
    nilValue,
  ]);

  const formatText = useCallback(
    (defaultVal = '') => {
      let textContent: string;
      if (
        labelInValue &&
        value &&
        typeof value === 'object' &&
        'label' in value
      ) {
        textContent = value.label;
      } else {
        textContent = (value as string) || defaultVal;
      }
      return extraContent ? `${textContent} ${extraContent}` : textContent;
    },
    [extraContent, labelInValue, value],
  );

  // 文本内容
  const textContent = useMemo((): string => formatText('-'), [formatText]);

  /***如果使用了configForm,则需要自定义表单保存方式，select相关用onChange保存，其他用onBlur */
  const getSubmitFunctionType = useMemo(() => {
    if (ChildrenRender) {
      return {};
    }
    if (configForm?.type?.endsWith('Select')) {
      return {
        onChange: onSubmit,
        // ...(!isAutoBlur ? { onBlur: onSubmit } : {}),
      };
    }
    return {
      onBlur: () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        timerRef.current = setTimeout(onSubmit, 100);
      },
    };
  }, [ChildrenRender, configForm?.type, onSubmit, timerRef]);

  /***
   * @description 由于直接判断失去焦点会和内部的select重合 导致很多地方的extraNode逻辑无法执行，所以通过点击外部element判断是否应该保存
   *
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // 检查是否点击在容器内
      const isInsideContainer = containerRef.current?.contains(target);

      // 检查是否点击在下拉框内（通常有 ant-select-dropdown 类名）
      const isInsideDropdown = target.closest('.ant-select-dropdown') !== null;

      // 检查是否点击在其他弹出层内（如 Tooltip）
      const isInsidePopover =
        target.closest('.ant-tooltip') !== null ||
        target.closest('.ant-popover') !== null;

      // 只有在传入isAutoBlur时才会进行
      if (
        editAble &&
        containerRef.current &&
        isAutoBlur &&
        !isInsideContainer &&
        !isInsideDropdown &&
        !isInsidePopover
      ) {
        setEditable(false);
      }
    };

    if (editAble && isAutoBlur) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [editAble, configForm?.type, isAutoBlur]);
  return (
    <Fragment>
      <div
        className="inline-flex w-[90%] items-center"
        onClick={(e) => e.stopPropagation()}
        ref={containerRef}
      >
        <FullSpin spinning={requestLoading} />
        {!editAble ? (
          <div className="flex items-center overflow-hidden">
            {/* 正常状态下的文本和按钮 */}
            <Tooltip title={textContent}>
              {textRender ? (
                textRender
              ) : (
                <Typography.Text
                  className={`inline-block truncate ${textClassName || ''}`}
                >
                  {textContent}
                </Typography.Text>
              )}
            </Tooltip>

            {/* 图标紧跟文本 */}
            <div className="ml-[4px] flex flex-shrink-0 items-center">
              {isEditAble && hasAuth ? (
                <EditOutlined
                  title="编辑"
                  onClick={() => {
                    setEditable(!editAble);
                    form?.resetFields();
                    form.setFieldsValue({
                      [configForm?.formItemProps?.name]: value,
                    });
                  }}
                  className="cursor-pointer text-info-active"
                />
              ) : null}
              {copyable ? (
                <CopyOutlined
                  title="复制"
                  onClick={() => {
                    copyToClipboard(formatText());
                    msgSuccess('复制成功');
                  }}
                  className="ml-[4px] cursor-copy text-info-active"
                />
              ) : null}
            </div>
          </div>
        ) : (
          <div className="flex w-full">
            {/* 编辑状态下的表单和按钮 */}
            <Form
              className="mb-0 flex-1"
              enableUnsavedWarning={false}
              form={form}
              onFinish={onSubmit}
              enterSubmit
            >
              {/* 这个只是为了防止在表单中enter默认会触发表单提交导致界面刷新的占位问题 */}
              <input type="text" className="hidden" />
              {ChildrenRender ? (
                <>{ChildrenRender}</>
              ) : (
                configForm && (
                  <ConfigForm
                    list={[
                      {
                        ...configForm,
                        fieldProps: {
                          ...configForm?.fieldProps,
                          labelInValue,
                          autoFocus: true,
                          ...getSubmitFunctionType,
                        },
                        formItemProps: {
                          ...configForm.formItemProps,
                          className: 'mb-0',
                        },
                      },
                    ]}
                    isShowAll
                    proportion={1}
                  />
                )
              )}
            </Form>
            <div className="ml-[4px] mt-[10px] flex h-full flex-shrink-0 items-center">
              {ChildrenRender ? (
                <Tooltip title="确认">
                  <CheckOutlined
                    disabled={requestLoading}
                    onClick={onSubmit}
                    className="cursor-pointer text-info-active"
                  />
                </Tooltip>
              ) : null}
              <Tooltip title="取消">
                <CloseOutlined
                  onClick={() => setEditable(false)}
                  className="ml-[4px] cursor-pointer text-error-text"
                />
              </Tooltip>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};
