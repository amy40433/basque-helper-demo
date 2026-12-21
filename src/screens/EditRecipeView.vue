<!-- 新增/編輯口味 -->
<template>
    <section class="edit-recipe-view">
        <header class="edit-header">
            <button class="back-btn" @click="goBack">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>
                {{ isEdit ? '編輯口味' : '新增口味' }}
            </h1>
        </header>

        <div class="form-group">
            <label>口味名稱</label>
            <input v-model="form.name" type="text" placeholder="例如：檸檬" />
        </div>

        <div class="form-group">
            <label>口味圖片</label>
            <div class="image-upload">
                <label class="image-preview">
                    <img v-if="form.image" :src="form.image || defaultFlavorImage" alt="口味圖片">

                    <div v-else class="image-placeholder">
                        ＋
                        <span>新增圖片</span>
                    </div>
                    <input type="file" accept="image/*" @change="handleImageChange">
                </label>
            </div>
        </div>

        <div class="form-group">
            <label>使用基底</label>
            <select v-model="form.baseId">
                <option value="" disabled>
                    請選擇基底
                </option>
                <option v-for="base in bases" :key="base.id" :value="base.id">
                    {{ base.name }}
                </option>
            </select>
        </div>

        <div class="form-group">
            <label>單顆基底重量</label>
            <div class="size-weight-grid">
                <div>
                    <span>六吋</span>
                    <div class="input-unit">
                        <input v-model.number="form.sixInch" type="number" min="0" />
                        <span>g</span>
                    </div>
                </div>

                <div>
                    <span>四吋</span>
                    <div class="input-unit">
                        <input v-model.number="form.fourInch" type="number" min="0" />
                        <span>g</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="section-block">

            <div class="section-title-row">
                <h2>後加材料</h2>

                <button v-if="!isEditingAddons" type="button" class="edit-btn" @click="editAddons">
                    <i class="fa fa-pencil" aria-hidden="true"></i>
                    編輯
                </button>
            </div>


            <!-- 編輯模式 -->
            <div v-if="isEditingAddons">
                <draggable v-model="form.addons" item-key="materialId" handle=".drag-handle">
                    <template #item="{ element: addon, index }">
                        <div class="addon-row">
                            <div class="material-row layer-card">
                                <button type="button" class="drag-handle" title="拖曳排序">
                                    ☰
                                </button>
                                <div class="after-name">
                                    <!-- <input v-model="addon.name" type="text" placeholder="材料名稱" class="material-name" /> -->
                                    <select v-model="addon.materialId" class="material-name"
                                        @change="selectAddonMaterial(addon)">
                                        <option value="" disabled>
                                            請選擇材料
                                        </option>
                                        <option v-for="material in materials" :key="material.id" :value="material.id">
                                            {{ material.name }}
                                        </option>
                                    </select>
                                </div>
                                <div class="after-g">
                                    <div>
                                        <span>六吋</span>
                                        <input v-model.number="addon.sixInch" type="number" min="0" placeholder="六吋"
                                            class="material-weight" />
                                        <span>g</span>
                                    </div>

                                    <div>
                                        <span>四吋</span>
                                        <input v-model.number="addon.fourInch" type="number" min="0" placeholder="四吋"
                                            class="material-weight" />
                                        <span>g</span>
                                    </div>
                                </div>
                                <button type="button" class="remove-btn" @click="removeAddon(index)">
                                    ×
                                </button>
                            </div>
                        </div>

                    </template>
                </draggable>

                <div class="material-actions">
                    <button type="button" class="add-row-btn" @click="addAddon">
                        ＋ 新增後加材料
                    </button>
                    <button type="button" class="confirm-btn" @click="confirmAddons">
                        確定
                    </button>
                </div>
            </div>

            <!-- 確定後顯示表格 -->
            <div v-else class="material-table">

                <div class="material-table-head">
                    <span>材料</span>
                    <span>六吋</span>
                    <span>四吋</span>
                </div>

                <div v-for="addon in form.addons" :key="addon.name" class="material-table-row">
                    <span>{{ addon.name }}</span>
                    <span>{{ addon.sixInch }} g</span>
                    <span>{{ addon.fourInch }} g</span>
                </div>

            </div>

        </div>

        <div class="section-block">

            <div class="section-title-row">
                <h2>其他材料 / 層次</h2>
                <div class="section-title-right">
                    <span v-if="isEditingLayers">選填</span>
                    <button v-if="!isEditingLayers" type="button" class="edit-btn" @click="editLayers">
                        <i class="fa fa-pencil" aria-hidden="true"></i>
                        編輯
                    </button>
                </div>
            </div>

            <!-- 編輯模式 -->
            <div v-if="isEditingLayers">
                <draggable v-model="form.layers" item-key="name" handle=".drag-handle">
                    <template #item="{ element: item, index }">

                        <div class="layer-card">
                            <div class="material-row">
                                <button type="button" class="drag-handle" title="拖曳排序">
                                    ☰
                                </button>
                                <div class="other-after-name">
                                    <select v-model="item.sourceType" @change="changeLayerSource(item)">
                                        <option value="prepared">
                                            半成品
                                        </option>

                                        <option value="material">
                                            材料
                                        </option>
                                    </select>

                                    <select v-if="item.sourceType === 'prepared'" v-model="item.preparedId"
                                        @change="selectPrepared(item)">
                                        <option value="" disabled>
                                            請選擇半成品
                                        </option>

                                        <option v-for="prepared in preparedRecipes" :key="prepared.id"
                                            :value="prepared.id">
                                            {{ prepared.name }}
                                        </option>
                                    </select>

                                    <select v-else v-model="item.materialId" @change="selectLayerMaterial(item)">
                                        <option value="" disabled>
                                            請選擇材料
                                        </option>

                                        <option v-for="material in layerMaterials" :key="material.id"
                                            :value="material.id">
                                            {{ material.name }}
                                        </option>
                                    </select>

                                </div>
                                <div class="other-after-g">
                                    <div>
                                        <span>六吋</span>
                                        <input v-model.number="item.sixInch" type="number" min="0" placeholder="六吋"
                                            class="material-weight" />
                                        <span>g</span>
                                    </div>

                                    <div>
                                        <span>四吋</span>
                                        <input v-model.number="item.fourInch" type="number" min="0" placeholder="四吋"
                                            class="material-weight" />
                                        <span>g</span>
                                    </div>
                                </div>
                                <button type="button" class="remove-btn" @click="removeLayer(index)">
                                    ×
                                </button>
                            </div>


                            <div class="stage-row">
                                <label>加入階段</label>
                                <select v-model="item.stage">
                                    <option value="beforeBake">烘烤前</option>
                                    <option value="afterBake">烘烤後</option>
                                    <option value="filling">夾層</option>
                                    <option value="decoration">裝飾</option>
                                </select>
                            </div>
                        </div>
                    </template>
                </draggable>

                <div class="material-actions">
                    <button type="button" class="add-row-btn" @click="addLayer">
                        ＋ 新增其他材料
                    </button>
                    <button type="button" class="confirm-btn" @click="confirmLayers">
                        確定
                    </button>
                </div>
            </div>

            <!-- 確定後表格 -->
            <div v-else class="material-table">
                <div class="layer-table-head">
                    <span>材料</span>
                    <span>六吋</span>
                    <span>四吋</span>
                    <span>階段</span>
                </div>

                <div v-for="item in form.layers" :key="item.name" class="layer-table-row">
                    <span>{{ item.name }}</span>
                    <span>{{ item.sixInch }} g</span>
                    <span>{{ item.fourInch }} g</span>
                    <span>{{ getStageName(item.stage) }}</span>
                </div>

            </div>
            <button class="save-btn" @click="saveRecipe">
                {{ isEdit ? '儲存修改' : '儲存' }}
            </button>
        </div>
    </section>
</template>

<script setup>
// recipes = 口味資料
// bases = 基底資料
// loadRecipes / loadBases = 從 Supabase 重新抓最新資料
// Supabase：儲存口味資料、上傳圖片
import { reactive, computed, ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { bases, recipes, preparedRecipes, loadRecipes, loadBases, loadPreparedRecipes } from '@/data/recipes.js'
import { auth, db } from '@/lib/firebaseClient.js'
import { doc, setDoc, updateDoc } from 'firebase/firestore'
import { materials, loadMaterials } from '@/data/materials.js'
import { materialCategories, loadMaterialCategories } from '@/data/materialCategories.js'
import defaultFlavorImage from '@/assets/images/default-flavor.png'
import draggable from 'vuedraggable'


const router = useRouter()
const route = useRoute()
//回上一頁
function goBack() {
    router.push({
        path: '/recipes'
    })
}

// 控制「後加材料」與「其他材料」現在是在輸入模式還是表格模式
const isEditingAddons = ref(true)
const isEditingLayers = ref(true)
//判斷現在是「新增」還是「編輯」
const isEdit = computed(() => route.params.id !== undefined)
// 整個口味表單的資料
const form = reactive({
    name: '',
    image: '',
    baseId: '',
    sixInch: 0,
    fourInch: 0,
    addons: [],
    layers: []
})
//  使用者剛選擇的圖片檔案 真正上傳 Supabase Storage 用
const selectedImageFile = ref(null)
//  找出「有勾選可以用在其他材料 / 層次」的分類 ID
const layerCategoryIds = computed(() => {
    return materialCategories.value
        .filter(category => category.useInLayers)
        .map(category => category.id)
})
//拿剛剛允許的分類 ID，去材料庫裡找出屬於這些分類的材料
const layerMaterials = computed(() => {
    return materials.value.filter(material =>
        layerCategoryIds.value.includes(
            material.categoryId
        )
    )
})

//頁面打開時載入資料
onMounted(async () => {
    // 先從 Supabase 取得最新口味、基底
    await Promise.all([
        loadRecipes(),
        loadBases(),
        loadMaterials(),
        loadPreparedRecipes(),
        loadMaterialCategories()
    ])
    // 如果現在是「新增口味」 不需要載入舊口味資料
    if (!isEdit.value) return
    // 如果是編輯，找出網址 id 對應的口味
    const recipe = recipes.value.find(
        item => item.id === route.params.id
    )
    // 找不到時回配方管理
    if (!recipe) {
        alert('找不到這個口味')
        router.push('/recipes')
        return
    }
    // 找不到時回配方管理
    form.name = recipe.name
    form.image = recipe.image || ''
    form.baseId = recipe.baseId

    form.sixInch = recipe.sizes?.sixInch || 0
    form.fourInch = recipe.sizes?.fourInch || 0

    form.addons = recipe.addons
        ? recipe.addons.map(item => ({ ...item }))
        : []
    // 找不到時回配方管理
    form.layers = recipe.layers
        ? recipe.layers.map(item => {
            // 先找這個名稱有沒有對應的半成品
            const matchedPrepared =
                preparedRecipes.value.find(
                    prepared =>
                        prepared.id === item.preparedId ||
                        prepared.name === item.name
                )
            // 再找材料庫有沒有對應材料
            const matchedMaterial =
                materials.value.find(
                    material =>
                        material.id === item.materialId ||
                        material.name === item.name
                )
            // 新資料本來就有 sourceType 舊資料則依名稱自動判斷
            const sourceType =
                item.sourceType ||
                (matchedPrepared
                    ? 'prepared'
                    : matchedMaterial
                        ? 'material'
                        : '')
            return {
                sourceType,
                preparedId:
                    item.preparedId ||
                    (
                        sourceType === 'prepared'
                            ? matchedPrepared?.id || ''
                            : ''
                    ),
                materialId:
                    item.materialId ||
                    (
                        sourceType === 'material'
                            ? matchedMaterial?.id || ''
                            : ''
                    ),
                name: item.name || '',
                sixInch: Number(item.sixInch || 0),
                fourInch: Number(item.fourInch || 0),
                stage: item.stage || 'afterBake'
            }
        })
        : []
    // 編輯既有口味時 預設先顯示確認後的表格
    isEditingAddons.value = false
    isEditingLayers.value = false
})
//  後加材料
// ＋新增後加材料
function selectAddonMaterial(addon) {
    const material = materials.value.find(
        item => item.id === addon.materialId
    )

    if (!material) return

    addon.name = material.name
}
function addAddon() {
    form.addons.push({
        materialId: '',
        name: '',
        sixInch: 0,
        fourInch: 0
    })
}

function removeAddon(index) {
    form.addons.splice(index, 1)
}
// 按「確定」把空白資料刪掉，切換成表格
function confirmAddons() {
    form.addons = form.addons.filter(
        item => item.materialId
    )
    isEditingAddons.value = false
}

// 按右上「編輯」回到輸入模式
function editAddons() {
    isEditingAddons.value = true
}
// 其他材料 / 層次
function addLayer() {
    form.layers.push({
        sourceType: 'prepared',
        materialId: '',
        preparedId: '',
        name: '',
        sixInch: 0,
        fourInch: 0,
        stage: 'afterBake'
    })
}
//控制其他材料的類型是半成品/材料
function changeLayerSource(layer) {
    layer.materialId = ''
    layer.preparedId = ''
    layer.name = ''
}
function selectPrepared(layer) {
    const prepared = preparedRecipes.value.find(
        item => item.id === layer.preparedId
    )

    if (!prepared) return

    layer.name = prepared.name
}
function selectLayerMaterial(layer) {
    const material = materials.value.find(
        item => item.id === layer.materialId
    )

    if (!material) return

    layer.name = material.name
}
function removeLayer(index) {
    form.layers.splice(index, 1)
}

function confirmLayers() {
    form.layers = form.layers.filter(
        item => item.name.trim()
    )

    isEditingLayers.value = false
}

function editLayers() {
    isEditingLayers.value = true
}

//把 stage 英文轉成畫面中文
function getStageName(stage) {
    const stageNames = {
        beforeBake: '烘烤前',
        afterBake: '烘烤後',
        filling: '夾層',
        decoration: '裝飾'
    }

    return stageNames[stage] || ''
}

//選擇口味圖片
function handleImageChange(event) {
    const file = event.target.files[0]

    if (!file) return

    selectedImageFile.value = file

    const reader = new FileReader()

    reader.onload = () => {
        form.image = reader.result
    }

    reader.readAsDataURL(file)
}
//把圖片上傳到 Supabase Storage

async function uploadImage() {
    const file = selectedImageFile.value

    if (!file) return form.image || ''

    if (file.size > 500 * 1024) {
        alert('展示圖片請選擇 500 KB 以下的圖片')
        return null
    }

    try {
        return await new Promise((resolve, reject) => {
            const reader = new FileReader()

            reader.onload = () => resolve(reader.result)
            reader.onerror = () => reject(reader.error)
            reader.readAsDataURL(file)
        })
    } catch (error) {
        console.error('圖片讀取失敗', error)
        alert('圖片讀取失敗')
        return null
    }
}
// 儲存整個口味 控制最下面「儲存 / 儲存修改」
async function saveRecipe() {
    if (!form.name.trim()) {
        alert('請輸入口味名稱')
        return
    }

    if (!form.baseId) {
        alert('請選擇基底')
        return
    }
    const imageUrl = await uploadImage()

    if (selectedImageFile.value && !imageUrl) {
        return
    }


    const recipeData = {
        id: isEdit.value
            ? route.params.id
            : crypto.randomUUID(),

        name: form.name.trim(),
        image: imageUrl || '',
        baseId: form.baseId,

        sizes: {
            sixInch: form.sixInch,
            fourInch: form.fourInch
        },

        addons: form.addons.map(addon => ({
            materialId: addon.materialId,
            name: addon.name,
            sixInch: addon.sixInch,
            fourInch: addon.fourInch
        })),
        layers: form.layers.map(item => ({
            sourceType: item.sourceType,
            materialId:
                item.sourceType === 'material'
                    ? item.materialId
                    : '',
            preparedId:
                item.sourceType === 'prepared'
                    ? item.preparedId
                    : '',
            name: item.name,
            sixInch: item.sixInch,
            fourInch: item.fourInch,
            stage: item.stage
        }))
    }

    // 編輯口味

    try {
        const user = auth.currentUser

        if (!user) {
            alert('請先登入')
            return
        }

        const existing = recipes.value.find(
            item => item.id === recipeData.id
        )

        const sortOrder = isEdit.value
            ? existing?.sortOrder || 0
            : Math.max(
                0,
                ...recipes.value.map(item => Number(item.sortOrder) || 0)
            ) + 1

        const recipeRef = doc(
            db, 'demoUsers', user.uid, 'recipes', recipeData.id
        )

        const firebaseData = {
            name: recipeData.name,
            image: recipeData.image,
            base_id: recipeData.baseId,
            sizes: recipeData.sizes,
            addons: recipeData.addons,
            layers: recipeData.layers,
            sort_order: sortOrder
        }

        if (isEdit.value) {
            await updateDoc(recipeRef, firebaseData)
        } else {
            await setDoc(recipeRef, firebaseData)
        }

        recipeData.sortOrder = sortOrder

        if (isEdit.value) {
            const index = recipes.value.findIndex(
                item => item.id === recipeData.id
            )

            if (index !== -1) {
                recipes.value[index] = recipeData
            }
        } else {
            recipes.value.push(recipeData)
        }
    } catch (error) {
        console.error('儲存配方失敗', error)
        alert('儲存配方失敗')
        return
    }

    router.push({
        path: '/recipes',
        query: {
            tab: 'recipes'
        }
    })
}


</script>

<style scoped></style>