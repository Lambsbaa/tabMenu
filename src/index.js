import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'

// 导入Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 配置axios默认值
// axios.defaults.baseURL = 'https://xxx.com'  // 后端服务地址
// axios.defaults.timeout = 30000  // 超时时间
// axios.defaults.withCredentials = true  // 允许跨域携带cookie

// 创建Vue应用实例
const app = createApp(App)

// 使用Element Plus
app.use(ElementPlus, {
  locale: zhCn,
})

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 使用路由
app.use(router)

// 挂载应用
app.mount('#app')