<template>
  <div class="h5-login-code">
    <div class="h5-login-code-input">
      <div :class="['h5-login-code-input-item', { inputed: inputValue1 }]">
        <input
          ref="input1"
          class="code-input"
          type="tel"
          pattern="[0-9]*"
          maxlength="1"
          :value="inputValue1"
          @focus="onFocus($event, 1)"
          @keydown="handleKeydown($event, 1)"
          @input="valueChange($event, 1)"
          @keypress="handleKeypress($event)"
        />
      </div>
      <div :class="['h5-login-code-input-item', { inputed: inputValue2 }]">
        <input
          ref="input2"
          class="code-input"
          type="tel"
          pattern="[0-9]*"
          maxlength="1"
          :value="inputValue2"
          @focus="onFocus($event, 2)"
          @keydown="handleKeydown($event, 2)"
          @input="valueChange($event, 2)"
          @keypress="handleKeypress($event)"
        />
      </div>
      <div :class="['h5-login-code-input-item', { inputed: inputValue3 }]">
        <input
          ref="input3"
          class="code-input"
          type="tel"
          pattern="[0-9]*"
          maxlength="1"
          :value="inputValue3"
          @focus="onFocus($event, 3)"
          @keydown="handleKeydown($event, 3)"
          @input="valueChange($event, 3)"
          @keypress="handleKeypress($event)"
        />
      </div>
      <div :class="['h5-login-code-input-item', { inputed: inputValue4 }]">
        <input
          ref="input4"
          class="code-input"
          type="tel"
          pattern="[0-9]*"
          maxlength="1"
          :value="inputValue4"
          @focus="onFocus($event, 4)"
          @keydown="handleKeydown($event, 4)"
          @input="valueChange($event, 4)"
          @keypress="handleKeypress($event)"
        />
      </div>
      <div :class="['h5-login-code-input-item', { inputed: inputValue5 }]">
        <input
          ref="input5"
          class="code-input"
          type="tel"
          pattern="[0-9]*"
          maxlength="1"
          :value="inputValue5"
          @focus="onFocus($event, 5)"
          @keydown="handleKeydown($event, 5)"
          @input="valueChange($event, 5)"
          @keypress="handleKeypress($event)"
        />
      </div>
      <div :class="['h5-login-code-input-item', { inputed: inputValue6 }]">
        <input
          ref="input6"
          class="code-input"
          type="tel"
          pattern="[0-9]*"
          maxlength="1"
          :value="inputValue6"
          @focus="onFocus($event, 6)"
          @keydown="handleKeydown($event, 6)"
          @input="valueChange($event, 6)"
          @keypress="handleKeypress($event)"
        />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CodeInput',
  props: {
    submit: Function,
    clearErrorMsg: Function,
  },
  data() {
    return {
      inputValue1: '',
      inputValue2: '',
      inputValue3: '',
      inputValue4: '',
      inputValue5: '',
      inputValue6: '',
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.input1?.focus();
    });
  },
  methods: {
    valueChange(e, index) {
      let value = e.target.value;

      // 只保留数字
      value = value.replace(/[^\d]/g, '');

      // 限制只能输入一个数字
      if (value.length > 1) {
        value = value.slice(-1); // 只取最后一个字符
      }

      // 修改时，对之前的值进行删除
      const oldValue = this[`inputValue${index}`];
      if (oldValue) {
        value = value.replace(oldValue, '');
      }

      // 只支持0-9和回退进行输入
      if ((value && (value >= 0 || value <= 9)) || !value) {
        if (value.length > 1) {
          const split = value.split('');
          split.forEach((item, i) => {
            if (i + index <= 6) {
              this.$set(this, `inputValue${index + i}`, item);
            }
          });
          this.clearErrorMsg?.();
          this.submitHandle();
          this.$nextTick(() => {
            this.$refs[`input${Math.min(index + split.length, 6)}`]?.focus();
          });
        } else {
          if (index < 6 && value) {
            this.$nextTick(() => {
              this.$refs[`input${index + 1}`]?.focus();
            });
          }
          this.$set(this, `inputValue${index}`, value);
          this.clearErrorMsg?.();
          this.submitHandle();
        }
      } else {
        // 如果不是数字，清空输入框
        e.target.value = '';
        this.$set(this, `inputValue${index}`, '');
      }
    },

    handleKeydown(e, index) {
      // 只允许退格键和数字键
      const allowedKeys = [
        8,   // Backspace
        9,   // Tab
        13,  // Enter
        37,  // Left Arrow
        38,  // Up Arrow
        39,  // Right Arrow
        40,  // Down Arrow
        48, 49, 50, 51, 52, 53, 54, 55, 56, 57, // 数字键 0-9
        96, 97, 98, 99, 100, 101, 102, 103, 104, 105 // 小键盘数字键 0-9
      ];
      
      // 如果不是允许的按键，阻止输入
      if (!allowedKeys.includes(e.keyCode)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }
      
      // 回退时删除当前值并回退到上一格
      if (e.keyCode === 8) {
        e.preventDefault();
        
        if (this[`inputValue${index}`]) {
          // 当前输入框有值，清空当前值
          this.$set(this, `inputValue${index}`, '');
          this.clearErrorMsg?.();
        } else if (index > 1) {
          // 当前输入框为空，删除前一个输入框的值并聚焦到前一个
          this.$set(this, `inputValue${index - 1}`, '');
          this.clearErrorMsg?.();
          this.$nextTick(() => {
            this.$refs[`input${index - 1}`]?.focus();
          });
        }
      }
    },

    handleKeypress(e) {
      // 只允许数字键 0-9
      const allowedKeys = [
        48, 49, 50, 51, 52, 53, 54, 55, 56, 57, // 数字键 0-9
        96, 97, 98, 99, 100, 101, 102, 103, 104, 105 // 小键盘数字键 0-9
      ];
      
      // 如果不是数字键，阻止输入
      if (!allowedKeys.includes(e.keyCode)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }
    },

    onFocus(e, index) {
      this.$nextTick(() => {
        // 找到第一个空位并聚焦
        for (let i = 1; i <= 6; i++) {
          if (!this[`inputValue${i}`]) {
            this.$refs[`input${i}`]?.focus();
            break;
          }
        }
      });
    },

    submitHandle() {
      const { inputValue1, inputValue2, inputValue3, inputValue4, inputValue5, inputValue6 } = this;
      const submitValue = `${inputValue1}${inputValue2}${inputValue3}${inputValue4}${inputValue5}${inputValue6}`;
      
      console.log('submitHandle 被调用，验证码:', submitValue, '长度:', submitValue.length);
      
      if (inputValue1 && inputValue2 && inputValue3 && inputValue4 && inputValue5 && inputValue6) {
        console.log('验证码完整，触发提交:', submitValue);
        this.submit?.(submitValue);
      } else {
        console.log('验证码不完整，等待更多输入');
      }
    },

    resetNumber() {
      this.inputValue1 = '';
      this.inputValue2 = '';
      this.inputValue3 = '';
      this.inputValue4 = '';
      this.inputValue5 = '';
      this.inputValue6 = '';
      this.$nextTick(() => {
        this.$refs.input1?.focus();
      });
    },

    // 处理iOS自动填充验证码
    handleAutoFill(code) {
      if (!code || typeof code !== 'string') {
        return;
      }

      // 只保留数字
      const digits = code.replace(/[^\d]/g, '');
      
      if (digits.length === 0) {
        return;
      }

      console.log('开始处理自动填充验证码:', digits);

      // 找到当前选中的输入框位置
      let currentFocusIndex = 1;
      let hasActiveElement = false;
      
      for (let i = 1; i <= 6; i++) {
        if (document.activeElement === this.$refs[`input${i}`]) {
          currentFocusIndex = i;
          hasActiveElement = true;
          break;
        }
      }

      // 如果没有选中的输入框，找到第一个空的输入框
      if (!hasActiveElement) {
        for (let i = 1; i <= 6; i++) {
          if (!this[`inputValue${i}`]) {
            currentFocusIndex = i;
            break;
          }
        }
      }

      console.log('自动填充验证码:', digits, '从位置', currentFocusIndex, '开始');

      // 清空所有输入框，准备重新填充
      for (let i = 1; i <= 6; i++) {
        this.$set(this, `inputValue${i}`, '');
      }

      // 从第一个位置开始填充验证码
      const digitsArray = digits.split('');
      let filledCount = 0;

      for (let i = 0; i < digitsArray.length && i < 6; i++) {
        const digit = digitsArray[i];
        
        // 只填充数字
        if (/^\d$/.test(digit)) {
          this.$set(this, `inputValue${i + 1}`, digit);
          filledCount++;
        }
      }

      // 清空错误信息
      this.clearErrorMsg?.();

      // 如果填充了验证码，延迟触发提交，确保数据更新完成
      if (filledCount > 0) {
        this.$nextTick(() => {
          // 再次检查是否所有6位都填满了
          const allFilled = this.inputValue1 && this.inputValue2 && this.inputValue3 && 
                           this.inputValue4 && this.inputValue5 && this.inputValue6;
          
          console.log('自动填充完成，验证码:', `${this.inputValue1}${this.inputValue2}${this.inputValue3}${this.inputValue4}${this.inputValue5}${this.inputValue6}`, '是否完整:', allFilled);
          
          if (allFilled) {
            // 如果6位都填满了，立即触发提交
            this.submitHandle();
          } else {
            // 如果没填满，聚焦到下一个空位置
            const nextFocusIndex = Math.min(filledCount + 1, 6);
            if (nextFocusIndex <= 6) {
              this.$refs[`input${nextFocusIndex}`]?.focus();
            }
          }
        });
      }
    },
  },
};
</script>

<style scoped lang="less">
.h5-login-code {
  padding: 0;
  border-radius: 0.2rem;
  padding-top: 0.4rem;

  &-input {
    display: flex;
    margin: 0 auto;
    width: 100%;

    &-item {
      height: 0.68rem;
      padding-bottom: 0.12rem;
      margin-right: 0.34rem;
      width: 0.8rem;
      border-bottom: 1px solid #EDEFF3;

      &.inputed {
        border-color: #333;
      }

      &:last-child {
        margin-right: 0;
      }

      .code-input {
        background: transparent;
        border: none;
        outline: none;
        padding: 0;
        padding-bottom: 0.12rem;
        width: 0.8rem;
        text-align: center;
        font-size: 0.32rem;
        line-height: 0.56rem;

        &:focus {
          box-shadow: none;
        }
      }
    }
  }
}
</style>