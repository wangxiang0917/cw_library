<template>
  <div :id="id" class="chart"></div>
</template>

<script>
export default {
  props: { id: String, data: Array },
  data() {
    return {
      chartData: this.data,
      myChart: {},
      wellInfo: {},
      jxdata: '',
    };
  },
  mounted() {},
  methods: {
    initChart() {
      var tpl = {
        title: {
          top: 30,
          text: this.jxdata,
        },
        trajectory: [
          {
            //轨迹坐标系，可用于井身结构图和测井曲线区，每个轨迹坐标系有一个横轴和一个纵轴
            padding: [20, 150, 60, 150],
            wellType: '',
          },
        ],
        series: [
          {
            name: '',
            type: 'wellGraph',
            drill: {
              format: '{name} {size}mm X {bottom}m',
              // lineStyle: {
              //     color: "black",
              //     width: 2,
              //     type: "dashed" // 'solid', 'dashed', 'dotted'
              // }
            },
            casing: {
              //套管
              lineStyle: {
                color: 'black',
                width: 2,
                type: 'solid', // 'solid', 'dashed', 'dotted'
              },
              fillStyle: {
                type: 0, // 0: 无填充， 1: 纯色填充， 2: 渐变填充
                color: [],
              },
            },
            tubing: {
              //油管
              lineStyle: {
                color: 'black',
                width: 2,
                type: 'solid', // 'solid', 'dashed', 'dotted'
              },
              fillStyle: {
                type: 1, // 0: 无填充， 1: 纯色填充， 2: 渐变填充
                color: [],
              },
            },
            rod: {
              //抽油杆
              lineStyle: {
                color: 'black',
                width: 2,
                type: 'solid', // 'solid', 'dashed', 'dotted'
              },
              fillStyle: {
                type: 1, // 0: 无填充， 1: 纯色填充， 2: 渐变填充
                color: [],
              },
            },
            layer: {
              style: 0, // 0:上下标注层位顶深、底深， 1:顶深/底深以标注形式展示
              fillStyle: '', // 填充样式，便于层位填充岩性、射孔样式的扩展；
              textStyle: {
                color: 'black',
                textLineHeight: 16,
                fontSize: 12,
              },
              position: 'left', // 层位
            },
            annotation: {
              position: 'both', //标注管柱图的左边还是右边
              // hiddens: {
              //     types: ["casing", "tubing"]
              // },
              label: {
                format: '{name} {bottom}m',
                textPosition: 'bottom', // inside|end 标签文本是在线上还是线端
                align: 'left',
                verticalAlign: 'bottom', //top|middle|bottom
                textStyle: {
                  textLineHeight: 18,
                  fontSize: 12,
                },
              },
              lineStyle: {
                color: '#000',
                type: 'solid',
                width: 1,
              },
            },
            data: [],
          },
        ],
      };
      this.myChart = new hwchart.toolkit.Structure(this.id);
      // console.log(this.myChart, 'this.myChart');
      this.myChart.loadTemplate(tpl);

      //设置井轨迹数据，侧钻井或斜井时需要井口（head）、造斜点(kop)、靶点(targetA、targetB)、尾点(tail)的数据
      // console.log(this.jxdata,'this.jx');
      // this.myChart.setTraceData({
      //     head: [0, 0, 0], //井口
      //     kop: [0, 7331, 7331],//造斜点（水平位移、垂深、测深（井深））
      //     targetA: [200, 7401, 7491], //A靶点（水平位移、垂深、测深（井深））
      //     // targetB: [400, 7401, 7930], //B靶点（水平位移、垂深、测深（井深））
      //     tail: [450, 7901, 7950.06], //尾点（水平位移、垂深、测深（井深））
      // });
      // this.myChart.setWellType('25');
      //设置边距，遵循上、右、下、左的顺序
      this.myChart.setPadding([20, 150, 100, 150]);
      this.myChart.render();
    },
    getWell(info) {
      console.log(info, this.myChart, 'info');

      this.myChart.setWellType(info.jx);
      this.myChart.setTraceData(info.data);
    },
    loadMapDatajs(jsjgtData) {
      console.log(jsjgtData, 'jsjgtData');
      this.myChart.loadData(jsjgtData);
      console.log(this.myChart.tpl, 'this.myChart222');
    },
  },
};
</script>

<style scoped>
.chart {
  margin-top: 0;
  width: 100%;
  height: calc(100% - 90px);
  overflow: hidden;
}
</style>
