/// <reference types="@nasl/types" />
namespace extensions.well_structure_diagram.viewComponents {
  const { Component, Prop, ViewComponent, Slot, Method, Event, ViewComponentOptions } = nasl.ui;

  @ExtensionComponent({
    type: 'both',
    ideusage: {
      idetype: 'element',
    }
  })
  @Component({
    title: '井身结构图',
    description: '井身结构图',
  })
  export class WellStructureDiagram extends ViewComponent {
    constructor(options?: Partial<WellStructureDiagramOptions>) {
      super();
    }
  }

  export class WellStructureDiagramOptions extends ViewComponentOptions {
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