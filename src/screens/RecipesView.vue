<!-- 配方管理 -->
<template>
    <section class="recipes-view">
        <header class="recipes-header">
            <h1>配方管理</h1>
        </header>

        <div class="tab-switch">
            <button :class="{ active: activeTab === 'recipes' }" @click="activeTab = 'recipes'">
                口味
            </button>

            <button :class="{ active: activeTab === 'bases' }" @click="activeTab = 'bases'">
                基底
            </button>
            <button :class="{ active: activeTab === 'prepared' }" @click="activeTab = 'prepared'">
                半成品
            </button>
        </div>

        <button class="add-btn" @click="addNew">
            ＋ {{ currentAddText }}
        </button>

        <!-- 口味 -->
        <draggable v-if="activeTab === 'recipes'" v-model="recipes" item-key="id" class="list" :animation="200"
            :delay="300" :delay-on-touch-only="true" @end="saveRecipeOrder">
            <template #item="{ element: recipe }">

                <article class="card">
                    <div class="card-main">
                        <div>
                            <div class="base-title">
                                <h2>{{ recipe.name }}</h2>

                                <div class="base-tag">
                                    {{ getBaseName(recipe.baseId) }}
                                </div>
                            </div>

                            <div class="recipe-info">
                                <span>基底量：</span>

                                <div>
                                    <span>六吋</span>
                                    <strong>{{ recipe.sizes.sixInch }} g</strong>
                                </div>

                                <div>
                                    <span>四吋</span>
                                    <strong>{{ recipe.sizes.fourInch }} g</strong>
                                </div>
                            </div>
                        </div>

                        <div class="card-menu">
                            <button class="more-btn" @click.stop="toggleMenu(recipe.id)">
                                ⋯
                            </button>

                            <div v-if="openRecipeMenuId === recipe.id" class="menu-popup" @click.stop>
                                <button @click.stop="editRecipe(recipe)">
                                    編輯
                                </button>

                                <button class="delete-btn" @click.stop="deleteRecipe(recipe.id)">
                                    刪除
                                </button>
                            </div>
                        </div>
                    </div>
                </article>

            </template>
        </draggable>

        <!-- 基底 -->
        <draggable v-else-if="activeTab === 'bases'" v-model="bases" item-key="id" class="list" :animation="200"
            :delay="300" :delay-on-touch-only="true" @end="saveBaseOrder">
            <template #item="{ element: base }">

                <article class="card">
                    <div class="card-main">
                        <div>
                            <h2>{{ base.name }}</h2>

                            <p class="base-recipes">
                                {{
                                    getRecipeNames(base.id)
                                    || '目前沒有口味使用'
                                }}
                            </p>
                        </div>

                        <div class="card-menu">
                            <button class="more-btn" @click.stop="toggleBaseMenu(base.id)">
                                ⋯
                            </button>

                            <div v-if="openBaseMenuId === base.id" class="menu-popup" @click.stop>
                                <button @click.stop="editBase(base)">
                                    編輯
                                </button>

                                <button class="delete-btn" @click.stop="deleteBase(base.id)">
                                    刪除
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="base-count">
                        共
                        {{ getRecipesByBase(base.id).length }}
                        個口味
                    </div>
                </article>

            </template>
        </draggable>

        <!-- 半成品 -->
        <draggable v-else v-model="preparedRecipes" item-key="id" class="list" :animation="200" :delay="300"
            :delay-on-touch-only="true">
            <template #item="{ element: prepared }">

                <article class="card">
                    <div class="card-main">
                        <div>
                            <h2>{{ prepared.name }}</h2>
                            <p>
                                總重量
                                {{ getPreparedTotalWeight(prepared).toFixed(1) }} g
                            </p>
                        </div>

                        <div class="card-menu">
                            <button class="more-btn" @click.stop="togglePreparedMenu(prepared.id)">
                                ⋯
                            </button>

                            <div v-if="openPreparedMenuId === prepared.id" class="menu-popup" @click.stop>
                                <button @click.stop="editPrepared(prepared)">
                                    編輯
                                </button>

                                <button class="delete-btn" @click.stop="deletePrepared(prepared.id)">
                                    刪除
                                </button>
                            </div>
                        </div>
                    </div>

                </article>

            </template>
        </draggable>
    </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { recipes, bases, loadRecipes, loadBases, preparedRecipes, loadPreparedRecipes } from '@/data/recipes.js'
import { auth, db } from '@/lib/firebaseClient.js'
import { doc, deleteDoc, writeBatch } from 'firebase/firestore'
import draggable from 'vuedraggable'

const router = useRouter()
const route = useRoute()
onMounted(async () => {
    await Promise.all([
        loadRecipes(),
        loadBases(),
        loadPreparedRecipes()
    ])
})

const activeTab = ref(
    route.query.tab === 'bases'
        ? 'bases'
        : route.query.tab === 'prepared'
            ? 'prepared'
            : 'recipes'
)

const openRecipeMenuId = ref(null)
const openBaseMenuId = ref(null)
const openPreparedMenuId = ref(null)

function demoDoc(collectionName, id) {
    const uid = auth.currentUser?.uid

    if (!uid) throw new Error('尚未登入')

    return doc(db, 'demoUsers', uid, collectionName, id)
}

async function removeDemoItem(collectionName, id) {
    try {
        await deleteDoc(demoDoc(collectionName, id))
        return { error: null }
    } catch (error) {
        return { error }
    }
}
//拖曳順序
async function saveOrder(collectionName, items) {
    if (!items.length) return

    try {
        const batch = writeBatch(db)

        items.forEach((item, index) => {
            batch.update(demoDoc(collectionName, item.id), {
                sort_order: index + 1
            })
        })

        await batch.commit()

        items.forEach((item, index) => {
            item.sortOrder = index + 1
        })
    } catch (error) {
        console.error('儲存排序失敗', error)
        alert('儲存排序失敗')

        await Promise.all([loadRecipes(), loadBases()])
    }
}

function saveRecipeOrder() {
    return saveOrder('recipes', recipes.value)
}

function saveBaseOrder() {
    return saveOrder('bases', bases.value)
}
// 右上角 ⋯ 選單
function toggleMenu(id) {
    openRecipeMenuId.value =
        openRecipeMenuId.value === id
            ? null
            : id
}
function toggleBaseMenu(id) {
    openBaseMenuId.value =
        openBaseMenuId.value === id
            ? null
            : id
}
function togglePreparedMenu(id) {
    openPreparedMenuId.value =
        openPreparedMenuId.value === id
            ? null
            : id
}
// 刪除口味
async function deleteRecipe(id) {
    const recipe = recipes.value.find(item => item.id === id)
    if (!recipe) return

    if (!confirm(`確定要刪除「${recipe.name}」嗎？`)) return

    const { error } = await removeDemoItem('recipes', id)

    if (error) {
        console.error(error)
        alert('刪除配方失敗')
        return
    }

    recipes.value = recipes.value.filter(item => item.id !== id)
    openRecipeMenuId.value = null
}

// 刪除基底
async function deleteBase(id) {
    const base = bases.value.find(item => item.id === id)
    if (!base) return

    const usedRecipes = recipes.value.filter(item => item.baseId === id)

    if (usedRecipes.length > 0) {
        alert(`「${base.name}」目前有 ${usedRecipes.length} 個口味正在使用`)
        return
    }

    if (!confirm(`確定要刪除「${base.name}」嗎？`)) return

    const { error } = await removeDemoItem('bases', id)

    if (error) {
        console.error(error)
        alert('刪除基底失敗')
        return
    }

    bases.value = bases.value.filter(item => item.id !== id)
    openBaseMenuId.value = null
}

// 刪除半成品
async function deletePrepared(id) {
    const prepared = preparedRecipes.value.find(item => item.id === id)
    if (!prepared) return

    if (!confirm(`確定要刪除「${prepared.name}」嗎？`)) return

    const { error } = await removeDemoItem('prepared_recipes', id)

    if (error) {
        console.error(error)
        alert('刪除半成品失敗')
        return
    }

    preparedRecipes.value = preparedRecipes.value.filter(
        item => item.id !== id
    )
    openPreparedMenuId.value = null
}

// 找基底名稱
function getBaseName(baseId) {
    const base = bases.value.find(
        item => item.id === baseId
    )
    return base ? base.name : '未設定'
}
// 找使用某基底的口味
function getRecipesByBase(baseId) {
    return recipes.value.filter(
        recipe => recipe.baseId === baseId
    )
}

// 顯示基底有哪些口味
function getRecipeNames(baseId) {
    return getRecipesByBase(baseId)
        .map(recipe => recipe.name)
        .join('、')
}
//找其他材料 / 層次的階段
function getStageName(stage) {
    const stageMap = {
        beforeBake: '烘烤前',
        afterBake: '烘烤後',
        filling: '夾層',
        decoration: '裝飾'
    }

    return stageMap[stage] || '未設定'
}
// 新增按鈕文字
const currentAddText = computed(() => {
    if (activeTab.value === 'recipes') {
        return '新增口味'
    }

    if (activeTab.value === 'bases') {
        return '新增基底'
    }

    return '新增半成品'
})
// 新增
function addNew() {
    if (activeTab.value === 'recipes') {
        router.push('/recipes/new')
    } else if (activeTab.value === 'bases') {
        router.push('/bases/new')
    } else {
        router.push('/prepared/new')
    }
}
// 編輯口味
function editRecipe(recipe) {
    router.push(`/recipes/${recipe.id}`)
}

// 編輯基底
function editBase(base) {
    router.push(`/bases/${base.id}`)
}

// 半成品重量加總
function getPreparedTotalWeight(prepared) {
    return (prepared.ingredients || []).reduce(
        (sum, ingredient) =>
            sum + Number(ingredient.weight || 0),
        0
    )
}
function editPrepared(prepared) {
    router.push(`/prepared/${prepared.id}`)
}
</script>
<style scoped></style>