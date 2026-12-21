<!-- 今日製作 -->
<template>
    <section class="today-view">
        <header class="today-header">
            <h1 class="logo">
                <span v-if="isDemo" class="demo-logo">甜點製作工具</span>
                <img v-else alt="logo" :src="logo">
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
import { ref, computed, onMounted } from 'vue'
import { recipes, loadRecipes } from '@/data/recipes.js'
import { useRouter, useRoute } from 'vue-router'
import FlavorItem from '../components/FlavorItem.vue'
import defaultFlavorImage from '@/assets/images/default-flavor.png'

const router = useRouter()
const route = useRoute()
const isDemo = import.meta.env.VITE_APP_MODE === 'demo'

const flavors = ref([])
function getInitialFlavors() {
    const saved = JSON.parse(
        sessionStorage.getItem('todayProduction')
    ) || []

    return recipes.value.map(recipe => {
        const savedFlavor = saved.find(
            item => item.id === recipe.id
        )

        return {
            id: recipe.id,
            name: recipe.name,
            src: recipe.image || defaultFlavorImage,

            sixInch:
                route.query.edit === '1'
                    ? savedFlavor?.sixInch || 0
                    : 0,

            fourInch:
                route.query.edit === '1'
                    ? savedFlavor?.fourInch || 0
                    : 0
        }
    })
}

onMounted(async () => {
    await loadRecipes()

    flavors.value = getInitialFlavors()
})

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

    // 每次重新計算今日配方，都視為新的製作批次
    sessionStorage.setItem(
        'productionId',
        crypto.randomUUID()
    )

    router.push('/result')
}

// function calculateRecipe() {
//     const selected = flavors.value.filter(flavor => {
//         return flavor.sixInch > 0 || flavor.fourInch > 0
//     })

//     sessionStorage.setItem(
//         'todayProduction',
//         JSON.stringify(selected)
//     )

//     router.push('/result')
// }
</script>



<style scoped></style>