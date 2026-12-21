<template>
    <section class="result-details-view">

        <header class="result-header">
            <button class="back-btn" @click="router.back()">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>製作詳細</h1>
        </header>

        <!-- 基底摘要 -->
        <div class="group-card group-details">
            <div class="group-card-main">
                <div>
                    <div class="group-title">
                        <strong>
                            {{ baseGroup.baseName }}
                        </strong>

                        <span class="flavor-count">
                            {{ baseGroup.flavors.length }} 個口味
                        </span>
                    </div>
                    <div class="flavor-detail-list">
                        <div v-for="flavor in baseGroup.flavors" :key="flavor.id" class="flavor-detail-row">
                            <span class="flavor-name fz-16">
                                {{ flavor.name }}
                            </span>
                            <span class="flavor-size">
                                <span v-if="flavor.sixInch > 0">
                                    六吋 ×
                                    <strong>{{ flavor.sixInch }}</strong>
                                </span>

                                <span v-if="flavor.fourInch > 0">
                                    四吋 ×
                                    <strong>{{ flavor.fourInch }}</strong>
                                </span>
                            </span>
                        </div>
                    </div>
                </div>
                <div class="group-total">
                    共
                    <strong>{{ baseGroup.total }}</strong>
                    顆
                </div>
            </div>

        </div>

        <!-- 材料總量 -->
        <div class="details-block">
            <div class="common-title">
                <h2>共同材料總量</h2>
                <span>這些材料一起製作</span>
            </div>
            <div class="ingredient-table">

                <div class="ingredient-table-head">
                    <span>材料</span>
                    <span>總量（g）</span>
                </div>

                <div v-for="ingredient in calculatedIngredients" :key="ingredient.name" class="ingredient-table-row">
                    <span>
                        {{ ingredient.name }}
                    </span>

                    <span>
                        {{ ingredient.totalWeight.toFixed(1) }}
                    </span>
                </div>
            </div>
        </div>
        <!-- 總基底重量 -->
        <div class="base-weight">
            <span>總基底重量</span>
            <strong>
                {{ totalBaseWeight.toFixed(1) }} g
            </strong>
        </div>
        <!-- 分裝 / 後加材料 -->
        <div class="details-block">

            <div class="common-title">
                <h2>分裝 / 後加材料</h2>
                <span>先分基底再加各材料</span>
            </div>

            <div class="list">
                <div v-for="item in portionDetails" :key="item.id" class="portion-card">

                    <!-- 口味名稱 -->
                    <div class="portion-title">
                        <h3>{{ item.name }}</h3>

                        <!-- <span>
                共 {{ item.totalCakes }} 顆
            </span> -->
                    </div>


                    <!-- ① 分裝基底 -->
                    <div class="portion-step1">
                        <div class="step-title">
                            <span>① 取基底：</span>
                            <strong class="step-weight">
                                <span>{{ item.baseWeight.toFixed(1) }}</span> g
                            </strong>
                        </div>
                    </div>


                    <!-- ② 後加 -->
                    <div class="portion-step2">
                        <div class="step2-title">
                            ② 後加：
                        </div>
                        <div v-if="item.addons.length > 0" class="addon-result">
                            <div v-for="addon in item.addons" :key="addon.name" class="addon-result-row">
                                <span>
                                    {{ addon.name }}
                                </span>
                                <strong>
                                    <span>{{ addon.total.toFixed(1) }}</span> g
                                </strong>
                            </div>

                        </div>
                        <div v-else class="no-addon">
                            無
                        </div>

                    </div>
                    <!-- 混合後總重量 
                        <div class="mixed-total">
                            <span>
                                混合後總重量
                            </span>
                            <strong>
                                {{ item.finalWeight.toFixed(1) }} g
                            </strong>
                        </div>-->
                    <!-- ③ 入模 -->
                    <div class="portion-step3 mold-section">

                        <div class="step-title">
                            ③ 入模：
                        </div>
                        <div class="mold">
                            <div v-if="item.sixInch > 0" class="mold-row">
                                <span>六吋</span>
                                <span>
                                    ｘ{{ item.sixInch }}
                                </span>
                                <strong>
                                    <span>{{ item.sixFinalWeight.toFixed(1) }}</span> g / 顆
                                </strong>
                            </div>
                            <div v-if="item.fourInch > 0" class="mold-row">
                                <span>四吋</span>
                                <span>
                                    ｘ{{ item.fourInch }}
                                </span>
                                <strong>
                                    <span>{{ item.fourFinalWeight.toFixed(1) }}</span> g / 顆
                                </strong>
                            </div>
                        </div>
                    </div>

                    <!-- ④ 其他材料 / 層次 -->
                    <div v-if="item.layers.length > 0" class="portion-step4 layer-result">
                        <div class="step-title">
                            ④ 其他材料：
                        </div>

                        <div v-for="layer in item.layers" :key="`${layer.name}-${layer.stage}`"
                            class="layer-result-row">
                            <div class="layer">
                                <span class="layer-stage">
                                    {{ getStageName(layer.stage) }}
                                </span>

                                <span>
                                    {{ layer.name }}
                                </span>
                                <strong>
                                    <span>{{ layer.total.toFixed(1) }} </span>g
                                </strong>
                            </div>


                        </div>
                    </div>

                </div>
            </div>


        </div>


    </section>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { recipes, bases, loadRecipes, loadBases } from '@/data/recipes.js'

const router = useRouter()
onMounted(async () => {
    await Promise.all([
        loadRecipes(),
        loadBases()
    ])
})

const baseGroup = JSON.parse(
    sessionStorage.getItem('selectedBaseGroup')
) || {
    baseId: '',
    baseName: '',
    flavors: [],
    total: 0
}


// 找這個基底的完整資料
const base = computed(() => {
    return bases.value.find(
        item => item.id === baseGroup.baseId
    )
})


// 算今天這個基底需要多少重量
const totalBaseWeight = computed(() => {

    return baseGroup.flavors.reduce(
        (sum, flavor) => {

            const recipe = recipes.value.find(
                item => item.id === flavor.id
            )

            if (!recipe) return sum

            const sixWeight =
                recipe.sizes.sixInch * flavor.sixInch

            const fourWeight =
                recipe.sizes.fourInch * flavor.fourInch

            return sum + sixWeight + fourWeight
        },
        0
    )
})


// 原始基底配方總重量
const originalBaseWeight = computed(() => {

    if (!base.value) return 0

    return base.value.ingredients.reduce(
        (sum, ingredient) => {
            return sum + Number(ingredient.weight || 0)
        },
        0
    )
})


// 放大倍率
const multiplier = computed(() => {

    if (originalBaseWeight.value === 0) {
        return 0
    }

    return (
        totalBaseWeight.value /
        originalBaseWeight.value
    )
})

// 算每個材料今天要多少
const calculatedIngredients = computed(() => {

    if (!base.value) return []

    return base.value.ingredients.map(
        ingredient => ({
            name: ingredient.name,

            totalWeight:
                ingredient.weight *
                multiplier.value
        })
    )
})

const portionDetails = computed(() => {

    return baseGroup.flavors
        .map(flavor => {

            const recipe = recipes.value.find(
                item => item.id === flavor.id
            )

            if (!recipe) return null

            // 這個口味總共幾顆
            const totalCakes =
                flavor.sixInch +
                flavor.fourInch

            // ① 分裝基底
            const baseWeight =
                recipe.sizes.sixInch * flavor.sixInch +
                recipe.sizes.fourInch * flavor.fourInch

            // ② 後加材料
            const addons = recipe.addons.map(addon => {

                const sixTotal =
                    Number(addon.sixInch || 0) *
                    flavor.sixInch

                const fourTotal =
                    Number(addon.fourInch || 0) *
                    flavor.fourInch

                return {
                    name: addon.name,
                    total: sixTotal + fourTotal
                }
            })
            //其他材料
            const layers = recipe.layers.map(layer => {

                const sixTotal =
                    Number(layer.sixInch || 0) *
                    flavor.sixInch

                const fourTotal =
                    Number(layer.fourInch || 0) *
                    flavor.fourInch

                return {
                    name: layer.name,
                    stage: layer.stage,
                    total: sixTotal + fourTotal
                }
            })

            // 所有後加材料總重量
            const addonTotal = addons.reduce(
                (sum, addon) => {
                    return sum + addon.total
                },
                0
            )

            // 分裝基底 + 所有後加材料
            const finalWeight =
                baseWeight + addonTotal

            // ③ 每顆入模重量
            // 單顆六吋的後加材料重量
            const sixAddonWeight =
                recipe.addons.reduce(
                    (sum, addon) => {
                        return sum +
                            Number(addon.sixInch || 0)
                    },
                    0
                )

            // 單顆四吋的後加材料重量
            const fourAddonWeight =
                recipe.addons.reduce(
                    (sum, addon) => {
                        return sum +
                            Number(addon.fourInch || 0)
                    },
                    0
                )

            // 六吋最後每顆入模重量
            const sixFinalWeight =
                Number(recipe.sizes.sixInch || 0) +
                sixAddonWeight

            // 四吋最後每顆入模重量
            const fourFinalWeight =
                Number(recipe.sizes.fourInch || 0) +
                fourAddonWeight

            return {
                id: flavor.id,
                name: flavor.name,
                totalCakes,
                sixInch: flavor.sixInch,
                fourInch: flavor.fourInch,
                baseWeight,
                addons,
                addonTotal,
                finalWeight,
                sixFinalWeight,
                fourFinalWeight,
                layers
            }
        })
        .filter(Boolean)
})
function getStageName(stage) {
    const stageNames = {
        beforeBake: '烘烤前',
        afterBake: '烘烤後',
        filling: '夾層',
        decoration: '裝飾'
    }

    return stageNames[stage] || ''
}
</script>