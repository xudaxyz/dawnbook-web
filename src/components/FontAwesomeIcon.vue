<template>
  <i :class="[iconClasses, props.class]" :style="iconStyle"></i>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // Font Awesome图标名称，如 'fa-solid fa-user'
  name: {
    type: String,
    required: false
  },
  // Font Awesome图标名称（别名），支持数组格式 ['fas', 'fa-sun'] 或字符串格式 'fa-solid fa-sun'
  icon: {
    type: [String, Array],
    required: false
  },
  // 图标大小，如 '1x', '2x', 'lg', 'sm' 或具体像素值
  size: {
    type: [String, Number],
    default: '1x'
  },
  // 图标颜色
  color: {
    type: String,
    default: 'inherit'
  },
  // 是否旋转
  spin: {
    type: Boolean,
    default: false
  },
  // 是否脉冲旋转
  pulse: {
    type: Boolean,
    default: false
  },
  // 是否翻转
  flip: {
    type: String,
    default: '',
    validator: (value) => {
      return ['', 'horizontal', 'vertical', 'both'].includes(value)
    }
  },
  // 是否使用固定宽度
  fixedWidth: {
    type: Boolean,
    default: false
  },
  // 是否边框
  border: {
    type: Boolean,
    default: false
  },
  // 旋转角度
  rotation: {
    type: [String, Number],
    default: '',
    validator: (value) => {
      if (typeof value === 'string') {
        return ['', '90', '180', '270'].includes(value)
      }
      return true
    }
  },
  // 对齐方式
  pull: {
    type: String,
    default: '',
    validator: (value) => {
      return ['', 'left', 'right'].includes(value)
    }
  },
  // 自定义类名
  class: {
    type: String,
    default: ''
  }
})

// 计算图标类名
const iconClasses = computed(() => {
  // Use icon property if provided, otherwise use name property
  let iconName = props.icon || props.name
  if (!iconName) return []
  
  let classes = []
  
  // 处理不同的图标名称格式
  if (Array.isArray(iconName)) {
    // 数组格式: ['fas', 'fa-sun'] -> ['fa', 'fa-sun']
    if (iconName.length >= 2) {
      const prefix = iconName[0] // fas -> fa, far -> fa, fab -> fa
      const name = iconName[1]   // 'fa-sun'
      classes = ['fa', name.replace('fa-', 'fa-')]
    }
  } else {
    // 字符串格式: 'fa-solid fa-sun' -> ['fa-solid', 'fa-sun']
    const parts = iconName.split(' ')
    if (parts.length >= 2) {
      // 'fa-solid fa-sun' -> 'fa fa-sun'
      classes = ['fa', parts[1]]
    } else {
      // 只有一个词，如 'fa-sun'
      classes = ['fa', iconName]
    }
  }
  
  // 添加动画效果类
  if (props.spin) classes.push('fa-spin')
  if (props.pulse) classes.push('fa-pulse')
  if (props.flip) classes.push(`fa-flip-${props.flip}`)
  if (props.fixedWidth) classes.push('fa-fw')
  if (props.border) classes.push('fa-border')
  if (props.rotation) classes.push(`fa-rotate-${props.rotation}`)
  if (props.pull) classes.push(`fa-pull-${props.pull}`)
  
  // 处理大小
  if (typeof props.size === 'number') {
    // 不添加fa-*大小类，通过style控制
  } else if (['1x', '2x', '3x', '4x', '5x', 'lg', 'sm', 'xs'].includes(props.size)) {
    classes.push(`fa-${props.size}`)
  }
  
  return classes
})

// 计算图标样式
const iconStyle = computed(() => {
  const style = {}
  
  if (typeof props.size === 'number') {
    style.fontSize = `${props.size}px`
  }
  
  if (props.color !== 'inherit') {
    style.color = props.color
  }
  
  return style
})
</script>