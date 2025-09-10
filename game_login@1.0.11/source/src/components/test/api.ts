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
    title: '测试',
    description: '测试',
  })
  export class Test extends ViewComponent {
    constructor(options?: Partial<TestOptions>) {
      super();
    }
  }

  export class TestOptions extends ViewComponentOptions {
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