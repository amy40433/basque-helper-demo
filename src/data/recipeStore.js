//recipes / bases 的資料存取集中管理
//Supabase 資料存取層

import { supabase } from '@/lib/supabaseClient.js'

export async function getRecipes() {
    const { data, error } = await supabase
        .from('recipes')
        .select('*')

    if (error) throw error

    return data
}

export async function getBases() {
    const { data, error } = await supabase
        .from('bases')
        .select('*')

    if (error) throw error

    return data
}

export async function createRecipe(recipe) {
    return await supabase
        .from('recipes')
        .insert(recipe)
}

export async function updateRecipe(id, recipe) {
    return await supabase
        .from('recipes')
        .update(recipe)
        .eq('id', id)
}

export async function deleteRecipe(id) {
    return await supabase
        .from('recipes')
        .delete()
        .eq('id', id)
}