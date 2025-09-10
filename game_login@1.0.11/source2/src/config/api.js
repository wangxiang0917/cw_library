// API 配置文件
const API_CONFIG = {
  // 开发环境
  development: {
    baseURL: 'https://game.academy.163.com/academy/api'
  },
  // 测试环境
  test: {
    baseURL: 'https://test-game.academy.163.com/academy/api'
  },
  // 生产环境
  production: {
    baseURL: 'https://game.academy.163.com/academy/api'
  }
}

// 获取当前环境
const getCurrentEnv = () => {
  return process.env.NODE_ENV || 'development'
}

// 获取 API 配置
export const getApiConfig = () => {
  const env = getCurrentEnv()
  return API_CONFIG[env] || API_CONFIG.development
}

// 获取基础 URL
export const getBaseURL = () => {
  // 优先使用环境变量
  if (process.env.VUE_APP_API_BASE_URL) {
    return process.env.VUE_APP_API_BASE_URL
  }
  
  // 否则使用配置文件中的默认值
  return getApiConfig().baseURL
}

export default {
  getApiConfig,
  getBaseURL
} 