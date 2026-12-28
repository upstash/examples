export default function Todo({ todo, deleteTodo, updateTodo }) {
  return (
    <li className={todo.status ? "done" : undefined}>
      <label>
        <input
          type="checkbox"
          checked={todo.status}
          onChange={() => updateTodo({ ...todo, status: !todo.status })}
        />
        <span>{todo.text}</span>
      </label>

      <button className="secondary" aria-label={`Delete ${todo.text}`} onClick={() => deleteTodo(todo.id)}>
        Delete
      </button>
    </li>
  );
}
