// 讀取supbase裡的recipes口味bases基底prepared_recipes半成品資料
import { ref } from 'vue'
import { auth, db } from '@/lib/firebaseClient.js'
import { collection, getDocs } from 'firebase/firestore'
export async function fetchDemoRows(collectionName) {
    try {
        await auth.authStateReady()

        const user = auth.currentUser

        if (!user) {
            throw new Error('尚未登入')
        }

        const snapshot = await getDocs(
            collection(db, 'demoUsers', user.uid, collectionName)
        )

        const data = snapshot.docs.map(doc => ({
            ...doc.data(),
            id: doc.id
        }))

        data.sort((a, b) =>
            Number(a.sort_order || 0) - Number(b.sort_order || 0)
        )

        return { data, error: null }
    } catch (error) {
        return { data: [], error }
    }
}

export const bases = ref([])
// const savedBases = JSON.parse(
//     localStorage.getItem('bases')
// )
// export const bases = ref(
//     savedBases || defaultBases
// )
export const recipes = ref([])
// const savedRecipes = localStorage.getItem('recipes')
// export const recipes = ref(
//     savedRecipes
//         ? JSON.parse(savedRecipes)
//         : defaultRecipes
// )
export const preparedRecipes = ref([])

export async function loadRecipes() {
    const { data, error } = await fetchDemoRows('recipes')

    if (error) {
        console.error('讀取配方失敗：', error)
        return
    }

    recipes.value = data.map(item => ({
        id: item.id,
        name: item.name,
        image: item.image || '',
        baseId: item.base_id,

        sortOrder: Number(item.sort_order || 0),

        sizes: item.sizes || {
            sixInch: 0,
            fourInch: 0
        },

        addons: item.addons || [],
        layers: item.layers || []
    }))
}

export async function loadBases() {
    const { data, error } = await fetchDemoRows('bases')

    if (error) {
        console.error('讀取基底失敗：', error)
        return
    }

    bases.value = data.map(item => ({
        id: item.id,
        name: item.name,
        sortOrder: Number(item.sort_order || 0),
        ingredients: (item.ingredients || []).map(ingredient => ({
            materialId:
                ingredient.materialId ||
                ingredient.material_id ||
                '',
            name: ingredient.name || '',
            weight: Number(
                ingredient.weight || 0
            )
        }))
    }))
}


export async function loadPreparedRecipes() {
    const { data, error } = await fetchDemoRows('prepared_recipes')

    if (error) {
        console.error('讀取半成品配方失敗：', error)
        return
    }

    preparedRecipes.value = data.map(item => ({
        id: item.id,
        name: item.name,

        yieldWeight:
            Number(item.weight || 0),

        ingredients:
            (item.ingredients || []).map(ingredient => ({
                materialId:
                    ingredient.materialId ||
                    ingredient.material_id ||
                    '',

                name:
                    ingredient.name || '',

                weight:
                    Number(ingredient.weight || 0)
            })),

        instructions:
            item.instructions || '',

        sortOrder:
            Number(item.sort_order || 0)
    }))
}