<template>
    <div>
        <main class="page">
            <slot></slot>
        </main>

        <nav class="bottom-menu">
            <router-link to="/today" class="today-icon" :class="{ 'router-link-active': isTodayActive }">
                <span></span>
                <span>今日製作</span>
            </router-link>
            <router-link to="/recipes" class="recipes-icon" :class="{ 'router-link-active': isResultActive }">
                <span></span>
                <span>配方管理</span>
            </router-link>
            <router-link to="/material" class="material-icon" :class="{ 'router-link-active': isMaterialActive }">
                <span></span>
                <span>材料庫存</span>
            </router-link>

        </nav>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const isTodayActive = computed(() => {
    return (
        route.path.startsWith('/today') ||
        route.path.startsWith('/result')
    )
})

const isResultActive =computed(() =>{
    return(
        route.path.startsWith('/recipes/')||
        route.path.startsWith('/bases/')||
        route.path.startsWith('/prepared/')
        
    )
})

const isMaterialActive =computed(() =>{
    return(
        route.path.startsWith('/material')        
    )
})
</script>

<style scoped>
.page {
    min-height: 100vh;
    padding-bottom: 90px;
    background: #fffaf4;
}

.bottom-menu {
    display: flex;
    justify-content: space-around;
    position: fixed;
    bottom: 0;
    width: 100%;
    background: #ffffff;
    box-shadow: 0px -3px 3px rgb(0, 0, 0, 0.2);
}

.bottom-menu a {
    display: flex;
    padding: 10px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #3e3a39;
    font-weight: bold;
    width: calc(100% / 3);
}

.bottom-menu a.router-link-active,
.bottom-menu a:hover {
    background: #87766d;
    color: #ffffff;
}

.bottom-menu span:nth-of-type(1) {
    padding-bottom: 5px;
}

.bottom-menu .today-icon span:nth-of-type(1)::before {
    content: "";
    background: url(/src/assets/images/nav-icon01.png);
    width: 20px;
    height: 20px;
    display: block;
}

.bottom-menu .today-icon:hover span:nth-of-type(1):before,
.bottom-menu .today-icon.router-link-active span:nth-of-type(1)::before {
    background: url(/src/assets/images/nav-icon01-.png);
}

.bottom-menu .recipes-icon span:nth-of-type(1)::before {
    content: "";
    background: url(/src/assets/images/nav-icon02.png);
    width: 20px;
    height: 20px;
    display: block;
}

.bottom-menu .recipes-icon:hover span:nth-of-type(1):before,
.bottom-menu .recipes-icon.router-link-active span:nth-of-type(1)::before {
    background: url(/src/assets/images/nav-icon02-.png);
}

.bottom-menu .material-icon span:nth-of-type(1)::before {
    content: "";
    background: url(/src/assets/images/nav-icon03.png);
    width: 20px;
    height: 20px;
    display: block;
}

.bottom-menu .material-icon:hover span:nth-of-type(1):before,
.bottom-menu .material-icon.router-link-active span:nth-of-type(1)::before {
    background: url(/src/assets/images/nav-icon03-.png);
}
</style>