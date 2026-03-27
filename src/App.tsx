import "./App.css";
import React, { useState, useEffect } from "react";
import { type Todo } from "./types";
import supabase from "./supabase-client";
import TodoList from "./TodoList";

function App() {
  const [todoList, setTodoList] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");

  const addTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newTodoData: Todo = {
      name: newTodo,
      isCompleted: false,
    };

    const { data, error } = await supabase
      .from("TodoList")
      .insert([newTodoData])
      .single();

    if (error) {
      console.log("Error adding todo: ", error);
      return;
    }

    setTodoList((prev) => [...prev, data]);
    setNewTodo("");
  };

  return (
    <div>
      <h1>Todo List</h1>
      <form onSubmit={addTodo}>
        <input
          type="text"
          placeholder="Add a todo"
          value={newTodo}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setNewTodo(e.target.value)
          }
        />
        <button type="submit">Add Todo item</button>
      </form>
      <TodoList />
    </div>
  );
}

export default App;
