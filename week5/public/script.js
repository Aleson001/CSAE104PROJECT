const API_URL = "https://jsonplaceholder.typicode.com/posts";

// Elements from index.html
const statusEl = document.getElementById("status");
const postsEl = document.getElementById("posts");
const retryBtn = document.getElementById("retry");

// Show a message. type is "loading", "error", or "" (clears it)
function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = type ? "status " + type : "status";
}

// Build one card for one post
function createCard(post) {
  const card = document.createElement("article");
  card.className = "card";

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = "Post " + post.id + " by user " + post.userId;

  const title = document.createElement("h2");
  title.textContent = post.title;

  const body = document.createElement("p");
  body.textContent = post.body;

  card.append(meta, title, body);
  return card;
}

async function loadPosts() {
  postsEl.innerHTML = "";
  retryBtn.hidden = true;
  showStatus("Loading posts...", "loading");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("The server answered with status " + response.status);
    }

    const posts = await response.json();
    posts.forEach((post) => postsEl.appendChild(createCard(post)));
    showStatus("", "");
  } catch (error) {
    console.error(error);
    showStatus("Could not load the posts. " + error.message + ". Check your connection and try again.", "error");
    retryBtn.hidden = false;
  }
}

retryBtn.addEventListener("click", loadPosts);

// Start when the page opens
loadPosts();

// ===== Loading screen (only shows on page reload) =====
window.addEventListener("load", () => {
  if (!document.documentElement.classList.contains("show-loading")) return;
  setTimeout(() => {
    document.body.classList.add("loaded");
    setTimeout(() => {
      document.getElementById("loading-screen").remove();
    }, 300);
  }, 1200);
});

// ===== Search: filters both static notices and fetched posts =====
const noticeSearch = document.getElementById("notice-search-input");
const noticeStatus = document.getElementById("search-status");

noticeSearch.addEventListener("input", () => {
  const query = noticeSearch.value.trim().toLowerCase();
  const items = document.querySelectorAll(".notice, .card");
  let matches = 0;

  items.forEach((item) => {
    const matchesQuery = item.textContent.toLowerCase().includes(query);
    item.hidden = !matchesQuery;
    if (matchesQuery) matches += 1;
  });

  noticeStatus.textContent = query
    ? `${matches} notice${matches === 1 ? "" : "s"} found`
    : "";
});