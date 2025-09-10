<template>
  <div class="chart-box">
    <maps-zcxz
      v-if="showParmsRycz"
      :unitCode="unitCode"
      :seljb="seljb"
      :nySelect="nySelect"
      :wellcode="wellcode"
      style="width: calc(100% - 40px); height: calc(100% - 82px); margin: 20px"
    ></maps-zcxz>
  </div>
</template>
<script>
import MapsZcxz from './components/MapsZcxz';
import common from './common';
import testJson from './mock/qkdy.json';

import hw from './hwchart.min.js?url';
import pl from './Plane.js?url';

export default {
  components: { MapsZcxz },
  data() {
    return {
      showParmsRycz: false,
      unitCode: '孤岛中一区馆5',
      unitData: [],
      seljb: '',
      nySelect: '',
      wellcode: '',
    };
  },
  mounted() {
    this.loadScripts([hw, pl]).then(async (res) => {
      if (this.unitData.length == 0) {
        this.getUnitData();
      }
      this.unitCode = '孤岛中一区馆5';
      this.nySelect = this.getMonth();
      this.showParmsRycz = true;
    });
  },
  methods: {
    loadScript(url) {
      if (!url) {
        return Promise.resolve();
      }
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.async = false;
        script.onload = resolve;
        script.onerror = () => {
          reject(new Error(`js asset loaded error: ${url}`));
        };
        document.body.appendChild(script);
      });
    },
    loadScripts(urls) {
      if (!urls || !Array.isArray(urls) || !urls.length) {
        return Promise.resolve();
      }
      const promises = urls.map((url) => this.loadScript(url));
      return Promise.all(promises);
    },
    getUnitData() {
      this.unitCode = '';
      this.unitData = common.createTree(testJson.datas, '0', 'id', 'pid');
    },
    getMonth() {
      const timeOne = new Date();
      const year = timeOne.getFullYear();
      let month = timeOne.getMonth();
      month = month < 10 ? '0' + month : month;
      const NOW_MONTHS_AGO = year + '-' + month;
      return NOW_MONTHS_AGO;
    },
  },
};
</script>
<style scoped>
.chart-box {
  width: 600px;
  height: 600px;
}
</style>
