(function () {
  "use strict";

  const STORAGE_KEY = "todos";
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const countEl = document.getElementById("todo-count");
  const clearBtn = document.getElementById("clear-completed");
  const filterBtns = document.querySelectorAll(".filter-btn");

  let todos = loadTodos();
  let currentFilter = "all";

  function loadTodos() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function getFilteredTodos() {
    if (currentFilter === "active") {
      return todos.filter(function (todo) { return !todo.completed; });
    }
    if (currentFilter === "completed") {
      return todos.filter(function (todo) { return todo.completed; });
    }
    return todos;
  }

  function updateCount() {
    const activeCount = todos.filter(function (todo) { return !todo.completed; }).length;
    countEl.textContent = activeCount + (activeCount === 1 ? " item left" : " items left");

    const hasCompleted = todos.some(function (todo) { return todo.completed; });
    clearBtn.hidden = !hasCompleted;
  }

  function render() {
    const filtered = getFilteredTodos();
    list.innerHTML = "";

    filtered.forEach(function (todo) {
      const li = document.createElement("li");
      li.className = "todo-item" + (todo.completed ? " todo-item--completed" : "");
      li.dataset.id = todo.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-item__checkbox";
      checkbox.checked = todo.completed;
      checkbox.setAttribute("aria-label", "Mark complete");

      const text = document.createElement("span");
      text.className = "todo-item__text";
      text.textContent = todo.text;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "todo-item__delete";
      deleteBtn.setAttribute("aria-label", "Delete todo");
      deleteBtn.textContent = "×";

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });

    updateCount();
  }

  function addTodo(text) {
    todos.unshift({
      id: generateId(),
      text: text.trim(),
      completed: false
    });
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    todos = todos.map(function (todo) {
      if (todo.id === id) {
        return { id: todo.id, text: todo.text, completed: !todo.completed };
      }
      return todo;
    });
    saveTodos();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter(function (todo) { return todo.id !== id; });
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(function (todo) { return !todo.completed; });
    saveTodos();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(function (btn) {
      btn.classList.toggle("filter-btn--active", btn.dataset.filter === filter);
    });
    render();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addTodo(text);
    input.value = "";
    input.focus();
  });

  list.addEventListener("click", function (e) {
    const item = e.target.closest(".todo-item");
    if (!item) return;

    const id = item.dataset.id;

    if (e.target.classList.contains("todo-item__checkbox")) {
      toggleTodo(id);
    }

    if (e.target.classList.contains("todo-item__delete")) {
      deleteTodo(id);
    }
  });

  clearBtn.addEventListener("click", clearCompleted);

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFilter(btn.dataset.filter);
    });
  });

  render();
})();
