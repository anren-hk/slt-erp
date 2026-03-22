import { Button } from '@slt/base-ui';

//TODO地址替换
const AuthorizeSuccess = () => {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_2560_1520_1e8a62b88c96-4d03-8dbb-26f82febe78f.png')] bg-cover bg-center bg-no-repeat">
      <div className="flex h-[380px] w-[660px] rounded-r-lg bg-white">
        <div className="h-[100%] w-[242px] bg-[url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_968_1524_16a146c31bc2-4fc4-bd84-2e1df34e1a1c.png')] bg-cover bg-center bg-no-repeat" />
        <div className="mb-ms flex flex-1 flex-col items-center justify-center">
          <img
            className="h-[84px] w-[84px]"
            src="https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/49/1554251_253_252_7d620bf75aa6-4294-9145-69bb7ec13bd6.png"
          />
          <div className="mb-sm text-base text-text">授权成功</div>
          <Button type="primary" onClick={() => {}}>
            返回
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AuthorizeSuccess;
