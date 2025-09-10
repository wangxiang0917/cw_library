<template>
  <zcxz :msg="msg" ref="Mapszcxz" style="width: 100%; height: 100%"></zcxz>
</template>
<script>
//引用子组件 MapsJh  图形组件
import zcxz from './ComMapsJhzcxz.vue';
// F**K Name
import kczbsjsj from '../mock/kczbsjsj.json';
import kczbyjsj from '../mock/kczbyjsj.json';
import kcxzzbsj from '../mock/kcxzzbsj.json';

export default {
  components: { zcxz },
  props: {
    unitCode: {
      type: String,
    },
    nySelect: {
      type: String,
    },
    jh: {
      type: String,
    },
    // wellcode:{
    //   type:Array
    // },
    wellcode: {
      type: String,
    },
    seljb: {
      type: String,
    },
  },
  data() {
    return {
      jwsj: [], //坐标
      //右键菜单-定位X\Y位置
      optionCardY: '',
      optionCardX: '',
      //右键菜单-是否显示隐藏
      optionCardShow: false,
      //右键菜单-节点node
      treeRightNode: '',
      //右键菜单-节点名字
      treeRightName: '',
      //右键菜单-节点状态
      treeRightZt: '',
      //右键菜单-节点类型
      treeRightLx: '',

      // tjms: "",
      tjPath: '',
      // tjmc: "",
      ny: this.nySelect.replace('-', ''),
      // dydm: "",
      // cw: "",
      // dymc: '',
      // cxbz: '',
      // jwFlag: '',
      //底图地址
      jwzbData: [], //经纬坐标数据
      jwzbYjData: [], //经纬坐标数据
      jwzbSjData: [], //经纬坐标数据
      dztData_rd: [], //月度等值图数据
      dztData_ydyl: [], //月度压力等值图数据
      dztData_ydhs: [], //月度含水等值图数据
      dztData_ydrcyl1: [], //月度日产液量等值图数据
      cztData_yd: [], //月度差值图数据
      kcxztDataZsl_yd: [], //月度注水量开采现状图数据
      kcxztDataCl_yd: [], //月度产量开采现状图数据
      jttc: [], //静态图层
      wellLayers: [], //井位图层
      //父子页面传参设置
      msg: {
        ny: this.nySelect.replace('-', ''),
        dydm: '',
        dymc: this.unitCode, //'孤岛中一区馆5',
        tjms: '',
        token: '',
        tjmc: '',
        jwzbData: [],
        jwzbYjData: [],
        jwzbSjData: [],
        dztData_rd: [],
        dztData_ydyl: [],
        dztData_ydhs: [],
        dztData_ydrcyl1: [],
        cztData_yd: [],
        kcxztDataZsl_yd: [],
        kcxztDataCl_yd: [],
        jttc: [],
      },
    };
  },
  mounted() {
    this.loadData()
  },
  methods: {
    //加载数据 --井位、等值图、生产现状情况、数模数据
    async loadData() {
      this.$refs.Mapszcxz.initCharts();
      await this.getkcxzzb();
      if (this.seljb == '采油井') {
        await this.getkcxzclyd();
      } else if (this.seljb == '注水井') {
        await this.getkcxzzsyd();
      } else {
        await this.getkcxzclyd();
        await this.getkcxzzsyd();
      }
    },
    getkcxzzb() {
      // MOCK
      const res = kcxzzbsj;
      //如果搜索 单独井号
      if (null != this.wellcode && '' != this.wellcode) {
        const tempDatas = res.datas;
        for (let i = 0; i < tempDatas.length; i++) {
          let item = tempDatas[i];
          if (item.jh == this.wellcode) {
            let jb = '';
            if (item.sjjb == '采油井') {
              jb = '11';
            } else if (item.sjjb == '注水井') {
              jb = '31';
            } else {
              jb = '51';
            }
            this.jwzbData.push({
              jh: item.jh,
              x: Number(item.hzby),
              y: Number(item.zzbx),
              jm: item.jh,
              jb: jb,
            });
            break;
          }
        }
      } else {
        res.datas.forEach((item) => {
          let jb = '';
          if (item.sjjb == '采油井') {
            jb = '11';
          } else if (item.sjjb == '注水井') {
            jb = '31';
          } else {
            jb = '51';
          }
          this.jwzbData.push({
            jh: item.jh,
            x: Number(item.hzby),
            y: Number(item.zzbx),
            jm: item.jh,
            jb: jb,
          });
        });
      }
      this.msg.jwzbData = this.jwzbData;
      this.$refs.Mapszcxz.loadJw(this.jwzbData);
    },
    getkcxzclyd() {
      // MOCK
      kczbyjsj.datas.forEach((item) => {
        this.kcxztDataCl_yd.push({
          jh: item.jh,
          rcyl: item.rcyl,
          rcsl: item.rcsl,
          rcql: item.rcql,
          ljcyl: item.ljcyl,
          ljcsl: item.ljcsl,
          ljcql: item.ljcql,
        });
      });
      this.msg.kcxztDataCl_yd = this.kcxztDataCl_yd;
      this.$refs.Mapszcxz.loadMapData(this.kcxztDataCl_yd);
    },
    getkcxzzsyd() {
      // MOCK
      kczbsjsj.datas.forEach((item) => {
        this.kcxztDataZsl_yd.push({
          jh: item.jh,
          rz: item.rzsl,
          ljzsl: item.ljzsl,
        });
      });
      this.msg.kcxztDataZsl_yd = this.kcxztDataZsl_yd;
      this.$refs.Mapszcxz.loadMapDataSj(this.kcxztDataZsl_yd);
    },
    //右键菜单功能
    contextMenu(event, data, node, obj) {
      //共四个参数，依次为：event、传递给 data 属性的数组中该节点所对应的对象、节点对应的 Node、节点组件本身。
      this.treeRightNode = data.id;
      this.treeRightName = data.label;
      this.treeRightZt = data.num;
      this.treeRightLx = data.lx;
      this.optionCardX = event.x + 80; // 让右键菜单出现在鼠标右键的位置
      this.optionCardY = event.y;
      this.optionCardShow = true; // 展示右键菜单
    },
    //右键菜单关闭
    rightMenuClose(event) {
      //查看右键菜单dom是否存在
      let dom = document.getElementById('right-menu');
      if (dom) {
        //如果存在的
        if (!dom.contains(event.target)) {
          //点击到了id为right-menu以外的区域，就隐藏菜单
          this.optionCardShow = false;
        }
      }
    },
  },
};
</script>
<style scoped>
</style>
