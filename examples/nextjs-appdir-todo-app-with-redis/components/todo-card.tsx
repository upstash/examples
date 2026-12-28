"use client";
import { FC } from "react";
import DeleteTodo from "./delete-todo";
import { EditTodo } from "./edit-todo-form";

interface TodoCardProps {
  value: {
    todo: string;
    status: boolean;
  };
  id: string;
}

const TodoCard: FC<TodoCardProps> = ({ id, value }) => {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-md border bg-card px-3 py-2">
      <span className="flex-1 text-sm wrap-anywhere">{value.todo}</span>
      <EditTodo id={id} value={value} />
      <DeleteTodo id={id} />
    </div>
  );
};

export default TodoCard;
