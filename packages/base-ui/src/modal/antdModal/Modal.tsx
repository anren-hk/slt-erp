import { InfoCircleOutlined } from '@ant-design/icons';
import type { CommonRecord } from '@slt/base-utils';
import { getUniqueTableId } from '@slt/utils';
import { Alert, Modal as AntdModal, Button, Flex } from 'antd';
import { clsx } from 'clsx';
import { isNil } from 'lodash-es';
import { useMergedState } from 'rc-util';
import type { MouseEvent, ReactNode } from 'react';
import {
  cloneElement,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { usePageContext } from '../../context/PageContext';
import { useAsyncOnClickLoading } from '../../hooks/useAsyncOnClickLoading';
import { useMountToTabPage } from '../../hooks/useMountToTabPage';
import { modalWidthBySizeType } from './constants';
import useStyles from './styles.module';
import type {
  ExtendedModalImpl,
  ITypeConfig,
  ModalFuncProps,
  ModalProps,
  ModalRef,
} from './types';
// import { getModalHeightClassName } from './utils';

type Callback = () => void;

/**
 * 相比蚂蚁自带的Modal，有以下不同
 * - 增加type类型，`edit`时点击Modal外无法关闭
 * - 增加size属性，固定几个宽度
 * - 确认弹窗（Modal.confirm）统一添加居中属性
 * // TODO: 需要支持 Modal 挂载到页面 Tab 上
 */
const Modal = forwardRef<ModalRef, ModalProps>((props, ref) => {
  const {
    type,
    size = 's',
    className = '',
    title,
    titleBordered = true,
    trigger,
    maskArea = 'tabPage',
    open: propsOpen,
    afterOpenChange,
    afterClose: outAfterClose,
    onCancel: outOnCancel,
    onOk: outOnOk,
    onBeforeTrigger,
    okText = '确定',
    cancelText = '取消',
    okButtonProps,
    cancelButtonProps,
    footer,
    confirmLoading,
    okType = 'primary',
    alert: alertProps,
    children,
    fixedMaxHeight = false,
    tableId,
    classNames: propsClassNames,
    extraFooterNode,
    ...antdModalProps
  } = props;

  const { loading: okLoading, onClick: onClickOk } =
    useAsyncOnClickLoading<Callback>({
      onCustomClick: outOnOk,
    });

  const [open, setOpen] = useMergedState<boolean>(!!propsOpen, {
    value: propsOpen,
    onChange: afterOpenChange,
  });

  const [footerDom, setFooterDom] = useState<ReactNode>();

  const { id } = usePageContext();

  const { getContainer } = useMountToTabPage({ open, pageId: id, maskArea });

  const { styles } = useStyles();
  /** 弹窗宽度: 设置宽度自适应时不设置width值, 修改弹窗max-width值 */
  const modalWidth = size === 'fit' ? undefined : modalWidthBySizeType[size];
  // /** 弹窗body最大高度 */
  // const modalHeightClass = getModalHeightClassName(
  //   !!title,
  //   isUndefined(footer) ? true : !!footer,
  //   styles as Record<string, CSSProperties>,
  // );

  const classNames: CommonRecord = useMemo(
    () => ({
      ...propsClassNames,
      body: clsx(
        propsClassNames?.body,
        tableId ? getUniqueTableId(tableId) : '',
      ),
    }),
    [propsClassNames, tableId],
  );

  /** 不同类型 modal 的不同配置 */
  const getTypeConfig = (): ITypeConfig => {
    const typeConfig: ITypeConfig = {};

    if (type) {
      typeConfig.maskClosable = type === 'view';
    }

    return typeConfig;
  };

  // 使用 useImperativeHandle 来暴露控制 open 的方法
  useImperativeHandle(ref, () => ({
    onOpen: () => setOpen(true), // 打开 Modal
    onClose: () => setOpen(false), // 关闭 Modal
  }));

  const handleOk = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      e.preventDefault();

      if (onClickOk) {
        onClickOk(() => setOpen(false));
      } else {
        setOpen(false);
      }
    },
    [onClickOk, setOpen],
  );

  const handleCancel = useCallback(
    (e?: MouseEvent<HTMLElement>) => {
      setOpen(false);
      outOnCancel?.(e as MouseEvent<HTMLButtonElement>);
    },
    [outOnCancel, setOpen],
  );

  const afterClose = () => {
    if (open) {
      setOpen(false);
    }

    outAfterClose?.();
  };

  const triggerDom = useMemo(() => {
    if (!trigger) {
      return null;
    }

    return cloneElement(trigger, {
      key: 'trigger',
      ...trigger.props,
      onClick: async (e: any) => {
        try {
          trigger.props?.onClick?.(e);
          if (onBeforeTrigger) {
            const res = (await onBeforeTrigger()) ?? true;
            setOpen(res);
          } else {
            setOpen(!open);
          }
        } catch (error) {
          console.error('modal onBeforeTrigger error:', error);
        }
      },
    });
  }, [trigger, open, onBeforeTrigger, setOpen]);

  const getFooterDom = useCallback(async () => {
    const okTypeProps =
      okType === 'danger' ? { danger: true } : { type: okType };
    if (footer === undefined) {
      // 默认 footer
      setFooterDom(
        <Flex justify="space-between" align="center">
          <div>{extraFooterNode}</div>
          <Flex gap={8}>
            {cancelButtonProps === false ? null : (
              <Button
                key="cancel"
                onClick={handleCancel}
                {...cancelButtonProps}
              >
                {cancelText}
              </Button>
            )}
            {okButtonProps === false ? null : (
              <Button
                loading={confirmLoading || okLoading}
                key="ok"
                onClick={handleOk}
                {...okTypeProps}
                {...okButtonProps}
              >
                {okText}
              </Button>
            )}
          </Flex>
        </Flex>,
      );
      return;
    }

    if (footer === false) {
      setFooterDom(null);
      return;
    }

    // 自定义 footer
    try {
      const resultNode = await footer?.(handleCancel, handleOk);
      setFooterDom(resultNode);
    } catch (error) {
      console.error('Error in custom footer function:', error);
      setFooterDom(null); // 或者设置为默认节点，取决于业务需求
    }
  }, [
    okType,
    footer,
    extraFooterNode,
    cancelButtonProps,
    handleCancel,
    cancelText,
    okButtonProps,
    confirmLoading,
    okLoading,
    handleOk,
    okText,
  ]);

  useEffect(() => {
    if (open) {
      getFooterDom();
    }
  }, [footer, getFooterDom, open]);

  // fix: Modal快捷键Esc无法关闭 https://www.yuntim.com/t/6lphu2fj4t9b.htm
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // 只在当前页面有效
        if (id) {
          handleCancel(event as unknown as MouseEvent<HTMLButtonElement>);
        }
      }
    },
    [handleCancel, id],
  );

  useEffect(() => {
    // Add event listener when modal is visible
    if (open) {
      window.addEventListener('keydown', handleKeyDown);
    }

    // Remove event listener on cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, open]);

  return (
    <>
      {triggerDom}
      {/* 解决事件冒泡到外层的情况 */}
      <div
        // 解决因为加了外层div而引起的布局问题
        style={{ position: 'absolute' }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <AntdModal
          centered
          title={title}
          width={modalWidth}
          classNames={classNames}
          className={clsx(styles.custom_antd_modal, className, {
            [styles.title_bordered_modal]: titleBordered,
            [styles.fit_width_modal]: !modalWidth,
            [styles.fit_height_modal]: !fixedMaxHeight,
            [styles.fixed_max_height_modal]: fixedMaxHeight,
          })}
          /** 弹窗关闭时销毁子组件，比如表单等 */
          destroyOnClose
          footer={
            footerDom ? (_, { OkBtn, CancelBtn }) => <>{footerDom}</> : null
          }
          open={open}
          afterClose={afterClose}
          getContainer={getContainer}
          onCancel={handleCancel}
          afterOpenChange={!isNil(propsOpen) ? afterOpenChange : undefined}
          {...antdModalProps}
          {...getTypeConfig()}
        >
          {alertProps ? <Alert {...alertProps} /> : null}
          {children}
        </AntdModal>
      </div>
    </>
  );
});

// 确认弹窗统一添加居中属性
const modalUnifyFunc = (
  props: ModalFuncProps,
  type: NonNullable<ModalFuncProps['type']>,
) => {
  return AntdModal[type]?.({ centered: true, ...props });
};

const ExtendedModal = Modal as ExtendedModalImpl;

/** 由于 modal method 拿不到国际化配置，会出现按钮是英文的情况，对方法进行重新导出  */
ExtendedModal.confirm = function confirmFn(props: ModalFuncProps) {
  const { content, alert: alertProps, ...rest } = props;

  return AntdModal.confirm({
    okText: '确定',
    cancelText: '取消',
    centered: true,
    icon: <InfoCircleOutlined />,
    content: (
      <div>
        {alertProps ? <Alert {...alertProps} /> : null}
        {content}
      </div>
    ),
    ...rest,
    type: 'confirm',
  });
};

ExtendedModal.info = (props: ModalFuncProps) =>
  modalUnifyFunc(
    {
      okText: '确定',
      ...props,
    },
    'info',
  );
ExtendedModal.success = (props: ModalFuncProps) =>
  modalUnifyFunc(props, 'success');
ExtendedModal.error = (props: ModalFuncProps) => modalUnifyFunc(props, 'error');
ExtendedModal.warning = (props: ModalFuncProps) =>
  modalUnifyFunc(props, 'warning');
ExtendedModal.warn = (props: ModalFuncProps) => modalUnifyFunc(props, 'warn');

ExtendedModal.destroyAll = AntdModal.destroyAll;
ExtendedModal.useModal = AntdModal.useModal;
ExtendedModal.config = AntdModal.config;

export { ExtendedModal as Modal };
