import { Form } from "react-router";

export type Todo = { id: string; text: string; status: boolean };

export default function TodoItem({ id, text, status }: Todo) {
  return (
    <div className="todo">
      <Form method="put">
        <input type="hidden" name="todo" defaultValue={JSON.stringify({ id, text, status })} />
        <button type="submit" className="checkbox" aria-label={status ? "Mark as not done" : "Mark as done"}>
          {status && "✓"}
        </button>
      </Form>

      <span className="text">{text}</span>
    </div>
  );
}
