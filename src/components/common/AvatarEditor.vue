<template>
  <div class="avatar-editor">
    <div class="preview-container" ref="previewContainer">
      <img 
        ref="previewImage"
        :src="imageSrc" 
        alt="预览图片" 
        class="preview-image"
        @load="handleImageLoad"
        @error="handleImageError"
        @mousedown="handleMouseDown"
      >
      <!-- 截取框 -->
      <div class="crop-frame" v-if="showCropFrame">
        <div 
          class="crop-area"
          :style="cropAreaStyle"
          @mousedown="handleCropAreaMouseDown"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 定义组件属性
const props = defineProps({
  imageSrc: {
    type: String,
    required: true
  },
  cropSize: {
    type: Number,
    default: 200
  }
})

// 定义组件事件
const emit = defineEmits(['image-loaded', 'image-error', 'crop-changed'])

// 响应式数据
const previewContainer = ref(null)
const previewImage = ref(null)
const showCropFrame = ref(false)
const isDragging = ref(false)
const isCropDragging = ref(false)
const dragStartX = ref(0)
const dragStartY = ref(0)
const imageOffsetX = ref(0)
const imageOffsetY = ref(0)
const cropOffsetX = ref(0)
const cropOffsetY = ref(0)

// 计算属性
const cropAreaStyle = computed(() => {
  return {
    width: `${props.cropSize}px`,
    height: `${props.cropSize}px`,
    transform: `translate(calc(-50% + ${cropOffsetX.value}px), calc(-50% + ${cropOffsetY.value}px))`
  }
})

// 处理图片加载完成
const handleImageLoad = () => {
  showCropFrame.value = true
  emit('image-loaded')
}

// 处理图片加载错误
const handleImageError = () => {
  console.error('图片加载失败')
  emit('image-error', new Error('图片加载失败'))
}

// 处理鼠标按下 (拖动图片)
const handleMouseDown = (e) => {
  if (!previewImage.value) return
  
  isDragging.value = true
  dragStartX.value = e.clientX - imageOffsetX.value
  dragStartY.value = e.clientY - imageOffsetY.value
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

// 处理鼠标移动 (拖动图片)
const handleMouseMove = (e) => {
  if (!isDragging.value || !previewImage.value) return
  
  imageOffsetX.value = e.clientX - dragStartX.value
  imageOffsetY.value = e.clientY - dragStartY.value
  
  // 更新图片位置
  if (previewImage.value) {
    previewImage.value.style.transform = `translate(${imageOffsetX.value}px, ${imageOffsetY.value}px)`
  }
  
  // 触发裁剪变化事件
  emit('crop-changed', {
    offsetX: cropOffsetX.value,
    offsetY: cropOffsetY.value,
    imageOffsetX: imageOffsetX.value,
    imageOffsetY: imageOffsetY.value
  })
}

// 处理鼠标抬起
const handleMouseUp = () => {
  isDragging.value = false
  isCropDragging.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mousemove', handleCropAreaMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 处理截取框鼠标按下
const handleCropAreaMouseDown = (e) => {
  e.stopPropagation()
  isCropDragging.value = true
  dragStartX.value = e.clientX - cropOffsetX.value
  dragStartY.value = e.clientY - cropOffsetY.value
  
  document.addEventListener('mousemove', handleCropAreaMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

// 处理截取框鼠标移动
const handleCropAreaMouseMove = (e) => {
  if (!isCropDragging.value) return
  
  cropOffsetX.value = e.clientX - dragStartX.value
  cropOffsetY.value = e.clientY - dragStartY.value
  emit('crop-changed', {
    offsetX: cropOffsetX.value,
    offsetY: cropOffsetY.value,
    imageOffsetX: imageOffsetX.value,
    imageOffsetY: imageOffsetY.value
  })
}

// 重置编辑器
const resetEditor = () => {
  imageOffsetX.value = 0
  imageOffsetY.value = 0
  cropOffsetX.value = 0
  cropOffsetY.value = 0
  
  if (previewImage.value) {
    previewImage.value.style.transform = 'translate(0, 0)'
  }
}

// 获取截取后的图片
const getCroppedImage = (outputSize = 300) => {
  return new Promise((resolve, reject) => {
    if (!previewImage.value || !previewContainer.value) {
      reject(new Error('图片未加载'))
      return
    }
    
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // 设置Canvas尺寸
      canvas.width = outputSize
      canvas.height = outputSize
      
      // 绘制截取后的图片
      const img = previewImage.value
      const imgWidth = img.naturalWidth || img.width
      const imgHeight = img.naturalHeight || img.height
      
      // 获取容器尺寸
      const containerWidth = previewContainer.value.offsetWidth
      const containerHeight = previewContainer.value.offsetHeight
      
      // 计算图片的实际显示尺寸 (考虑object-fit: contain)
      const imgAspectRatio = imgWidth / imgHeight
      const containerAspectRatio = containerWidth / containerHeight
      
      let imgDisplayWidth, imgDisplayHeight
      if (imgAspectRatio > containerAspectRatio) {
        // 图片较宽, 以容器宽度为基准
        imgDisplayWidth = containerWidth
        imgDisplayHeight = containerWidth / imgAspectRatio
      } else {
        // 图片较高, 以容器高度为基准
        imgDisplayHeight = containerHeight
        imgDisplayWidth = containerHeight * imgAspectRatio
      }
      
      // 计算图片显示比例
      const imgScale = imgWidth / imgDisplayWidth
      
      // 计算截取区域大小
      const cropSize = props.cropSize
      const actualCropSize = cropSize * imgScale
      
      // 计算图片在容器中的偏移量 (居中显示)
      const imgOffsetX = (containerWidth - imgDisplayWidth) / 2
      const imgOffsetY = (containerHeight - imgDisplayHeight) / 2
      
      // 计算拖动后的图片位置
      const draggedImgX = imgOffsetX + imageOffsetX.value
      const draggedImgY = imgOffsetY + imageOffsetY.value
      
      // 计算截取框在容器中的位置 (中心)
      const cropCenterX = containerWidth / 2
      const cropCenterY = containerHeight / 2
      
      // 计算截取框相对于图片的位置
      const relativeCropX = cropCenterX - draggedImgX
      const relativeCropY = cropCenterY - draggedImgY
      
      // 转换为原始图片坐标
      const actualCropX = relativeCropX * imgScale
      const actualCropY = relativeCropY * imgScale
      
      // 计算截取起始位置
      const cropStartX = Math.max(0, actualCropX - actualCropSize / 2)
      const cropStartY = Math.max(0, actualCropY - actualCropSize / 2)
      
      // 确保截取区域在图片范围内
      const finalCropSize = Math.min(
        actualCropSize,
        imgWidth - cropStartX,
        imgHeight - cropStartY
      )
      
      // 绘制图片到Canvas
      ctx.drawImage(
        img, 
        cropStartX, 
        cropStartY, 
        finalCropSize, 
        finalCropSize, 
        0, 
        0, 
        outputSize, 
        outputSize
      )
      
      // 将Canvas转换为Blob
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('图片处理失败'))
        }
      }, 'image/jpeg', 0.9)
    } catch (error) {
      reject(error)
    }
  })
}

// 暴露组件方法
defineExpose({
  resetEditor,
  getCroppedImage,
  showCropFrame
})
</script>

<style scoped>
.avatar-editor {
  width: 100%;
  height: 100%;
}

.preview-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: move;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  transition: transform 0.1s ease;
}

/* 截取框样式 */
.crop-frame {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.crop-area {
  position: absolute;
  top: 50%;
  left: 50%;
  border: 2px solid #667eea;
  border-radius: 50%;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.3);
  pointer-events: auto;
  cursor: move;
  z-index: 10;
}
</style>