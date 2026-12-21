import { createRouter, createWebHistory } from 'vue-router'
import { auth } from './lib/firebaseClient.js'
import RecipesView from './screens/RecipesView.vue'
import ResultView from './screens/ResultView.vue'
import TodayView from './screens/TodayView.vue'
import EditRecipeView from './screens/EditRecipeView.vue'
import EditBaseView from './screens/EditBaseView.vue'
import ResultDetailsView from './screens/ResultDetailsView.vue'
import MaterialView from './screens/MaterialView.vue'
import EditMaterialView from './screens/EditMaterialView.vue'
import EditPreparedRecipeView from './screens/EditPreparedRecipeView.vue'
import LoginView from './screens/LoginView.vue'




const routes = [
    {
        path: '/login',
        component: LoginView
    },
    {
        path: '/',
        name: 'TodayView',
        component: TodayView
    },
    {
        path: '/today',
        name: 'TodayView',
        component: TodayView
    },
    {
        path: '/result',
        name: 'ResultView',
        component: ResultView
    },
    {
        path: '/recipes',
        name: 'RecipesView',
        component: RecipesView
    },
    {
        path: '/recipes/new',
        name: 'NewRecipe',
        component: EditRecipeView
    },
    {
        path: '/recipes/:id',
        name: 'EditRecipe',
        component: EditRecipeView
    },
    {
        path: '/bases/new',
        name: 'NewBase',
        component: EditBaseView
    },
    {
        path: '/bases/:id',
        name: 'EditBase',
        component: EditBaseView
    },
    {
        path: '/result/base/:id',
        name: 'ResultDetails',
        component: ResultDetailsView
    },
    {
        path: '/material',
        name: 'MaterialView',
        component: MaterialView
    },
    {
        path: '/materials/new',
        name: 'EditMaterialView',
        component: EditMaterialView
    },
    {
        path: '/materials/:id',
        name: 'EditMaterialDetails',
        component: EditMaterialView
    },
    {
        path: '/prepared/new',
        name: 'EditPreparedRecipeView',
        component: EditPreparedRecipeView
    },
    {
        path: '/prepared/:id',
        name: 'EditPreparedRecipeDetails',
        component: EditPreparedRecipeView
    }


]


const router = createRouter({
    history: createWebHistory(),
    routes,
})

router.beforeEach(async (to) => {
    await auth.authStateReady()

    const isLoggedIn = !!auth.currentUser

    // 已登入又跑去 login
    if (to.path === '/login' && isLoggedIn) {
        return '/today'
    }

    // 沒登入，只允許待在 login
    if (to.path !== '/login' && !isLoggedIn) {
        return '/login'
    }
})

export default router
