/**
 * @description 订单详情Modal
 * @last-modifyer: 2024-12-14
 * */
import { Flex, Modal, TypographyV2, msgError } from '@slt/base-ui';
import { useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { routerMap } from '@/router/routerMap';
import { OrderDetailsContent } from './OrderDetailsContent';

interface IProps {
  saleOrderId: string;
  /** 触发文案，如果不传则不渲染默认触发器 */
  text?: string;
  copyable?: boolean;
  operateModule?: string;
  type?: 'link' | 'text';
  /** 是否隐藏默认触发器，常用于纯 ref 调用场景 */
  hideTrigger?: boolean;
}

export interface OrderDetailsRef {
  show: (id?: string) => void;
  close: () => void;
}

export const OrderDetails = forwardRef<OrderDetailsRef, IProps>(
  (props, ref) => {
    const {
      saleOrderId: propsSaleOrderId,
      text = '详情',
      copyable = false,
      operateModule = routerMap.orderManagement.name,
      type = 'link',
      hideTrigger = false,
    } = props;

    const [modalOpen, setModalOpen] = useState(false);
    const [currentId, setCurrentId] = useState<string | undefined>(undefined);

    const saleOrderId = currentId || propsSaleOrderId;

    const show = useCallback(
      (id?: string) => {
        const finalId = id || propsSaleOrderId;
        if (finalId) {
          setCurrentId(id);
          setModalOpen(true);
        } else {
          msgError('请检查订单号是否存在');
        }
      },
      [propsSaleOrderId],
    );

    const close = useCallback(() => {
      setModalOpen(false);
    }, []);

    useImperativeHandle(ref, () => ({
      show,
      close,
    }));

    const handleTriggerClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        show();
      },
      [show],
    );

    return (
      <>
        {!hideTrigger ? (
          <Flex
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
            className="w-full"
          >
            {type === 'link' ? (
              <TypographyV2.Link
                copyable={copyable}
                onClick={handleTriggerClick}
                title={text}
              >
                {text}
              </TypographyV2.Link>
            ) : (
              <TypographyV2.Text
                copyable={copyable}
                onClick={handleTriggerClick}
                title={text}
              >
                {text}
              </TypographyV2.Text>
            )}
          </Flex>
        ) : null}
        <Modal
          title="订单详情"
          type="edit"
          size="xl"
          titleBordered={false}
          footer={false}
          open={modalOpen}
          destroyOnClose
          onCancel={close}
        >
          {modalOpen && saleOrderId ? (
            <OrderDetailsContent
              saleOrderId={saleOrderId}
              operateModule={operateModule}
              modalOpen={modalOpen}
            />
          ) : null}
        </Modal>
      </>
    );
  },
);
