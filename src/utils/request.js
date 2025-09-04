import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import config from './config'

// 创建axios实例
const service = axios.create({
  baseURL: config.baseURL, // 基础URL
  timeout: config.timeout, // 请求超时时间
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 在发送请求之前做些什么
    
    // 添加token到请求头
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    
    // 添加时间戳防止缓存
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      }
    }
    
    console.log('请求配置:', config)
    return config
  },
  error => {
    // 对请求错误做些什么
    console.warn('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    // 对响应数据做点什么
    const res = response.data
    
    console.log('响应数据:', res)
    
    // 检查是否为文件流响应
    const contentType = response.headers['content-type'] || ''
    const isFileStream = contentType.includes('application/vnd.openxmlformats-officedocument') || 
                        contentType.includes('application/octet-stream') ||
                        contentType.includes('application/pdf') ||
                        contentType.includes('text/csv') ||
                        response.headers['content-disposition']
    
    // 如果返回的状态码为200，说明接口请求成功，可以正常拿到数据
    if (response.status === 200) {
      // 如果是文件流响应，直接返回整个response对象，不进行业务状态码验证
      if (isFileStream) {
        console.log('检测到文件流响应，跳过业务状态码验证')
        return response
      }
      
      // 如果业务状态码也是成功，则返回数据
      if (res.code === 1 || res.success === true) {
        return res
      } else {
        // 业务状态码不是成功，显示错误信息
        // ElMessage.error(res.message || res.msg || '请求失败')
        return Promise.reject(new Error(res.message || res.msg || '请求失败'))
      }
    } else {
      // 状态码不是200，显示错误信息
      ElMessage.error('网络错误')
      return Promise.reject(new Error('网络错误'))
    }
  },
  error => {
    // 对响应错误做点什么
    console.warn('响应错误:', error)
    
    if (error.response) {
      // 服务器返回了错误状态码
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // 未授权，清除token并跳转到登录页
          ElMessageBox.confirm(
            '登录状态已过期，请重新登录',
            '系统提示',
            {
              confirmButtonText: '重新登录',
              cancelButtonText: '取消',
              type: 'warning'
            }
          ).then(() => {
            localStorage.removeItem('token')
            window.location.href = '/login'
          })
          break
        case 403:
          ElMessage.error('没有权限访问该资源')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error(data.message || data.msg || `请求失败: ${status}`)
      }
    } else if (error.request) {
      // 请求已发出但没有收到响应
      ElMessage.error('网络连接失败，请检查网络设置')
    } else {
      // 请求配置出错
      ElMessage.error('请求配置错误')
    }
    
    return Promise.reject(error)
  }
)

// 封装GET请求
export function get(url, params, config = {}) {
  return service.get(url, { params, ...config })
}

// 封装POST请求
export function post(url, data, config = {}) {
  return service.post(url, data, config)
}

// 封装PUT请求
export function put(url, data, config = {}) {
  return service.put(url, data, config)
}

// 封装DELETE请求
export function del(url, params, config = {}) {
  return service.delete(url, { params, ...config })
}

// 导出axios实例
export default service 