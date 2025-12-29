/**
 * Vditor插件配置
 * 提供完整的Vditor配置和初始化逻辑
 * 确保Vditor使用本地资源, 避免外部资源依赖
 */

// 直接从npm包导入Vditor - 构建时会打包到bundle中
import Vditor from 'vditor'
// 导入本地Vditor样式
import '@/assets/vditor/index.css'

/**
 * Vditor基础配置
 * 所有Vditor实例共享的基础配置
 */
const VDITOR_BASE_CONFIG = {
  mode: 'wysiwyg',
  height: 500,
  width: '100%',
  placeholder: '开始撰写你的内容...',
  lang: 'zh_CN',
  
  // 完整工具栏配置, 包含所有核心功能
  toolbar: [
    'emoji',
    'headings',
    'bold',
    'italic',
    'strike',
    'link',
    '|',
    'list',
    'ordered-list',
    'check',
    'outdent',
    'indent',
    '|',
    'quote',
    'line',
    'code',
    'inline-code',
    '|',
    'table',
    'upload',
    'record',
    '|',
    'undo',
    'redo',
    '|',
    'fullscreen',
    'edit-mode'
  ],
  
  // 简化预览配置
  preview: {
    mode: 'both',
    actions: []
  },
  
  // 编辑器配置
  editorConfig: {
    autoFocus: true,
    // 启用工具栏提示
    toolbarTip: true
  },
  
  // 禁用缓存
  cache: { enable: false },
  customWysiwygToolbar: null
}

/**
 * 创建Vditor配置
 * 用于生成特定场景下的Vditor配置
 * @param {Object} customConfig - 自定义配置, 用于覆盖基础配置
 * @returns {Object} 合并后的Vditor配置
 */
export const createVditorConfig = (customConfig = {}) => {
  return {
    ...VDITOR_BASE_CONFIG,
    ...customConfig
  }
}

/**
 * 创建Vditor实例
 * @param {HTMLElement|string} el - 编辑器容器元素或选择器
 * @param {Object} options - Vditor配置选项
 * @returns {Vditor} Vditor实例
 */
export function createVditor(el, options = {}) {
  // 合并配置
  const vditorOptions = createVditorConfig(options)

  // 初始化Vditor
  try {
    console.log('开始初始化Vditor')
    const instance = new Vditor(el, vditorOptions)
    console.log('Vditor初始化成功')
    return instance
  } catch (error) {
    console.error('Vditor初始化失败:', error)
    // 返回null, 避免影响页面渲染
    return null
  }
}

/**
 * 动态加载Vditor
 * @returns {Promise<Vditor>} Vditor模块
 */
export async function loadVditor() {
  try {
    // 动态导入Vditor, 提高首屏加载速度
    const { default: Vditor } = await import('vditor')
    return Vditor
  } catch (error) {
    console.error('Vditor加载失败:', error)
    throw error
  }
}

// 导出Vditor, 方便直接使用
export default Vditor