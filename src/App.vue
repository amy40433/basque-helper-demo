<template>
  <AppLayout>
    <router-view></router-view>
  </AppLayout>

</template>

<script setup>
import AppLayout from './components/AppLayout.vue';
import { onUnmounted } from 'vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebaseClient.js'
import { loadRecipes, loadBases, recipes, bases, preparedRecipes } from '@/data/recipes.js'

const unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (!user) {
        recipes.value = []
        bases.value = []
        preparedRecipes.value = []
        return
    }

    await Promise.all([
        loadBases(),
        loadRecipes(),
        loadPreparedRecipes()
    ])
})

onUnmounted(unsubscribe)
</script>


<style scoped lang="scss">

</style>
