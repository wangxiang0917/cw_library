<template>
  <div>
    <template v-if="!showBindPopup">
      <div class="app-login">
        <div class="login-popup" :style="{ minWidth: '576px', backgroundSize: '100%' }">
          <div class="login-popup__close" @click="closeLogin" />
          <div class="login-popup__logo">
            <img :src="logoUrl" alt="Logo" />
          </div>
          <!-- URS SDK 挂载容器 -->
          <div id="urs-container" />
          <!-- <div class="login-popup__types">
            <a href="javascript:;" @click.prevent="openCorpLogin">
              <img :src="corpLogoUrl" alt="Corp Login" />
              <span>corp 邮箱登录</span>
            </a>
          </div> -->
          <p class="login-popup__agreement" />
        </div>
      </div>

      <!-- <button @click="login">登录</button> -->
    </template>
    <template v-if="showBindPopup">
      <div class="app-login">
        <div class="login-popup" :style="{ minWidth: '576px', backgroundSize: '100%' }">
          <div class="bind-mask" />
          <div class="bind-popup">
            <div class="bind-popup__close" @click="closeBind" />
            <h2 class="bind-popup__title">绑定手机号</h2>
            <div id="urs-container" />
            <p class="bind-popup__agreement"></p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
import { AppURS } from './utils/app_urs.js'
// 如果你有 getPublicAsset、useBodyScrollable 等工具，也可以 import 进来
import logoUrl from './images/login/logo@2x.png'
import corpLogoUrl from './images/login/corp.png'
// import CorpLoginSection from './CorpLoginSection.vue'
import loginService from './server.js'

export default {
  name: 'AppLogin',
  data() {
    return {
      isLogin: false,  // 示例登录状态，按需替换为 Vuex state
      logoUrl,
      corpLogoUrl,
      corpLogin: true,
      showBindPopup: false,
      oldUser: false,
      bindData: null
    }
  },
  components: {
    // CorpLoginSection,

  },
  methods: {

    closeLogin() {
      console.log('closeLogin')
      this.$emit('close', {});
    },
    // 打开企业邮箱登录
    openCorpLogin() {
      this.corpLogin = false
      console.log('打开 Corp 邮箱登录')
    },

    // 登录成功回调
    async login(data) {
      console.log('login -> ', data)
      // 1. 构造参数
      let loginParams = {}
      if (data.indexOf('@') > -1) {
        loginParams.inputMail = data
      } else {
        loginParams = {}
      }

      try {
        // 2. 等待登录接口返回
        const res = await loginService.login(loginParams)
        console.log('登录成功')
        console.log('res -> ', res)

        // 3. 登录之后先关闭登录框
        // this.$emit('close', {})

        // 4. 标记老用户登录
        this.oldUser = !!res.oldUserExists

        // 5. 旧用户存在或者未绑定时，需要打开URS手机号绑定登录
        // 这里主要是之前使用URS邮箱登录的，后来修改成需要手机号登录的
        // 所以旧用户，或者没有手机号绑定登录来的，需要再通过URS进行手机号绑定登录
        if (res.object.oldUserExists || !res.object.registered) {
          this.showBindPopup = true
          this.bindData = {
            data: loginParams,
            isCorp: false,
          }

          // 初始化绑定SDK
          await AppURS({
            element: 'urs-container',
            type: 'bind',
            callback: this.invokeBind,
          })
        } else {
          // 6. 正常登录之后，这里就可以查询用户信息了，如上需要绑定手机号的话，绑定之后再进行查询吧
          const userInfo = await loginService.getUserInfo()
          this.$emit('success', {
            tokenBody: res,
            userInfo: userInfo
          })
        }

        // 7. 首次登陆时，开启注册表单
        if (res.firstLogin) {
          console.log('首次登录')
          // 这里可以设置注册类型，如果需要的话
        }
      } catch (error) {
        console.error('登录失败', error.message)
      }
    },

    // 绑定回调
    async invokeBind(payload) {
      try {
        let bindResult = null

        // 使用URS手机号重新绑定登录
        if (this.oldUser) {
          bindResult = await loginService.oldUserLogin()
          this.oldUser = false
        } else {
          // 参考目标系统，绑定前需要先调用登录接口获取新的认证状态
          try {
            await loginService.loginForBind()
            console.log('获取新的认证状态成功')
          } catch (error) {
            console.log('获取认证状态失败，继续尝试绑定:', error.message)
          }
          
          if (this.bindData && this.bindData.isCorp) {
            // 如果之前是使用corp邮箱登录的，那这里需要将corp邮箱和手机号绑定一下
            // 那之前corp登录时的信息被保存在了corpData中
            bindResult = await loginService.corpBind(this.bindData.data)
          } else {
            // 正常的URS手机号绑定
            // payload 是手机号，但绑定接口需要邮箱
            // 这里应该使用之前登录时的邮箱数据，而不是 payload
            const bindParams = this.bindData.data || {}
            console.log('绑定参数:', bindParams)
            console.log('URS回调的payload:', payload)
            console.log('this.bindData:', this.bindData)
            bindResult = await loginService.bind(bindParams)
            if (bindResult.firstLogin) {
              console.log('首次登录')
              // 这里可以设置注册类型，如果需要的话
            }
          }
        }

        // 绑定之后拉取一下用户信息
        const userInfo = await loginService.getUserInfo()

        // 关闭绑定弹窗
        this.showBindPopup = false
        this.bindData = null

        // 派发成功事件
        this.$emit('success', {
          tokenBody: bindResult,
          userInfo: userInfo
        })
      } catch (error) {
        console.error('绑定失败:', error.message)
      }
    },

    // 关闭绑定弹窗
    closeBind() {
      this.showBindPopup = false
      this.bindData = null
      this.oldUser = false
    }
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

<!-- <style src="./css/urs_login_css.css"></style> -->
