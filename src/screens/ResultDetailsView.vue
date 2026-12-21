<!-- 製作結果詳細配方 -->
<template>
    <section class="result-details-view">

        <header class="result-header">
            <button class="back-btn" @click="router.back()">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>製作詳細配方</h1>
        </header>

        <!-- 基底摘要 -->
        <!-- <div class="stock-usage-test">

            <div v-for="item in stockUsage" :key="item.materialId">
                {{ item.name }}
                ／本次扣 {{ item.amount.toFixed(1) }} {{ item.baseUnit }}
                ／庫存 {{ item.currentStock }} {{ item.baseUnit }}
            </div>

        </div> -->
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
                        {{ formatWeight(ingredient.totalWeight) }}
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
                                    {{ layer.name }} 總共
                                </span>
                                <strong>
                                    <span>{{ layer.total.toFixed(1) }} </span>g
                                </strong>
                            </div>
                            <div class="mold">
                                <div v-if="item.sixInch > 0" class="mold-row">
                                    <span>六吋</span>
                                    <strong>
                                        <span>{{ layer.sixWeight.toFixed(1) }}</span> g / 顆
                                    </strong>
                                </div>
                                <div v-if="item.fourInch > 0" class="mold-row">
                                    <span>四吋</span>
                                    <strong>
                                        <span>{{ layer.fourWeight.toFixed(1) }}</span> g / 顆
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <button class="deduct-stock-btn" :disabled="isStockDeducted" @click="deductStock">
                    {{
                        isStockDeducted
                            ? '✓ 已扣庫存'
                            : '完成製作並扣庫存'
                    }}
                </button>
            </div>
        </div>

        <!-- 半成品製作 -->
        <div v-if="usedPreparedRecipes.length" class="details-block">
            <div class="common-title">
                <h2>半成品製作</h2>
                <span>依製作份數自動換算</span>
            </div>
            <div v-for="prepared in usedPreparedRecipes" :key="prepared.id" class="prepared-recipe-block">
                <div class="prepared-recipe-title">
                    <strong>
                        {{ prepared.name }}
                    </strong>
                    <div class="prepared-quantity">
                        <span>份數</span>
                        <input v-model.number="preparedQuantities[prepared.id]" type="number" min="1" step="1">
                    </div>
                </div>
                <div class="ingredient-table">
                    <div class="ingredient-table-head">
                        <span>材料</span>
                        <span>總量（g）</span>
                    </div>
                    <div v-for="ingredient in prepared.ingredients" :key="ingredient.materialId || ingredient.name"
                        class="ingredient-table-row">
                        <span>
                            {{ ingredient.name }}
                        </span>
                        <span>
                            {{
                                (
                                    Number(ingredient.weight || 0)
                                    *
                                    Number(preparedQuantities[prepared.id] || 1)
                                ).toFixed(1)
                            }}
                        </span>
                    </div>

                </div>
                <div class="base-weight">
                    <span>半成品總重量</span>
                    <strong>
                        {{
                            prepared.ingredients
                                .reduce(
                                    (sum, ingredient) =>
                                        sum +
                                        Number(ingredient.weight || 0),
                                    0
                                )
                            *
                            Number(
                                preparedQuantities[prepared.id] || 1
                            )
                                .toFixed(1)
                        }}
                        g
                    </strong>
                </div>
                <button class="deduct-stock-btn" :disabled="deductedPreparedIds.includes(prepared.id)"
                    @click="deductPreparedStock(prepared)">
                    {{
                        deductedPreparedIds.includes(prepared.id)
                            ? '✓ 已扣庫存'
                            : '完成製作並扣庫存'
                    }}
                </button>
            </div>
        </div>

    </section>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { recipes, bases, loadRecipes, preparedRecipes, loadBases, loadPreparedRecipes } from '@/data/recipes.js'
import { materials, loadMaterials } from '@/data/materials.js'
import { auth, db } from '@/lib/firebaseClient.js'
import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore'

const router = useRouter()
const preparedQuantities = ref({})
const isStockDeducted = ref(false)
const deductedPreparedIds = ref([])
onMounted(async () => {
    await Promise.all([
        loadRecipes(),
        loadBases(),
        loadPreparedRecipes(),
        loadMaterials()
    ])
    await checkDeductedStatus()
    await checkPreparedDeductedStatus()
})

function deductionRef(baseId) {
    const uid = auth.currentUser?.uid

    if (!uid) throw new Error('請先登入')
    if (!productionId || !baseId) {
        throw new Error('缺少製作紀錄 ID')
    }

    return doc(
        db,
        'demoUsers',
        uid,
        'production_base_records',
        `${productionId}__${baseId}`
    )
}

async function deductDemoStock(baseId, items) {
    const uid = auth.currentUser?.uid

    if (!uid) throw new Error('請先登入')

    const recordRef = deductionRef(baseId)
    const usage = new Map()

    // 合併重複材料
    for (const item of items) {
        const amount = Number(item.amount)

        if (!item.materialId || !Number.isFinite(amount) || amount < 0) {
            throw new Error('材料或扣除重量有誤')
        }

        if (amount === 0) continue

        usage.set(
            item.materialId,
            (usage.get(item.materialId) || 0) + amount
        )
    }

    if (!usage.size) throw new Error('沒有可扣除的材料')

    return runTransaction(db, async (transaction) => {
        const record = await transaction.get(recordRef)

        // 已經扣過就不再扣除
        if (record.exists()) return false

        const results = []

        for (const [materialId, amount] of usage) {
            const materialRef = doc(
                db, 'demoUsers', uid, 'materials', materialId
            )

            const snapshot = await transaction.get(materialRef)

            if (!snapshot.exists()) {
                throw new Error('找不到材料')
            }

            const material = snapshot.data()
            const stock = material.stock_amount

            if (typeof stock !== 'number' || !Number.isFinite(stock)) {
                throw new Error('材料庫存格式有誤')
            }

            if (stock < amount) {
                throw new Error(`「${material.name}」庫存不足`)
            }

            results.push({ materialRef, stock, amount })
        }

        // 扣除庫存
        for (const item of results) {
            transaction.update(item.materialRef, {
                stock_amount: item.stock - item.amount
            })
        }

        // 同時儲存製作紀錄
        transaction.set(recordRef, {
            production_id: productionId,
            base_id: baseId,
            items: Array.from(usage, ([materialId, amount]) => ({
                materialId,
                amount
            })),
            deducted_at: serverTimestamp()
        })

        return true
    })
}
async function deductStock() {
    if (isStockDeducted.value) return

    const missingMaterials = stockUsage.value.filter(
        item => !item.found
    )

    if (missingMaterials.length) {
        alert('有材料尚未連結材料庫')
        return
    }

    if (!confirm(`確定要完成「${baseGroup.baseName}」並扣除庫存嗎？`)) {
        return
    }

    try {
        const applied = await deductDemoStock(
            baseGroup.baseId,
            stockUsage.value
        )

        isStockDeducted.value = true
        await loadMaterials()

        alert(applied ? '已完成製作並扣除庫存' : '此筆製作已扣過庫存')
    } catch (error) {
        console.error(error)
        alert(error.message || '扣除庫存失敗')
    }
}

async function deductPreparedStock(prepared) {
    if (deductedPreparedIds.value.includes(prepared.id)) return

    const quantity = Number(preparedQuantities.value[prepared.id] ?? 1)

    if (!Number.isInteger(quantity) || quantity < 1) {
        alert('請輸入至少 1 份的整數數量')
        return
    }

    if (!confirm(`確定要完成「${prepared.name}」${quantity} 份並扣除庫存嗎？`)) {
        return
    }

    const items = prepared.ingredients.map(ingredient => ({
        materialId: ingredient.materialId,
        amount: Number(ingredient.weight || 0) * quantity
    }))

    try {
        const applied = await deductDemoStock(
            `prepared-${prepared.id}`,
            items
        )

        if (!deductedPreparedIds.value.includes(prepared.id)) {
            deductedPreparedIds.value.push(prepared.id)
        }

        await loadMaterials()

        alert(applied ? '半成品已完成並扣除庫存' : '此半成品已扣過庫存')
    } catch (error) {
        console.error(error)
        alert(error.message || '半成品扣庫存失敗')
    }
}

const baseGroup = JSON.parse(
    sessionStorage.getItem('selectedBaseGroup')
) || {
    baseId: '',
    baseName: '',
    flavors: [],
    total: 0
}

let productionId = sessionStorage.getItem('productionId')

if (!productionId) {
    productionId = crypto.randomUUID()

    sessionStorage.setItem(
        'productionId',
        productionId
    )
}
const stockUsage = computed(() => {
    if (!base.value) return []

    const usageMap = new Map()

    // 共用 function：
    // 同一個材料如果出現在基底、後加材料、其他材料
    // 會自動合併成同一筆
    function addUsage(materialId, name, amount) {
        if (!materialId) {
            if (Number(amount) > 0) {
                usageMap.set(`missing:${name}`, {
                    materialId: '',
                    name: name || '未命名材料',
                    amount: Number(amount),
                    found: false
                })
            }

            return
        }
        if (usageMap.has(materialId)) {
            usageMap.get(materialId).amount +=
                Number(amount || 0)
            return
        }
        usageMap.set(materialId, {
            materialId,
            name,
            amount: Number(amount || 0),
            currentStock: Number(material?.stockAmount || 0),
            baseUnit: material?.baseUnit || 'g',
            found: !!material
        })
    }
    // ① 基底材料
    const totalBaseWeight =
        portionDetails.value.reduce(
            (sum, item) =>
                sum + Number(item.baseWeight || 0),
            0
        )
    const baseIngredientTotal =
        base.value.ingredients.reduce(
            (sum, item) =>
                sum + Number(item.weight || 0),
            0
        )
    if (baseIngredientTotal > 0) {
        const baseMultiplier =
            totalBaseWeight /
            baseIngredientTotal
        base.value.ingredients.forEach(
            ingredient => {
                addUsage(
                    ingredient.materialId,
                    ingredient.name,

                    Number(
                        ingredient.weight || 0
                    ) * baseMultiplier
                )
            }
        )
    }
    // ② 每個口味的後加材料 + 其他材料
    baseGroup.flavors.forEach(flavor => {
        const recipe = recipes.value.find(
            item => item.id === flavor.id
        )
        if (!recipe) return
            // 後加材料
            ; (recipe.addons || []).forEach(addon => {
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
            // 其他材料 / 層次
            // 只扣直接材料
            // 半成品不在這裡扣
            ; (recipe.layers || [])
                .filter(
                    layer =>
                        layer.sourceType === 'material'
                )
                .forEach(layer => {
                    const amount =
                        Number(layer.sixInch || 0) *
                        Number(flavor.sixInch || 0)
                        +
                        Number(layer.fourInch || 0) *
                        Number(flavor.fourInch || 0)

                    addUsage(
                        layer.materialId,
                        layer.name,
                        amount
                    )
                })
    })


    return Array.from(
        usageMap.values()
    )
})

async function checkDeductedStatus() {
    if (!baseGroup.baseId) return

    try {
        const snapshot = await getDoc(
            deductionRef(baseGroup.baseId)
        )

        isStockDeducted.value = snapshot.exists()
    } catch (error) {
        console.error('讀取扣庫存狀態失敗：', error)
    }
}

async function checkPreparedDeductedStatus() {
    try {
        const checks = await Promise.all(
            usedPreparedRecipes.value.map(async prepared => {
                const snapshot = await getDoc(
                    deductionRef(`prepared-${prepared.id}`)
                )

                return snapshot.exists() ? prepared.id : null
            })
        )

        deductedPreparedIds.value = checks.filter(Boolean)
    } catch (error) {
        console.error('讀取半成品扣庫存狀態失敗：', error)
    }
}
// 找這個基底的完整資料
const base = computed(() => {
    return bases.value.find(
        item => item.id === baseGroup.baseId
    )
})

// 找出今天這個基底有用到哪些半成品
const usedPreparedRecipes = computed(() => {
    const result = []
    baseGroup.flavors.forEach(flavor => {
        // 找到這個口味的完整配方
        const recipe = recipes.value.find(
            item => item.id === flavor.id
        )
        if (!recipe) return
        // 找這個口味裡使用的半成品
        const preparedLayers = (recipe.layers || []).filter(
            layer =>
                layer.sourceType === 'prepared' &&
                layer.preparedId
        )
        preparedLayers.forEach(layer => {
            // 避免同一個半成品重複出現
            const alreadyAdded = result.some(
                item =>
                    item.id === layer.preparedId
            )
            if (alreadyAdded) return
            // 找半成品完整配方
            const prepared = preparedRecipes.value.find(
                item =>
                    item.id === layer.preparedId
            )
            if (!prepared) return
            if (
                preparedQuantities.value[prepared.id] === undefined
            ) {
                preparedQuantities.value[prepared.id] = 1
            }
            result.push({
                ...prepared
            })
        })
    })
    return result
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

                const sixWeight =
                    Number(layer.sixInch || 0)

                const fourWeight =
                    Number(layer.fourInch || 0)

                const sixTotal =
                    sixWeight * flavor.sixInch

                const fourTotal =
                    fourWeight * flavor.fourInch

                return {
                    name: layer.name,
                    stage: layer.stage,

                    sixWeight,
                    fourWeight,

                    sixTotal,
                    fourTotal,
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