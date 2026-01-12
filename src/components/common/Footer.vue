<template>
  <footer class="app-footer">
    <div class="footer-content">
      <div class="footer-info">
        <p>&copy; {{ new Date().getFullYear() }} Dawn Book. All rights reserved.</p>
        <p>专注于优质内容分享, 打造高品质阅读社区</p>
      </div>
      <div class="footer-links">
        <a href="#" class="footer-link">关于我们</a>
        <a href="#" class="footer-link">隐私政策</a>
        <a href="#" class="footer-link">用户协议</a>
        <a href="#" class="footer-link">联系我们</a>
      </div>
    </div>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.app-footer {
  background-color: var(--card-background);
  border-top: 1px solid var(--border-color);
  padding: 20px 0;
  margin-top: auto;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.footer-info {
  text-align: center;
  color: var(--text-secondary-color);
  font-size: 14px;
}

.footer-links {
  display: flex;
  gap: 20px;
}

.footer-link {
  color: var(--text-secondary-color);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s;
}

.footer-link:hover {
  color: var(--primary-color);
}

@media (max-width: 768px) {
  .footer-links {
    flex-wrap: wrap;
    justify-content: center;
    gap: 15px;
  }
  
  .footer-info {
    font-size: 13px;
  }
  
  .footer-link {
    font-size: 13px;
  }
}
</style>
