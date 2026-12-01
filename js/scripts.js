// ===== Seleção de elementos =====
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const editForm = document.querySelector("#edit-form");
const editInput = document.querySelector("#edit-input");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");
const searchInput = document.querySelector("#search-input");
const filterSelect = document.querySelector("#filter-select");
const emptyMsg = document.querySelector("#empty-msg");
const counter = document.querySelector("#counter");

const STORAGE_KEY = "todo-js-puro:tarefas";

// ===== Estado =====
let tasks = loadTasks();
let editingId = null;

// ===== Persistência (localStorage) =====
function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    // localStorage indisponível: o app continua funcionando sem salvar
  }
}

// ===== Renderização =====
function render() {
  const search = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;

  todoList.innerHTML = "";

  const visible = tasks.filter((t) => {
    const matchText = t.text.toLowerCase().includes(search);
    const matchStatus =
      filter === "all" ||
      (filter === "done" && t.done) ||
      (filter === "todo" && !t.done);
    return matchText && matchStatus;
  });

  visible.forEach((task) => todoList.appendChild(createTodoElement(task)));

  emptyMsg.classList.toggle("hide", visible.length > 0);

  const pending = tasks.filter((t) => !t.done).length;
  counter.textContent =
    tasks.length === 0
      ? "0 tarefas"
      : `${pending} a fazer · ${tasks.length - pending} feita(s)`;
}

function createTodoElement(task) {
  const li = document.createElement("li");
  li.className = "todo" + (task.done ? " done" : "");
  li.dataset.id = task.id;

  const title = document.createElement("h3");
  title.textContent = task.text; // textContent evita injeção de HTML

  li.appendChild(title);
  li.appendChild(createButton("finish-todo", "fa-check", "Concluir"));
  li.appendChild(createButton("edit-todo", "fa-pen", "Editar"));
  li.appendChild(createButton("remove-todo", "fa-xmark", "Remover"));
  return li;
}

function createButton(className, icon, label) {
  const btn = document.createElement("button");
  btn.className = className;
  btn.type = "button";
  btn.setAttribute("aria-label", label);
  btn.title = label;
  btn.innerHTML = `<i class="fa-solid ${icon}"></i>`;
  return btn;
}

// ===== Ações =====
function addTask(text) {
  tasks.push({ id: Date.now().toString(), text, done: false });
  saveTasks();
  render();
}

function toggleEditMode(show) {
  todoForm.classList.toggle("hide", show);
  editForm.classList.toggle("hide", !show);
  if (show) editInput.focus();
  else todoInput.focus();
}

// ===== Eventos =====
todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  addTask(text);
  todoInput.value = "";
  todoInput.focus();
});

todoList.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const li = btn.closest(".todo");
  const id = li.dataset.id;
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  if (btn.classList.contains("finish-todo")) {
    task.done = !task.done;
    saveTasks();
    render();
  } else if (btn.classList.contains("remove-todo")) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  } else if (btn.classList.contains("edit-todo")) {
    editingId = id;
    editInput.value = task.text;
    toggleEditMode(true);
  }
});

editForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = editInput.value.trim();
  const task = tasks.find((t) => t.id === editingId);
  if (task && text) {
    task.text = text;
    saveTasks();
    render();
  }
  editingId = null;
  toggleEditMode(false);
});

cancelEditBtn.addEventListener("click", () => {
  editingId = null;
  toggleEditMode(false);
});

// Desafio extra: busca (keyup) e filtro (change)
searchInput.addEventListener("keyup", render);
filterSelect.addEventListener("change", render);

// ===== Início =====
render();
