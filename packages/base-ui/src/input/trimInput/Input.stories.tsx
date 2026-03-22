import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Input } from './index';

const meta = {
  title: '组件/自动裁剪无效字符的输入框 Input',
  component: Input,
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof Input>;

export const 自动去除前后空格的输入框: Story = () => {
  const [value, setValue] = useState('');

  return (
    <>
      <p>输入内容时前后带空格，失焦后自动去除空格</p>
      <Input
        placeholder="请输入内容"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={(e) => console.log('失焦后的值:', e.target.value)}
        autoTrim // 启用自动去除空格
      />
      <p>当前值: &quot;{value}&quot;</p>
    </>
  );
};

自动去除前后空格的输入框.parameters = {
  docs: {
    description: {
      story:
        '当用户输入内容时，失焦后会自动去除输入内容前后的空格。这个特性通过 autoTrim 参数控制。',
    },
  },
};

export const 带前后缀的输入框: Story = () => (
  <>
    <p>输入框带有前缀和后缀</p>
    <Input addonBefore="Http://" addonAfter=".com" defaultValue="mysite" />
  </>
);

带前后缀的输入框.parameters = {
  docs: {
    description: {
      story: '带有前缀和后缀的输入框，常用于输入带有固定格式的值。',
    },
  },
};

export const 密码输入框: Story = () => (
  <>
    <p>用于输入密码的输入框</p>
    <Input.Password placeholder="请输入密码" />
  </>
);

密码输入框.parameters = {
  docs: {
    description: {
      story: '一个用于输入密码的输入框，输入的内容会以掩码形式展示。',
    },
  },
};

export const 禁用输入框: Story = () => (
  <>
    <p>禁用状态的输入框</p>
    <Input placeholder="无法输入内容" disabled />
  </>
);

禁用输入框.parameters = {
  docs: {
    description: {
      story: '禁用状态下的输入框，用户无法输入或修改内容。',
    },
  },
};

export const 不同大小的输入框: Story = () => (
  <>
    <p>不同大小的输入框</p>
    <Input size="large" placeholder="大号输入框" />
    <br />
    <br />
    <Input size="middle" placeholder="中号输入框" />
    <br />
    <br />
    <Input size="small" placeholder="小号输入框" />
  </>
);

不同大小的输入框.parameters = {
  docs: {
    description: {
      story:
        '展示了三种不同大小的输入框：大号、中号和小号，适用于不同场景的需求。',
    },
  },
};

export const 带清除按钮的输入框: Story = () => (
  <>
    <p>带有清除按钮的输入框</p>
    <Input placeholder="输入内容后可点击清除" allowClear />
  </>
);

带清除按钮的输入框.parameters = {
  docs: {
    description: {
      story: '输入框中带有清除按钮，用户可以点击按钮快速清除输入内容。',
    },
  },
};

export const 搜索输入框: Story = () => (
  <>
    <p>带搜索按钮的输入框</p>
    <Input.Search
      placeholder="请输入内容"
      enterButton="点击搜索"
      allowClear
      onSearch={(value) => console.log(value)}
    />
  </>
);

搜索输入框.parameters = {
  docs: {
    description: {
      story:
        '这是一个带有搜索按钮的输入框，用户可以在输入内容后点击搜索按钮或按回车键执行搜索操作。',
    },
  },
};

export const 加载状态的搜索输入框: Story = () => (
  <>
    <p>带有加载状态的搜索输入框</p>
    <Input.Search placeholder="正在搜索..." loading />
  </>
);

加载状态的搜索输入框.parameters = {
  docs: {
    description: {
      story:
        '展示了一个带有加载状态的搜索输入框，适用于正在处理搜索请求时使用。',
    },
  },
};

export const 基础文本域: Story = () => (
  <>
    <p>普通的文本域，用于多行输入</p>
    <Input.TextArea placeholder="请输入内容" rows={4} />
  </>
);

基础文本域.parameters = {
  docs: {
    description: {
      story:
        '这是一个用于多行文本输入的普通文本域，用户可以在其中输入多行内容。',
    },
  },
};

export const 带计数器的文本域: Story = () => (
  <>
    <p>带有计数器的文本域，限制字符数</p>
    <Input.TextArea placeholder="最多输入100字" maxLength={100} showCount />
  </>
);

带计数器的文本域.parameters = {
  docs: {
    description: {
      story: '该文本域限制用户输入的字符数量，并显示字符计数器。',
    },
  },
};

export const 自适应高度的文本域: Story = () => (
  <>
    <p>自适应高度的文本域</p>
    <Input.TextArea
      placeholder="输入内容后文本框高度会自动调整"
      autoSize={{ minRows: 2, maxRows: 6 }}
    />
  </>
);

自适应高度的文本域.parameters = {
  docs: {
    description: {
      story: '该文本域会根据输入内容自动调整高度，适用于需要灵活空间的场景。',
    },
  },
};
