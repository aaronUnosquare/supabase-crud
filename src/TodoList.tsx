import { useState, useEffect } from "react";
import { type Todo } from "./types";
import supabase from "./supabase-client";

function TodoList() {
  const [todoList, setTodoList] = useState<Todo[]>([]);

  useEffect(() => {
    fetchTodos();

    const channels = supabase
      .channel("custom-insert-channel")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "TodoList" },
        (payload) => {
          console.log("Change received!", payload);

          setTodoList((prev) => [...prev, payload.new as Todo]);
        }
      )
      .subscribe();

    return () => {
      channels.unsubscribe();
    };
  }, []);

  const fetchTodos = async () => {
    const { data, error } = await supabase.from("TodoList").select("*");

    if (error) {
      console.log("Error fetching todos: ", error);
      return;
    }

    setTodoList(data);
  };

  const completeTask = async (isCompleted: boolean, id?: number) => {
    const { data, error } = await supabase
      .from("TodoList")
      .update({ isCompleted: !isCompleted })
      .eq("id", id)
      .single();

    if (error) {
      console.log("Error updating todo: ", error);
      return;
    }

    const updatedTodoList = todoList.map((todo: Todo) =>
      todo.id === id ? { ...todo, isCompleted: !isCompleted } : todo
    );

    setTodoList(updatedTodoList);
  };

  const deleteTask = async (id?: number) => {
    const { data, error } = await supabase
      .from("TodoList")
      .delete()
      .eq("id", id)
      .single();

    if (error) {
      console.log("Error deleting todo: ", error);
      return;
    }

    const updatedTodoList = todoList.filter((todo: Todo) => todo.id !== id);
    setTodoList(updatedTodoList);
  };

  return (
    <ul>
      {todoList.map((todo: Todo) => (
        <li key={todo.id}>
          <p>{todo.name}</p>
          <button onClick={() => completeTask(todo.isCompleted, todo.id)}>
            {todo.isCompleted ? "Undo" : "Complete Task"}
          </button>
          <button onClick={() => deleteTask(todo.id)}>Delete Task</button>
        </li>
      ))}
    </ul>
  );
}

export default TodoList;
