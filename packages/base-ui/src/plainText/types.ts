export type PlainTextProps = {
  value?: string;
  onChange?: (value: any) => void;
  type?: 'text' | 'tag' | 'image';
  render?: (value: any) => React.ReactNode;
};
