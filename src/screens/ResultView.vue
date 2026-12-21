<!-- 製作結果 -->
<template>
    <section class="result-view">
        <header class="result-header">
            <h1>製作結果</h1>
        </header>
        <div class="today-card">
            <div class="today-card-header">
                <h2>今日製作</h2>
                <button class="edit-btn" @click="editToday">
                    <i class="fa fa-pencil" aria-hidden="true"></i>編輯
                </button>
            </div>
            <div class="amount-layout">
                <div class="today-list">
                    <div v-for="item in todayProduction" :key="item.id" class="today-item">
                        <div class="today-item-name">
                            {{ item.name }}
                        </div>
                        <div class="today-item-size">
                            <span v-if="item.sixInch > 0">
                                <span>六吋</span> × <strong>{{ item.sixInch }}</strong>
                            </span>

                            <span v-if="item.fourInch > 0">
                                <span>四吋</span> × <strong>{{ item.fourInch }}</strong>
                            </span>
                        </div>
                    </div>
                </div>
                <div class="amount-total">
                    <div>
                        <span>六吋</span>
                        <div>
                            <strong>{{ totalSix }}</strong>
                            <span> 顆</span>
                        </div>

                    </div>

                    <div>
                        <span>四吋</span>
                        <div>
                            <strong>{{ totalFour }}</strong>
                            <span> 顆</span>
                        </div>
                        <!-- <strong>{{ totalFour }}</strong>
                        <span>顆</span> -->
                    </div>
                    <div>
                        <span>共</span>
                        <div>
                            <strong>{{ total }}</strong>
                            <span> 顆</span>
                        </div>
                        <!-- <strong>{{ total }}</strong>
                        <span>顆</span> -->
                    </div>
                </div>
            </div>
        </div>
        <section class="group-section">
            <div class="section-title">
                <h2>製作分組</h2>
                <p>之後這裡會依基底自動分組</p>
            </div>
            <div v-for="group in groupedBases" :key="group.baseId" class="group-card" @click="openBase(group)">
                <div class="group-card-main">
                    <div>
                        <div class="group-title">
                            <strong>
                                {{ group.baseName }}
                            </strong>

                            <span class="flavor-count">
                                {{ group.flavors.length }} 個口味
                            </span>
                        </div>

                        <p class="group-flavors">
                            {{
                                group.flavors
                                    .map(flavor => flavor.name)
                                    .join('、')
                            }}
                        </p>
                    </div>
                    <div class="group-total">
                        共
                        <strong>{{ group.total }}</strong>
                        顆
                        <i class="fa fa-angle-right"></i>
                    </div>
                </div>
            </div>
        </section>
        <div v-if="prepMaterials.length > 0" class="details-block prep-summary">
            <div class="common-title">
                <h2>共同備料</h2>
                <span>先一起準備的材料</span>
            </div>

            <div class="ingredient-table">
                <div class="ingredient-table-head">
                    <span>材料</span>
                    <span>總量</span>
                </div>

                <div v-for="item in prepMaterials" :key="item.materialId" class="ingredient-table-row">
                    <span>
                        {{ item.name }}
                    </span>

                    <span>
                        {{ formatWeight(item.amount) }}
                        {{ item.baseUnit }}
                    </span>
                </div>
            </div>
        </div>
    </section>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { recipes, bases, loadRecipes, loadBases } from '@/data/recipes.js'
import { materials, loadMaterials } from '@/data/materials.js'

onMounted(async () => {
    await Promise.all([
        loadRecipes(),
        loadBases(),
        loadMaterials()
    ])
})

const router = useRouter()

const todayProduction = ref(
    JSON.parse(sessionStorage.getItem('todayProduction')) || []
)

const prepMaterials = computed(() => {
    const usageMap = new Map()

    const selectedFlavors =
        JSON.parse(
            sessionStorage.getItem('todayProduction')
        ) || []

    // 共用：把材料累加進共同備料
    function addUsage(materialId, name, amount) {
        const material = materials.value.find(
            item => item.id === materialId
        )

        // 只抓材料庫有勾「加入備料總表」的材料
        if (!material?.showInPrep) return

        if (amount <= 0) return

        if (usageMap.has(materialId)) {
            usageMap.get(materialId).amount += amount
        } else {
            usageMap.set(materialId, {
                materialId,
                name: name || material.name,
                amount,
                baseUnit: material.baseUnit || 'g'
            })
        }
    }

    selectedFlavors.forEach(flavor => {
        const recipe = recipes.value.find(
            item => item.id === flavor.id
        )

        if (!recipe) return

        // =========================
        // 1. 基底材料
        // =========================
        const base = bases.value.find(
            item => item.id === recipe.baseId
        )

        if (base) {
            const totalBaseWeight =
                Number(recipe.sizes?.sixInch || 0) *
                Number(flavor.sixInch || 0)
                +
                Number(recipe.sizes?.fourInch || 0) *
                Number(flavor.fourInch || 0)

            const originalBaseWeight =
                (base.ingredients || []).reduce(
                    (sum, ingredient) =>
                        sum +
                        Number(ingredient.weight || 0),
                    0
                )

            if (originalBaseWeight > 0) {
                const multiplier =
                    totalBaseWeight /
                    originalBaseWeight

                ;(base.ingredients || []).forEach(
                    ingredient => {
                        const amount =
                            Number(
                                ingredient.weight || 0
                            ) * multiplier

                        addUsage(
                            ingredient.materialId,
                            ingredient.name,
                            amount
                        )
                    }
                )
            }
        }

        // =========================
        // 2. 後加材料
        // =========================
        ;(recipe.addons || []).forEach(addon => {
            const amount =
                Number(addon.sixInch || 0) *
                Number(flavor.sixInch || 0)
                +
                Number(addon.fourInch || 0) *
                Number(flavor.fourInch || 0)

            addUsage(
                addon.materialId,
                addon.name,
                amount
            )
        })
    })

    return Array.from(
        usageMap.values()
    )
})
const groupedBases = computed(() => {
    const groups = {}

    todayProduction.value.forEach(todayItem => {
        const recipe = recipes.value.find(
            recipe => recipe.id === todayItem.id
        )

        if (!recipe) return

        const base = bases.value.find(
            base => base.id === recipe.baseId
        )

        if (!base) return


        // 如果這個基底還沒建立群組
        if (!groups[base.id]) {
            groups[base.id] = {
                baseId: base.id,
                baseName: base.name,
                flavors: [],
                total: 0
            }
        }

        // 今天這個口味的總顆數
        const itemTotal =
            todayItem.sixInch +
            todayItem.fourInch

        groups[base.id].flavors.push({
            id: todayItem.id,
            name: todayItem.name,
            sixInch: todayItem.sixInch,
            fourInch: todayItem.fourInch,
            total: itemTotal
        })
        groups[base.id].total += itemTotal
    })
    return Object.values(groups)
})

const totalSix = computed(() => {
    return todayProduction.value.reduce((sum, item) => {
        return sum + item.sixInch
    }, 0)
})

const totalFour = computed(() => {
    return todayProduction.value.reduce((sum, item) => {
        return sum + item.fourInch
    }, 0)
})

const total = computed(() => {
    return totalSix.value + totalFour.value
})

// function backToToday() {
//     router.push('/today')
// }

function editToday() {
    router.push({
        path: '/today',
        query: {
            edit: '1'
        }
    })
}
function openBase(group) {
    sessionStorage.setItem(
        'selectedBaseGroup',
        JSON.stringify(group)
    )

    router.push(`/result/base/${group.baseId}`)
}
function formatWeight(weight) {
    const value = Number(weight || 0)
    if (value < 20) {
        return value.toFixed(1)
    }
    if (value < 50) {
        return (Math.round(value * 2) / 2).toFixed(1)
    }
    return Math.round(value)
}
</script>
<style scoped></style>