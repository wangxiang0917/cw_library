<template>
  <div ref="picker" :class="[
    $style.root,
    $style['custom-time-picker'],
    { [$style.disabled]: disabled }
  ]">
    <!-- 显示区 -->
    <div :class="[$style.display, { [$style['display-disabled']]: disabled }]" ref="display" @click="togglePanel">
      <span :class="$style['prefix-icon']">
        <i class="el-icon-time" style="font-size: 16px;"></i>
      </span>
      <span :class="$style.value">{{ displayValue || placeholder }}</span>
      <span v-if="!disabled && hour !== null && minute !== null"
        :class="[$style['suffix-icon'], $style['show-on-hover']]" @click.stop="clearTime">
        <i class="el-icon-circle-close"></i>
      </span>
    </div>

    <!-- 弹出面板：保留原有结构 -->
    <transition name="fade">
      <div v-if="showPanel" ref="panel" :class="$style.panel" :style="panelStyle" @click.stop>
        <!-- ===== Panel 内容（完全不动） ===== -->
        <div :class="$style['scroll-container']">
          <div ref="hourList" :class="[
            $style['scroll-select'],
            scrollOpacity.hour ? $style['scrollbar-visible'] : ''
          ]" @scroll.passive="onHourScroll" @mouseenter="hoverScroll('hour', true)"
            @mouseleave="hoverScroll('hour', false)" @wheel.prevent="onHourWheel">
            <ul>
              <li v-for="i in BLANK" :key="'ht' + i" :class="$style['empty-item']">&nbsp;</li>
              <li v-for="h in HOURS" :key="h" :class="{ [$style.active]: h === hour }" @click="selectHour(h)">{{ pad(h)
              }}</li>
              <li v-for="i in BLANK" :key="'hb' + i" :class="$style['empty-item']">&nbsp;</li>
            </ul>
          </div>
          <div ref="minuteList" :class="[
            $style['scroll-select'],
            scrollOpacity.minute ? $style['scrollbar-visible'] : ''
          ]" @scroll.passive="onMinuteScroll" @mouseenter="hoverScroll('minute', true)"
            @mouseleave="hoverScroll('minute', false)" @wheel.prevent="onMinuteWheel">
            <ul>
              <li v-for="i in BLANK" :key="'mt' + i" :class="$style['empty-item']">&nbsp;</li>
              <li v-for="m in MINUTES" :key="m" :class="{ [$style.active]: m === minute }" @click="selectMinute(m)">{{
                pad(m) }}</li>
              <li v-for="i in BLANK" :key="'mb' + i" :class="$style['empty-item']">&nbsp;</li>
            </ul>
          </div>
          <div :class="$style['highlight-lines']">
            <div :class="$style.line"></div>
            <div :class="$style.line"></div>
          </div>
        </div>
        <div :class="$style['action-bar']">
          <span :class="[$style['action-text'], $style['cancel-text']]" @click="onCancel">取消</span>
          <span :class="[$style['action-text'], $style['confirm-text']]" @click="onConfirm">确定</span>
        </div>
        <!-- ===== End ===== -->
      </div>
    </transition>
  </div>
</template>

<script>
import 'element-ui/lib/theme-chalk/index.css'

const ITEM_H = 32
const BLANK = 2
const MARGIN = 16  // 输入框与面板间距

export default {
  name: 'CustomTimePicker',
  props: {
    value: String,
    placeholder: { type: String, default: '请选择时间' },
    globalDisplay: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false }  // 新增：禁用面板
  },
  data() {
    return {
      showPanel: false,
      hour: null,
      minute: null,
      initHour: null,
      initMinute: null,
      panelWidth: 150,
      panelPos: { top: 0, left: 0 },
      scrollOpacity: { hour: 0, minute: 0 },
      isAutoScrolling: { hour: false, minute: false },
      _hourTimer: null,
      _minTimer: null,
      BLANK
    }
  },
  computed: {
    HOURS() { return Array.from({ length: 24 }, (_, i) => i) },
    MINUTES() { return [0, 30] },
    displayValue() {
      return (this.hour == null || this.minute == null)
        ? ''
        : `${String(this.hour).padStart(2, '0')}:${String(this.minute).padStart(2, '0')}`
    },
    panelStyle() {
      return {
        width: `${this.panelWidth}px`,
        position: 'fixed',
        top: `${this.panelPos.top}px`,
        left: `${this.panelPos.left}px`,
        zIndex: 9999
      }
    }
  },
  watch: {
    value: {
      immediate: true,
      handler(val) {
        if (val) {
          const [h, m] = val.split(':').map(Number)
          this.hour = isNaN(h) ? 0 : h
          this.minute = isNaN(m) ? 0 : m
        } else {
          this.hour = this.minute = null
        }
      }
    }
  },
  mounted() {
    // document.addEventListener('click', this.onOutsideClick)
    document.addEventListener('click', this.onOutsideClick, true)

    window.addEventListener('resize', this.onWindowChange)
    window.addEventListener('scroll', this.onWindowChange, true)
    this.updatePanelWidth()
  },
  beforeDestroy() {
    // document.removeEventListener('click', this.onOutsideClick)
    document.removeEventListener('click', this.onOutsideClick, true)

    window.removeEventListener('resize', this.onWindowChange)
    window.removeEventListener('scroll', this.onWindowChange, true)

    // 如果弹窗未手动关闭，需要移除面板节点
    const panelEl = this.$refs.panel
    if (panelEl && panelEl.parentNode === document.body) {
      document.body.removeChild(panelEl)
    }
  },
  methods: {
    pad(n) { return String(n).padStart(2, '0') },
    updatePanelWidth() {
      this.$nextTick(() => {
        if (this.$refs.display) {
          this.panelWidth = this.$refs.display.offsetWidth
        }
      })
    },
    togglePanel() {
      if (this.disabled) return
      this.initHour = this.hour
      this.initMinute = this.minute
      this.showPanel = !this.showPanel
      if (this.showPanel) {
        if (this.hour == null && this.minute == null) {
          const now = new Date()
          this.hour = now.getHours()
          this.minute = now.getMinutes() >= 30 ? 30 : 0
        }
        this.$nextTick(() => {
          this.updatePanelPosition()
          const panelEl = this.$refs.panel
          if (panelEl && panelEl.parentNode !== document.body) {
            document.body.appendChild(panelEl)
          }
          this.scrollToCenter('hour', this.hour)
          this.scrollToCenter('minute', this.minute)
        })
      }
    },
    updatePanelPosition() {
      if (!this.showPanel || !this.$refs.display || !this.$refs.panel) return
      const rect = this.$refs.display.getBoundingClientRect()
      const panelH = this.$refs.panel.offsetHeight
      const spaceBelow = window.innerHeight - rect.bottom - MARGIN
      const spaceAbove = rect.top - MARGIN
      // 如果下方空间足够，或两边都不够则仍向下
      if (spaceBelow >= panelH || (spaceBelow < panelH && spaceAbove < panelH)) {
        this.panelPos.top = rect.bottom + MARGIN
      } else {
        // 只有上方空间足够时，向上
        this.panelPos.top = rect.top - panelH - MARGIN
      }
      this.panelPos.left = rect.left
    },
    onWindowChange() {
      this.updatePanelWidth()
      this.updatePanelPosition()
      // 如果 display 元素已被移除（例如 modal 被关闭），强制关闭面板
      if (this.showPanel && !document.body.contains(this.$refs.display)) {
        this.showPanel = false
      }
    },
    scrollToCenter(type, val) {
      const list = this.$refs[type + 'List']
      if (!list) return
      const opts = type === 'hour' ? this.HOURS : this.MINUTES
      const idx = opts.indexOf(val)
      if (idx < 0) return
      const target = (idx + this.BLANK) * ITEM_H - list.clientHeight / 2 + ITEM_H / 2
      this.isAutoScrolling[type] = true
      list.scrollTo({ top: target, behavior: 'auto' })
      setTimeout(() => (this.isAutoScrolling[type] = false), 200)
    },
    onHourScroll() {
      if (this.isAutoScrolling.hour) return
      clearTimeout(this._hourTimer)
      this._hourTimer = setTimeout(this.syncHour, 100)
    },
    onMinuteScroll() {
      if (this.isAutoScrolling.minute) return
      clearTimeout(this._minTimer)
      this._minTimer = setTimeout(this.syncMinute, 100)
    },
    syncHour() {
      const list = this.$refs.hourList
      const center = list.scrollTop + list.clientHeight / 2
      let idx = Math.round((center - this.BLANK * ITEM_H - ITEM_H / 2) / ITEM_H)
      idx = Math.max(0, Math.min(idx, this.HOURS.length - 1))
      this.hour = this.HOURS[idx]
    },
    syncMinute() {
      const list = this.$refs.minuteList
      const center = list.scrollTop + list.clientHeight / 2
      let idx = Math.round((center - this.BLANK * ITEM_H - ITEM_H / 2) / ITEM_H)
      idx = Math.max(0, Math.min(idx, this.MINUTES.length - 1))
      this.minute = this.MINUTES[idx]
    },
    selectHour(h) { this.hour = h; this.scrollToCenter('hour', h) },
    selectMinute(m) { this.minute = m; this.scrollToCenter('minute', m) },
    hoverScroll(type, enter) { this.scrollOpacity[type] = enter ? 1 : 0 },
    onHourWheel(e) {
      if (this.isAutoScrolling.hour || !this.showPanel) return
      const idx = this.HOURS.indexOf(this.hour)
      const next = e.deltaY > 0 ? idx + 1 : idx - 1
      if (next >= 0 && next < this.HOURS.length) {
        this.hour = this.HOURS[next]
        this.scrollToCenter('hour', this.hour)
      }
    },
    onMinuteWheel(e) {
      if (this.isAutoScrolling.minute || !this.showPanel) return
      const idx = this.MINUTES.indexOf(this.minute)
      const next = e.deltaY > 0 ? idx + 1 : idx - 1
      if (next >= 0 && next < this.MINUTES.length) {
        this.minute = this.MINUTES[next]
        this.scrollToCenter('minute', this.minute)
      }
    },
    clearTime() {
      this.hour = this.minute = null
      this.emitChange()
      this.showPanel = false
    },
    onCancel() {
      this.hour = this.initHour
      this.minute = this.initMinute
      this.showPanel = false
    },
    onConfirm() {
      this.emitChange()
      this.showPanel = false
    },
    onOutsideClick(e) {
      if (!this.showPanel) return

      const pickerEl = this.$refs.picker
      const panelEl = this.$refs.panel

      const clickedInsidePicker = pickerEl && pickerEl.contains(e.target)
      const clickedInsidePanel = panelEl && panelEl.contains(e.target)

      if (!clickedInsidePicker && !clickedInsidePanel) {
        this.emitChange()
        this.showPanel = false
      }
    },
    emitChange() {
      this.$emit('input', this.displayValue)
      this.$emit('change', this.displayValue)
      this.$emit('update:value', this.displayValue)
    }
  }
}
</script>

<style module>
.root {
  display: inline-block;
  position: relative;
  max-width: 100%;
  width: var(--input-width);
  height: var(--input-height);
  background: var(--input-background);
  border-width: var(--input-border-width);
  border-style: solid;
  border-color: var(--input-border-color);
  border-radius: var(--input-border-radius);
  cursor: text;
  color: var(--input-color);
}

.custom-time-picker {
  font-size: 14px;
}

/* 禁用时半透明，禁止交互 */
.disabled {
  opacity: 0.6;
}

/* 禁用时显示区样式 */
.display-disabled {
  cursor: not-allowed !important;
  background-color: #F7F8FA !important;
}

.display {
  height: 100%;
  border-radius: 4px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  background: #fff;
  cursor: pointer;
  min-width: 80px;
  transition: border-color 0.2s;
  position: relative;
}

.prefix-icon {
  margin-right: 6px;
  color: #ccc;
}

.suffix-icon {
  margin-left: 6px;
  font-size: 14px;
  color: #ccc;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}

.display:hover .show-on-hover {
  opacity: 1;
  pointer-events: auto;
}

.value {
  flex: 1;
  color: #606266;
}

.panel {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 0 0 30px;
  user-select: none;
}

.scroll-container {
  display: flex;
  height: 160px;
  margin-bottom: 8px;
  position: relative;
}

.scroll-select {
  width: 50%;
  height: 160px;
  overflow-y: auto;
  scroll-snap-type: y mandatory;
  scrollbar-width: thin;
}

.scroll-select::-webkit-scrollbar {
  width: 6px;
}

.scroll-select::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 4px;
  transition: background 0.2s;
}

.scrollbar-visible::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
}

.scrollbar-visible {
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.scroll-select ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.empty-item {
  height: 32px;
  color: transparent;
  pointer-events: none;
}

.scroll-select li {
  height: 32px;
  line-height: 32px;
  text-align: center;
  scroll-snap-align: center;
  cursor: pointer;
  color: #606266;
  user-select: none;
  transition: background 0.2s, color 0.2s;
}

.scroll-select li:hover {
  background: #f5f7fa;
}

.active {
  color: #409eff;
  font-weight: bold;
}

.highlight-lines {
  margin: 0 8px;
  position: absolute;
  top: calc(50% - 16px);
  left: 0;
  right: 0;
  height: 32px;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.line {
  height: 1px;
  background: #E4E7ED;
}

.action-bar {
  position: absolute;
  right: 0;
  bottom: 6px;
  display: flex;
  gap: 16px;
  width: 100%;
  padding-top: 6px;
  border-top: 1px solid #e4e7ed;
  justify-content: flex-end;
}

.action-text {
  font-size: 12px;
  cursor: pointer;
  user-select: none;
  transition: color 0.2s;
}

.cancel-text {
  color: #909399;
}

.confirm-text {
  margin-right: 8px;
  color: #409eff;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
