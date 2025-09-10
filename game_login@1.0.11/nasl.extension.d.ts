declare namespace extensions.game_login.viewComponents {
  const ViewComponent: typeof nasl.ui.ViewComponent, ViewComponentOptions: typeof nasl.ui.ViewComponentOptions;
  export class UserLogiH5 extends ViewComponent {
    constructor(options?: Partial<UserLogiH5Options>);
  }
  export class UserLogiH5Options extends ViewComponentOptions {
    /**
     * 内容
     * 显示文本
     */
    text: nasl.core.String;
  }
  export {};
}
declare namespace extensions.game_login.viewComponents {
  const ViewComponent: typeof nasl.ui.ViewComponent, ViewComponentOptions: typeof nasl.ui.ViewComponentOptions;
  export class UserLoginPc extends ViewComponent {
    constructor(options?: Partial<UserLoginPcOptions>);
  }
  export class UserLoginPcOptions extends ViewComponentOptions {
    /**
     * 内容
     * 显示文本
     */
    text: nasl.core.String;
    /**
     * 点击关闭按钮
     * 点击关闭按钮
     */
    onClose: (event: {
      index: nasl.core.Integer;
    }) => void;
    /**
     * urs登录成功后
     * urs登录成功后
     */
    onSuccess: (event: {
      phone: nasl.core.String;
      email: nasl.core.String;
      tokenBody: {
        id: nasl.core.String;
        name: nasl.core.String;
        phone: nasl.core.String;
      };
      userInfo: {
        accessToken: nasl.core.String;
        refreshToken: nasl.core.String;
        registered: nasl.core.Boolean;
        firstLogin: nasl.core.Boolean;
      };
    }) => void;
  }
  export {};
}