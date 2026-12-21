<!-- 新增/編輯基底-->
<template>
    <section class="edit-base-view">
        <header class="edit-header">
            <button class="back-btn" @click="goBack">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>
                {{ isEdit ? '編輯基底' : '新增基底' }}
            </h1>
        </header>
        <!-- 基底名稱 -->
        <div class="form-group">
            <label>基底名稱</label>
            <input v-model="form.name" type="text" placeholder="例如：基底 A" />
        </div>
        <!-- 基底配方 -->
        <div class="section-block">
            <div class="section-title-row">
                <h2>基底配方</h2>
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

                    <span>
                        {{ ingredient.weight }}
                    </span>
                </div>

            </div>

        </div>


        <button class="save-btn" @click="saveBase">
            {{ isEdit ? '儲存修改' : '儲存' }}
        </button>

    </section>
</template>

<script setup>
import { reactive, computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { bases, loadBases } from '@/data/recipes.js'
import { auth, db } from '@/lib/firebaseClient.js'
import { doc, setDoc, updateDoc } from 'firebase/firestore'
import { materials, loadMaterials } from '@/data/materials.js'

const router = useRouter()
const route = useRoute()
//回上一頁
function goBack() {
    router.push({
        path: '/recipes',
        query: {
            tab: 'bases'
        }
    })
}
// 是否正在編輯材料
const isEditingIngredients = ref(true)
// 是否為編輯基底
const isEdit = computed(() => route.params.id !== undefined)
// 表單資料
const form = reactive({
    name: '',
    ingredients: [
        {
            materialId: '',
            name: '',
            weight: 0
        }
    ]
})
function selectMaterial(ingredient) {
    const material = materials.value.find(
        item => item.id === ingredient.materialId
    )

    if (!material) return

    ingredient.name = material.name
}
// 新增材料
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
// 按「確定」
function confirmIngredients() {
    // 把完全沒填材料名稱的空白列拿掉
    form.ingredients = form.ingredients.filter(
        ingredient => ingredient.name.trim()
    )

    // 至少留一筆，避免完全空白
    if (form.ingredients.length === 0) {
        alert('請至少新增一個材料')
        return
    }

    // 切換成表格
    isEditingIngredients.value = false
}
// 按「編輯」
function editIngredients() {
    isEditingIngredients.value = true
}
// if (isEdit.value) {
//     const base = bases.value.find(
//         item => item.id === route.params.id
//     )

//     if (base) {
//         form.name = base.name

//         form.ingredients = base.ingredients
//             ? base.ingredients.map(item => ({
//                 ...item
//             }))
//             : []
//         // 編輯基底時 一打開先顯示表格
//         isEditingIngredients.value = false
//     }
// }
onMounted(async () => {
    await Promise.all([
        loadBases(),
        loadMaterials()
    ])

    if (!isEdit.value) return

    const base = bases.value.find(
        item => item.id === route.params.id
    )

    if (!base) {
        alert('找不到這個基底')

        router.push({
            path: '/recipes',
            query: {
                tab: 'bases'
            }
        })

        return
    }

    form.name = base.name

    // form.ingredients = base.ingredients
    //     ? base.ingredients.map(item => ({
    //         ...item
    //     }))
    //     : []
    form.ingredients = base.ingredients
        ? base.ingredients.map(item => {

            // 舊資料已經有 materialId
            if (item.materialId) {
                return {
                    ...item
                }
            }

            // 舊資料沒有 materialId
            // 嘗試用材料名稱去 materials 裡找
            const matchedMaterial = materials.value.find(
                material => material.name === item.name
            )

            return {
                ...item,
                materialId: matchedMaterial?.id || ''
            }
        })
        : []

    isEditingIngredients.value = false
})
// 儲存整個基底
async function saveBase() {
    if (!form.name.trim()) {
        alert('請輸入基底名稱')
        return
    }
    const validIngredients = form.ingredients.filter(
        item => item.materialId
    )

    if (validIngredients.length === 0) {
        alert('請至少新增一個材料')
        return
    }

    const baseData = {
        id: isEdit.value
            ? route.params.id
            : crypto.randomUUID(),

        name: form.name.trim(),

        ingredients: validIngredients.map(item => ({
            materialId: item.materialId,
            name: item.name.trim(),
            weight: item.weight
        }))
    }
    // 編輯
    try {
        const uid = auth.currentUser?.uid

        if (!uid) {
            alert('請先登入')
            return
        }

        const existing = bases.value.find(
            item => item.id === baseData.id
        )

        const sortOrder = isEdit.value
            ? existing?.sortOrder ?? 0
            : Math.max(
                0,
                ...bases.value.map(item => Number(item.sortOrder) || 0)
            ) + 1

        const baseRef = doc(
            db, 'demoUsers', uid, 'bases', baseData.id
        )

        const firebaseData = {
            name: baseData.name,
            ingredients: baseData.ingredients,
            sort_order: sortOrder
        }

        if (isEdit.value) {
            await updateDoc(baseRef, firebaseData)
        } else {
            await setDoc(baseRef, firebaseData)
        }

        baseData.sortOrder = sortOrder

        if (isEdit.value) {
            const index = bases.value.findIndex(
                item => item.id === baseData.id
            )

            if (index !== -1) {
                bases.value[index] = baseData
            }
        } else {
            bases.value.push(baseData)
        }
    } catch (error) {
        console.error('儲存基底失敗：', error)
        alert('儲存基底失敗')
        return
    }

    router.push({
        path: '/recipes',
        query: {
            tab: 'bases'
        }
    })


}

</script>