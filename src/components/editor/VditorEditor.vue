<template>
  <div class="vditor-editor-wrapper">
    <div ref="editorRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, defineProps, defineEmits, nextTick } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  mode: {
    type: String,
    default: 'wysiwyg'
  },
  height: {
    type: [Number, String],
    default: 500
  },
  placeholder: {
    type: String,
    default: '开始撰写你的文章...'
  }
})

const emit = defineEmits(['update:modelValue', 'ready'])

const editorRef = ref(null)
let vditorInstance = null
let isReady = false

// 初始化编辑器
const initEditor = async () => {
  // 确保DOM已经渲染
  await nextTick()
  
  if (!editorRef.value) {
    console.error('编辑器容器元素不存在')
    return
  }
  
  try {
    // 清除可能存在的旧实例
    if (vditorInstance) {
      vditorInstance.destroy()
      vditorInstance = null
    }
    
    // 动态导入createVditor函数, 只在需要时加载
    const { createVditor } = await import('@/plugins/vditor')
    
    // 创建新实例
    vditorInstance = createVditor(editorRef.value, {
      mode: props.mode,
      height: props.height,
      placeholder: props.placeholder,
      
      // 初始化完成后执行
      after() {
        isReady = true
        // 设置初始值
        if (props.modelValue) {
          vditorInstance.setValue(props.modelValue)
        }
        emit('ready', vditorInstance)
      },
      
      // 内容变化时通知父组件
      input(value) {
        emit('update:modelValue', value)
      }
    })
  } catch (error) {
    console.error('Vditor初始化失败:', error)
  }
}

// 监听内容变化(外部更新)
watch(
  () => props.modelValue,
  (newValue, oldValue) => {
    if (vditorInstance && isReady && newValue !== oldValue) {
      // 只有当值不同时才更新, 避免无限循环
      const currentValue = vditorInstance.getValue()
      if (newValue !== currentValue) {
        vditorInstance.setValue(newValue)
      }
    }
  }
)

// 监听模式变化
watch(
  () => props.mode,
  (newMode) => {
    if (vditorInstance && isReady) {
      vditorInstance.setMode(newMode)
    }
  }
)

// 监听高度变化
watch(
  () => props.height,
  (newHeight) => {
    if (vditorInstance && isReady) {
      vditorInstance.setHeight(newHeight)
    }
  }
)

// 组件挂载时初始化
onMounted(() => {
  initEditor()
})

// 组件卸载前销毁实例
onBeforeUnmount(() => {
  if (vditorInstance) {
    vditorInstance.destroy()
    vditorInstance = null
    isReady = false
  }
})

// 暴露方法给父组件
defineExpose({
  // 获取编辑器实例
  getInstance() {
    return vditorInstance
  },
  
  // 获取当前内容
  getValue() {
    return vditorInstance?.getValue() || ''
  },
  
  // 设置内容
  setValue(value) {
    if (vditorInstance && isReady) {
      vditorInstance.setValue(value)
    }
  },
  
  // 聚焦编辑器
  focus() {
    vditorInstance?.focus()
  },
  
  // 设置模式
  setMode(mode) {
    if (vditorInstance && isReady) {
      vditorInstance.setMode(mode)
    }
  }
})
</script>

<style scoped>
.vditor-editor-wrapper {
  width: 100%;
  /* 使用固定高度确保编辑器区域能够显示 */
  height: 500px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

/* 确保编辑器容器有高度 */
:deep(.vditor) {
  height: 100%;
  min-height: 500px;
}

/* 确保编辑器内容区域有高度 */
:deep(.vditor-content) {
  height: calc(100% - 40px);
}
</style>