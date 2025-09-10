/// <reference types="@nasl/types" />
namespace extensions.el_time_select.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'both',
    ideusage: {
      idetype: 'element',
      defaultStyleInBoard: {
        width: "240px",
        height: "32px"

      }
    }
  })
  @Component({
    title: '时间选择器',
    description: '时间选择器',
  })
  export class ElTimeSelect extends ViewComponent {
    constructor(options?: Partial<ElTimeSelectOptions>) {
      super();
    }
  }

  export class ElTimeSelectOptions extends ViewComponentOptions {
    @Prop({
      title: '选择值',
      description: '选择后时间的值',
      sync: true,
      setter: {
        concept: 'InputSetter'
      }
    })
    value: nasl.core.String = '';

    @Prop({
      title: '占位符',
      description: '占位符文本',
      setter: {
        concept: 'InputSetter'
      }
    })
    placeholder: nasl.core.String = '请选择时间';

    @Prop({
      title: '全局弹窗',
      description: '全局弹窗',
      setter: {
        concept: 'SwitchSetter'
      }
    })
    globalDisplay: nasl.core.Boolean = false;
    @Prop({
      title: '是否禁用',
      description: '是否禁用',
      setter: {
        concept: 'SwitchSetter'
      }
    })
    disabled: nasl.core.Boolean = false;



    @Event({
      title: '改变后',
      description: '改变后'
    })
    onChange: (event: { time: nasl.core.String }) => void;
  }
}

