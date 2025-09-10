/// <reference types="@nasl/types" />
namespace extensions.game_academ_library.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'pc',
    ideusage: {
      idetype: 'element',
    }
  })
  @Component({
    title: '用户登录',
    description: '用户登录',
  })
  export class UserLogin extends ViewComponent {
    constructor(options?: Partial<UserLoginOptions>) {
      super();
    }
  }

  export class UserLoginOptions extends ViewComponentOptions {
    @Prop({
      title: '内容',
      description: '显示文本',
      setter: {
        concept: 'InputSetter'
      }
    })
    text: nasl.core.String = '';

    @Event({
      title: '点击节点',
      description: '点击节点',
    })
    onCloseModal: (event: any) => void;
  }
}