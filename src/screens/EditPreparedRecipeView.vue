<!-- 新增/編輯半成品-->
<template>
    <section class="edit-prepared-view">
        <header class="edit-header">
            <button class="back-btn" @click="goBack">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>
                {{ isEdit ? '編輯半成品' : '新增半成品' }}
            </h1>
        </header>
        <!-- 名稱 -->
        <div class="form-group">
            <label>半成品名稱</label>
            <input v-model="form.name" type="text" placeholder="例如：檸檬凝露">
        </div>

        <!-- 配方 -->
        <div class="section-block">
            <div class="section-title-row">
                <h2>半成品配方</h2>
                <!-- 確定之後才會出現 -->
                <button v-if="!isEditingIngredients" type="button" class="edit-btn" @click="editIngredients">
                    <i class="fa fa-pencil" aria-hidden="true"></i>編輯
                </button>
            </div>
            <!-- 編輯模式 -->
            <div v-if="isEditingIngredients" class="ingredient-edit-area">

                <div v-for="(ingredient, index) in form.ingredients" :key="index" class="ingredient-row">

                    <!-- 材料名稱 -->
                    <select v-model="ingredient.materialId" class="ingredient-name"
                        @change="selectMaterial(ingredient)">
                        <option value="" disabled>
                            請選擇材料
                        </option>
                        <option v-for="material in materials" :key="material.id" :value="material.id">
                            {{ material.name }}
                        </option>
                    </select>
                    <!-- 克數 -->
                    <div class="ingredient-weight-wrap">
                        <input v-model.number="ingredient.weight" type="number" min="0" step="0.1" placeholder="克數"
                            class="ingredient-weight">
                        <span>g</span>
                    </div>
                    <!-- 刪除 -->
                    <button type="button" class="remove-btn" @click="removeIngredient(index)">
                        ×
                    </button>

                </div>
                <!-- 下方按鈕 -->
                <div class="ingredient-actions">
                    <button type="button" class="add-row-btn" @click="addIngredient">
                        ＋ 新增材料
                    </button>
                    <button type="button" class="confirm-btn" @click="confirmIngredients">
                        確定
                    </button>
                </div>
            </div>
            <!-- 表格模式 -->
            <div v-else class="ingredient-table">
                <div class="ingredient-table-head">
                    <span>材料</span>
                    <span>重量（g）</span>
                </div>
                <div v-for="ingredient in form.ingredients" :key="ingredient.name" class="ingredient-table-row">
                    <span>{{ ingredient.name }}</span>
                    <span>{{ ingredient.weight }}</span>
                </div>
            </div>
        </div>
        <div class="prepared-total">
            <span>總克數</span>
            <strong>
                {{ totalWeight.toFixed(1) }} g
            </strong>
        </div>

        <button class="save-btn" @click="savePreparedRecipe">
            {{ isEdit ? '儲存修改' : '儲存' }}
        </button>

    </section>
</template>


<script setup>
import { reactive, computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { preparedRecipes, loadPreparedRecipes } from '@/data/recipes.js'
import { auth, db } from '@/lib/firebaseClient.js'
import { doc, setDoc, updateDoc } from 'firebase/firestore'
import { materials, loadMaterials } from '@/data/materials.js'


const router = useRouter()
const route = useRoute()
// 新增 / 編輯
const isEdit = computed(() => {
    return route.params.id !== undefined
})

// 材料區：編輯模式 / 表格模式
const isEditingIngredients = ref(!isEdit.value)

// 表單
const form = reactive({
    name: '',
    ingredients: [
        {
            materialId: '',
            name: '',
            weight: 0
        }
    ],
    instructions: ''
})

const totalWeight = computed(() => {
    return form.ingredients.reduce(
        (sum, ingredient) =>
            sum + Number(ingredient.weight || 0),
        0
    )
})

// 頁面開啟
onMounted(async () => {
    await Promise.all([
        loadPreparedRecipes(),
        loadMaterials()
    ])

    // 新增半成品
    if (!isEdit.value) return

    // 編輯半成品
    const preparedRecipe =
        preparedRecipes.value.find(
            item => item.id === route.params.id
        )
    if (!preparedRecipe) {
        alert('找不到這個半成品')
        goBack()
        return
    }

    form.name = preparedRecipe.name
    form.instructions = preparedRecipe.instructions || ''
    form.ingredients =
        preparedRecipe.ingredients?.length
            ? preparedRecipe.ingredients.map(
                ingredient => ({
                    materialId: ingredient.materialId || '',
                    name: ingredient.name || '',
                    weight:
                        Number(
                            ingredient.weight || 0
                        )
                })
            )
            : []
    isEditingIngredients.value = false
})


// 選擇材料
function selectMaterial(ingredient) {
    const material = materials.value.find(
        item =>
            item.id === ingredient.materialId
    )
    if (!material) return
    ingredient.name = material.name
}


// ＋新增材料
function addIngredient() {
    form.ingredients.push({
        materialId: '',
        name: '',
        weight: 0
    })
}


// 刪除材料
function removeIngredient(index) {
    form.ingredients.splice(index, 1)
}

// 材料確定
function confirmIngredients() {
    form.ingredients =
        form.ingredients.filter(
            ingredient =>
                ingredient.materialId
        )
    isEditingIngredients.value = false
}

// 編輯材料
function editIngredients() {
    isEditingIngredients.value = true
}

// 儲存半成品
async function savePreparedRecipe() {
    // 半成品名稱
    if (!form.name.trim()) {
        alert('請輸入半成品名稱')
        return
    }
    // 移除沒有選材料的空白列
    const validIngredients =
        form.ingredients.filter(
            ingredient =>
                ingredient.materialId
        )
    if (validIngredients.length === 0) {
        alert('請至少新增一個材料')
        return
    }
    const preparedData = {
        id: isEdit.value
            ? route.params.id
            : crypto.randomUUID(),
        name:
            form.name.trim(),
        ingredients:
            validIngredients.map(
                ingredient => ({
                    materialId: ingredient.materialId,
                    name: ingredient.name,
                    weight:
                        Number(
                            ingredient.weight || 0
                        )
                })
            )
    }
    try {
        const uid = auth.currentUser?.uid

        if (!uid) {
            alert('請先登入')
            return
        }

        const existing = preparedRecipes.value.find(
            item => item.id === preparedData.id
        )

        const sortOrder = isEdit.value
            ? existing?.sortOrder ?? 0
            : Math.max(
                0,
                ...preparedRecipes.value.map(
                    item => Number(item.sortOrder) || 0
                )
            ) + 1

        const preparedRef = doc(
            db, 'demoUsers', uid, 'prepared_recipes', preparedData.id
        )

        const firebaseData = {
            name: preparedData.name,
            ingredients: preparedData.ingredients,
            instructions: form.instructions || '',
            weight: totalWeight.value,
            sort_order: sortOrder
        }

        if (isEdit.value) {
            await updateDoc(preparedRef, firebaseData)
        } else {
            await setDoc(preparedRef, firebaseData)
        }

        const localData = {
            ...preparedData,
            instructions: firebaseData.instructions,
            yieldWeight: firebaseData.weight,
            sortOrder
        }

        if (isEdit.value) {
            const index = preparedRecipes.value.findIndex(
                item => item.id === preparedData.id
            )

            if (index !== -1) {
                preparedRecipes.value[index] = localData
            }
        } else {
            preparedRecipes.value.push(localData)
        }
    } catch (error) {
        console.error('儲存半成品失敗：', error)
        alert('儲存半成品失敗')
        return
    }
    goBack()
}

// 返回
function goBack() {
    router.push({
        path: '/recipes',
        query: {
            tab: 'prepared'
        }
    })
}
</script>

<style scoped></style>