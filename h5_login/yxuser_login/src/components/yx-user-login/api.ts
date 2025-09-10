/// <reference types="@nasl/types" />
namespace extensions.yxuser_login.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'both',
    ideusage: {
      idetype: 'element',
    }
  })
  @Component({
    title: '游学h5登录',
    description: '游学h5登录',
  })
  export class YxUserLogin extends ViewComponent {
    constructor(options?: Partial<YxUserLoginOptions>) {
      super();
    }
  }

  export class YxUserLoginOptions extends ViewComponentOptions {
    @Prop({
      title: '内容',
      description: '显示文本',
      setter: {
        concept: 'InputSetter'
      }
    })
    text: nasl.core.String = '';

    @Event({
      title: '取消登录',
      description: '点击取消登录',
    })
    onCancel: (event: { index: nasl.core.Integer }) => void;

    @Event({
      title: '登录成功后回调',
      description: '登录成功后',
    })
    onSuccess: (event: {
      tokenBody: {
        id: nasl.core.String,
        name: nasl.core.String, phone: nasl.core.String
      }, userInfo: { accessToken: nasl.core.String, refreshToken: nasl.core.String, registered: nasl.core.Boolean, firstLogin: nasl.core.Boolean }
    }) => void;

  }
}