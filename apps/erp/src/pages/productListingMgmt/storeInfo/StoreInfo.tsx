import { Flex, Image, Typography } from '@slt/base-ui';

export const StoreInfo = (props: {
  store: {
    platformLogoUrl?: string;
    platformName?: string;
  };
}) => {
  const { store } = props;
  return (
    <Flex gap={4} align="center">
      {store.platformLogoUrl ? (
        <Image
          src={store.platformLogoUrl}
          className="flex rounded-full object-cover"
          width={16}
          height={16}
          preview={false}
        />
      ) : null}
      <Typography.Text>{store?.platformName}</Typography.Text>
    </Flex>
  );
};
