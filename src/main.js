import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const isDemo = import.meta.env.VITE_APP_MODE === 'demo'

document.title = isDemo
    ? '甜點製作與配方管理demo'
    : '꒰ 偷吃甜點 ꒱製作與配方管理'

document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
        'content',
        isDemo
            ? '甜點製作與配方管理demo'
            : '偷吃甜點 製作與配方管理'
    )

document
    .querySelector('link[rel="icon"]')
    ?.setAttribute(
        'href',
        isDemo
            ? 'data:,'
            : '/ico.png'
    )


const app = createApp(App)
app.use(router)
app.mount('#app')
