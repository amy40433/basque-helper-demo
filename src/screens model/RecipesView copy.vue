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
                                    <strong>
                                        {{ recipe.sizes.sixInch }} g
                                    </strong>
                                </div>
                                <div>
                                    <span>四吋</span>
                                    <strong>
                                        {{ recipe.sizes.fourInch }} g
                                    </strong>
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
                                                <strong>
                                                    {{ addon.sixInch }} g
                                                </strong>
                                            </div>
                                            <div class="addon-size">
                                                <span>四吋</span>
                                                <strong>
                                                    {{ addon.fourInch }} g
                                                </strong>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div v-if="recipe.layers && recipe.layers.length" class="addon-info">
                                <div v-for="layer in recipe.layers" :key="layer.name" class="layer-row">
                                    <div class="addon-title">
                                        {{ getStageName(layer.stage) }}
                                    </div>

                                    <div class="addon-row">
                                        <div class="addon-name">
                                            {{ layer.name }}：
                                        </div>

                                        <div class="addon-content">
                                            <div class="addon-size">
                                                <span>六吋</span>
                                                <strong>
                                                    {{ layer.sixInch }} g
                                                </strong>
                                            </div>

                                            <div class="addon-size">
                                                <span>四吋</span>
                                                <strong>
                                                    {{ layer.fourInch }} g
                                                </strong>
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

        <draggable v-else v-model="bases" item-key="id" class="list" :animation="200" :delay="300"
            :delay-on-touch-only="true" @end="saveBaseOrder">
            <template #item="{ element: base }">

                <article class="card" @click="editBase(base)">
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

                    <div class="base-count" @click="editBase(base)">
                        共
                        {{ getRecipesByBase(base.id).length }}
                        個口味
                    </div>
                </article>

            </template>
        </draggable>
    </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { recipes, bases, loadRecipes, loadBases } from '@/data/recipes.js'
import { supabase } from '@/lib/supabaseClient.js'
import draggable from 'vuedraggable'

const router = useRouter()
const route = useRoute()
onMounted(async () => {
    await Promise.all([
        loadRecipes(),
        loadBases()
    ])
})

const activeTab = ref(
    route.query.tab === 'bases'
        ? 'bases'
        : 'recipes'
)

const openRecipeMenuId = ref(null)
const openBaseMenuId = ref(null)

//拖曳順序
async function saveRecipeOrder() {
    for (let index = 0; index < recipes.value.length; index++) {
        const recipe = recipes.value[index]

        const { error } = await supabase
            .from('recipes')
            .update({
                sort_order: index + 1
            })
            .eq('id', recipe.id)

        if (error) {
            console.error(
                `儲存「${recipe.name}」排序失敗：`,
                error
            )
            alert('儲存口味排序失敗')
            return
        }

        recipe.sortOrder = index + 1
    }
}
async function saveBaseOrder() {
    for (let index = 0; index < bases.value.length; index++) {
        const base = bases.value[index]

        const { error } = await supabase
            .from('bases')
            .update({
                sort_order: index + 1
            })
            .eq('id', base.id)

        if (error) {
            console.error(
                `儲存「${base.name}」排序失敗：`,
                error
            )

            alert('儲存基底排序失敗')
            return
        }

        base.sortOrder = index + 1
    }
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
// 刪除口味
async function deleteRecipe(id) {
    const recipe = recipes.value.find(
        item => item.id === id
    )

    const confirmDelete = confirm(
        `確定要刪除「${recipe?.name}」嗎？`
    )

    if (!confirmDelete) return

    const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', id)

    if (error) {
        console.error(error)
        alert('刪除配方失敗')
        return
    }

    recipes.value = recipes.value.filter(
        item => item.id !== id
    )

    // localStorage.setItem(
    //     'recipes',
    //     JSON.stringify(recipes.value)
    // )

    openRecipeMenuId.value = null
}
// 刪除基底
async function deleteBase(id) {
    const base = bases.value.find(
        item => item.id === id
    )

    if (!base) return


    const usedRecipes = recipes.value.filter(
        recipe => recipe.baseId === id
    )

    if (usedRecipes.length > 0) {
        alert(
            `「${base.name}」目前有 ${usedRecipes.length} 個口味正在使用，請先更換這些口味的基底後再刪除。`
        )
        return
    }


    const confirmDelete = confirm(
        `確定要刪除「${base.name}」嗎？`
    )

    if (!confirmDelete) return


    const { error } = await supabase
        .from('bases')
        .delete()
        .eq('id', id)

    if (error) {
        console.error(error)
        alert('刪除基底失敗')
        return
    }


    bases.value = bases.value.filter(
        item => item.id !== id
    )

    openBaseMenuId.value = null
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
    return activeTab.value === 'recipes'
        ? '新增口味'
        : '新增基底'
})
// 新增
function addNew() {
    if (activeTab.value === 'recipes') {
        router.push('/recipes/new')
    } else {
        router.push('/bases/new')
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
</script>
<style scoped></style>