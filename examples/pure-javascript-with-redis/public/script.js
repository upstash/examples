function createCard(element, className, innerText) {
  const e = document.createElement(element);
  e.href = "#";
  e.className = className;
  e.innerText = innerText;
  return e;
}

async function listTodos() {
  const response = await fetch("/api/todos");
  if (!response.ok) return;
  const todos = await response.json();
  document.querySelectorAll(".card").forEach((e) => e.remove());
  const grid = document.querySelector(".grid");
  for (const todo of todos) {
    grid.appendChild(createCard("a", "card", todo)).addEventListener("click", (event) => removeTodo(event, todo));
  }
}

async function removeTodo(event, todo) {
  event.preventDefault();
  const response = await fetch("/api/todos", { method: "DELETE", body: todo });
  if (response.ok) {
    listTodos();
  }
}

async function addTodo(event) {
  event.preventDefault();
  const input = event.target.elements.cardInput;
  const response = await fetch("/api/todos", { method: "POST", body: input.value });
  if (response.ok) {
    input.value = "";
    listTodos();
  }
}

window.onload = () => {
  document.querySelector(".cardForm").addEventListener("submit", (event) => addTodo(event));
  listTodos();
};
