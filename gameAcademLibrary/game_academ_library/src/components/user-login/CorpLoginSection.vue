<template>
  <div class="corp-login-section">
    <!-- 邮箱 输入框 -->
    <label class="popup-input corpMail">
      <input
        v-model="corpData.name"
        placeholder="请输入邮箱"
        @input="clearWarn"
      />
    </label>

    <!-- 密码 输入框 -->
    <label class="popup-input corpMail">
      <input
        v-model="corpData.password"
        type="password"
        placeholder="请输入密码"
        @input="clearWarn"
      />
    </label>

    <!-- 同意条款警告 -->
    <a class="isagree">{{ isAgree ? '' : agreeWarnInfo }}</a>

    <!-- 登录按钮 -->
    <div class="popup-btn-tel" @click="submitCorp">
      <a-button type="primary" block>登录</a-button>
    </div>

    <!-- 同意复选框 + 链接 -->
    <a-checkbox v-model="isAgree" @change="clearWarn" class="corp-checkbox">
      我同意
    </a-checkbox>
    <div class="corp-agreement-links">
      <a
        href="https://game.academy.163.com/api/academy/config/contract.html"
        target="_blank"
        rel="noreferrer"
      >《网易游学用户服务协议》</a>
      、
      <a
        href="https://game.academy.163.com/ssi/docs/legal.html"
        target="_blank"
        rel="noreferrer"
      >《网易游学隐私政策》</a>
      、
      <a
        href="https://game.academy.163.com/ssi/docs/protect.html"
        target="_blank"
        rel="noreferrer"
      >《网易游学儿童个人信息保护规则及监护人须知》</a>
      、
      <a
        href="https://game.academy.163.com/ssi/docs/sdk-vendors.html"
        target="_blank"
        rel="noreferrer"
      >《第三方服务共享清单》</a>
    </div>
  </div>
</template>

<script>


// import { encryptUserAccount } from '@/shared'
// import UserService from '@/services/user'

export default {
  name: 'CorpLoginSection',
  
  data() {
    return {
      corpData: { name: '', password: '' },
      isAgree: false,
      agreeWarnInfo: ''
    }
  },
  methods: {
    clearWarn() {
      this.agreeWarnInfo = ''
    },
    async submitCorp() {
      const { name, password } = this.corpData
      if (!name || !password) {
        this.agreeWarnInfo = '邮箱和密码都不能为空'
        return
      }
      if (!this.isAgree) {
        this.agreeWarnInfo = '您需要同意相关条款才能使用'
        return
      }
      try {
        await UserService.corpLogin({
          secret: encryptUserAccount(name),
          password
        })
        this.$emit('login-success')
      } catch (err) {
        this.agreeWarnInfo = err.message || '登录失败，请重试'
      }
    }
  }
}
</script>

<style lang="less">
@import './stylec.less';
</style>


