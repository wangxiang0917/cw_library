/// <reference types="@nasl/types" />
namespace extensions.game_login.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'h5',
    ideusage: {
      idetype: 'element',
    }
  })
  @Component({
    title: '用户登录f',
    description: '用户登录f',
  })
  export class UserLoginH extends ViewComponent {
    constructor(options?: Partial<UserLoginHOptions>) {
      super();
    }
  }

  export class UserLoginHOptions extends ViewComponentOptions {
     @Prop({
      title: '内容',
      description: '显示文本',
      setter: {
        concept: 'InputSetter'
      }
    })
    text: nasl.core.String = '';
  }
}