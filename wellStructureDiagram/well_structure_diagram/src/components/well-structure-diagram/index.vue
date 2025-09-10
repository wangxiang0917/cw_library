<template>
  <div :class="$style.root">
    <jsjgt ref="jsjgt" id="jsjgt" :data="jsjgtData" class="chart-comp"></jsjgt>
  </div>
</template>

<script>
import Jsjgt from './jsjgt.vue';
import jsjgtData from './jsjgt.json';
import hw from  './hwchart.min.js?url';
import sc from './Structure.js?url';

export default {
  name: 'hwjsjgt',
  components: {
    Jsjgt,
  },
  props: {
    text: {
      type: String,
      default: 'Hello',
    },
  },
  data() {
    return {
      jsjgtData: jsjgtData.JSDATAS,
      jxinfo: jsjgtData.JSINFO,
    };
  },
  mounted() {
    this.loadScripts([hw, sc]).then(() => {
      this.$refs.jsjgt.initChart();
      this.$refs.jsjgt.getWell(this.jxinfo);
      this.$refs.jsjgt.loadMapDatajs(this.jsjgtData);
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
  },
};
</script>

<style module>
.root {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  height: 100vh;
  color: #fff;
  font-size: 24px;
  border-radius: 12px;
}
</style>
