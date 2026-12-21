<template>
    <section class="material-view">

        <header class="page-header">
            <h1>材料庫存</h1>
        </header>
        <!-- 搜尋 + 新增 -->
        <div class="material-toolbar">
            <input v-model="searchText" type="text" placeholder="搜尋材料..." class="search-input">
            <button class="add-material-btn" @click="addMaterial">
                ＋ 新增材料
            </button>
        </div>
        <!-- 分類 -->
        <div class="category-tabs">
            <button v-for="category in categories" :key="category" type="button"
                :class="{ active: activeCategory === category }" @click="activeCategory = category">
                {{ category }}
            </button>
        </div>

        <!-- 材料列表 -->
        <div v-for="material in filteredMaterials" :key="material.id" class="material-item"
            @click="editMaterial(material)">
            <div class="material-info">
                <div class="material-name">
                    {{ material.name }}
                </div>

            </div>

            <div class="material-stock">
                <span>
                    x {{ getStockText(material) }}
                </span>

                <span v-if="isLowStock(material)" class="low-stock-icon">
                    ⚠
                </span>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { materials, loadMaterials } from '@/data/materials.js'
import { materialCategories, loadMaterialCategories } from '@/data/materialCategories.js'
import draggable from 'vuedraggable'
import { supabase } from '@/lib/supabaseClient.js'

const router = useRouter()


function addMaterial() {
    router.push('/materials/new')
}


function editMaterial(material) {
    router.push(`/materials/${material.id}`)
}


const searchText = ref('')
const activeCategory = ref('全部')


const categories = computed(() => [
    '全部',
    ...materialCategories.value.map(item => item.name),
    '低庫存'
])

onMounted(async () => {
    await Promise.all([
        loadMaterials(),
        loadMaterialCategories()
    ])
})

// 顯示用庫存文字
function getStockText(material) {
    const stock = Number(material.stockAmount || 0)
    const packageSize = Number(material.packageSize || 0)

    if (!packageSize) {
        return '0'
    }

    const ratio = stock / packageSize

    return Number(ratio.toFixed(1))
}

// 是否低庫存
function isLowStock(material) {
    return (
        material.lowStockAlert &&
        material.stockAmount <= material.lowStockThreshold
    )
}

// 搜尋 + 分類
const filteredMaterials = computed(() => {
    return materials.value.filter(material => {

        const matchSearch =
            material.name
                .toLowerCase()
                .includes(
                    searchText.value.toLowerCase()
                )

        let matchCategory = true

        if (activeCategory.value === '低庫存') {
            matchCategory = isLowStock(material)

        } else if (activeCategory.value !== '全部') {
            matchCategory =
                material.category === activeCategory.value
        }

        return matchSearch && matchCategory
    })
})
</script>