import { ref } from 'vue'
export const bases = ref([
    {
        id: 'base-a',
        name: '基底 A',
        ingredients: {
            leGall: 225,
            kiri: 50,
            sugar: 50,
            wholeEgg: 85,
            eggYolk: 18,
            cream: 220,
            cornstarch: 2
        }
    },
    {
        id: 'base-b',
        name: '基底 B',
        ingredients: {
            leGall: 225,
            kiri: 50,
            sugar: 56,
            wholeEgg: 85,
            eggYolk: 18,
            cream: 220,
            cornstarch: 2
        }
    },
        {
        id: 'base-c',
        name: '基底 C',
        ingredients: {
            leGall: 225,
            kiri: 50,
            sugar: 56,
            wholeEgg: 85,
            eggYolk: 18,
            cream: 220,
            cornstarch: 2
        }
    }
])

export const recipes = ref([
    {
        id: 'original',
        name: '原味',
        baseId: 'base-a',
        sizes: {
            sixInch: 680,
            fourInch: 263.8
        },
        addons: [
            {
                name: '香草籽',
                sixInch: 0.5,
                fourInch: 0.2
            },
            {
                name: '檸檬汁',
                sixInch: 2,
                fourInch: 0.8
            }
        ]
    },
    {
        id: 'lemon',
        name: '檸檬',
        baseId: 'base-a',
        sizes: {
            sixInch: 680,
            fourInch: 262.7
        },
        addons: [
            {
                name: '檸檬汁',
                sixInch: 8.5,
                fourInch: 3.3
            },
            {
                name: '檸檬凝乳',
                sixInch: 75,
                fourInch: 30
            }
        ]
    },
    {
        id: 'sesame',
        name: '芝麻',
        baseId: 'base-b',
        sizes: {
            sixInch: 515.6,
            fourInch: 200.1
        },
        addons: [
            {
                name: '芝麻醬',
                sixInch: 36,
                fourInch: 14
            },
            {
                name: '麻糬',
                sixInch: 130,
                fourInch: 50
            }
        ]
    },
    {
        id: 'tieguanyin',
        name: '鐵觀音',
        baseId: 'base-b',
        sizes: {
            sixInch: 656,
            fourInch: 254.3
        },
        addons: [
            {
                name: '茶粉',
                sixInch: 6.5,
                fourInch: 2.5
            },
            {
                name: '熱水',
                sixInch: 20,
                fourInch: 8
            }
        ]
    },
    {
        id: 'EarlGrey',
        name: '伯爵',
        baseId: 'base-b',
        sizes: {
            sixInch: 656,
            fourInch: 254.3
        },
        addons: [
            {
                name: '茶葉',
                sixInch: 3.5,
                fourInch: 1.4
            },
            {
                name: '茶粉',
                sixInch: 3.3,
                fourInch: 1.3
            },
            {
                name: '熱水',
                sixInch: 20,
                fourInch: 8
            }
        ]
    },
        {
        id: 'taro',
        name: '芋泥',
        baseId: 'base-a',
        sizes: {
            sixInch: 410,
            fourInch: 160
        },
        addons: [
            {
                name: '檸檬汁',
                sixInch: 1.5,
                fourInch: 0.6
            },
            {
                name: '芋泥底',
                sixInch: 270,
                fourInch: 105
            }
        ]
    },
])