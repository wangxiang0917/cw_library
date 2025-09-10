<template>
  <div class="h5_phone_login-wrapper">
    <!-- <div class="h5_phone_login"> -->
    <div class="h5_phone_login" v-if="step === 1">
      <div class="h5_phone_login-close" @click="onCancel"></div>

      <div :class="['h5_phone_login-head', { hidden: !logoShow }]">
        <img :src="logoUrl" alt="logo" />
      </div>

      <div class="h5_phone_login-title">手机号登录</div>

      <div v-if="errorMsg" class="h5_phone_login-error">{{ errorMsg }}</div>
      <div v-else class="h5_phone_login-tips">手机号</div>

      <div class="h5_phone_login-phone">
        <span class="h5_phone_login-countrycode" @click="openCountryPicker">+{{ pickerCountryCode }}</span>
        <!-- <a-input placeholder="手机号" maxlength="15" v-model="phone" @input="phoneChange" /> -->
        <input class="h5_phone_login-input" type="tel" maxlength="15" placeholder="手机号" :value="phone"
          @input="phoneChange" />
      </div>

      <div id="captcha"></div>

      <!-- 调试按钮，开发时可以使用 -->
      <div v-if="false" style="margin: 10px 0; text-align: center;">
        <button @click="checkCaptchaStatus" style="padding: 5px 10px; font-size: 12px;">
          检查易盾状态
        </button>
      </div>

      <div :class="['h5_phone_login-btn', { disable: pickerCountryCode.length + phone.length < 6 || !agreement }]"
        @click="getNewCode">
        收取验证码
      </div>

      <div class="h5_phone_login-protocol">
        <span :class="['h5_phone_login-protocol-agreement', { checked: agreement }]" @click="changeAgreement"></span>
        同意
        <a href="https://game.academy.163.com/api/academy/config/contract.html" target="_blank">
          《网易游学用户服务协议》
        </a>、
        <a href="https://game.academy.163.com/ssi/docs/legal.html" target="_blank">
          《网易游学隐私政策》
        </a>、
        <a href="https://game.academy.163.com/ssi/docs/protect.html" target="_blank">
          《网易游学儿童个人信息保护规则及监护人须知》
        </a>、
        <a href="https://game.academy.163.com/ssi/docs/sdk-vendors.html" target="_blank">
          《第三方服务共享清单》
        </a>
      </div>
    </div>
    <div class="h5_phone_login" v-if="step === 2">
      <div class="h5_phone_login-close goBack" @click="setStep(1)"></div>

      <div class="h5_phone_login-title">请输入验证码</div>

      <div v-if="errorMsg" class="h5_phone_login-error">{{ errorMsg }}</div>
      <div v-else class="h5_phone_login-tips">验证码</div>

      <div class="h5_phone_login-code">
        <Code :submit="changeCodeValue" :clearErrorMsg="clearErrorMsg" ref="codeComponent" />
      </div>

      <div class="h5_phone_login-msg-tips">短信验证码发送至 {{ phone }}</div>

      <div v-if="countdownTime > 0" class="h5_phone_login-countdown">{{ countdownTime }}s后重新获取</div>

      <div v-else class="h5_phone_login-reset-btn" @click="getNewCode">
        获取验证码
      </div>
    </div>

    <!-- 自定义国家选择器 - 移到最外层 -->
    <div v-if="showCountryPicker" class="country-picker-overlay" @click="closeCountryPicker">
      <div class="country-picker-content" @click.stop>
        <!-- <div class="country-picker-header">
          <div class="country-picker-cancel" @click="closeCountryPicker">取消</div>
          <div class="country-picker-confirm" @click="confirmCountryPicker">确认</div>
        </div> -->
        <div class="country-picker-list">
          <div v-for="item in countryCodes" :key="item.value"
            :class="['country-picker-item', { active: pickerCountryCode === item.value }]"
            @click="selectCountry(item.value)">
            {{ item.label }}
          </div>
        </div>
      </div>
    </div>
  </div>

</template>



<script>

import userService from './server.js'
import logoUrl from './h5/logo.png'
// 移除 element-ui 的导入
// import { Dialog, Button, Select, Option } from 'element-ui'
// Code.vue 是你自定义验证码输入框组件，我先假设你会提供
import Code from './code.vue'

let copyPhone = ''
let copyCountryCode = '86'

export default {
  name: 'H5Login',
  components: {
    // AInput: Input,
    Code,
  },
  props: {
    // onOk: Function,
  },
  data() {
    return {
      logoUrl,
      phone: '',
      agreement: false,
      isIOS: false,
      isAndroid: false,
      logoShow: true,
      step: 1,
      countdownTime: 0,
      captchaIns: null,
      errorMsg: '',
      countryCode: '86',
      pickerCountryCode: '86',
      showCountryPicker: false, // 新增：控制国家选择器显示
      countryCodes: [
        { label: '中国 +86', value: '86' },
        { label: '台湾地区 +886', value: '886' },
        { label: '香港地区 +852', value: '852' },
        { label: '澳门地区 +853', value: '853' },
        { label: '新加坡 +65', value: '65' },
        { label: '日本 +81', value: '81' },
        { label: '韩国 +82', value: '82' },
        { label: '美国 +1', value: '1' },
        { label: '加拿大 +1', value: '1' },
        { label: '澳大利亚 +61', value: '61' },
        { label: '新西兰 +64', value: '64' },
        { label: '比利时 +32', value: '32' },
        { label: '丹麦 +45', value: '45' },
        { label: '德国 +49', value: '49' },
        { label: '法国 +33', value: '33' },
        { label: '芬兰 +358', value: '358' },
        { label: '荷兰 +31', value: '31' },
        { label: '捷克共和国 +420', value: '420' },
        { label: '意大利 +39', value: '39' },
        { label: '英国 +44', value: '44' },
      ],
    }
  },
  mounted() {
    this.loadCaptchaScript()
    this.checkUa()
    
    // 确保DOM完全渲染后再初始化易盾组件
    this.$nextTick(() => {
      // 延迟一点时间确保DOM完全渲染
      setTimeout(() => {
        this.initCaptcha()
        // 预初始化完成后，再次检查确保组件可用
        setTimeout(() => {
          if (!this.captchaIns) {
            console.log('预初始化失败，重新尝试初始化...')
            this.initCaptcha()
          }
        }, 2000)
      }, 100)
    })
    
    // iOS 软键盘监听
    if (this.isIOS) {
      document.body.addEventListener('focusin', this.focusInHandler)
      document.body.addEventListener('focusout', this.focusOutHandler)
      
      // 监听iOS自动填充事件
      this.setupIOSAutoFillListener()
    }

    // Android 软键盘监听
    if (this.isAndroid) {
      this.originalHeight = document.documentElement.clientHeight || document.body.clientHeight
      window.addEventListener('resize', this.resizeHandler)
    }
  },
  beforeDestroy() {
    if (this.isIOS) {
      document.body.removeEventListener('focusin', this.focusInHandler)
      document.body.removeEventListener('focusout', this.focusOutHandler)
      
      // 移除iOS自动填充监听器
      if (this.iosAutoFillListeners) {
        document.removeEventListener('input', this.iosAutoFillListeners.input, true)
        document.removeEventListener('paste', this.iosAutoFillListeners.paste, true)
        document.removeEventListener('beforeinput', this.iosAutoFillListeners.beforeinput, true)
        document.removeEventListener('compositionend', this.iosAutoFillListeners.compositionend, true)
        document.removeEventListener('autocomplete', this.iosAutoFillListeners.autocomplete, true)
      }
    }
    if (this.isAndroid) {
      window.removeEventListener('resize', this.resizeHandler)
    }
  },
  methods: {
    focusInHandler() {
      this.logoShow = false
    },
    focusOutHandler() {
      this.logoShow = true
      window.scrollTo(0, 0)
    },
    resizeHandler() {
      const newHeight = document.documentElement.clientHeight || document.body.clientHeight
      if (newHeight < this.originalHeight) {
        this.logoShow = false
      } else {
        this.logoShow = true
        window.scrollTo(0, 0)
      }
    },
    checkUa() {
      const ua = navigator.userAgent.toLowerCase()
      this.isIOS = /iphone|ipad|ipod/.test(ua)
      this.isAndroid = /android/.test(ua)
    },
    phoneChange(e) {
      // 确保输入的是数字
      const value = e.target.value.replace(/[^\d]/g, '')
      this.phone = value
      copyPhone = this.phone
      this.errorMsg = ''
    },
    changeAgreement() {
      this.agreement = !this.agreement
    },
    async getNewCode() {
      if (this.pickerCountryCode.length + this.phone.length >= 6 && this.agreement) {
        try {
          // 确保易盾组件已初始化
          await this.ensureCaptchaInitialized()
          
          if (this.captchaIns && typeof this.captchaIns.verify === 'function') {
            // 如果验证码组件已经初始化，强制显示并验证
            console.log('开始验证码验证流程')
            this.forceShowCaptcha()
            this.captchaIns.verify()
          } else {
            console.log('易盾组件未正确初始化，尝试重新初始化...')
            // 如果组件未正确初始化，重新初始化
            this.captchaIns = null
            this.initCaptcha()
            setTimeout(() => {
              if (this.captchaIns && typeof this.captchaIns.verify === 'function') {
                console.log('重新初始化成功，开始验证')
                this.forceShowCaptcha()
                this.captchaIns.verify()
              } else {
                this.errorMsg = '验证码服务暂时不可用，请稍后重试'
              }
            }, 1000)
          }
        } catch (error) {
          console.error('获取验证码失败:', error)
          this.errorMsg = '验证码服务暂时不可用，请稍后重试'
        }
      } else {
        if (!this.agreement) {
          this.errorMsg = '请先同意用户协议'
        } else if (this.pickerCountryCode.length + this.phone.length < 6) {
          this.errorMsg = '请输入正确的手机号'
        }
      }
    },
    nextStep() {
      this.errorMsg = ''
      this.startCountDown()
      this.step = 2
    },
    startCountDown() {
      this.countdownTime = 60
      this.tickCountdown()
    },
    tickCountdown() {
      if (this.countdownTime > 0) {
        setTimeout(() => {
          this.countdownTime--
          this.tickCountdown()
        }, 1000)
      }
    },
    async changeCodeValue(value) {
      console.log('changeCodeValue 被调用，验证码:', value, '长度:', value.length);
      
      const fullPhone = this.countryCode === '86' ? this.phone : `${this.countryCode}-${this.phone}`
      const params = {
        code: value,
        phone: fullPhone,
        rmsFrom: '',
      }
      
      console.log('登录参数:', params);
      
      try {
        const tokenBody = await userService.H5Login(params)
        // this.onOk && this.onOk(true)

        // 登录成功后获取用户信息
        const userInfo = await userService.getUserInfo()
        console.log('用户信息:', userInfo)

        this.errorMsg = ''
        // this.closeLogin()
        this.$emit('success', { tokenBody, userInfo }) // 或根据你的逻辑处理

      } catch (e) {
        console.error('登录失败:', e);
        this.errorMsg = e.message || '验证码错误，请重新输入'
        if (this.captchaIns && typeof this.captchaIns.refresh === 'function') {
          this.captchaIns.refresh()
        }
      }
    },
    clearErrorMsg() {
      this.errorMsg = ''
    },
    initCaptcha() {
      try {
        // 检查DOM元素是否存在
        const captchaElement = document.getElementById('captcha')
        if (!captchaElement) {
          console.log('captcha元素不存在，等待DOM渲染完成...')
          setTimeout(() => {
            this.initCaptcha()
          }, 100)
          return
        }

        // 清空captcha容器，避免重复初始化
        captchaElement.innerHTML = ''

        if (window.initNECaptcha) {
          console.log('开始初始化易盾验证码组件...')
          window.initNECaptcha(
            {
              captchaId: '339d2cf4f6af43a8b7c46cab3cfee061',
              element: '#captcha',
              mode: 'bind',
              onVerify: (err, data) => {
                console.log('验证码验证回调:', err, data)
                if (!err) {
                  this.sendCode(data.validate)
                } else {
                  console.error('验证码验证失败:', err)
                  this.errorMsg = '验证码验证失败，请重试'
                }
              },
            },
            ins => {
              this.captchaIns = ins
              console.log('易盾验证码初始化成功')
              // 初始化成功后，立即显示验证码
              if (ins && typeof ins.refresh === 'function') {
                ins.refresh()
              }
            },
            err => {
              console.log('验证码初始化失败', err)
              this.errorMsg = '验证码加载失败，请重试'
            }
          )
        } else {
          console.log('验证码SDK未加载，等待加载完成...')
          // 如果SDK还没加载完成，等待一段时间后重试
          setTimeout(() => {
            this.initCaptcha()
          }, 1000)
        }
      } catch (error) {
        console.error('验证码初始化错误:', error)
        this.errorMsg = '验证码初始化失败，请刷新页面重试'
      }
    },
    sendCode(validate) {
      if (validate && copyPhone) {
        const fullPhone = copyCountryCode === '86' ? copyPhone : `${copyCountryCode}-${copyPhone}`
        const params = {
          phone: fullPhone,
          neCaptchaValidate: validate,
          rmsFrom: '',
        }
        userService
          .getLoginCode(params)
          .then(() => {
            console.log('发送验证码成功')
            this.nextStep()
            if (this.captchaIns && typeof this.captchaIns.refresh === 'function') {
              this.captchaIns.refresh()
            }
          })
          .catch(err => {
            // console.log('发送验证码失败')
            // this.setStep(2)
            this.errorMsg = err.message || '发送验证码失败，请重试'
            if (this.captchaIns && typeof this.captchaIns.refresh === 'function') {
              this.captchaIns.refresh()
            }
          })
      } else {
        this.errorMsg = '请先输入手机号'
      }
    },
    closeLogin() {
      // 如果你用 Vuex，则从 this.$store.dispatch 调用 closeLogin
      this.$emit('close') // 或根据你的逻辑处理
    },
    onCancel() {

      this.$emit('cancel')
    },
    // 新增：打开国家选择器
    openCountryPicker() {
      this.showCountryPicker = true
    },
    // 新增：关闭国家选择器
    closeCountryPicker() {
      this.showCountryPicker = false
    },
    // 新增：选择国家
    selectCountry(value) {
      this.pickerCountryCode = value
      // 选择后自动隐藏选择器
      this.showCountryPicker = false
      // 同时更新 countryCode 和 copyCountryCode
      this.countryCode = value
      copyCountryCode = value
    },
    // 新增：确认国家选择
    confirmCountryPicker() {
      this.countryCode = this.pickerCountryCode
      copyCountryCode = this.pickerCountryCode
      this.showCountryPicker = false
    },
    setStep(step) {
      this.step = step
      this.errorMsg = ''
    },
    loadCaptchaScript() {
      if (!document.getElementById('netease-captcha-script')) {
        const script = document.createElement('script')
        script.id = 'netease-captcha-script'
        script.src = 'https://cstaticdun.126.net/load.min.js?t=202003241201'
        script.async = true
        script.onload = () => {
          console.log('网易易盾脚本加载完成')
          // 脚本加载完成后，检查是否需要初始化
          if (this.captchaIns) {
            console.log('易盾组件已初始化，跳过重复初始化')
          }
        }
        script.onerror = () => {
          console.error('网易易盾脚本加载失败，尝试重试...')
          setTimeout(() => {
            this.loadCaptchaScript()
          }, 1000)
        }
        document.body.appendChild(script)
      } else {
        console.log('网易易盾脚本已存在')
      }
    },
    // 新增：检查易盾组件状态
    checkCaptchaStatus() {
      console.log('=== 易盾组件状态检查 ===')
      console.log('window.initNECaptcha:', !!window.initNECaptcha)
      console.log('this.captchaIns:', !!this.captchaIns)
      console.log('captcha element:', !!document.getElementById('captcha'))
      console.log('captcha script:', !!document.getElementById('netease-captcha-script'))
      
      if (window.initNECaptcha && !this.captchaIns) {
        console.log('SDK已加载但组件未初始化，尝试初始化...')
        this.initCaptcha()
      }
    },
    // 新增：确保易盾组件已初始化
    ensureCaptchaInitialized() {
      return new Promise((resolve) => {
        if (this.captchaIns && typeof this.captchaIns.verify === 'function') {
          console.log('易盾组件已初始化，直接使用')
          resolve()
        } else {
          console.log('易盾组件未初始化，正在初始化...')
          this.initCaptcha()
          
          // 等待初始化完成
          const checkInterval = setInterval(() => {
            if (this.captchaIns && typeof this.captchaIns.verify === 'function') {
              clearInterval(checkInterval)
              console.log('易盾组件初始化完成')
              resolve()
            }
          }, 200)
          
          // 设置超时
          setTimeout(() => {
            clearInterval(checkInterval)
            console.log('易盾组件初始化超时，但继续执行')
            resolve()
          }, 3000)
        }
      })
    },
    // 新增：强制显示验证码
    forceShowCaptcha() {
      if (this.captchaIns && typeof this.captchaIns.refresh === 'function') {
        console.log('强制刷新验证码显示')
        this.captchaIns.refresh()
        return true
      } else {
        console.log('易盾组件未初始化，无法显示验证码')
        return false
      }
    },

    // 处理iOS自动填充验证码
    handleIOSAutoFill(code) {
      console.log('handleIOSAutoFill 被调用，验证码:', code);
      
      if (this.$refs.codeComponent && typeof this.$refs.codeComponent.handleAutoFill === 'function') {
        console.log('调用Code组件的handleAutoFill方法');
        this.$refs.codeComponent.handleAutoFill(code)
      } else {
        console.log('Code组件或handleAutoFill方法不存在');
      }
    },

    // 设置iOS自动填充监听器
    setupIOSAutoFillListener() {
      // 监听input事件，检测自动填充
      const handleInput = (event) => {
        if (event.target.classList.contains('code-input')) {
          const value = event.target.value
          // 检查是否是自动填充（通常自动填充会一次性填充多个数字）
          if (value && value.length > 1 && value.length <= 6) {
            console.log('检测到可能的自动填充:', value)
            // 延迟一点时间，确保事件处理完成
            setTimeout(() => {
              this.handleIOSAutoFill(value)
            }, 100)
          }
        }
      }

      // 监听paste事件
      const handlePaste = (event) => {
        if (event.target.classList.contains('code-input')) {
          const pastedData = event.clipboardData?.getData('text') || ''
          if (pastedData && pastedData.length > 1 && pastedData.length <= 6) {
            console.log('检测到粘贴的验证码:', pastedData)
            event.preventDefault()
            this.handleIOSAutoFill(pastedData)
          }
        }
      }

      // 监听beforeinput事件
      const handleBeforeInput = (event) => {
        if (event.target.classList.contains('code-input')) {
          const inputData = event.data
          if (inputData && inputData.length > 1 && inputData.length <= 6) {
            console.log('检测到beforeinput的验证码:', inputData)
            event.preventDefault()
            this.handleIOSAutoFill(inputData)
          }
        }
      }

      // 监听compositionend事件（用于处理输入法）
      const handleCompositionEnd = (event) => {
        if (event.target.classList.contains('code-input')) {
          const value = event.target.value
          if (value && value.length > 1 && value.length <= 6) {
            console.log('检测到输入法输入的验证码:', value)
            setTimeout(() => {
              this.handleIOSAutoFill(value)
            }, 100)
          }
        }
      }

      // 监听autocomplete事件（iOS自动填充）
      const handleAutocomplete = (event) => {
        if (event.target.classList.contains('code-input')) {
          const value = event.target.value
          if (value && value.length > 1 && value.length <= 6) {
            console.log('检测到autocomplete事件:', value)
            setTimeout(() => {
              this.handleIOSAutoFill(value)
            }, 100)
          }
        }
      }

      // 添加事件监听器
      document.addEventListener('input', handleInput, true)
      document.addEventListener('paste', handlePaste, true)
      document.addEventListener('beforeinput', handleBeforeInput, true)
      document.addEventListener('compositionend', handleCompositionEnd, true)
      document.addEventListener('autocomplete', handleAutocomplete, true)

      // 保存监听器引用，以便在组件销毁时移除
      this.iosAutoFillListeners = {
        input: handleInput,
        paste: handlePaste,
        beforeinput: handleBeforeInput,
        compositionend: handleCompositionEnd,
        autocomplete: handleAutocomplete
      }
    }
  },
}
</script>

<style lang="less" scoped>
@import './style.less';

html {
  font-size: 56px;
}

.h5_phone_login-phone {
  display: flex;
  align-items: center;
  margin-bottom: 0.52rem;
  border-bottom: 0.02rem solid #EDEFF3;
  padding: 0.04rem 0.11rem;

  .h5_phone_login-countrycode {
    margin-right: 8px;
    color: #333;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    font-size: 0.32rem;
  }

  .h5_phone_login-input {
    flex: 1;
    border: 0;
    outline: 0;
    font-size: 0.32rem;
    color: #333;
    background: transparent;
    height: 100%;
    line-height: 44px;
    padding: 0;

    &::placeholder {
      color: #ccc;
    }
  }
}

// 新增：国家选择器样式
.country-picker-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.country-picker-content {
  width: 100%;
  background: #fff;
  border-radius: 0.2rem 0.2rem 0 0;
  max-height: 60vh;
  display: flex;
  flex-direction: column;
}

.country-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.3rem 0.4rem;
  border-bottom: 1px solid #eee;
  background: #fff;
}

.country-picker-cancel {
  font-size: 0.28rem;
  color: #007aff;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
}

.country-picker-confirm {
  font-size: 0.28rem;
  color: #d83b2f;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
}

.country-picker-list {
  flex: 1;
  overflow-y: auto;
  background: #fff;
}

.country-picker-item {
  padding: 0.3rem 0.4rem;
  font-size: 0.28rem;
  color: #333;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
  transition: background-color 0.2s;

  &:hover {
    background: #f5f5f5;
  }

  &.active {
    background: #f0f0f0;
    color: #d83b2f;
  }
}
</style>
