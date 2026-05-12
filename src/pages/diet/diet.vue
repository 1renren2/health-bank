<template>
  <view class="diet-page">
    <view class="tabs">
      <view :class="['tab', mode === 'search' && 'active']" @click="mode = 'search'">搜索</view>
      <view :class="['tab', mode === 'barcode' && 'active']" @click="mode = 'barcode'">扫码</view>
      <view :class="['tab', mode === 'manual' && 'active']" @click="mode = 'manual'">手动</view>
    </view>

    <view v-if="mode === 'search'" class="search-box">
      <input v-model="keyword" placeholder="搜索食物..." @input="searchFood" />
      <view class="results" v-if="searchResults.length">
        <view v-for="food in searchResults" :key="food.name" class="result-item" @click="selectFood(food)">
          <text>{{ food.name }}</text>
          <text class="cal">{{ food.calories }}kcal/100g</text>
        </view>
      </view>
    </view>

    <view v-if="mode === 'barcode'" class="barcode-box">
      <input v-model="barcodeInput" placeholder="输入条形码数字" />
      <button @click="lookupBarcode">查询</button>
      <text v-if="barcodeResult">{{ barcodeResult.name }} - {{ barcodeResult.calories }}kcal/100g</text>
      <text v-if="barcodeError" class="error">{{ barcodeError }}</text>
    </view>

    <view class="form">
      <view class="field">
        <text class="label">餐次</text>
        <view class="meal-types">
          <view v-for="m in meals" :key="m.value" :class="['meal', form.meal_type === m.value && 'active']" @click="form.meal_type = m.value">{{ m.label }}</view>
        </view>
      </view>
      <view class="field">
        <text class="label">食物名称 *</text>
        <input v-model="form.food_name" placeholder="输入食物名称" />
      </view>
      <view class="field">
        <text class="label">热量 (kcal) *</text>
        <input v-model.number="form.calories" type="number" placeholder="输入热量" />
      </view>
      <view class="field" v-if="mode === 'barcode' && barcodeResult">
        <text class="label">克重 (g)</text>
        <input v-model.number="form.food_weight" type="number" placeholder="输入克重" @input="calcCalories" />
      </view>
      <view class="field">
        <text class="label">备注</text>
        <input v-model="form.note" placeholder="选填" />
      </view>
      <button class="submit" @click="submit">添加记录</button>
    </view>

    <view class="today-list">
      <text class="section-title">今日记录</text>
      <view v-for="record in dietStore.todayRecords" :key="record._id" class="record-item">
        <view class="record-info">
          <text class="record-name">{{ record.food_name }}</text>
          <text class="record-meta">{{ mealLabel(record.meal_type) }} · {{ record.calories }}kcal</text>
        </view>
        <text class="delete" @click="handleDelete(record._id)">删除</text>
      </view>
      <view v-if="!dietStore.todayRecords.length" class="empty-wrap">
        <text class="empty">今天还没有记录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useDietStore } from '@/stores/diet'
import foodsData from '@/static/data/foods.json'

const dietStore = useDietStore()

const mode = ref('search')
const keyword = ref('')
const searchResults = ref([])
const barcodeInput = ref('')
const barcodeResult = ref(null)
const barcodeError = ref('')

const meals = [
  { label: '早餐', value: 'breakfast' },
  { label: '午餐', value: 'lunch' },
  { label: '晚餐', value: 'dinner' },
  { label: '加餐', value: 'snack' }
]

const form = reactive({
  meal_type: 'breakfast',
  food_name: '',
  calories: null,
  food_weight: null,
  note: ''
})

function searchFood() {
  if (!keyword.value) { searchResults.value = []; return }
  searchResults.value = foodsData.filter(f => f.name.includes(keyword.value)).slice(0, 10)
}

function selectFood(food) {
  form.food_name = food.name
  form.calories = food.calories
  keyword.value = ''
  searchResults.value = []
}

async function lookupBarcode() {
  barcodeError.value = ''
  barcodeResult.value = null
  try {
    const res = await new Promise((resolve, reject) => {
      uni.request({
        url: `https://world.openfoodfacts.org/api/v2/product/${barcodeInput.value}.json`,
        success: resolve,
        fail: reject
      })
    })
    const data = res.data
    if (data.status === 1) {
      const p = data.product
      barcodeResult.value = { name: p.product_name, calories: Math.round(p.nutriments['energy-kcal_100g'] || 0) }
      form.food_name = p.product_name
      form.barcode = barcodeInput.value
    } else {
      barcodeError.value = '未找到该商品，请手动填写'
    }
  } catch (e) {
    barcodeError.value = '查询失败，请手动填写'
  }
}

function calcCalories() {
  if (barcodeResult.value && form.food_weight) {
    form.calories = Math.round(barcodeResult.value.calories * form.food_weight / 100)
  }
}

function mealLabel(type) {
  return meals.find(m => m.value === type)?.label || type
}

async function submit() {
  if (!form.food_name || !form.calories) {
    uni.showToast({ title: '请填写食物名称和热量', icon: 'none' })
    return
  }
  const today = new Date().toISOString().split('T')[0]
  await dietStore.addRecord({ ...form, date: today })
  form.food_name = ''; form.calories = null; form.food_weight = null; form.note = ''
  uni.showToast({ title: '添加成功', icon: 'success' })
}

async function handleDelete(id) {
  await dietStore.deleteRecord(id)
}

onMounted(async () => {
  await dietStore.fetchByDate()
})
</script>

<style scoped>
.diet-page { padding: 16px; background: #f8fafc; min-height: 100vh; }
.tabs { display: flex; gap: 8px; margin-bottom: 16px; }
.tab { flex: 1; text-align: center; padding: 10px; border-radius: 8px; background: #ffffff; color: #64748b; font-size: 14px; }
.tab.active { background: #3b82f6; color: white; }
.search-box input, .barcode-box input { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; font-size: 14px; width: 100%; box-sizing: border-box; background: #ffffff; }
.results { background: #ffffff; border-radius: 8px; margin-top: 8px; max-height: 200px; overflow-y: auto; }
.result-item { padding: 12px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; }
.cal { color: #94a3b8; font-size: 13px; }
.form { background: #ffffff; border-radius: 12px; padding: 16px; margin-top: 16px; }
.field { margin-bottom: 12px; }
.label { font-size: 13px; color: #64748b; margin-bottom: 4px; display: block; }
.field input { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; width: 100%; box-sizing: border-box; }
.meal-types { display: flex; gap: 8px; }
.meal { padding: 8px 16px; border-radius: 8px; background: #f1f5f9; font-size: 13px; }
.meal.active { background: #dbeafe; color: #3b82f6; }
.submit { background: #3b82f6; color: white; border: none; border-radius: 8px; padding: 14px; font-size: 16px; width: 100%; }
.today-list { margin-top: 20px; }
.section-title { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px; display: block; }
.record-item { background: #ffffff; border-radius: 8px; padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
.record-name { font-size: 14px; font-weight: 500; }
.record-meta { font-size: 12px; color: #94a3b8; display: block; margin-top: 2px; }
.delete { color: #ef4444; font-size: 13px; }
.empty-wrap { text-align: center; padding: 30px; }
.empty { color: #94a3b8; font-size: 14px; }
.error { color: #ef4444; font-size: 13px; display: block; margin-top: 8px; }
.barcode-box button { background: #3b82f6; color: white; border: none; border-radius: 8px; padding: 10px; margin-top: 8px; font-size: 14px; }
</style>
