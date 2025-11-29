// ======== Helpers =========
function uid() {
  return Math.random().toString(36).slice(2, 9);
}

const LS_KEY = "simple_tm_items";

// ======== App State =========
let mode = "note"; // note | task
let items = JSON.parse(localStorage.getItem(LS_KEY) || "[]");

// ======== DOM =========
const notesBtn = document.getElementById("notesBtn");
const tasksBtn = document.getElementById("tasksBtn");
const addBtn = document.getElementById("addBtn");
const typeSelect = document.getElementById("typeSelect");
const titleInput = document.getElementById("titleInput");
const bodyInput = document.getElementById("bodyInput");
const searchInput = document.getElementById("searchInput");
const itemsContainer = document.getElementById("itemsContainer");
const exportBtn = document.getElementById("exportBtn");
const seedBtn = document.getElementById("seedBtn");

// ======== UI Update =========
function render() {
  localStorage.setItem(LS_KEY, JSON.stringify(items));

  const keyword = searchInput.value.toLowerCase();

  const visible = items.filter(
    (it) =>
      it.type === mode &&
      (it.title.toLowerCase().includes(keyword) ||
        it.body.toLowerCase().includes(keyword))
  );

  itemsContainer.innerHTML = "";

  if (visible.length === 0) {
    itemsContainer.innerHTML = `<div style="padding:20px; color:#666;">No items found</div>`;
    return;
  }

  visible.forEach((item) => {
    const div = document.createElement("div");
    div.className = "item";

    div.innerHTML = `
      <div>
        <input type="checkbox" ${item.done ? "checked" : ""} data-id="${item.id}" class="tick">
        <span class="item-title" style="text-decoration:${item.done ? "line-through" : "none"}">
          ${item.title}
        </span>
      </div>

      <div class="item-body">${item.body}</div>

      <div class="actions">
        <button class="edit" data-id="${item.id}">Edit</button>
        <button class="delete" data-id="${item.id}">Delete</button>
      </div>
    `;

    itemsContainer.appendChild(div);
  });
}

// ======== Create =========
addBtn.onclick = () => {
  if (!titleInput.value.trim() && !bodyInput.value.trim()) return;

  items.unshift({
    id: uid(),
    title: titleInput.value.trim(),
    body: bodyInput.value.trim(),
    type: typeSelect.value,
    done: false,
    updatedAt: Date.now(),
  });

  titleInput.value = "";
  bodyInput.value = "";

  render();
};

// ======== Toggle mode =========
notesBtn.onclick = () => {
  mode = "note";
  notesBtn.classList.add("active");
  tasksBtn.classList.remove("active");
  render();
};

tasksBtn.onclick = () => {
  mode = "task";
  tasksBtn.classList.add("active");
  notesBtn.classList.remove("active");
  render();
};

// ======== Delegate events =========
itemsContainer.onclick = (e) => {
  const id = e.target.dataset.id;

  // toggle done
  if (e.target.classList.contains("tick")) {
    items = items.map((it) =>
      it.id === id ? { ...it, done: !it.done } : it
    );
    render();
  }

  // delete
  if (e.target.classList.contains("delete")) {
    items = items.filter((it) => it.id !== id);
    render();
  }

  // edit
  if (e.target.classList.contains("edit")) {
    const item = items.find((it) => it.id === id);
    const newTitle = prompt("Edit title", item.title);
    const newBody = prompt("Edit body", item.body);

    if (newTitle !== null) item.title = newTitle;
    if (newBody !== null) item.body = newBody;

    item.updatedAt = Date.now();
    render();
  }
};

// ======== Search =========
searchInput.oninput = render;

// ======== Export =========
exportBtn.onclick = () => {
  const blob = new Blob([JSON.stringify(items, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "task-manager-data.json";
  a.click();

  URL.revokeObjectURL(url);
};

// ======== Seed sample =========
seedBtn.onclick = () => {
  items = [
    {
      id: uid(),
      title: "Welcome",
      body: "This is your simple HTML + JS task manager!",
      type: "note",
      done: false,
      updatedAt: Date.now(),
    },
  ];

  render();
};

// INITIAL RENDER
render();
