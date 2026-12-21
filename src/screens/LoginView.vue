<template>
    <section class="login-view">
        <div class="login-card">
            <h1 class="logo">
                <span v-if="isDemo" class="demo-logo1">甜點製作工具</span>
                <img v-else alt="logo" :src="logo">
            </h1>
            <p>請先登入</p>
            <p v-if="isDemo" class="demo-note">
                此為展示帳號，可直接登入體驗
            </p>

            <form @submit.prevent="login">
                <div class="form-group">
                    <label>Email</label>

                    <input v-model="email" type="email" autocomplete="email" required />
                </div>

                <div class="form-group">
                    <label>密碼</label>

                    <input v-model="password" type="password" autocomplete="current-password" required />
                </div>

                <p v-if="errorMessage" class="error-message">
                    {{ errorMessage }}
                </p>

                <button type="submit" :disabled="isLoading">
                    {{ isLoading ? '登入中...' : '登入' }}
                </button>
            </form>
        </div>
    </section>
</template>

<script setup>
import logo from '@/assets/images/logo_b.png'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '@/lib/firebaseClient.js'
import { signInWithEmailAndPassword } from 'firebase/auth'

const router = useRouter()

const isDemo = import.meta.env.VITE_APP_MODE === 'demo'
const email = ref(
    isDemo ? import.meta.env.VITE_DEMO_EMAIL : ''
)

const password = ref(
    isDemo ? import.meta.env.VITE_DEMO_PASSWORD : ''
)
const isLoading = ref(false)
const errorMessage = ref('')

async function login() {
    errorMessage.value = ''
    isLoading.value = true

    try {
        await signInWithEmailAndPassword(
            auth,
            email.value.trim(),
            password.value
        )

        await router.push('/today')
    } catch (error) {
        console.error('登入失敗：', error)
        errorMessage.value = '登入失敗，請確認帳密或稍後再試'
    } finally {
        isLoading.value = false
    }
}
</script>

<style scoped></style>