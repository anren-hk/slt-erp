import { Flex, Popover, Typography } from '@slt/base-ui';
import { v4 as uuidv4 } from 'uuid';

const MessageIcon = ({
  linearColors,
  msgColor,
}: {
  linearColors: string[];
  msgColor: string;
}) => {
  const id = uuidv4();

  return (
    <svg
      width="39"
      height="29"
      viewBox="0 0 39 29"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M28.9996 22.819V14.4148C29.0384 11.0385 26.2809 8.27201 22.8405 8.23389H22.8373L15.4968 8.27836V6.14396C16.1377 5.77234 16.5358 5.09581 16.5422 4.36529C16.5487 3.24727 15.636 2.33571 14.5 2.31982C13.3737 2.31982 12.461 3.21551 12.461 4.324V4.36529C12.4578 5.09899 12.8558 5.7787 13.5032 6.14396V8.23389H6.16273C2.73526 8.30059 -0.00606776 11.0512 0.000405275 14.4148L0.000405275 22.819C-0.0384329 26.1952 2.71908 28.9617 6.1595 28.9998H22.792C26.2356 28.9839 29.0158 26.2302 28.9996 22.8507V22.819ZM9.01734 21.0466C7.66448 20.9736 6.63203 19.8397 6.70323 18.512C6.7712 17.286 7.76805 16.3109 9.01734 16.2411V16.2347C10.3573 16.2474 11.4318 17.3241 11.4188 18.6391C11.4188 19.9509 10.3508 21.0212 9.01734 21.0466ZM20.8889 20.8211C19.9988 21.1959 18.9664 20.9799 18.3061 20.2875C17.6103 19.6142 17.4129 18.5851 17.8077 17.7085C18.1281 16.8255 18.9826 16.2379 19.9373 16.2411V16.2379C21.2773 16.2506 22.3518 17.3273 22.3388 18.6423C22.3486 19.5888 21.7757 20.4463 20.8889 20.8211Z"
        fill={`url(#paint0_linear_${id})`}
      />
      <foreignObject x="9.95" y="-11.05" width="40.1" height="38.1">
        <div
          style={{
            backdropFilter: 'blur(5.9px)',
            clipPath: `url(#bgblur_0_${id}_clip_path)`,
            height: '100%',
            width: '100%',
          }}
        />
      </foreignObject>
      <path
        data-figma-bg-blur-radius="11.8"
        d="M22 6C22 3.23858 24.2386 1 27 1H33C35.7614 1 38 3.23858 38 6V10C38 12.7614 35.7614 15 33 15H22V6Z"
        fill={msgColor}
        fillOpacity="0.5"
        stroke={`url(#paint1_linear_${id})`}
        strokeWidth="0.5"
      />
      <g filter={`url(#filter1_d_${id})`}>
        <rect
          width="10.7182"
          height="1.19091"
          rx="0.595456"
          transform="matrix(-0.999951 -0.00991281 -0.00991281 0.999951 35.7295 6.10645)"
          fill="white"
        />
      </g>
      <g filter={`url(#filter2_d_${id})`}>
        <rect
          width="5.4477"
          height="1.19091"
          rx="0.595456"
          transform="matrix(-0.999951 -0.00991281 -0.00991281 0.999951 35.5264 8.95166)"
          fill="white"
        />
      </g>
      <defs>
        <clipPath
          id={`bgblur_0_${id}_clip_path`}
          transform="translate(-9.95 11.05)"
        >
          <path d="M22 6C22 3.23858 24.2386 1 27 1H33C35.7614 1 38 3.23858 38 6V10C38 12.7614 35.7614 15 33 15H22V6Z" />
        </clipPath>
        <filter
          id={`filter1_d_${id}`}
          x="23.8146"
          y="5.1124"
          width="13.1003"
          height="3.66821"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.29782" />
          <feGaussianBlur stdDeviation="0.59564" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.107552 0 0 0 0 0.478711 0 0 0 0 0.7375 0 0 0 0.1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_49182_61122"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_49182_61122"
            result="shape"
          />
        </filter>
        <filter
          id={`filter2_d_${id}`}
          x="28.882"
          y="8.00986"
          width="7.82983"
          height="3.61596"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="0.29782" />
          <feGaussianBlur stdDeviation="0.59564" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.107552 0 0 0 0 0.478711 0 0 0 0 0.7375 0 0 0 0.1 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow_49182_61122"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow_49182_61122"
            result="shape"
          />
        </filter>
        <linearGradient
          id={`paint0_linear_${id}`}
          x1="7.6206"
          y1="9.87333"
          x2="24.2892"
          y2="29.4024"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={linearColors[0]} />
          <stop offset="1" stopColor={linearColors[1]} />
        </linearGradient>
        <linearGradient
          id={`paint1_linear_${id}`}
          x1="30"
          y1="1"
          x2="30"
          y2="15"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const CommonTipsMessage = (props: { onErrorCorrect: () => void }) => {
  const { onErrorCorrect } = props;

  return (
    <Flex
      gap={8}
      className="relative mr-xs rounded-[14px] rounded-tr-0 border border-solid border-[#FFE58F] bg-[#FFFBE6] px-base py-xxs"
    >
      发现图书资料信息不对？
      <Typography.Link onClick={onErrorCorrect} className="!text-[#FAAD14]">
        去纠错 &gt;
      </Typography.Link>
    </Flex>
  );
};

export const PendingTipsMessage = () => {
  return (
    <Flex className="relative mr-xs rounded-[14px] rounded-tr-0 border border-solid border-[#91CAFF] bg-[#E6F4FF] px-base py-xxs">
      引用的官方资料正在审核中
    </Flex>
  );
};

export const UpdateTipsMessage = (props: { onUpdate: () => void }) => {
  const { onUpdate } = props;

  return (
    <Flex
      gap={12}
      className="relative mr-xs rounded-[14px] rounded-tr-0 border border-solid border-[#B7EB8F] bg-[#F6FFED] px-base py-xxs"
    >
      发现官方资料已更新
      <Typography.Link onClick={onUpdate} className="!text-[#52C41A]">
        引用最新资料 &gt;
      </Typography.Link>
    </Flex>
  );
};

export const FailedTipsMessage = (props: {
  auditReason?: string;
  onErrorCorrect: () => void;
}) => {
  const { auditReason, onErrorCorrect } = props;

  return (
    <Flex
      gap={12}
      className="relative mr-xs rounded-[14px] rounded-tr-0 border border-solid border-[#FFA39E] bg-[#FFF1F0] px-base py-xxs"
    >
      资料审核未通过
      <Typography.Link onClick={onErrorCorrect} className="!text-[#FF4D4F]">
        重新纠错 &gt;
      </Typography.Link>
      <Popover
        content={
          <Flex vertical className="max-w-[300px]">
            <Typography.Text>{auditReason}</Typography.Text>
          </Flex>
        }
        title="失败原因"
      >
        <Typography.Link className="!text-[#FF4D4F]">
          (查看失败原因)
        </Typography.Link>
      </Popover>
    </Flex>
  );
};
