import { forwardRef, useImperativeHandle } from 'react';
import type { ForwardedRef, ReactNode } from 'react';
import { Modal, useDesignToken } from '@slt/base-ui';
import { useTechnologySupportOpened } from './useTechnologySupportOpened';
import { ContactType, TechSupportContact } from './TechSupportContact';

const defaultPrompt = (
  <div>
    您在使用书链通的过程中遇到任何问<p>题，可第一时间联系我们</p>
  </div>
);

export interface TechSupportModalRef {
  showModal: () => void;
}

type Props = {
  title?: string;
  /**提示用户文案 */
  prompt?: string | ReactNode;
  showBusiness?: boolean;
};

export const TechSupportContent = (props: Props) => {
  const { prompt = defaultPrompt, showBusiness } = props;
  const token = useDesignToken();

  return (
    <>
      <div className="flex-center">
        <TechSupportContact />
        {showBusiness ? (
          <TechSupportContact
            className="ml-[100px]"
            contactType={ContactType.Business}
          />
        ) : null}
      </div>
      <div
        className="text-center text-[14px]"
        style={{ color: token.colorTextTertiary }}
      >
        {prompt}
      </div>
    </>
  );
};

const TechSupportModal = forwardRef(
  (props: Props, ref: ForwardedRef<TechSupportModalRef>) => {
    const { title = '技术支持', ...rest } = props;
    const { open, setOpen } = useTechnologySupportOpened();

    useImperativeHandle(ref, () => ({
      showModal,
    }));

    const showModal = () => {
      setOpen(true);
    };

    const onCancel = () => {
      setOpen(false);
    };

    return (
      <Modal
        title={title}
        centered
        size="m"
        open={open}
        footer={false}
        onCancel={onCancel}
        type="view"
        zIndex={1001}
      >
        <TechSupportContent {...rest} />
      </Modal>
    );
  },
);

export { TechSupportModal };
