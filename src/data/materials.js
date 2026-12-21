// 讀取supbase裡的material材料資料
import { ref } from 'vue'
import { fetchDemoRows } from '@/data/recipes.js'

// 材料資料
export const materials = ref([])


// 從 Supabase 讀取材料
export async function loadMaterials() {
    const { data, error } = await fetchDemoRows('materials')

    if (error) {
        console.error('讀取材料失敗：', error)
        return
    }

    materials.value = data.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category || '',
        categoryId: item.category_id,
        sortOrder: Number(item.sort_order || 0),
        // 配方使用單位
        baseUnit: item.base_unit || 'g',
        // 外包裝單位
        packageUnit: item.package_unit || '',
        // 一包 / 一瓶 / 一條 = 多少 baseUnit
        packageSize: Number(item.package_size || 0),
        // 真正剩餘庫存
        stockAmount: Number(item.stock_amount || 0),
        // 低庫存警戒值
        lowStockThreshold: Number(
            item.low_stock_threshold || 0
        ),
        // 是否開啟提醒
        lowStockAlert: item.low_stock_alert ?? true,
        note: item.note || '',
        showInPrep: Boolean(item.show_in_prep),
    }))
}