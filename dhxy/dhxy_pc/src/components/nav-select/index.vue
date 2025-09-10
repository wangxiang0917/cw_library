<template>
  <div class="sprite-button-list">
    <div v-for="(pos, i) in normalPositions" :key="i" class="btn" @mouseover="onMouseOver(i)"
      @mouseleave="onMouseLeave(i)" @click="handleClick(i)" :style="{ minWidth: btnWidth, height: btnHeight }">
      <!-- 正常态背景层 -->
      <div class="bg-layer normal" :style="{
        backgroundImage: `url(${spriteUrl})`,
        backgroundPosition: normalPositions[i]
      }"></div>
      <!-- hover 慢淡入层 -->
      <div class="bg-layer hover" :style="{
        backgroundImage: `url(${spriteUrl})`,
        backgroundPosition: hoverPositions[i]
      }" :class="{ visible: hoveredIndex === i || chooseIndex == i }"></div>

      <!-- 悬浮弹出框 -->
      <!-- && hoveredIndex === i -->
      <!-- /* background-position: left bottom;
  left: -12px;
  bottom: 72px; */ -->
      <div
        v-if="(firstHoverList[i] && hoveredIndex === i) || (isIDE && i === 0) || ((chooseIndex === null || chooseIndex === undefined || chooseIndex === '') && i == 0 && (hoveredIndex === null || hoveredIndex === undefined || hoveredIndex === ''))"
        class="popup" :style="{
          backgroundImage: `url(${firstHoverList[i]})`, marginBottom: marginBottomList[i] ? marginBottomList[i] : '0px', backgroundPosition: backgroundPosition,
          left: backgroundLeft, bottom: backgroundBottom,
        }"></div>

      <!-- <div v-if="(firstHoverList[i] && hoveredIndex == i) || (isIDE && i == 0)" class="popup">
        <slot :current="{ item: firstHoverList[i], index: i, value: firstHoverList[i] }">
          <div :class="$style.defaultContent">
            {{ i }}
          </div>
        </slot>
        <div class="popover popover-first" :style="{ backgroundImage: 'url(' + firstHoverPrefixBg + ')' }">
          <span class="prefix-text">{{ firstHoverList[i] }}</span>
        </div>
        <div class="popover-prefix">
          <img :src="firstHoverPrefixImage" class="prefix-img" />
        </div>
      </div> -->
    </div>
  </div>
</template>

<script>
export default {
  name: 'SpriteButtonList',
  props: {
    value: {
      type: Number,
      required: true,
      default: null
    },
    // 雪碧图地址
    spriteUrl: {
      type: String,
      required: true,
      default:
        'https://battle.dahua.163yun.com/user/battle/1752224613178_d3fb717e50a74aac871e93fbc6e77112'
    },
    // 正常态 background-position 列表
    // [
    //       '0 -71px',
    //       '-184px -71px',
    //       '-369px -71px',
    //       '-554px -71px',
    //       '-739px -70px',
    //       '-922px -70px',
    //       '-1108px -70px',
    //       '-1292px -70px'
    //     ]
    // return ['0 0', '0 -86px', '0px -171px', '0px -257px', '0px -342px', '0px -428px', '0px -513px', '0px -599px'];
    normalPositions: {
      type: Array,
      required: true,
      default() {
        return [
          '0 -70px',
          '-184px -70px',
          '-369px -70px',
          '-554px -70px',
          '-739px -70px',
          '-922px -70px',
          '-1108px -70px',
          '-1292px -70px'
        ];
      }
    },
    // hover 态 background-position 列表
    //  return [
    //       '-180px 0', '-180px -86px', '-180px -171px', '-180px -257px', '-180px -342px', '-180px -428px', '-180px -513px', '-180px -599px'
    //     ];

    hoverPositions: {
      type: Array,
      required: true,
      default() {
        return [
          '0 1px',
          '-184px 1px',
          '-369px 1px',
          '-554px 1px',
          '-740px 0px',
          '-923px 0px',
          '-1109px 0px',
          '-1293px 0px'
        ];
      }
    },
    // 按钮宽度
    btnWidth: {
      type: String,
      default: '176px'
    },
    // 按钮高度
    btnHeight: {
      type: String,
      default: '68px'
    },
    // 悬浮弹框前缀图标
    firstHoverPrefixImage: {
      type: String,
      default:
        'https://battle.dahua.163yun.com/user/battle/1752344996606_5b5811493b634466962556561dd9e14f'
    },
    // 弹框前缀背景图
    firstHoverPrefixBg: {
      type: String,
      default:
        'https://battle.dahua.163yun.com/user/battle/1752344647904_ee6956722ee147ef8b77f332b476f789'
    },
    // 悬浮时显示的文案列表，每项对应一个按钮
    firstHoverList: {
      type: Array,
      default: () => ['https://battle.dahua.163yun.com/user/battle/1752477910892_df38c745187d4f77a2052b178615e730',
        'https://battle.dahua.163yun.com/user/battle/1752478622348_bf0ba5150c3c4cb3afcb054438b5979b',
        'https://battle.dahua.163yun.com/user/battle/1752478649594_99ab82940b77463db8e665f8f4e7777a',
        'https://battle.dahua.163yun.com/user/battle/1752479425533_bf7e0d7dfd2d40b592c0c78ab4b11127',
        'https://battle.dahua.163yun.com/user/battle/1752479449866_4b8969b288c64536a24ccb464f802aba',
        'https://battle.dahua.163yun.com/user/battle/1753093625129_5c1f5c4b8d0544e7bf6d6cfdd98b8433',
        'https://battle.dahua.163yun.com/user/battle/1753093842975_571b9d94fe93452b9d24b05cf7d0a151',
        'https://battle.dahua.163yun.com/user/battle/1752479468023_b2878dfe1a4a48e2a0e1da3a3d792426']
    },
    marginBottomList: {
      type: Array,
      default: () => {
        return []
      }
    },
    backgroundPosition: {
      type: String,
      default: 'left bottom'
    },
    backgroundLeft: {
      type: String,
      default: '-12px'
    },
    backgroundBottom: {
      type: String,
      default: '72px'
    }

  },
  data() {
    return {
      chooseIndex: null,
      hoveredIndex: null,// 当前悬浮的按钮索引
      hoverTimeout: null, // 👈 用于延时 hover 清除
    };
  },
  mounted() {
    this.chooseIndex = this.value;
  },
  watch: {
    value(val) {
      this.chooseIndex = val;
    }
  },
  methods: {
    onMouseLeave(i) {
      // 延迟清除 hoveredIndex，避免 mousemove 抖动造成闪现
      this.hoverTimeout = setTimeout(() => {
        this.hoveredIndex = null;
      }, 150); // 延时100ms
    },
    onMouseOver(i) {
      clearTimeout(this.hoverTimeout); // 避免旧的清除逻辑覆盖当前 hover
      this.hoveredIndex = i;
    },
    handleClick(i) {
      // console.log('点击了按钮', i);
      this.chooseIndex = i;
      this.$emit('click', { index: i });
      this.$emit('update:value', i);

    }
  },
  computed: {
    isIDE() {
      return this.$env && this.$env.VUE_APP_DESIGNER;
    }
  }
};
</script>

<style module>
.defaultContent {
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}
</style>
<style scoped>
.sprite-button-list {
  /* overflow-x: hidden;
  overflow-y: auto; */
  width: 100%;
  justify-content: center;
  display: flex;
  gap: 8px;
}

.btn {
  position: relative;
  cursor: pointer;
}

/* 背景层公共样式 */
.bg-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-repeat: no-repeat;
  background-size: auto;
  transition: opacity 0.3s ease;
  /* 淡入淡出过渡 */
}

.bg-layer.normal {
  opacity: 1;
  z-index: 1;
}

.bg-layer.hover {
  opacity: 0;
  z-index: 2;
}

.bg-layer.hover.visible {
  opacity: 1;
}

/* 弹出框 */
.popup {
  position: absolute;
  width: 350px;
  /* 容器宽度比图片稍大 */
  height: 160px;
  /* 容器高度比图片稍大 */
  background-size: unset;
  /* 等比缩放 */
  background-repeat: no-repeat;
  /* background-position: left bottom;
  left: -12px;
  bottom: 72px; */

  /* 水平居中，垂直底部对齐 */
  z-index: 10;
}

.popover {
  height: 56px;
  padding: 0 16px 0 56px;
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  align-items: flex-start;
  z-index: 10;
}

.popover-prefix {
  position: absolute;
  top: -6px;
  left: -24px;
}

.prefix-img {
  width: 69px;
  height: 54px;
  margin-right: 6px;
}

.prefix-text {
  font-weight: bold;
  width: 128px;
  word-break: break-word;
  white-space: normal;
  margin-top: 2px;
}
</style>
