<template>
  <div id="zcxzcharts" ref="main" style="width:100%;height:100%;"></div>
</template>

<script>
// import symbolMapUrl from '../../mock/symbolMap.json';
// import composeSymbolUrl from '../../mock/composeSymbol.json';
export default {
  name: 'zcxz',
  props: { msg: Object, },
  data() {
    return {
      jhparams: '',
      jqgroup: [],
      dynamicTags: [],
      inputValue: "",
      chart: '',
      autoHeight: document.documentElement.clientHeight - 95 + "px",
      main: null,
      checkStrictly: true,
      isLeftClickYj: false,
      isLeftClickSj: false,
      leftClickTitle: '',
      leftClickData: [],
      left_dwmc: '',
      left_jb: '',
      left_tcny: '',
      left_scjd: '',
      left_scny: '',
      left_rysp: '',
      left_ryesp: '',
      left_jhs: '',
      left_zsny: '',
      left_zsjd: '',
      left_rpz: '',
      left_rsz: '',
      isKxJq: false,
      //整个按钮组显示隐藏控制   ，默认显示
      btnGroup: true,
      //井号查询功能显示隐藏
      jhtckz: false,
      //图层管理功能显示隐藏
      tckz: false,
      //避让处理
      brcl: true,
      //控制图层显示隐藏
      jwYjDisplay: false,
      jwSjDisplay: false,
      dzqDisplayHs: false,
      czqDisplayHs: false,
      dzqDisplayYl: false,
      dzqDisplayRcyl1: false,
      paramX: 0,
      paramY: 0,
      jqdm: '',
      form: {
        gqmc: '',
        hymj: '',
        yxhd: '',
        dcxs: '',
        cl: ''
      },
      tpl: {},
    }
  },
  methods: {
    //初始化图件数据
    async initCharts() {
      this.tpl = {
        /**工具 */
        // toolbox: {
        //   show: true,
        // },
        tooltip: {
          show: true,
          trigger: 'item'
        },
        /**外部井位标志配置 */
        config: {
          // symbolPath: composeSymbolUrl,//符号路径
          // symbolMapPath: symbolMapUrl,//符号映射路径
        },
        frameNew: {
          show: true,
          followZoom: false,
          margin: [10, 10, 10, 10],
          padding: 1,
        },
        geo: [{
          zoom: 2,
        }],
        scale: {
          show: false
        },
        legend: {
          show: true,
          width: 500,
          bottom: 5,
          right: 5,
          backgroundColor: 'rgba(255,255,255,0.6)',
          borderColor: '#ddd',
          borderWidth: 1,
          itemStyle: {
            borderColor: '#333',
            borderWidth: 2
          },
          formatter: '{a|{name}}',
          textStyle: {
            color: 'red',
            rich: {
              a: {
                color: 'black',
                display: 'bolck',
                width: 150
              }
            },
            fontSize: 10
          }
        },
        //图层序列
        series: [
          {
            //井位
            type: "wellSymbol",
            name: "井位",
            show: true,
            z: 601,
            textStyle: {
              color: "black",
              fontFamily: "Microsoft YaHei",
              fontSize: 15,
              fontStyle: "normal",
              fontWeight: "normal",
            },
            label: {
              color: "black",
              show: true,
              showZoom: 0.1,
              formatter: "{b}",
              position: "right",
              offset: [0, 0],
            },
            isSplitGrids: false,
            symbolSize: 12,
            scale: 2,
            data: []
          },
          {
            "name": "油井开采指标",
            "type": "miningIndex",
            "nameText": "油井开采指标",
            "wellType": "11",//11,21,31
            "data": [],
            "scale": 0.5,
            "position": "Top",
            offset: [40, 60],
            textStyle: {
              align: "center",
              fontSize: 10
            },
            showZoom: 0.1,
            z: 501,
            "tooltip": {
              "show": true,
              "textStyle": {
                "fontSize": 7
              }
            },
            "indexs": [{
              "id": "ljcyl",
              "field": "ljcyl",
              "name": "累产油",
              "color": "rgb(255,0,0)",
              labelIsShow: true
            }, {
              "id": "ljcql",
              "field": "ljcql",
              "name": "累产气",
              "color": "rgb(255,255,0)",
              labelIsShow: true
            }, {
              "id": "ljcsl",
              "field": "ljcsl",
              "name": "累产水",
              "color": "rgb(0,0,255)",
              labelIsShow: true
            }, {
              "id": "rcyl",
              "field": "rcyl",
              "name": "日产油",
              "color": "rgb(255,0,0)",
              labelIsShow: true
            }, {
              "id": "rcsl",
              "field": "rcsl",
              "name": "日产水",
              "color": "rgb(0,0,255)",
              labelIsShow: true
            }, {
              "id": "rcql",
              "field": "rcql",
              "name": "日产气",
              "color": "rgb(255,255,0)",
              labelIsShow: true
            }]
          },
          {
            "name": "水井开采指标",
            "type": "miningIndex",
            "nameText": "水井开采指标",
            "wellType": "31",//11,21,31
            "data": [],
            "scale": 0.5,
            "position": "Top",
            offset: [40, 60],
            textStyle: {
              align: "center",
              fontSize: 10
            },
            showZoom: 0.5,
            z: 501,
            "tooltip": {
              "show": true,
              "textStyle": {
                "fontSize": 7
              }
            },
            "indexs": [{
              "id": "lzs",
              "field": "ljzsl",
              "name": "累注水",
              "color": "rgb(125,255,248)",
              labelIsShow: true
            }, {
              "id": "zs",
              "field": "rz",
              "name": "日注水平",
              "color": "rgb(0,128,64)",
              labelIsShow: true
            }]
          }
        ],
        //图层
        layers: [],
      };
      // 创建实例化对象
      this.chart = new Plane(document.getElementById("zcxzcharts"));
      //加载模板
      this.chart.loadTemplate(this.tpl);
      this.chart.render();
    },
    //加载显示图层信息
    loadMapData(kcxztData) {
      this.chart.loadData(
        {
          seriesName: "油井开采指标",
          fields: ["jh"], //依次为 "井号", "井名", "井别", "X坐标", "Y坐标"
        },
        kcxztData
      );
      // debugger
    },
    loadMapDataSj(kcxztSjData) {
      this.chart.loadData(
        {
          seriesName: "水井开采指标",
          fields: ["jh"], //依次为 "井号", "井名", "井别", "X坐标", "Y坐标"
        },
        kcxztSjData
      );
    },
    handleClose(tag) {
      this.jqgroup.forEach((item, index) => {
        if (item.name == tag) {
          this.jqgroup.splice(index, 1)
          this.dynamicTags.splice(index, 1)
        }
      })
    },
    handleClick(tag) {
      this.form.gqmc = tag;
    },
    //图件操作方法接口
    //井号查询
    searchJh() {
      if (this.jhtckz) {
        this.jhtckz = false;
      } else {
        this.jhtckz = true;
      }
    },
    //属性管理
    toDefine() {
      this.chart.toolboxBut("define");
    },
    //保存为图片
    savepng() {
      this.chart.toolboxBut("saveAsImage");
    },
    //放大
    toBig() {
      // console.log(this.chart, 'this.chart')
      this.chart.toolboxBut("zoom", "zoom");
    },
    //缩小
    toSmall() {
      this.chart.toolboxBut("zoom", "zoomOut");
    },
    //规则框选
    toFang() {
      //this.chart.toolboxBut("brush", "rect");
    },
    //不规则框选
    toNofang() {
      this.chart.toolboxBut("clickBrush", 'clickRect')
    },
    //清除框选
    toClear() {
      this.chart.toolboxBut("clickBrush", "clear");
      // $("#kxlist").css('display', 'none');
    },
    //图层管理
    toTc() {
      if (this.tckz) {
        this.tckz = false;
      } else {
        this.tckz = true;
      }
    },
    //全屏显示
    toAll() {
      this.chart.toolboxBut("fullscreen");
    },
    //生产动态
    toScdt() { },
    //测井
    toCj() { },
    //井位避让
    isSplitGrids() {
      if (this.brcl) {
        this.chart.setKeepClearState(true);
        this.brcl = false;
      } else if (!this.brcl) {
        this.chart.setKeepClearState(false);
        this.brcl = true;
      }
    },
    //新页面打开
    toNewpages() {
      //window.open(window.location.href, '_blank')
    },
    //图例控制
    toTl() {
      // chart.chart.setLegendSelect(name)
      if (this.chart.chart.getOption().legend[0].show) {
        this.chart.chart.setOption({
          legend: {
            show: false,
          },
        });
      } else {
        this.chart.chart.setOption({
          legend: {
            show: true,
          },
        });
      }
    },
    setting() {
      this.chart.toolboxBut("define");
    },
    toOpen() {
      window.open(window.ptconfig.siteDomain + '/#/HwKcxz')
    },
    //井号定位
    earchJharea(event, wellName) {
      this.chart.wellFind(wellName, true);
      this.jhtckz = false;
    },
    //井号模糊检索查询按钮事件
    jhQuery() { },
    //添加井位
    loadJw(jwzbYjData) {
      // console.log(jwzbYjData,'jwzbYjData');
      //井位数据显示 -- 追加含水、眼里、含水差值、日产液
      this.chart.loadData(
        {
          seriesName: "井位",
          fields: ["jh", "jm", "jb", "x", "y"], //依次为 "井号", "井名", "井别", "X坐标", "Y坐标"
        },
        jwzbYjData
      );
      this.chart.loadData({
        seriesName: '油井连线轨迹',
        fields: ["jh", "jk_x", "jk_y", "jd_x", "jd_y", "a_x", "a_y", "b_x", "b_y"],   //依次为 "井号", "井口X", "井口y", "井底x", "井底y","靶点AX", "靶点Ay", "靶点Bx", "靶点By"
      }, jwzbYjData)
    },
    //添加井位
    loadSjJw(jwzbYjData) {
      console.log('jwzbYjData', jwzbYjData);
      this.chart.loadData(
        {
          seriesName: "水井井位",
          fields: ["jh", "jm", "jb", "x", "y"], //依次为 "井号", "井名", "井别", "X坐标", "Y坐标"
        },
        jwzbYjData
      );
      this.chart.loadData({
        seriesName: '水井连线轨迹',
        fields: ["jh", "jk_x", "jk_y", "jd_x", "jd_y", "a_x", "a_y", "b_x", "b_y"],   //依次为 "井号", "井口X", "井口y", "井底x", "井底y","靶点AX", "靶点Ay", "靶点Bx", "靶点By"
      }, jwzbYjData)

    },
    removeOther(jttcOther) {
      jttcOther.forEach(item => {
        this.chart.setLayerShow(item.label, false);
      })
    },
    analyse() {
      this.$store.state.NavigatePage.jzdm = this.jqdm;
      window.localStorage.setItem('jzdm', JSON.stringify({ jzdm: this.jqdm }))
      top.postMessage({
        customTabs: {
          title: '井组动态分析',//标签展示的名字
          key: 'jzdtfxmap',// 菜单唯一的英文标识，支持字母
          path: JSON.parse(localStorage.getItem('globalConfig')).xyMoudle + "jzdtfxkj?hwToken=" + window.localStorage.getItem('hwToken')// 菜单的url
        }, show: true
      }, '*')
    },
    onSubmit() {
      var jqmc = this.form.gqmc;
      var jhlb = "";
      this.jqdm = guid();
      if (jqmc == "") {
        alert("井组名称不能为空！");
        return false;
      }
      if (this.jqgroup.length == 0) {
        alert("未选中井号，请重新选择！");
        return false;
      } else {

        for (var i = 0; i < this.jqgroup.length; i++) {
          if (i == this.jqgroup.length - 1) {
            jhlb += this.jqgroup[i].id;
          } else {
            jhlb += this.jqgroup[i].id + ",";
          }
        }
      }
      // hwAxios.methodhw.httpSave(hwAxios.api.savejq, {}, [{
      //   jqmc: jqmc,
      //   jqdm: jqdm, //jzid
      //   dydm: msg.msg.dydm,
      //   jhlb: jhlb,
      //   dcxs: form.dcxs,
      //   dzcl: form.cl,
      //   yxhd: form.yxhd,
      //   hymj: form.hymj
      // }], function (result) {
      //   alert("保存成功");
      //   store.state.NavigatePage.jzdm = result.jqdm;
      // }, function (err) {
      //   alert("保存失败:" + err)
      // })
    },
    //创建guid
    guid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0,
          v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    },
  },
}

</script>

<style scoped>
</style>
