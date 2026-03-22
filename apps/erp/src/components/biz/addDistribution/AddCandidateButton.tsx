import { Button, ConfigProvider, IconFont, useDesignToken } from '@slt/base-ui';

type Props = {
  type: 'add' | 'remove';
  onClick?: () => void;
};

export const AddCandidateButton = (props: Props) => {
  const token = useDesignToken();

  const { type, onClick } = props;

  const isRemove = type === 'remove';

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: isRemove ? token.colorWarning : token.colorPrimary,
        },
      }}
    >
      <Button
        size="small"
        variant="solid"
        color="primary"
        style={{ width: 54 }}
        onClick={onClick}
        icon={
          <IconFont
            style={{
              fontSize: 24,
              color: token.colorWhite,
            }}
            type={isRemove ? 'icon-yichu_goueuche' : 'icon-jiaru_gouwuche'}
          />
        }
      />
    </ConfigProvider>
  );
};
