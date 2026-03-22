export class BasicWebSocket {
  private ws: WebSocket | undefined;
  private timer: NodeJS.Timeout | undefined;
  private reTimer: NodeJS.Timeout | undefined;
  private lock = false;
  private heartBeatTimeout = 5000;
  private reconnectTimeout = 3000;

  /**webSocket地址 */
  private api;
  /**初始化发送数据 */
  private initSendData;
  /**连接状态回调 */
  onConnectCallback?: (value: boolean) => void;
  /**消息回调 */
  onMessageCallback?: (data: string) => void;

  constructor(obj: {
    api: string;
    initSendData?: string;
    onConnectCallback?: (data: boolean) => void;
    onMessageCallback?: (data: string) => void;
  }) {
    this.api = obj.api;
    this.initSendData = obj.initSendData;
    this.onConnectCallback = obj.onConnectCallback;
    this.onMessageCallback = obj.onMessageCallback;
    this.init();
  }
  /**初始化 */
  private init() {
    const url = this.api;
    this.ws = new WebSocket(url);
    this.ws.onopen = this.onOpen;
    this.ws.onmessage = this.onMessage;
    this.ws.onerror = this.onError;
  }

  /**建立连接 */
  private onOpen = () => {
    // this.heartBeat();
    this.getConnectStatus();
    if (this.initSendData) {
      this.onSendMessage(this.initSendData);
    }
  };

  /**消息回调 */
  private onMessage = (data: MessageEvent) => {
    // if (data === 'pong') {
    //   return;
    // }

    if (this.onMessageCallback) {
      this.onMessageCallback(data.data);
    }
  };

  /**失败回调 */
  private onError = () => {
    this.getConnectStatus();
    // this.reconnect();
  };

  /**是否连接成功 */
  private getConnectStatus() {
    if (this.onConnectCallback) {
      const value = this.ws?.readyState === WebSocket.OPEN;
      this.onConnectCallback(value);
    }
  }

  /**断开连接 */
  public close = () => {
    this.ws?.close();
  };

  /**发送消息 */
  public onSendMessage(data: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws?.send(data);
    }
  }

  /**心跳监听 */
  private heartBeat() {
    this.timer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws?.send('ping');
      }
    }, this.heartBeatTimeout);
  }

  /**异常重连*/
  private reconnect() {
    if (this.lock) {
      return;
    }

    this.lock = true;
    this.timer && clearInterval(this.timer);
    this.reTimer && clearTimeout(this.reTimer);
    this.reTimer = setTimeout(() => {
      this.init();
      this.lock = false;
    }, this.reconnectTimeout);
  }
}
