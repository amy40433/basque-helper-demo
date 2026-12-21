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
        </div>

        <button class="add-btn" @click="addNew">
            ＋ {{ currentAddText }}
        </button>

        <div v-if="activeTab === 'recipes'" class="list">
            <article v-for="recipe in recipes" :key="recipe.id" class="card" @click="editRecipe(recipe)">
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
                        <div v-if="recipe.addons && recipe.addons.length" class="addon-info">
                            <div class="addon-title">
                                後加
                            </div>
                            <div>
                                <div v-for="addon in recipe.addons" :key="addon.name" class="addon-row">
                                    <div class="addon-name">
                                        {{ addon.name }}：
                                    </div>
                                    <div class="addon-content">
                                        <div class="addon-size">
                                            <span>六吋</span>
                                            <strong> {{ addon.sixInch }} g</strong>
                                        </div>
                                        <div class="addon-size">
                                            <span>四吋</span>
                                            <strong> {{ addon.fourInch }} g</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="card-menu">
                        <button class="more-btn" @click.stop="toggleMenu(recipe.id)">
                            ⋯
                        </button>

                        <div v-if="openMenuId === recipe.id" class="menu-popup" @click.stop>
                            <button @click="editRecipe(recipe)">
                                編輯
                            </button>

                            <button class="delete-btn" @click="deleteRecipe(recipe.id)">
                                刪除
                            </button>
                        </div>
                    </div>
                </div>
            </article>
        </div>

        <div v-else class="list">
            <article v-for="base in bases" :key="base.id" class="card" @click="editBase(base)">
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

                    <span class="arrow">
                        <i class="fa fa-angle-right" aria-hidden="true"></i>
                    </span>
                </div>

                <div class="base-count">
                    共
                    {{ getRecipesByBase(base.id).length }}
                    個口味
                </div>
            </article>
        </div>
    </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { recipes, bases } from '@/data/recipes.js'


const router = useRouter()

const activeTab = ref('recipes')
const openMenuId = ref(null)

// 右上角 ⋯ 選單
function toggleMenu(id) {
    openMenuId.value =
        openMenuId.value === id
            ? null
            : id
}
// 刪除口味
function deleteRecipe(id) {
    const recipe = recipes.find(
        item => item.id === id
    )

    const confirmDelete = confirm(
        `確定要刪除「${recipe?.name}」嗎？`
    )

    if (!confirmDelete) return

    const index = recipes.value.findIndex(
        item => item.id === id
    )

    if (index !== -1) {
        recipes.splice(index, 1)
    }

    openMenuId.value = null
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
// 新增按鈕文字
const currentAddText = computed(() => {
    return activeTab.value === 'recipes'
        ? '新增口味'
        : '新增基底'
})
// 新增
function addNew() {
    if (activeTab.value === 'recipes') {
        router.push('/recipes/new')
    } else {
        console.log('之後跳新增基底頁')
    }
}
// 編輯口味
function editRecipe(recipe) {
    router.push(`/recipes/${recipe.id}`)
}

// function editRecipe(recipe) {
//     console.log('編輯口味：', recipe)
// }
// 編輯基底
function editBase(base) {
    console.log('編輯基底：', base)
}
</script>
<style scoped></style>