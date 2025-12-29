// 日期时间工具类

/**
 * 格式化时间字符串为指定格式
 * @param {string|Date} time - 时间字符串或Date对象
 * @param {string} format - 格式化模板 (默认: YYYY-MM-DD HH:mm)
 * @returns {string} 格式化后的时间字符串
 */
export const formatDate = (time, format = 'YYYY-MM-DD HH:mm') => {
  if (!time) return '';
  
  let date;
  try {
    // 处理不同类型的时间输入
    if (time instanceof Date) {
      date = time;
    } else if (typeof time === 'string') {
      // 处理不同格式的时间字符串
      // ISO格式: 2025-12-15T10:49:25 或 2025-12-15T10:49:25.000Z
      // 普通格式: 2025-12-15 10:49:25
      const normalizedTime = time.trim();
      date = new Date(normalizedTime);
      
      // 验证日期是否有效
      if (isNaN(date.getTime())) {
        throw new Error('无效的时间格式');
      }
    } else if (typeof time === 'number') {
      // 时间戳
      date = new Date(time);
    } else {
      throw new Error('不支持的时间类型');
    }
  } catch (error) {

    return time.toString();
  }

  // 提取日期各部分
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  // 根据模板替换
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 格式化时间 (相对时间/具体时间动态切换) 
 * @param {Date | number | string} time - 待格式化的时间 (Date实例/时间戳/合法时间字符串) 
 * @returns {string} 格式化结果 (1分钟内→刚刚 | 1分钟~7天→相对时间 | 超过7天→具体时间) 
 */
export const formatRelativeTime = (time) => {
  // 1. 基础参数校验: 过滤无效空值 (保留0时间戳) 
  if (time === undefined || time === null || time === '') return '';

  // 2. 安全解析时间, 捕获格式错误
  let targetDate;
  try {
    targetDate = time instanceof Date ? new Date(time.getTime()) : new Date(time);
    if (isNaN(targetDate.getTime())) throw new Error('无效时间格式');
  } catch (error) {

    return '无效时间';
  }

  // 3. 计算时间差 (仅处理过去时间, 未来时间按具体时间显示) 
  const now = Date.now();
  const diff = now - targetDate.getTime();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000; // 7天的毫秒数

  // 4. 超过7天 → 显示具体时间 (格式: YYYY-MM-DD HH:mm) 
  if (diff > sevenDaysMs || diff < 0) {
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const hour = String(targetDate.getHours()).padStart(2, '0');
    const minute = String(targetDate.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hour}:${minute}`;
  }

  // 5. 1分钟内 → 刚刚
  const oneMinuteMs = 60 * 1000;
  if (diff < oneMinuteMs) return '刚刚';

  // 6. 1分钟~7天 → 显示相对时间
  const timeUnits = [
    { unit: '天', value: 24 * 60 * 60 * 1000 },
    { unit: '小时', value: 60 * 60 * 1000 },
    { unit: '分钟', value: 60 * 1000 },
  ];

  for (const { unit, value } of timeUnits) {
    const count = Math.floor(diff / value);
    if (count > 0) return `${count}${unit}前`;
  }

  // 兜底 (理论上不会走到这里) 
  return '刚刚';
};

/**
 * 将时间字符串转换为Date对象
 * @param {string} timeString - 时间字符串
 * @returns {Date|null} Date对象或null (如果转换失败) 
 */
export const parseDate = (timeString) => {
  if (!timeString || typeof timeString !== 'string') return null;
  
  try {
    const date = new Date(timeString);
    return isNaN(date.getTime()) ? null : date;
  } catch (error) {

    return null;
  }
};

/**
 * 获取当前时间的ISO格式字符串
 * @returns {string} ISO格式时间字符串
 */
export const getCurrentISOString = () => {
  return new Date().toISOString();
};

/**
 * 获取当前时间的格式化字符串
 * @param {string} format - 格式化模板
 * @returns {string} 格式化后的当前时间字符串
 */
export const getCurrentFormattedDate = (format = 'YYYY-MM-DD HH:mm:ss') => {
  return formatDate(new Date(), format);
};

// 默认导出所有方法
export default {
  formatDate,
  formatRelativeTime,
  parseDate,
  getCurrentISOString,
  getCurrentFormattedDate
};
