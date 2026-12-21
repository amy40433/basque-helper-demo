<template>
    <section class="today-view">
        <header class="today-header">
            <h1 class="logo">
                <img alt="logo" :src="logo">
            </h1>
            <!-- <p>今天要做什麼？</p> -->
        </header>

        <div class="flavor-list">
            <FlavorItem v-for="flavor in flavors" :key="flavor.id" :name="flavor.name" :src="flavor.src"
                v-model:sixInch="flavor.sixInch" v-model:fourInch="flavor.fourInch" />
            <div class="summary">
                <div class="summary-row">
                    <span>六吋</span>
                    <strong>{{ totalSix }}</strong>
                    <span>顆</span>
                </div>

                <div class="summary-row">
                    <span>四吋</span>
                    <strong>{{ totalFour }}</strong>
                    <span>顆</span>
                </div>
            </div>
        </div>

        <div class="today-summary">

            <div class="summary-total">
                <span>今日共</span>
                <strong>{{ total }} </strong>
                <span>顆</span>
            </div>

            <button class="calculate-button" :disabled="total === 0" @click="calculateRecipe">
                <span>計算今日配方</span>
                <i class="fa fa-arrow-circle-right" aria-hidden="true"></i>
            </button>
        </div>
    </section>
</template>

<script setup>
import logo from '@/assets/images/logo.png'
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import FlavorItem from '../components/FlavorItem.vue'
import { defaultFlavors } from '../data/defaultFlavors.js'

const router = useRouter()
const route = useRoute()

function getInitialFlavors() {
    if (route.query.edit !== '1') {
        return defaultFlavors.map(flavor => ({
            ...flavor
        }))
    }

    const saved = JSON.parse(
        sessionStorage.getItem('todayProduction')
    )

    if (!saved) {
        return defaultFlavors.map(flavor => ({
            ...flavor
        }))
    }

    return defaultFlavors.map(flavor => {
        const savedFlavor = saved.find(
            item => item.id === flavor.id
        )

        if (!savedFlavor) {
            return {
                ...flavor
            }
        }

        return {
            ...flavor,
            sixInch: savedFlavor.sixInch,
            fourInch: savedFlavor.fourInch
        }
    })
}

const flavors = ref(getInitialFlavors())

const totalSix = computed(() => {
    return flavors.value.reduce((sum, flavor) => {
        return sum + flavor.sixInch
    }, 0)
})

const totalFour = computed(() => {
    return flavors.value.reduce((sum, flavor) => {
        return sum + flavor.fourInch
    }, 0)
})

const total = computed(() => {
    return totalSix.value + totalFour.value
})

function calculateRecipe() {
    const selected = flavors.value.filter(flavor => {
        return flavor.sixInch > 0 || flavor.fourInch > 0
    })

    sessionStorage.setItem(
        'todayProduction',
        JSON.stringify(selected)
    )

    router.push('/result')
}
</script>



<style scoped></style>