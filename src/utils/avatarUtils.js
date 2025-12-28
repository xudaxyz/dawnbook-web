/**
 * 头像工具函数
 * 用于生成用户默认头像
 */

/**
 * 生成用户首字母默认头像
 * @param {string} username - 用户名
 * @param {number} size - 头像尺寸（默认64px）
 * @param {boolean} isDarkMode - 是否为深色模式（默认false）
 * @returns {string} 生成的SVG头像字符串
 */
export function generateDefaultAvatar(username, size = 64, isDarkMode = false) {
  if (!username || typeof username !== 'string') {
    return getDefaultAvatar(size, isDarkMode)
  }
  
  // 提取首字母并转换为大写
  const initial = username.charAt(0).toUpperCase()
  
  // 定义主题颜色
  const lightTheme = {
    background: '#E6F7FF',
    text: '#1890FF'
  }
  
  const darkTheme = {
    background: '#262626',
    text: '#409EFF'
  }
  
  const theme = isDarkMode ? darkTheme : lightTheme
  
  // 生成SVG字符串
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${theme.background}" />
    <text x="${size / 2}" y="${size / 2}" text-anchor="middle" dominant-baseline="middle" font-size="${size * 0.4}" font-weight="600" fill="${theme.text}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif">
      ${initial}
    </text>
  </svg>`
}

/**
 * 获取默认头像URL
 * @param {number} size - 头像尺寸
 * @param {boolean} isDarkMode - 是否为深色模式
 * @returns {string} 默认头像URL
 */
export function getDefaultAvatarUrl(size = 64, isDarkMode = false) {
  // 根据主题返回不同的默认头像URL
  const avatarPath = '/default-avatar.svg'
  
  // SVG支持通过URL参数调整大小
  return `${avatarPath}?size=${size}`
}

/**
 * 获取默认头像SVG字符串
 * @param {number} size - 头像尺寸
 * @param {boolean} isDarkMode - 是否为深色模式
 * @returns {string} 默认头像SVG字符串
 */
export function getDefaultAvatar(size = 64, isDarkMode = false) {
  // 定义主题颜色
  const lightTheme = {
    background: '#E6F7FF',
    text: '#1890FF'
  }
  
  const darkTheme = {
    background: '#262626',
    text: '#409EFF'
  }
  
  const theme = isDarkMode ? darkTheme : lightTheme
  
  // 生成SVG字符串
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${theme.background}" />
    <text x="${size / 2}" y="${size / 2}" text-anchor="middle" dominant-baseline="middle" font-size="${size * 0.4}" font-weight="600" fill="${theme.text}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif">
      U
    </text>
  </svg>`
}

/**
 * 将SVG字符串转换为Data URL
 * @param {string} svgString - SVG字符串
 * @returns {string} Data URL
 */
export function svgToDataUrl(svgString) {
  // 编码SVG字符串
  const encodedSvg = encodeURIComponent(svgString)
  return `data:image/svg+xml;charset=utf-8,${encodedSvg}`
}

/**
 * 生成用户个性化头像Data URL
 * @param {string} username - 用户名
 * @param {number} size - 头像尺寸
 * @param {boolean} isDarkMode - 是否为深色模式
 * @returns {string} Data URL
 */
export function generateAvatarDataUrl(username, size = 64, isDarkMode = false) {
  const svgString = generateDefaultAvatar(username, size, isDarkMode)
  return svgToDataUrl(svgString)
}
