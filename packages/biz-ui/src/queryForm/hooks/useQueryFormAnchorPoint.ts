import { useCallback, useEffect, useRef, useState } from 'react';
import { isEmpty, isNil } from 'lodash-es';
import type { FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type {
  FormItemInfoListDTO,
  QueryFormListItem,
} from '../QueryForm.types';

export type QueryFormAnchorPointProps = {
  /**查询表单锚点配置*/
  formAnchorPointConfig?: {
    /**是否显示查询表单锚点
     * @default false
     */
    enabled: boolean;
    /**QueryForm的展示/收起状态
     * 当QueryForm的scrollTop不为0时，查询表单的折叠/收起也会触发onScroll事件，导致查询表单锚点卡片显示
     * @default false
     */
    collapsed?: boolean;
  };
  queryFormList: QueryFormListItem[];
  form: FormInstance;
  /**表单初始值 */
  initialValues?: CommonRecord;
};

let timer: NodeJS.Timeout | undefined = undefined;

/**查询条件锚点 */
export const useQueryFormAnchorPoint = (props: QueryFormAnchorPointProps) => {
  const { queryFormList, form, initialValues, formAnchorPointConfig } = props;
  const { enabled, collapsed } = formAnchorPointConfig || {};
  const [formItemInfoList, setFormItemInfoList] = useState<
    FormItemInfoListDTO[]
  >([]);
  const [visible, setVisible] = useState(false);
  const [currentScrollField, setCurrentScrollField] = useState<
    string | undefined
  >(undefined);
  const scrollNodeRef = useRef<HTMLElement>(null);
  const scrollHeightRef = useRef(0);

  useEffect(() => {
    /** 当QueryForm的scrollTop不为0时，QueryForm的折叠/收起也会触发onScroll事件，导致查询表单锚点显示 */
    if (scrollNodeRef?.current && enabled) {
      if (collapsed) {
        scrollNodeRef.current.scrollTop = 0;
      } else {
        scrollNodeRef.current.scrollTop = scrollHeightRef.current;
      }
    }
  }, [collapsed, enabled]);

  /**查询区域滚动时显示查询锚点卡片 */
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (
      enabled &&
      !visible &&
      !collapsed &&
      e.currentTarget.scrollTop !== scrollHeightRef.current
    ) {
      const values = (form?.getFieldsValue() || {}) as CommonRecord;
      const formItemInfoList = queryFormList
        ?.filter((item) => !item.formItemProps?.hidden)
        ?.map((item) => {
          const { formItemProps, settingsConfig } = item;

          const fieldsList = settingsConfig?.groupFields
            ? settingsConfig?.groupFields
            : [formItemProps?.name];
          const result = fieldsList?.some((item) => {
            const val = values?.[item] as unknown;
            //需过滤表单初始化
            const initVal = initialValues?.[item] as unknown;
            return (
              !isNil(val) &&
              val !== '' &&
              !(Array.isArray(val) && isEmpty(val)) &&
              val !== initVal
            );
          });

          return {
            label: formItemProps?.label || settingsConfig?.label,
            name: formItemProps?.name as string,
            isEmpty: !result,
          };
        }) as FormItemInfoListDTO[];
      setFormItemInfoList(formItemInfoList);
      onOpenChange(true);
    }

    /**记录QueryForm展开时滚动高度 */
    if (!collapsed) {
      scrollHeightRef.current = e.currentTarget.scrollTop ?? 0;
    }
  };

  const onOpenChange = useCallback((value: boolean) => {
    setVisible(value);
  }, []);

  const onScrollToField = useCallback(
    (fieldName: string) => {
      if (fieldName) {
        form.scrollToField(fieldName, {
          // behavior: 'smooth',
          block: 'center',
        });
        clearTimeout(timer);
        setCurrentScrollField(fieldName);
        timer = setTimeout(() => {
          setCurrentScrollField(undefined);
        }, 3000);
      }
    },
    [form],
  );

  return {
    ...props,
    scrollNodeRef,
    visible,
    formItemInfoList,
    currentScrollField,
    onScroll,
    onOpenChange,
    onScrollToField,
  };
};
