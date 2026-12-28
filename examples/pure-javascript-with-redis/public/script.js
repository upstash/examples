const form = document.querySelector("#todoForm");
const list = document.querySelector("#todos");
const message = document.querySelector("#message");

async function request(method, todo) {
  const response = await fetch("/api/todos", { method, body: todo });
  if (!response.ok) throw new Error(`The server returned ${response.status}`);
  return response;
}

function createItem(todo) {
  const button = document.createElement("button");
  button.textContent = todo;
  button.addEventListener("click", () => update("DELETE", todo));

  const item = document.createElement("li");
  item.append(button);
  return item;
}

async function listTodos() {
  const response = await request("GET");
  const todos = await response.json();
  list.replaceChildren(...todos.map(createItem));
  message.textContent = todos.length ? "Click a todo to remove it." : "No todos yet. Add the first one above.";
}

/** Adds or removes a todo, or only lists them when there is no method. */
async function update(method, todo) {
  try {
    if (method) await request(method, todo);
    if (method === "POST") form.reset();
    await listTodos();
  } catch (error) {
    console.error(error);
    message.textContent = "Something went wrong. Please try again.";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  update("POST", form.elements.todo.value);
});

update();
