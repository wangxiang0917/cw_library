import axios from 'axios'
import md5 from 'md5'
import forge from 'node-forge'
import { getUid } from './utils/uid.js'
import { storage } from './utils/storage.js'

// 配置axios基础设置
// const API_BASE_URL = process.env.VUE_APP_API_BASE_URL || '/api'

// 创建axios实例
const http = axios.create({
    baseURL: '/api/academy',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': '*/*',
    }
})

// 请求拦截器 - 添加鉴权信息
http.interceptors.request.use(
    async (config) => {
        // 添加用户指纹
        const uid = storage.get('NeteaseGADataUid') || await getUid()
        if (uid) {
            config.headers['NeteaseGADataUid'] = uid
        }

        // 添加CSRF Token（修改类请求需要）
        if (['post', 'put', 'patch', 'delete'].includes(config.method.toLowerCase())) {
            const csrfToken = storage.get('NeteaseGACSRFToken')
            if (csrfToken) {
                config.headers['NeteaseGACSRFToken'] = csrfToken
                console.log('请求添加CSRF Token:', csrfToken, 'URL:', config.url)
            } else {
                console.warn('请求缺少CSRF Token:', config.url)
            }
        }

        // 添加访客Token
        config.headers['neteasegavisitortoken'] = 'null'

        // 添加其他必要的头部
        config.headers['Origin'] = 'https://testapp.game.academy.163.com'
        config.headers['Priority'] = 'u=1, i'

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// 自定义错误类
class NxiosError extends Error {
    constructor(code = '', ...params) {
        super(...params)
        this.name = 'NxiosError'
        this.code = code
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, NxiosError)
        }
    }

    static create(...params) {
        return new NxiosError(...params)
    }
}

// 响应拦截器 - 统一处理响应
http.interceptors.response.use(
    (response) => {
        const { data } = response

        // 处理CSRF Token - 参考目标系统的获取方式
        const csrfToken = response.headers['NeteaseGACSRFToken']
        if (csrfToken) {
            storage.set('NeteaseGACSRFToken', csrfToken)
            console.log('响应获取到新的CSRF Token:', csrfToken)
        }

        // 统一响应格式处理
        if (data.status === 1) {
            // 成功响应，参考目标系统的数据解构逻辑
            let result = data.data || data
            
            // 处理嵌套的 object 和 array 字段
            if (result && typeof result.object !== 'undefined') {
                result = result.object
            }
            if (result && typeof result.array !== 'undefined') {
                result = result.array
            }
            
            return result
        } else {
            // 业务错误 - 使用自定义错误类
            throw NxiosError.create(data.status, data.message || '请求失败')
        }
    },
    (error) => {
        // 处理HTTP错误
        if (error.response) {
            const { status, data } = error.response

            // 401未授权，跳转登录
            if (status === 401) {
                // 可以在这里触发登录弹窗或跳转登录页
                console.log('需要登录')
            }

            const errorMsg = data?.message || `请求失败: ${status}`
            throw NxiosError.create(status, errorMsg)
        }

        return Promise.reject(error)
    }
)

// 加密用户账号信息（用于Corp登录）
function encryptUserAccount(data) {
    const psw = md5(data.password)
    const timestamp = new Date().getTime()
    const time = parseInt(timestamp / 1000 / 60)
    const sign = Math.random().toString(36).substr(2).slice(2, 10)
    const name = data.name.split('@')
    const result = `${name[0]},${sign}${psw},,${time}`

    // RSA公钥加密
    const pubKey = forge.pki.publicKeyFromPem(`-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC4bXX9q4xs4meOjpkyesqWjdP+
oRwtY7CBsU2MBHA5VsDksYjwlpCbRHpdrvOcfOlaX8foOhL94W6+iLtkGDmX2mA7
v6dC0NfEaRlpq7KfpSTgJo8u/2Sd/faczs3q+dzW1ptnWSHImSq6hUbo1gsl5bZi
Atatpxum7reF1Zi30wIDAQAB
-----END PUBLIC KEY-----`)

    const encryptedData = pubKey.encrypt(result, 'RSAES-PKCS1-V1_5')
    const secret = forge.util.encode64(encryptedData)
    return secret
}

// 登录服务类
class LoginService {
    /**
     * URS登录（网易统一登录系统）
     * @param {Object} data - 登录数据
     * @param {string} data.inputMail - 邮箱地址（可选）
     * @returns {Promise<Object>} 登录结果
     */
    async login(data = {}) {
        try {
            // 将数据转换为表单格式
            const formData = new URLSearchParams()
            Object.keys(data).forEach(key => {
                formData.append(key, data[key])
            })
            
            const response = await http.post('/user/web_login', formData)
            return response
        } catch (error) {
            console.error('URS登录失败:', error)
            throw error
        }
    }

    /**
     * URS登录（无参数版本，用于绑定流程）
     * @returns {Promise<Object>} 登录结果
     */
    async loginWithoutParams() {
        try {
            const response = await http.post('/user/web_login', '')
            return response
        } catch (error) {
            console.error('URS登录失败:', error)
            throw error
        }
    }

    /**
     * URS登录（用于绑定流程，参考目标系统）
     * @returns {Promise<Object>} 登录结果
     */
    async loginForBind() {
        try {
            // 参考目标系统，绑定前需要先调用登录接口获取新的认证状态
            const response = await http.post('/user/web_login', '')
            return response
        } catch (error) {
            console.error('绑定前登录失败:', error)
            throw error
        }
    }

    /**
     * Corp邮箱登录
     * @param {Object} account - 账号信息
     * @param {string} account.name - 企业邮箱
     * @param {string} account.password - 密码
     * @returns {Promise<Object>} 登录结果
     */
    async corpLogin(account) {
        try {
            const secret = encryptUserAccount(account)
            const response = await http.post('/user/corp_login', { secret })
            return response
        } catch (error) {
            console.error('Corp登录失败:', error)
            throw error
        }
    }

    /**
     * 获取用户信息
     * @returns {Promise<Object>} 用户信息
     */
    async getUserInfo() {
        try {
            const timestamp = Date.now()
            const response = await http.get(`/user/user/0?t=${timestamp}`)
            return response
        } catch (error) {
            console.error('获取用户信息失败:', error)
            throw error
        }
    }

    /**
     * 手机号绑定
     * @param {Object} data - 绑定数据
     * @returns {Promise<Object>} 绑定结果
     */
    async bind(data) {
        try {
            // 将数据转换为表单格式
            const formData = new URLSearchParams()
            Object.keys(data).forEach(key => {
                formData.append(key, data[key])
            })
            
            // 调试信息：检查当前的CSRF Token
            const currentCsrfToken = storage.get('NeteaseGACSRFToken')
            console.log('绑定前CSRF Token:', currentCsrfToken)
            console.log('绑定数据:', data)
            console.log('绑定请求URL:', '/user/web_bind')
            console.log('绑定请求方法:', 'POST')
            console.log('绑定数据格式:', typeof data)
            console.log('绑定数据键值:', Object.keys(data))
            console.log('绑定数据内容:', JSON.stringify(data))
            
            const response = await http.post('/user/web_bind', formData)
            return response
        } catch (error) {
            console.error('手机号绑定失败:', error)
            throw error
        }
    }

    /**
     * Corp邮箱绑定
     * @param {Object} account - 账号信息
     * @returns {Promise<Object>} 绑定结果
     */
    async corpBind(account) {
        try {
            const secret = encryptUserAccount(account)
            const response = await http.post('/user/corp_bind', { secret })
            return response
        } catch (error) {
            console.error('Corp绑定失败:', error)
            throw error
        }
    }

    /**
     * 老用户登录
     * @returns {Promise<Object>} 登录结果
     */
    async oldUserLogin() {
        try {
            const response = await http.post('/user/old_user_login', '')
            return response
        } catch (error) {
            console.error('老用户登录失败:', error)
            throw error
        }
    }

    /**
     * 退出登录
     * @returns {Promise<Object>} 退出结果
     */
    async logout() {
        try {
            const response = await http.delete('/user/logout')
            // 清除本地存储的登录信息
            storage.remove('NeteaseGACSRFToken')
            storage.remove('NeteaseGADataUid')
            return response
        } catch (error) {
            console.error('退出登录失败:', error)
            throw error
        }
    }
}

// 创建服务实例
const loginService = new LoginService()

export default loginService 