<template>
    <section class="result-view">
        <header class="result-header">
            <!-- <button class="back-btn" @click="backToToday">
                < </button> -->
            <h1>製作結果</h1>
        </header>

        <div class="today-card">
            <div class="today-card-header">
                <h2>今日製作</h2>
                <button class="edit-btn" @click="editToday">
                    <i class="fa fa-pencil" aria-hidden="true"></i>編輯
                </button>
            </div>
            <div class="amount-layout">
                <div class="today-list">
                    <div v-for="item in todayProduction" :key="item.id" class="today-item">
                        <div class="today-item-name">
                            {{ item.name }}
                        </div>
                        <div class="today-item-size">
                            <span v-if="item.sixInch > 0">
                                <span>六吋</span> × <strong>{{ item.sixInch }}</strong>
                            </span>

                            <span v-if="item.fourInch > 0">
                                <span>四吋</span> × <strong>{{ item.fourInch }}</strong>
                            </span>
                        </div>
                    </div>
                </div>
                <div class="amount-total">
                    <div>
                        <span>六吋</span>
                        <div>
                            <strong>{{ totalSix }}</strong>
                            <span> 顆</span>
                        </div>

                    </div>

                    <div>
                        <span>四吋</span>
                        <div>
                            <strong>{{ totalFour }}</strong>
                            <span> 顆</span>
                        </div>
                        <!-- <strong>{{ totalFour }}</strong>
                        <span>顆</span> -->
                    </div>
                    <div>
                        <span>共</span>
                        <div>
                            <strong>{{ total }}</strong>
                            <span> 顆</span>
                        </div>
                        <!-- <strong>{{ total }}</strong>
                        <span>顆</span> -->
                    </div>
                </div>
            </div>




        </div>

        <section class="group-section">
            <div class="section-title">
                <h2>製作分組</h2>
                <p>之後這裡會依基底自動分組</p>
            </div>

            <div class="group-card">
                <div>
                    <strong>基底 A</strong>
                    <p>原味・檸檬・芝麻</p>
                </div>

                <span>查看 ＞</span>
            </div>

            <div class="group-card">
                <div>
                    <strong>基底 B</strong>
                    <p>鐵觀音・巧克力</p>
                </div>

                <span>查看 ＞</span>
            </div>
        </section>
    </section>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const todayProduction = ref(
    JSON.parse(sessionStorage.getItem('todayProduction')) || []
)

const totalSix = computed(() => {
    return todayProduction.value.reduce((sum, item) => {
        return sum + item.sixInch
    }, 0)
})

const totalFour = computed(() => {
    return todayProduction.value.reduce((sum, item) => {
        return sum + item.fourInch
    }, 0)
})

const total = computed(() => {
    return totalSix.value + totalFour.value
})

// function backToToday() {
//     router.push('/today')
// }

function editToday() {
    router.push({
        path: '/today',
        query: {
            edit: '1'
        }
    })
}
</script>
<style scoped></style>