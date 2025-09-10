<template>
  <div>
    <!-- 遮罩层 + 弹层 -->
    <transition name="fade">
      <div class="picker-mask" v-if="visible" @click="cancel"></div>
    </transition>

    <transition name="slide-up">
      <div class="picker-wrapper" v-if="visible">
        <!-- 头部操作 -->
        <!-- <div class="picker-header">
          <span class="btn" @click="cancel">取消</span>
          <span class="btn btn-confirm" @click="confirm">确定</span>
        </div> -->

        <!-- 滚动列表 -->
        <div class="picker-list">
          <div v-for="item in countryCodes" :key="item.value"
            :class="['picker-item', { active: item.value === innerValue }]" @click="select(item.value)">
            {{ item.label }}
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  name: 'CountryPicker',
  props: {
    value: {           // 当前选中值（国家码）
      type: String,
      default: '86'
    },
    visible: {         // 控制是否显示
      type: Boolean,
      default: false
    },
    countryCodes: {    // 国家列表
      type: Array,
      required: true
    }
  },
  data() {
    return {
      innerValue: this.value
    }
  },
  watch: {
    value(val) {
      this.innerValue = val
    }
  },
  methods: {
    select(val) {
      this.innerValue = val
    },
    cancel() {
      this.$emit('update:visible', false)
      this.innerValue = this.value
    },
    confirm() {
      this.$emit('update:visible', false)
      this.$emit('input', this.innerValue)
      this.$emit('select', this.innerValue)
    }
  }
}
</script>

<style lang="less" scoped>
@import './style.less'; // 假设你已有通用样式

// 遮罩层渐隐
.fade-enter-active,
.fade-leave-active {
  transition: opacity .3s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

// 弹层上滑
.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform .3s;
}

.slide-up-enter,
.slide-up-leave-to {
  transform: translateY(100%);
}

.picker-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.picker-wrapper {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  z-index: 1001;
  border-top-left-radius: .2rem;
  border-top-right-radius: .2rem;
}

.picker-header {
  display: flex;
  justify-content: space-between;
  padding: .3rem .4rem;
  border-bottom: 1px solid #eee;

  .btn {
    font-size: .32rem;
    color: #666;

    &.btn-confirm {
      color: #1677ff;
    }
  }
}

.picker-list {
  max-height: 4rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.picker-item {
  padding: .4rem .5rem;
  text-align: center;
  font-size: .32rem;
  border-bottom: 1px solid #f5f5f5;

  &.active {
    background: #f5f7fa;
    color: #1677ff;
    font-weight: bold;
  }
}
</style>
