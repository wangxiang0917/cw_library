/// <reference types="@nasl/types" />
namespace extensions.mining_status_map.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'both',
    ideusage: {
      idetype: 'element',
    }
  })
  @Component({
    title: '开采现状图',
    description: '开采现状图',
  })
  export class MiningStatusMap extends ViewComponent {
    constructor(options?: Partial<MiningStatusMapOptions>) {
      super();
    }
  }

  export class MiningStatusMapOptions extends ViewComponentOptions {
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