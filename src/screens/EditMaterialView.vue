<!-- 新增/編輯材料 -->
<template>
    <section class="edit-material-view">

        <!-- 頁面標題 -->
        <header class="edit-header">
            <button class="back-btn" @click="goBack">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>
                {{ isEdit ? '編輯材料' : '新增材料' }}
            </h1>
        </header>


        <!-- 基本資料 -->
        <div class="form-group">
            <label>名稱</label>

            <input v-model="form.name" type="text" placeholder="例如：奶油乳酪（Le Gall）" />
        </div>


        <!-- <div class="form-group">
            <label>分類</label>

            <select v-model="form.category">
                <option value="" disabled>
                    請選擇分類
                </option>

                <option value="乳製品">乳製品</option>
                <option value="蛋類">蛋類</option>
                <option value="粉類">粉類</option>
                <option value="茶類">茶類</option>
                <option value="水果">水果</option>
                <option value="其他">其他</option>
            </select>
        </div> -->
        <div class="form-group">

            <div class="form-label-row">
                <label>分類</label>
                <span v-if="isEditingCategory">
                    打勾✓後會出現在「其他材料 / 層次 → 材料」下拉選單裡
                </span>
                <button v-if="!isEditingCategory" type="button" class="edit-btn" @click="isEditingCategory = true">
                    <i class="fa fa-pencil" aria-hidden="true"></i>編輯
                </button>
            </div>


            <!-- 平常：下拉選單 -->
            <select v-if="!isEditingCategory" v-model="form.categoryId" @change="selectCategory">
                <option value="" disabled>
                    請選擇分類
                </option>

                <option v-for="category in categoryList" :key="category.id" :value="category.id">
                    {{ category.name }}
                </option>
            </select>


            <!-- 編輯模式 -->
            <div v-else class="category-editor">
                <div v-for="(category, index) in categoryList" :key="index" class="category-edit-row">
                    <input type="checkbox" v-model="category.useInLayers">
                    <input v-model="category.name" type="text">
                    <button type="button" class="remove-btn" @click="removeCategory(index)">
                        ×
                    </button>
                </div>


                <div class="category-actions">

                    <button type="button" class="add-row-btn" @click="addCategory">
                        ＋新增分類
                    </button>

                    <button type="button" class="confirm-btn" @click="confirmCategories">
                        確定
                    </button>

                </div>
            </div>

        </div>
        <!--包裝資訊-->
        <div class="section-block package">
            <div class="two-column-grid">
                <!-- 包裝方式 -->
                <div class="form-group">
                    <label>包裝方式</label>
                    <input v-model="form.packageUnit" type="text" placeholder="例如：條" />
                </div>

                <!-- 一個包裝有多少 -->
                <div class="form-group">
                    <label>一個包裝有多少</label>
                    <div class="package-size-row">
                        <input v-model.number="form.packageSize" type="number" min="0" placeholder="1000" />
                        <select v-model="form.baseUnit">
                            <option value="g">g</option>
                            <option value="ml">ml</option>
                            <option value="顆">顆</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>

        <!-- 目前庫存 -->
        <div class="section-block">
            <div class="section-title-row">
                <h2>目前庫存</h2>
                <!-- 平常模式才顯示編輯 -->
                <button v-if="!isEditingStock" type="button" class="edit-btn" @click="editStock">
                    <i class="fa fa-pencil" aria-hidden="true"></i>
                    編輯
                </button>
            </div>
            <!--平常顯示：表格-->
            <div v-if="!isEditingStock" class="stock-table">

                <div class="stock-table-head">
                    <span>完整包裝</span>
                    <span>拆封剩餘</span>
                    <span>可使用</span>
                </div>

                <div class="stock-table-row">

                    <span>
                        {{ form.fullPackages }}
                        {{ form.packageUnit || '個' }}
                    </span>

                    <span>
                        {{ Number(form.looseAmount || 0).toFixed(1) }}
                        {{ form.baseUnit }}
                    </span>

                    <span>
                        {{ Number(totalStock || 0).toFixed(1) }}
                        {{ form.baseUnit }}
                    </span>

                </div>

            </div>
            <!--按編輯後：輸入模式-->
            <div v-else class="stock-edit-area">
                <div class="two-column-grid">

                    <!-- 完整包裝 -->
                    <div class="form-group">
                        <label>完整包裝</label>
                        <div class="input-unit">
                            <input v-model.number="form.fullPackages" type="number" min="0" />
                            <span>
                                {{ form.packageUnit || '個' }}
                            </span>
                        </div>
                    </div>

                    <!-- 拆封剩餘 -->
                    <div class="form-group">
                        <label>拆封剩餘</label>
                        <div class="input-unit">
                            <input v-model.number="form.looseAmount" type="number" step="0.1"
                                @blur="form.looseAmount = Number(Number(form.looseAmount || 0).toFixed(1))">
                            <span>
                                {{ form.baseUnit }}
                            </span>
                        </div>
                    </div>

                </div>
                <!-- 自動計算，不可手動改 -->
                <div class="stock-total-row">
                    <span>可使用</span>
                    <strong>
                        {{ Number(totalStock || 0).toFixed(1) }}
                        {{ form.baseUnit }}
                    </strong>
                </div>

                <button type="button" class="confirm-btn" @click="confirmStock">
                    確定
                </button>

            </div>

        </div>

        <!-- 低庫存提醒 -->
        <div class="section-block">
            <div class="section-title-row">
                <h2>低庫存提醒</h2>
                <label class="switch-row">
                    <input v-model="form.lowStockAlert" type="checkbox" />
                    <span>啟用</span>
                </label>
            </div>

            <div v-if="form.lowStockAlert" class="low-stock-setting">
                <span>低於</span>
                <input v-model.number="form.lowStockPackages" type="number" min="0" />
                <span>
                    {{ form.packageUnit || '個' }}
                </span>
                <span>時提醒</span>
            </div>
        </div>
        <!-- 是否加入備料總表 -->
        <div class="section-block">
            <div class="section-title-row">
                <div>
                    <h2>共同備料</h2>
                    <span class="setting-note">
                        會將此材料顯示於製作結果的共同備料總表中
                    </span>
                </div>


                <label class="switch-row">
                    <input v-model="form.showInPrep" type="checkbox" />
                    <span>啟用</span>
                </label>
            </div>

        </div>
        <!-- 備註-->
        <div class="form-group remark">
            <label>備註</label>
            <textarea v-model="form.note" rows="3" placeholder="例如：冷藏保存"></textarea>
        </div>

        <!-- 儲存 -->
        <div class="bottom-actions">
            <button class="save-btn" @click="saveMaterial">
                {{ isEdit ? '儲存修改' : '儲存' }}
            </button>

            <button v-if="isEdit" type="button" class="delete-btn" @click="deleteMaterial">
                刪除
            </button>

        </div>

    </section>
</template>


<script setup>

import { reactive, computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { materials, loadMaterials } from '@/data/materials.js'
import { auth, db } from '@/lib/firebaseClient.js'
import { doc, setDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { materialCategories, loadMaterialCategories } from '@/data/materialCategories.js'

const router = useRouter()
const route = useRoute()
const originalCategoryNames = ref({})


// 判斷：新增材料 / 編輯材料
const isEdit = computed(() => {
    return route.params.id !== undefined
})

// 控制目前庫存：表格模式 / 編輯模式
const isEditingStock = ref(!isEdit.value)
// 新增分類
const isEditingCategory = ref(false)
const categoryList = ref([])
const deletedCategoryIds = ref([])
function addCategory() {
    categoryList.value.push({
        id: null,
        name: '',
        useInLayers: false,
        isNew: true
    })
}
//儲存ID
function selectCategory() {
    const category = categoryList.value.find(
        item => item.id === form.categoryId
    )
    if (!category) return
    form.category = category.name
}

function removeCategory(index) {
    const category = categoryList.value[index]

    if (!category) return

    // 新增但還沒存進 Supabase 的分類
    // 可以直接刪掉
    if (category.isNew) {
        categoryList.value.splice(index, 1)
        return
    }

    // 檢查目前有沒有材料正在使用這個分類
    const usedMaterials = materials.value.filter(
        material =>
            material.categoryId === category.id ||
            (
                !material.categoryId &&
                material.category === originalCategoryNames.value[category.id]
            )
    )

    if (usedMaterials.length > 0) {
        alert(
            `「${category.name}」目前還有 ${usedMaterials.length} 個材料正在使用，不能刪除。\n\n` +
            `請先把這些材料改到其他分類。`
        )

        return
    }

    // 沒有材料使用，才允許準備刪除
    deletedCategoryIds.value.push(category.id)

    categoryList.value.splice(index, 1)
}

async function confirmCategories() {
    const uid = auth.currentUser?.uid

    if (!uid) {
        alert('請先登入')
        return
    }

    const categories = categoryList.value.filter(
        item => item.name.trim()
    )

    try {
        const batch = writeBatch(db)

        // 刪除分類
        for (const id of deletedCategoryIds.value) {
            const oldName = originalCategoryNames.value[id]

            const inUse = materials.value.some(
                material =>
                    material.categoryId === id ||
                    (
                        !material.categoryId &&
                        material.category === oldName
                    )
            )

            if (inUse) {
                alert('此分類仍有材料使用，無法刪除')
                return
            }

            batch.delete(
                doc(db, 'demoUsers', uid, 'material_categories', id)
            )
        }

        // 新增、修改分類
        categories.forEach((item, index) => {
            const id = item.isNew
                ? crypto.randomUUID()
                : item.id

            const name = item.name.trim()

            const categoryRef = doc(
                db, 'demoUsers', uid, 'material_categories', id
            )

            const data = {
                name,
                use_in_layers: Boolean(item.useInLayers),
                sort_order: index + 1
            }

            if (item.isNew) {
                batch.set(categoryRef, data)
                return
            }

            batch.update(categoryRef, data)

            // 同步更新材料的分類名稱
            const oldName = originalCategoryNames.value[id]

            materials.value.forEach(material => {
                const matches =
                    material.categoryId === id ||
                    (
                        !material.categoryId &&
                        oldName &&
                        material.category === oldName
                    )

                if (matches && (
                    material.category !== name ||
                    material.categoryId !== id
                )) {
                    batch.update(
                        doc(db, 'demoUsers', uid, 'materials', material.id),
                        {
                            category: name,
                            category_id: id
                        }
                    )
                }
            })
        })

        await batch.commit()

        deletedCategoryIds.value = []

        await Promise.all([
            loadMaterialCategories(),
            loadMaterials()
        ])

        categoryList.value = materialCategories.value.map(item => ({
            id: item.id,
            name: item.name,
            useInLayers: item.useInLayers,
            isNew: false
        }))

        originalCategoryNames.value = Object.fromEntries(
            materialCategories.value.map(item => [item.id, item.name])
        )

        const selected = categoryList.value.find(
            item => item.id === form.categoryId
        )

        form.category = selected?.name || ''

        if (!selected) {
            form.categoryId = ''
        }

        isEditingCategory.value = false
    } catch (error) {
        console.error('儲存分類失敗：', error)
        alert('儲存分類失敗')
    }
}
// 表單資料
const form = reactive({
    // 基本資料
    name: '',
    category: '',
    categoryId: '',
    // 包裝資料
    packageUnit: '',
    packageSize: 0,
    baseUnit: 'g',
    // 使用者實際操作的庫存
    fullPackages: 0,
    looseAmount: 0,
    // 低庫存提醒
    lowStockAlert: true,
    lowStockPackages: 0,
    // 是否加入共同備料
    showInPrep: false,
    // 備註
    note: ''
})

// 自動計算真正總庫存
// 例如：5 條 × 1000g + 320g/ = 5320g

const totalStock = computed(() => {
    const fullPackages =
        Number(form.fullPackages || 0)
    const packageSize =
        Number(form.packageSize || 0)
    const looseAmount =
        Number(form.looseAmount || 0)
    return (
        fullPackages * packageSize
        + looseAmount
    )
})

// 按「編輯」
function editStock() {
    isEditingStock.value = true
}
// 按「確定」
function confirmStock() {
    isEditingStock.value = false
}

// 頁面開啟
// 編輯材料時： 把 Supabase 裡的總庫存
// 反算成「幾個完整包裝 + 拆封剩餘」

onMounted(async () => {
    await Promise.all([
        loadMaterials(),
        loadMaterialCategories()
    ])

    // 讀取分類
    categoryList.value = materialCategories.value.map(item => ({
        id: item.id,
        name: item.name,
        useInLayers: item.useInLayers,
        isNew: false
    }))

    originalCategoryNames.value = Object.fromEntries(
        materialCategories.value.map(item => [
            item.id,
            item.name
        ])
    )

    // 新增材料就不用讀舊資料
    if (!isEdit.value) return


    // 找目前正在編輯的材料
    const material = materials.value.find(
        item => item.id === route.params.id
    )

    if (!material) {
        console.error('找不到材料：', route.params.id)
        return
    }


    // 把材料資料放回表單
    form.name = material.name
    form.category = material.category
    form.categoryId = material.categoryId
    form.packageUnit = material.packageUnit
    form.packageSize = material.packageSize
    form.baseUnit = material.baseUnit
    form.lowStockAlert = material.lowStockAlert
    form.showInPrep = material.showInPrep
    form.note = material.note


    // 庫存拆回「完整包裝 + 拆封包裝」
    if (material.packageSize > 0) {
        form.fullPackages = Math.floor(
            material.stockAmount /
            material.packageSize
        )

        form.looseAmount =
            material.stockAmount %
            material.packageSize

        form.lowStockPackages =
            material.lowStockThreshold /
            material.packageSize
    } else {
        form.fullPackages = 0
        form.looseAmount = material.stockAmount
        form.lowStockPackages = 0
    }


    // 編輯既有材料時，庫存先顯示表格模式
    isEditingStock.value = false
})

// 儲存材料

async function saveMaterial() {
    // 必填檢查
    if (!form.name.trim()) {
        alert('請輸入材料名稱')
        return
    }
    const category = categoryList.value.find(
        item => item.id === form.categoryId
    )

    if (!category) {
        alert('請選擇分類')
        return
    }

    form.category = category.name
    if (!form.packageUnit.trim()) {
        alert('請輸入包裝方式')
        return
    }
    if (Number(form.packageSize) <= 0) {
        alert('請輸入一個包裝有多少')
        return
    }


    // 低庫存警戒值
    // 畫面：低於 2 條提醒
    // 資料庫：2 × 1000 = 2000g
    const lowStockThreshold =
        form.lowStockAlert
            ? Number(form.lowStockPackages || 0)
            * Number(form.packageSize || 0)
            : 0
    // Vue 裡使用的資料格式
    const materialData = {
        id: isEdit.value
            ? route.params.id
            : crypto.randomUUID(),
        name: form.name.trim(),
        category: form.category,
        categoryId: form.categoryId,
        baseUnit: form.baseUnit,
        packageUnit: form.packageUnit.trim(),
        packageSize: Number(form.packageSize || 0),
        // 真正存的總庫存
        stockAmount: Number(totalStock.value),
        // 真正存的警戒值
        lowStockThreshold: Number(lowStockThreshold),
        lowStockAlert: form.lowStockAlert,
        showInPrep: form.showInPrep,
        note: form.note.trim()
    }

    try {
        const uid = auth.currentUser?.uid

        if (!uid) {
            alert('請先登入')
            return
        }

        const existing = materials.value.find(
            item => item.id === materialData.id
        )

        const sortOrder = isEdit.value
            ? existing?.sortOrder ?? 0
            : Math.max(
                0,
                ...materials.value.map(item => Number(item.sortOrder) || 0)
            ) + 1

        const materialRef = doc(
            db, 'demoUsers', uid, 'materials', materialData.id
        )

        const firebaseData = {
            name: materialData.name,
            category: materialData.category,
            category_id: materialData.categoryId,
            base_unit: materialData.baseUnit,
            package_unit: materialData.packageUnit,
            package_size: materialData.packageSize,
            stock_amount: materialData.stockAmount,
            low_stock_threshold: materialData.lowStockThreshold,
            low_stock_alert: materialData.lowStockAlert,
            show_in_prep: materialData.showInPrep,
            note: materialData.note,
            sort_order: sortOrder
        }

        if (isEdit.value) {
            await updateDoc(materialRef, firebaseData)
        } else {
            await setDoc(materialRef, firebaseData)
        }

        materialData.sortOrder = sortOrder

        if (isEdit.value) {
            const index = materials.value.findIndex(
                item => item.id === materialData.id
            )

            if (index !== -1) {
                materials.value[index] = materialData
            }
        } else {
            materials.value.push(materialData)
        }
    } catch (error) {
        console.error('儲存材料失敗：', error)
        alert('儲存材料失敗')
        return
    }
    router.push('/material')
}
async function deleteMaterial() {
    if (!confirm(`確定要刪除「${form.name}」嗎？`)) return

    const uid = auth.currentUser?.uid

    if (!uid) {
        alert('請先登入')
        return
    }

    try {
        await deleteDoc(
            doc(db, 'demoUsers', uid, 'materials', route.params.id)
        )

        materials.value = materials.value.filter(
            item => item.id !== route.params.id
        )

        router.push('/material')
    } catch (error) {
        console.error('刪除材料失敗：', error)
        alert('刪除材料失敗')
    }
}
// 返回材料庫

function goBack() {
    router.push('/material')
}

</script>


<style scoped></style>