<template>
    <section class="edit-recipe-view">
        <header class="edit-header">
            <button class="back-btn" @click="router.back()">
                <i class="fa fa-angle-left" aria-hidden="true"></i>
            </button>

            <h1>新增口味</h1>
        </header>

        <div class="form-group">
            <label>口味名稱</label>

            <input v-model="form.name" type="text" placeholder="例如：檸檬" />
        </div>

        <div class="form-group">
            <label>使用基底</label>

            <select v-model="form.baseId">
                <option value="" disabled>
                    請選擇基底
                </option>
                <option v-for="base in bases" :key="base.id" :value="base.id">
                    {{ base.name }}
                </option>
            </select>
        </div>

        <div class="form-group">
            <label>單顆基底重量</label>

            <div class="size-weight-grid">
                <div>
                    <span>六吋</span>
                    <div class="input-unit">
                        <input v-model.number="form.sixInch" type="number" min="0" />
                        <span>g</span>
                    </div>
                </div>

                <div>
                    <span>四吋</span>
                    <div class="input-unit">
                        <input v-model.number="form.fourInch" type="number" min="0" />
                        <span>g</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="section-block">
            <h2>後加材料</h2>

            <div v-for="(addon, index) in form.addons" :key="index" class="material-row layer-card">
                <div class="after-name">
                    <input v-model="addon.name" type="text" placeholder="材料名稱" class="material-name " />

                </div>
                <div class="after-g">
                    <div>
                        <span>六吋</span>
                        <input v-model.number="addon.sixInch" type="number" min="0" placeholder="六吋"
                            class="material-weight" />
                        <span>g</span>
                    </div>
                    <div>
                        <span>四吋</span>
                        <input v-model.number="addon.fourInch" type="number" min="0" placeholder="四吋"
                            class="material-weight" />
                        <span>g</span>
                    </div>
                </div>
                <button class="remove-btn" @click="removeAddon(index)">
                    ×
                </button>
            </div>

            <button class="add-row-btn" @click="addAddon">
                ＋ 新增後加材料
            </button>
        </div>

        <div class="section-block">
            <div class="section-title-row">
                <h2>其他材料 / 層次</h2>
                <span>選填</span>
            </div>

            <div v-for="(item, index) in form.layers" :key="index" class="layer-card">
                <div class="material-row">
                    <div class="other-after-name">
                        <input v-model="item.name" type="text" placeholder="材料名稱" class="material-name" />
                    </div>

                    <div class="other-after-g">
                        <div>
                            <span>六吋</span>
                            <input v-model.number="item.sixInch" type="number" min="0" placeholder="六吋"
                                class="material-weight" />
                            <span>g</span>
                        </div>
                        <div>
                            <span>四吋</span>
                            <input v-model.number="item.fourInch" type="number" min="0" placeholder="四吋"
                                class="material-weight" />
                            <span>g</span>
                        </div>
                    </div>


                    <button class="remove-btn" @click="removeLayer(index)">
                        ×
                    </button>
                </div>

                <div class="stage-row">
                    <label>加入階段</label>

                    <select v-model="item.stage">
                        <option value="beforeBake">烘烤前</option>
                        <option value="afterBake">烘烤後</option>
                        <option value="filling">夾層</option>
                        <option value="decoration">裝飾</option>
                    </select>
                </div>
            </div>

            <button class="add-row-btn" @click="addLayer">
                ＋ 新增其他材料
            </button>
        </div>

        <button class="save-btn" @click="saveRecipe">
            儲存
        </button>
    </section>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { bases } from '@/data/recipes.js'

const router = useRouter()


const form = reactive({
    name: '',
    baseId: '',
    sixInch: 0,
    fourInch: 0,
    addons: [],
    layers: []
})

function addAddon() {
    form.addons.push({
        name: '',
        sixInch: 0,
        fourInch: 0
    })
}

function removeAddon(index) {
    form.addons.splice(index, 1)
}

function addLayer() {
    form.layers.push({
        name: '',
        sixInch: 0,
        fourInch: 0,
        stage: 'afterBake'
    })
}

function removeLayer(index) {
    form.layers.splice(index, 1)
}

function saveRecipe() {
    console.log('儲存口味：', form)

    // 下一步再接 localStorage
}
</script>

<style scoped></style>