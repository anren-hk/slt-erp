import type { FormItemProps } from 'antd';
import { Form as AntdForm, Spin } from 'antd';
import type { InternalNamePath, NamePath } from 'antd/es/form/interface';
import { useEffect, useCallback, useMemo } from 'react';
import { getCanFocusFirstComponentsName } from './utils';
import { isUndefined } from 'lodash-es';
import type { BaseFormProps, NewFormInstance } from './BaseForm.types';
import { useFormManagementActions } from '../store/actions';
import { usePageContext } from '../../context/PageContext';
import { useStyles } from './BaseForm.styles';

interface ValidateErrorEntity<Values = any> {
  values: Values;
  errorFields: {
    name: InternalNamePath;
    errors: string[];
  }[];
  outOfDate: boolean;
}

const NewFormComponent = (props: BaseFormProps) => {
  const {
    form: propsForm,
    enterSubmit = false,
    onFinishFailed: propsOnFinishFailed,
    /** 对 scrollToFirstError 的默认值进行复写，默认需要滚动到对应错误位置, */
    scrollToFirstError = { block: 'center' },
    autoFocusField = false,
    enableUnsavedWarning = true,
    /** 设置默认值为 off*/
    autoComplete = 'off',
    labelWidth,
    loading,
    id,
    layout,
    initialValues,
    mbSize = 'default',
    ...restProps
  } = props;

  const { styles, cx } = useStyles();

  const [defaultForm] = useForm<any>();

  const form = propsForm ?? defaultForm;

  const { addForm } = useFormManagementActions();
  const { id: pageId } = usePageContext();

  /**
   * 根据 loading 值决定是否需要使用 Spin 组件包裹
   * - 加入此判断， 避免 Spin 影响到其他组件的样式 - 注册页面使用Spin，导致样式错乱
   */
  const needInit = !isUndefined(loading);

  const onFinishFailed = (errorInfo: ValidateErrorEntity) => {
    if (scrollToFirstError) {
      const [firstErrorInfo] = errorInfo?.errorFields ?? [];
      const namePath = firstErrorInfo?.name ?? [];
      const defaultOptions = {
        block: 'start',
        inline: 'start',
      };
      const options =
        typeof scrollToFirstError === 'object'
          ? scrollToFirstError
          : defaultOptions;

      form?.scrollToField(namePath, options as ScrollOptions);
    }

    propsOnFinishFailed?.(errorInfo);
  };

  const getAutoFocusItemName = useCallback((): NamePath | undefined => {
    // 若传入的是 undefined 或者 null 或者 false 那么就不聚焦了
    if (!autoFocusField) {
      return undefined;
    }

    // 传入的是具体的formName
    if (typeof autoFocusField !== 'boolean' && autoFocusField) {
      return autoFocusField;
    }

    // 传入的是 true 那么就取第一个
    if (typeof autoFocusField === 'boolean' && form) {
      const children = restProps?.children ?? [];
      const name = getCanFocusFirstComponentsName(form, children);
      return name;
    }

    // 其余情况统一不处理
    return undefined;
    // 不能去依赖 restProps?.children 的变化 没当form输入变化时 children 就会变化
    // 这里对于 children 只是去获取 form item 的 name 不依赖也没关系 毕竟 form item 的 name 一般不会变化 若是要变化那种 建议传入 autoFocusField 来依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocusField, form]);

  useEffect(() => {
    const name = getAutoFocusItemName();

    if (name) {
      form?.getFieldInstance(name)?.focus({
        cursor: 'end',
      });
    }
  }, [form, getAutoFocusItemName]);

  const getFieldsValue = useCallback(() => {
    return form?.getFieldsValue(true);
  }, [form]);

  useEffect(() => {
    const originalResetFields = form.resetFields;

    if (
      !import.meta.env.VITE_DISABLE_UNSAVED_WARNING &&
      enableUnsavedWarning &&
      pageId &&
      id
    ) {
      addForm(pageId, id, getFieldsValue() ?? {}, getFieldsValue);

      form.resetFields = (params?: any[]) => {
        originalResetFields(params);
        addForm(pageId, id, getFieldsValue() ?? {}, getFieldsValue);
      };
    }

    return () => {
      form.resetFields = originalResetFields;
    };
  }, [pageId, id, enableUnsavedWarning, addForm, getFieldsValue, form]);

  /** 计算最大宽度防止溢出换行 */
  const formItemFixStyle: FormItemProps<any> | undefined = useMemo(() => {
    if (labelWidth && layout !== 'vertical' && labelWidth !== 'auto') {
      return {
        labelCol: {
          flex: `0 0 ${labelWidth}px`,
        },
        wrapperCol: {
          style: {
            maxWidth: `calc(100% - ${labelWidth}px)`,
          },
        },
        style: {
          flexWrap: 'nowrap',
        },
      };
    }
    return undefined;
  }, [layout, labelWidth]);

  const content = (
    <AntdForm
      form={form}
      colon={false}
      id={id}
      labelCol={formItemFixStyle?.labelCol}
      wrapperCol={formItemFixStyle?.wrapperCol}
      style={formItemFixStyle?.style}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && enterSubmit) {
          if (!restProps.onFinish) {
            // 如果没传onFinish方法，开发环境报警告
            console.error('Notice: enterSubmit需要配合onFinish使用...');
          }

          form?.submit?.();
        }
      }}
      layout={layout}
      {...restProps}
      initialValues={initialValues}
      onFinishFailed={onFinishFailed}
      autoComplete={autoComplete}
      className={cx(styles.base_form, restProps?.className, {
        [styles.small_spacing_form]: mbSize === 'small',
      })}
    />
  );

  return needInit ? <Spin spinning={loading}>{content}</Spin> : content;
};

function useForm<T>(form?: NewFormInstance<T>): [NewFormInstance<T>] {
  const [antdForm] = AntdForm.useForm() as [NewFormInstance<T>];
  const internalForm = form ?? antdForm;

  const scrollToFirstError: () => void = () => {
    setTimeout(() => {
      const className = '.ant-form-item-has-error';
      const errorList = document.querySelectorAll(className) ?? [];
      errorList[0]?.scrollIntoView({
        block: 'start',
        behavior: 'smooth',
      });
    }, 50);
  };

  const validateFieldsAndScrollToFirstError = async (
    nameList?: NamePath[],
  ): Promise<T> => {
    try {
      const res = await internalForm.validateFields(nameList);
      return res;
    } catch (error) {
      const [firstErrorInfo] =
        (error as ValidateErrorEntity)?.errorFields ?? [];
      const namePath = firstErrorInfo?.name ?? [];

      internalForm.scrollToField(namePath, {
        block: 'start',
        inline: 'start',
      });
      throw error;
    }
  };

  internalForm.scrollToFirstError = scrollToFirstError;
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  internalForm.validateFieldsAndScrollToFirstError =
    validateFieldsAndScrollToFirstError;

  return [internalForm];
}

type InternalFormType = typeof NewFormComponent;

type CompoundedComponent = InternalFormType & {
  useForm: typeof useForm;
  useFormInstance: typeof AntdForm.useFormInstance;
  useWatch: typeof AntdForm.useWatch;
  Item: typeof AntdForm.Item;
  List: typeof AntdForm.List;
  ErrorList: typeof AntdForm.ErrorList;
  Provider: typeof AntdForm.Provider;

  /** @deprecated Only for warning usage. Do not use. */
  create: () => void;
};

/**
 * ### 扩展API
 * > **scrollToFirstError**
 * > - 默认值：true
 * > - 实现效果：统一提交时，滚动到报错表单项位置
 * > - 如何使用：需要通过onFinish的方式去调用submit进行验证，若失败则会Messages提示error信息
 *
 * > **enterSubmit**
 * > - 默认值：false
 * > - 实现效果：回车键触发表单提交
 * > - 如何使用：需配合onFinish方法使用，适用于table页面回车快捷键查询
 *
 * > **autoFocusField**
 * > - 默认值：true
 * > - 实现效果：在初次渲染一个form表单的时候，自动聚焦到第一个可以聚焦的表单项上
 * > - 如何使用：
 * > 1. 传入值为boolean：会自动选择第一项能聚焦的formItem表单
 * > 2. 传入值为string：会聚焦from name叫传入值的fromItem表单
 * > - [注意事项](https://zibfgih0a9y.feishu.cn/wiki/HS7qwKC8giIQxBkp40pc6GH0n2H?from=from_copylink)：
 * > 1. 自定义form组件不能聚焦？**答：**自定义form组件需要绑定ref才能实现聚焦效果，举个🌰：`const [组件名] = React.forwardRef((props,ref) => <Input ref={ref} />)`
 * > 2. 处于`Modal`中的form表单第一次聚焦，再次打开无法聚焦？**答：** 可能是`Modal`没有设置`destroyOnClose`
 *
 * ### 扩展FormInstance
 * > **validateFieldsAndScrollToFirstError**
 * > - 说明：在`validateFields`的基础上加上了滚动到第一个错误表单项逻辑
 * > - 类型：`validateFieldsAndScrollToFirstError: (nameList?: NamePath[]) => Promise`
 */
export const Form = NewFormComponent as CompoundedComponent;

Form.Item = AntdForm.Item;
Form.List = AntdForm.List;
Form.ErrorList = AntdForm.ErrorList;
Form.useForm = useForm;
Form.useFormInstance = AntdForm.useFormInstance;
Form.useWatch = AntdForm.useWatch;
Form.Provider = AntdForm.Provider;
