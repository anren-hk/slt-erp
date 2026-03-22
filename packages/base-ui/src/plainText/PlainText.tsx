import { isNil } from 'lodash-es';
import type { PlainTextProps } from './types';
import { Typography, Tag } from 'antd';
import { Image } from '../image/Image';

const { Text } = Typography;

type Props = PlainTextProps;

const PlainText = (props: Props) => {
  const { value, type = 'text', render, ...rest } = props;

  if (isNil(value) || value === '') {
    return '-';
  }

  if (render) {
    return render(value);
  }

  switch (type) {
    case 'text':
      return (
        <Text {...rest} title={value}>
          {value}
        </Text>
      );
    case 'tag':
      return <Tag {...rest}>{value}</Tag>;
    case 'image':
      return <Image {...rest} src={value} />;
    default:
      return value;
  }
};

export default PlainText;
