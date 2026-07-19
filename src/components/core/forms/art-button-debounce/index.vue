<template>
  <ElButton v-bind="$attrs" :loading="loading" @click="handleClick">
    <slot></slot>
  </ElButton>
</template>

<script setup lang="ts">
  defineOptions({ name: 'ArtButtonDebounce' })

  const props = defineProps({
    onClick: {
      type: Function,
      required: true
    },
    delay: {
      type: Number,
      default: 1000
    }
  })

  const loading = ref(false)

  const handleClick = async (...args: any[]) => {
    if (loading.value) return
    loading.value = true
    try {
      // 将收集到的参数透传给父组件的 onClick 函数
      await props.onClick(...args)
    } finally {
      setTimeout(() => {
        loading.value = false
      }, props.delay)
    }
  }
</script>
