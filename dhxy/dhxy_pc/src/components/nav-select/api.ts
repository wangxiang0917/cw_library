/// <reference types="@nasl/types" />
namespace extensions.dhxy_pc.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'pc',
    ideusage: {
      idetype: 'container'
    }
  })
  @Component({
    title: '首页选项组',
    description: '首页选项组',
  })
  export class NavSelect<T> extends ViewComponent {
    constructor(options?: Partial<NavSelectOptions<T>>) {
      super();
    }
  }

  export class NavSelectOptions<T> extends ViewComponentOptions {
    @Prop({
      title: '选中值',
      description: '选中值索引',
      sync: true,
      setter: {
        concept: 'InputSetter'
      }
    })
    value: nasl.core.Integer;

    @Prop({
      title: '雪碧图',
      description: '雪碧图地址',
      setter: {
        concept: 'InputSetter'
      }
    })
    spriteUrl: nasl.core.String = '';

    @Prop({
      title: '按钮位置列表',
      description: "['10px 10px']",
      setter: {
        concept: 'InputSetter'
      }
    })
    normalPositions: nasl.collection.List<nasl.core.String> = [];
    @Prop({
      title: 'hover按钮位置列表',
      description: "['10px 10px']",
      setter: {
        concept: 'InputSetter'
      }
    })
    hoverPositions: nasl.collection.List<nasl.core.String> = [];

    @Prop({
      title: '按钮宽度',
      description: '按钮宽度',
      setter: {
        concept: 'InputSetter'
      }
    })
    btnWidth: nasl.core.String = '';

    @Prop({
      title: '按钮高度',
      description: '按钮高度',
      setter: {
        concept: 'InputSetter'
      }
    })
    btnHeight: nasl.core.String = '';

    @Prop({
      title: 'hover打开弹出框图片',
      description: 'hover窗文本list，对应索引存在则hover窗显示',
      setter: {
        concept: 'InputSetter'
      }
    })
    firstHoverList: nasl.collection.List<nasl.core.String> = [];

    @Prop({
      title: 'hover弹出窗下边距，单独调整',
      description: 'hover弹出窗下边距，单独调整["1px","2px",""] 空字符串代表0px',
      setter: {
        concept: 'InputSetter'
      }
    })
    marginBottomList: nasl.collection.List<nasl.core.String> = [];

    //  backgroundPosition: {
    //   type: String,
    //   default: 'left bottom'
    // },
    // backgroundLeft: {
    //   type: String,
    //   default: '-12px'
    // },
    // backgroundBottom: {
    //   type: String,
    //   default: '72px'
    // }

    @Prop({
      title: 'hover背景图展示位置，默认左下对齐',
      description: '默认left bottom',
      setter: {
        concept: 'InputSetter'
      }
    })
    backgroundPosition: nasl.core.String = '';

    @Prop({
      title: 'hover弹出框左间距',
      description: '默认-12px',
      setter: {
        concept: 'InputSetter'
      }
    })

    backgroundLeft: nasl.core.String = '';
    @Prop({
      title: 'hover弹出框下间距',
      description: '默认72px',
      setter: {
        concept: 'InputSetter'
      }
    })
    backgroundBottom: nasl.core.String = '';




    @Slot({
      title: '默认插槽',
      description: '用来展示真实 UI',
    })
    slotDefault: (current: nasl.ui.Current<T>) => Array<nasl.ui.ViewComponent>;



    @Event({
      title: '点击事件',
      description: '点击事件'
    })
    onClick: (event: { index: nasl.core.Integer }) => void;
  }

}
