// 用户相关类型
export const UserType = {
  id: Number,
  username: String,
  email: String,
  avatar: String,
  nickname: String,
  bio: String,
  role: Number,
  status: Number,
  created_at: String,
  updated_at: String
};

// 文章相关类型
export const ArticleType = {
  id: Number,
  title: String,
  content: String,
  summary: String,
  cover_image: String,
  author_id: Number,
  author: Object,
  category_id: Number,
  category: Object,
  tags: Array,
  views: Number,
  likes: Number,
  comments: Number,
  collections: Number,
  status: Number,
  is_top: Number,
  is_recommended: Number,
  created_at: String,
  updated_at: String
};

// 分类相关类型
export const CategoryType = {
  id: Number,
  name: String,
  slug: String,
  description: String,
  parent_id: Number,
  articles_count: Number,
  created_at: String,
  updated_at: String
};

// 标签相关类型
export const TagType = {
  id: Number,
  name: String,
  slug: String,
  articles_count: Number,
  created_at: String,
  updated_at: String
};

// 评论相关类型
export const CommentType = {
  id: Number,
  content: String,
  article_id: Number,
  article: Object,
  user_id: Number,
  user: Object,
  parent_id: Number,
  children: Array,
  likes: Number,
  created_at: String,
  updated_at: String
};

// 通知相关类型
export const NotificationType = {
  id: Number,
  user_id: Number,
  type: Number,
  content: String,
  is_read: Number,
  related_id: Number,
  created_at: String,
  updated_at: String
};

// 点赞相关类型
export const LikeType = {
  id: Number,
  user_id: Number,
  article_id: Number,
  created_at: String
};

// 收藏相关类型
export const CollectionType = {
  id: Number,
  user_id: Number,
  article_id: Number,
  created_at: String
};

// 登录请求类型
export const LoginRequestType = {
  username: String,
  password: String
};

// 注册请求类型
export const RegisterRequestType = {
  username: String,
  email: String,
  password: String,
  nickname: String
};

// 文章创建/更新请求类型
export const ArticleRequestType = {
  title: String,
  content: String,
  summary: String,
  cover_image: String,
  category_id: Number,
  tag_ids: Array,
  status: Number
};
