declare namespace extensions.wgx_relation_graph.viewComponents {
  const ViewComponent: typeof nasl.ui.ViewComponent, ViewComponentOptions: typeof nasl.ui.ViewComponentOptions;
  export class RelationGraph extends ViewComponent {
    /**
     * 重新加载
     * 重新加载关系图数据
     */
    reload(): void;
    constructor(options?: Partial<RelationGraphOptions>);
  }
  export class RelationGraphOptions extends ViewComponentOptions {
    /**
     * 根节点
     * 根节点ID
     */
    rootId: nasl.core.String;
    /**
     * 节点数据
     */
    nodes: nasl.collection.List<any> | nasl.collection.List<{
      id: nasl.core.String;
      text: nasl.core.String;
      color: nasl.core.String;
      fontColor: nasl.core.String;
      borderWidth: nasl.core.Integer;
      borderColor: nasl.core.String;
      nodeShape: nasl.core.Integer;
      width: nasl.core.Integer;
      height: nasl.core.Integer;
      opacity: nasl.core.Decimal;
      isHide: nasl.core.Boolean;
      disableDrag: nasl.core.Boolean;
      disableDefaultClickEffect: nasl.core.Boolean;
    }>;
    /**
     * 关系线数据
     */
    lines: nasl.collection.List<any> | nasl.collection.List<{
      from: nasl.core.String;
      to: nasl.core.String;
      text: nasl.core.String;
      color: nasl.core.String;
      lineWidth: nasl.core.Integer;
      isHide: nasl.core.Boolean;
      lineShape: nasl.core.Integer;
      fontColor: nasl.core.String;
      opacity: nasl.core.Decimal;
      isHideArrow: nasl.core.Boolean;
      useTextPath: nasl.core.Boolean;
    }>;
    /**
     * 默认连接点位置
     * 设置默认的连接点位置
     */
    defaultJunctionPoint: 'border' | 'ltrb' | 'tb' | 'lr';
    /**
     * 布局方式
     * 布局方式
     */
    layout: 'tree' | 'center' | 'force';
    /**
     * 树状图布局方向
     * 树状图布局方向，只有当布局方式为树状图时有效
     */
    layoutFrom: 'left' | 'top' | 'right' | 'bottom';
    /**
     * 背景颜色
     * 设置图表的背景颜色
     */
    backgroundColor: nasl.core.String;
    /**
     * 图谱水印url
     * 图谱水印url
     */
    backgroundImage: nasl.core.String;
    /**
     * 不重复显示水印
     * 只在右下角显示水印，不重复显示水印
     */
    backgroundImageNoRepeat: nasl.core.Boolean;
    /**
     * 显示工具栏
     * 是否显示工具栏
     */
    allowShowMiniToolBar: nasl.core.Boolean;
    /**
     * 显示自动布局按钮
     * 是否在工具栏中显示【自动布局】按钮
     */
    allowAutoLayoutIfSupport: nasl.core.Boolean;
    /**
     * 显示缩放菜单
     * 是否在右侧菜单栏显示放大缩小的按钮
     */
    allowShowZoomMenu: nasl.core.Boolean;
    /**
     * 显示刷新按钮
     * 是否在工具栏中显示【刷新】按钮
     */
    allowShowRefreshButton: nasl.core.Boolean;
    /**
     * 显示下载按钮
     * 是否显示下载按钮
     */
    allowShowDownloadButton: nasl.core.Boolean;
    /**
     * 下载文件名
     * 下载图片的文件名
     */
    downloadImageFileName: nasl.core.String;
    /**
     * 禁用缩放
     * 是否禁用缩放
     */
    disableZoom: nasl.core.Boolean;
    /**
     * 禁用节点拖拽
     * 是否禁用节点拖拽
     */
    disableDragNode: nasl.core.Boolean;
  }
  export {};
}