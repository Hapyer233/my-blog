/**
 * 博客主逻辑
 * 依赖：marked.js (CDN), data.js (BLOG_ARTICLES)
 */

/* ========== 工具函数 ========== */

// 格式化日期
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

// 获取 URL 参数
function getQueryParam(key) {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
}

// 获取所有标签及对应文章数
function getTagCounts() {
  const map = {};
  BLOG_ARTICLES.forEach(a => {
    a.tags.forEach(t => {
      map[t] = (map[t] || 0) + 1;
    });
  });
  return map;
}

/* ========== 首页：文章列表 ========== */

function renderHomePage() {
  const listEl = document.getElementById("article-list");
  const heroEl = document.getElementById("hero-section");
  if (!listEl) return;

  // 显示 Hero
  if (heroEl) heroEl.style.display = "";

  // 按日期降序排列
  const sorted = [...BLOG_ARTICLES].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  listEl.innerHTML = sorted
    .map(
      a => `
    <div class="article-card" onclick="location.href='article.html?id=${a.id}'">
      <h2><a href="article.html?id=${a.id}">${escapeHtml(a.title)}</a></h2>
      <div class="article-meta">
        <span>📅 ${formatDate(a.date)}</span>
        <span>👤 ${escapeHtml(a.author || "博主")}</span>
      </div>
      <p class="article-summary">${escapeHtml(a.summary)}</p>
      <div class="article-tags">
        ${a.tags.map(t => `<span class="tag" onclick="event.stopPropagation();location.href='tags.html?tag=${encodeURIComponent(t)}'">${escapeHtml(t)}</span>`).join("")}
      </div>
    </div>`
    )
    .join("");
}

/* ========== 文章详情页 ========== */

function renderArticlePage() {
  const id = getQueryParam("id");
  const detailEl = document.getElementById("article-detail");
  if (!detailEl || !id) {
    if (detailEl) detailEl.innerHTML = '<div class="empty">文章未找到 😢</div>';
    return;
  }

  const article = BLOG_ARTICLES.find(a => a.id === id);
  if (!article) {
    detailEl.innerHTML = '<div class="empty">文章未找到 😢</div>';
    return;
  }

  // 配置 marked
  if (window.marked) {
    marked.setOptions({ breaks: true, gfm: true });
  }

  document.title = `${article.title} - 我的生活博客`;

  detailEl.innerHTML = `
    <div class="article-detail-header">
      <h1>${escapeHtml(article.title)}</h1>
      <div class="article-meta">
        <span>📅 ${formatDate(article.date)}</span>
      </div>
      <div class="article-tags">
        ${article.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
      </div>
    </div>
    <div class="article-detail-body">
      ${window.marked ? marked.parse(article.content) : escapeHtml(article.content).replace(/\n/g, "<br>")}
    </div>
  `;
}

/* ========== 标签分类页 ========== */

function renderTagsPage() {
  const tagParam = getQueryParam("tag");
  const cloudEl = document.getElementById("tags-cloud");
  const resultEl = document.getElementById("tag-results");
  const titleEl = document.getElementById("tag-result-title");

  const tagCounts = getTagCounts();
  const tags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);

  // 渲染标签云
  if (cloudEl) {
    cloudEl.innerHTML = tags
      .map(
        ([tag, count]) =>
          `<span class="tag ${tagParam === tag ? "active" : ""}" onclick="location.href='tags.html?tag=${encodeURIComponent(tag)}'">${escapeHtml(tag)} (${count})</span>`
      )
      .join("");
  }

  // 如果有选中标签，显示对应文章
  if (tagParam && resultEl) {
    const filtered = BLOG_ARTICLES.filter(a => a.tags.includes(tagParam));
    if (titleEl) titleEl.textContent = `标签「${tagParam}」下的文章（共 ${filtered.length} 篇）`;

    resultEl.innerHTML = filtered.length
      ? filtered
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .map(
            a => `
        <div class="article-card" onclick="location.href='article.html?id=${a.id}'">
          <h2><a href="article.html?id=${a.id}">${escapeHtml(a.title)}</a></h2>
          <div class="article-meta">
            <span>📅 ${formatDate(a.date)}</span>
          </div>
          <p class="article-summary">${escapeHtml(a.summary)}</p>
        </div>`
          )
          .join("")
      : '<div class="empty">暂无文章</div>';
  } else if (resultEl) {
    // 显示所有文章
    if (titleEl) titleEl.textContent = "所有文章";
    resultEl.innerHTML = [...BLOG_ARTICLES]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(
        a => `
      <div class="article-card" onclick="location.href='article.html?id=${a.id}'">
        <h2><a href="article.html?id=${a.id}">${escapeHtml(a.title)}</a></h2>
        <div class="article-meta">
          <span>📅 ${formatDate(a.date)}</span>
        </div>
        <p class="article-summary">${escapeHtml(a.summary)}</p>
        <div class="article-tags">
          ${a.tags.map(t => `<span class="tag" onclick="event.stopPropagation();location.href='tags.html?tag=${encodeURIComponent(t)}'">${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>`
      )
      .join("");
  }
}

/* ========== 高亮当前导航 ========== */

function highlightNav() {
  const path = window.location.pathname;
  document.querySelectorAll(".nav a").forEach(a => {
    const href = a.getAttribute("href");
    if (!href) return;
    if (path.endsWith(href) || (path.endsWith("index.html") && href === "index.html") || (path.endsWith("/") && href === "index.html")) {
      a.classList.add("active");
    }
  });
}

/* ========== HTML 转义 ========== */

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ========== 初始化 ========== */

document.addEventListener("DOMContentLoaded", () => {
  highlightNav();

  // 根据页面决定渲染哪个部分
  const page = window.location.pathname.split("/").pop() || "index.html";

  if (page === "index.html" || page === "") {
    renderHomePage();
  } else if (page === "article.html") {
    renderArticlePage();
  } else if (page === "tags.html") {
    renderTagsPage();
  }
  // about.html 是纯静态，无需 JS 渲染
});
