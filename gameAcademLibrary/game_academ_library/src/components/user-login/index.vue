<template>
  <div>
    <template v-if="corpLogin">
      <div class="app-login">
        <div class="login-popup" :style="{ minWidth: '576px', backgroundSize: '100%' }">
          <div class="login-popup__close" @click="closeLogin" />
          <div class="login-popup__logo">
            <img :src="logoUrl" alt="Logo" />
          </div>
          <!-- URS SDK 挂载容器 -->
          <div id="urs-container" />
          <div class="login-popup__types">
            <a href="javascript:;" @click.prevent="openCorpLogin">
              <img :src="corpLogoUrl" alt="Corp Login" />
              <span>corp 邮箱登录</span>
            </a>
          </div>
          <p class="login-popup__agreement" />
        </div>
      </div>

      <button @click="login">登录</button>
    </template>
    <template v-if="!corpLogin">
      <CorpLoginSection @login-success="closeLogin" />
    </template>
  </div>
</template>

<script>
import { AppURS } from './utils/app_urs.js'
import logoUrl from './images/login/logo@2x.png'
import corpLogoUrl from './images/login/corp.png'
import CorpLoginSection from './CorpLoginSection.vue'
import userService from './service/user.js'

export default {
  name: 'AppLogin',
  data() {
    return {
      isLogin: false,  
      logoUrl,
      corpLogoUrl,
      corpLogin: true
    }
  },
  components: {
    CorpLoginSection,

  },
  methods: {
    closeLogin() {
      this.$emit('closeModal')
    },
    // 打开企业邮箱登录
    openCorpLogin() {
      this.corpLogin = false
      console.log('打开 Corp 邮箱登录')
    },

    // 登录成功回调
    async login(data) {
      // console.log('login -> ', data)
      let loginParams = {}
      // if (data.indexOf('@') > -1) {
      //   loginParams.inputMail = data
      // } else {
      //   loginParams = {}
      // }
      userService.login(loginParams)
        .then(userInfo => {
          console.log('登录成功', userInfo)
          // 处理登录成功逻辑
        })
        .catch(error => {
          console.error('登录失败', error.message)
        })
      // if (res.oldUserExists || !res.registered) {
      //   this.setBind(true)
      //   this.setBindData({
      //     data: loginParams,
      //     isCorp: false,
      //   })
      // 正常登录之后，这里就可以查询用户信息了，如上需要绑定手机号的话，绑定之后再进行查询吧
      // 获取用户信息
      userService.getUserInfo()
        .then(info => {
          console.log('用户信息', info)
        })
        .catch(error => {
          console.error('获取用户信息失败', error.message)
        })
    },
  },
  async mounted() {
    try {
      // 如果你有 body 滚动控制，可以在这儿调用：
      // useBodyScrollable(this.isLogin)

      // 等待挂载并实例化 URS 弹框
      await AppURS({
        element: 'urs-container',
        type: 'login',
        callback: this.login,
      })
    } catch (err) {
      console.error('初始化 URS 登录失败：', err)
    }
  },
}
</script>

<style lang="less" scoped>
@import './style.less';

.app-login {

  width: 575px;
  position: relative;

}
</style>
