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
        <div class="material-list">
            <div v-for="material in filteredMaterials" :key="material.id" class="material-item">

                <div class="material-info">
                    <div class="material-name">
                        {{ material.name }}
                    </div>
                    <div class="material-category">
                        {{ material.category }}
                    </div>
                </div>

                <div class="material-right">
                    <div class="material-stock">
                        <span>
                            {{ getStockText(material) }}
                        </span>
                        <span v-if="isLowStock(material)" class="low-stock-icon">
                            ⚠
                        </span>
                    </div>

                    <!-- ⋯ 選單 -->
                    <div class="card-menu">
                        <button type="button" class="more-btn" @click.stop="toggleMenu(material.id)">
                            ⋯
                        </button>

                        <div v-if="openMenuId === material.id" class="menu-popup">
                            <button type="button" @click="editMaterial(material)">
                                編輯
                            </button>
                            <button type="button" class="delete-btn" @click="deleteMaterial(material)">
                                刪除
                            </button>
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
import { materials, loadMaterials } from '@/data/materials.js'
import { supabase } from '@/lib/supabaseClient.js'

const router = useRouter()

const openMenuId = ref(null)

function addMaterial() {
    router.push('/materials/new')
}


const searchText = ref('')
const activeCategory = ref('全部')

const categories = [
    '全部',
    '乳製品',
    '蛋類',
    '粉類',
    '茶類',
    '其他',
    '低庫存'
]

onMounted(async () => {
    await loadMaterials()
})


// 顯示用庫存文字
function getStockText(material) {
    const stock = Number(material.stockAmount || 0)
    const packageSize = Number(material.packageSize || 0)

    if (!packageSize || !material.packageUnit) {
        return `${stock} ${material.baseUnit}`
    }

    const fullPackages = Math.floor(stock / packageSize)
    const looseAmount = stock % packageSize

    if (looseAmount === 0) {
        return `${fullPackages}${material.packageUnit}`
    }

    if (fullPackages === 0) {
        return `${looseAmount}${material.baseUnit}`
    }

    return `${fullPackages}${material.packageUnit} + ${looseAmount}${material.baseUnit}`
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
                .includes(searchText.value.toLowerCase())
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

function toggleMenu(id) {
    openMenuId.value =
        openMenuId.value === id
            ? null
            : id
}

function editMaterial(material) {
    openMenuId.value = null
    router.push(`/materials/${material.id}`)
}

async function deleteMaterial(material) {
    const confirmDelete = confirm(
        `確定要刪除「${material.name}」嗎？`
    )

    if (!confirmDelete) return

    const { error } = await supabase
        .from('materials')
        .delete()
        .eq('id', material.id)

    if (error) {
        console.error('刪除材料失敗：', error)
        alert('刪除材料失敗')
        return
    }

    materials.value = materials.value.filter(
        item => item.id !== material.id
    )

    openMenuId.value = null
}
</script>