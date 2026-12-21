// 讀取supbase裡的material_categories材料分類
import { ref } from 'vue'
import { fetchDemoRows } from '@/data/recipes.js'

export const materialCategories = ref([])

export async function loadMaterialCategories() {
    const { data, error } = await fetchDemoRows('material_categories')

    if (error) {
        console.error('讀取材料分類失敗：', error)
        return
    }

    materialCategories.value = data.map(item => ({
        id: item.id,
        name: item.name,

        useInLayers:
            Boolean(item.use_in_layers)
    }))
}