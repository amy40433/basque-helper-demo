<template>
    <div class="flavor-item">
        <div class="flavor-header">
            <div class="flavor-image">
                <img :src="src" :alt="name">
            </div>
            <div class="flavor-name">
                {{ name }}
            </div>
        </div>

        <div class="size-list">
            <div class="size-row">
                <span class="size-label">六吋</span>

                <div class="quantity-control">
                    <button @click="minusSix" :disabled="sixInch === 0">
                        −
                    </button>

                    <input v-model.number="sixInch" class="quantity-input" type="number" inputmode="numeric" min="0" />

                    <button @click="addSix">
                        ＋
                    </button>
                </div>
            </div>

            <div class="size-row">
                <span class="size-label">四吋</span>

                <div class="quantity-control">
                    <button @click="minusFour" :disabled="fourInch === 0">
                        −
                    </button>

                    <input v-model.number="fourInch" class="quantity-input" type="number" inputmode="numeric" min="0" />

                    <button @click="addFour">
                        ＋
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
defineProps({
    name: {
        type: String,
        required: true
    },
    src: {
        type: String,
        required: true
    }
})

const sixInch = defineModel('sixInch', {
    type: Number,
    default: 0
})

const fourInch = defineModel('fourInch', {
    type: Number,
    default: 0
})

function addSix() {
    sixInch.value++
}

function minusSix() {
    if (sixInch.value > 0) {
        sixInch.value--
    }
}

function addFour() {
    fourInch.value++
}

function minusFour() {
    if (fourInch.value > 0) {
        fourInch.value--
    }
}
</script>

<style scoped></style>