"use client";

import axios from "axios";
import { Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "./ui/button";
import { WarningModal } from "./warning-modal";

type DeleteTodoProps = {
  id: string;
};

export const DeleteTodo: React.FC<DeleteTodoProps> = ({ id }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDeleteProject = async () => {
    setLoading(true);
    try {
      await axios.delete(`/api/todo/${id}`);
      setOpen(false);
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <WarningModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={handleDeleteProject}
        loading={loading}
      />

      <Button
        disabled={loading}
        variant="outline"
        size="sm"
        aria-label="Delete"
        onClick={() => setOpen(true)}
      >
        <Trash className="w-4 h-4" />
      </Button>
    </>
  );
};

export default DeleteTodo;
