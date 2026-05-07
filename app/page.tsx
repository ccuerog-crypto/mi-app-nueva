"use client";

import { useEffect, useMemo, useState } from "react";

interface Task {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

const FILTERS = [
  { key: "all", label: "Todas" },
  { key: "active", label: "Activas" },
  { key: "completed", label: "Completadas" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

const STORAGE_KEY = "mi-app-nueva-tasks";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Task[];
        setTasks(parsed);
      } catch {
        setTasks([]);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks, hydrated]);

  const addTask = () => {
    const value = text.trim();
    if (!value) return;

    const newTask: Task = {
      id: Date.now(),
      title: value,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setText("");
  };

  const deleteTask = (id: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const visibleTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((task) => !task.completed);
    if (filter === "completed") return tasks.filter((task) => task.completed);
    return tasks;
  }, [tasks, filter]);

  const summary = useMemo(() => {
    const active = tasks.filter((task) => !task.completed).length;
    const completed = tasks.filter((task) => task.completed).length;
    return { active, completed };
  }, [tasks]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        {/* Header Section */}
        <section className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-[0_25px_80px_-40px_rgba(15,23,42,0.8)] backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">
                Gestor de tareas
              </p>
              <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">
                Organiza tu día con estilo
              </h1>
              <p className="mt-3 max-w-2xl text-slate-400 sm:text-lg">
                Crea, completa y elimina tareas en una interfaz moderna, rápida y responsive.
              </p>
            </div>

            {/* Progress Stats */}
            <div className="rounded-3xl bg-slate-950/80 px-5 py-4 ring-1 ring-slate-700/70">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
                Progreso
              </p>
              <div className="mt-4 flex gap-4 text-sm sm:text-base">
                <div className="rounded-3xl bg-slate-800/80 px-4 py-3">
                  <p className="text-slate-400">Pendientes</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {summary.active}
                  </p>
                </div>
                <div className="rounded-3xl bg-slate-800/80 px-4 py-3">
                  <p className="text-slate-400">Completadas</p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {summary.completed}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Section */}
        <section className="rounded-[2rem] border border-slate-800 bg-slate-900/95 p-6 shadow-[0_24px_80px_-42px_rgba(15,23,42,0.9)] backdrop-blur-xl">
          {/* Input and Filters */}
          <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
            {/* Add Task Input */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 px-5 py-4 shadow-sm shadow-slate-950/20">
              <label className="block text-sm font-medium text-slate-300">
                Nueva tarea
              </label>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTask()}
                  placeholder="Agrega una nueva tarea..."
                />
                <button
                  className="inline-flex min-h-[56px] items-center justify-center rounded-3xl bg-cyan-500 px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 active:scale-95"
                  onClick={addTask}
                >
                  Agregar tarea
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 px-5 py-4 shadow-sm shadow-slate-950/20">
              <p className="text-sm font-medium text-slate-300">Filtros</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {FILTERS.map((item) => (
                  <button
                    key={item.key}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      filter === item.key
                        ? "bg-cyan-500 text-slate-950"
                        : "border border-slate-700 bg-slate-950/70 text-slate-300 hover:border-cyan-500 hover:text-cyan-100"
                    }`}
                    onClick={() => setFilter(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tasks List */}
          <div className="mt-8 rounded-[1.75rem] border border-slate-800 bg-slate-950/85 p-6">
            {visibleTasks.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/90 p-10 text-center text-slate-400">
                <p className="text-lg font-semibold text-white">No hay tareas aquí</p>
                <p className="mt-3 text-sm text-slate-400">
                  Agrega una tarea para comenzar a organizar tu lista.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {visibleTasks.map((task) => (
                  <li
                    key={task.id}
                    className="group flex flex-col gap-4 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-5 transition hover:border-cyan-500/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <button
                      className="flex flex-1 items-start gap-4 text-left sm:items-center"
                      onClick={() => toggleTask(task.id)}
                    >
                      <span
                        className={`grid h-10 w-10 place-items-center rounded-2xl border font-semibold ${
                          task.completed
                            ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                            : "border-slate-700 text-slate-400"
                        }`}
                      >
                        {task.completed ? "✔" : "○"}
                      </span>
                      <div>
                        <p
                          className={`text-base font-medium ${
                            task.completed
                              ? "text-slate-400 line-through"
                              : "text-white"
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Creada el{" "}
                          {new Date(task.createdAt).toLocaleDateString("es-ES", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-3 sm:justify-end">
                      <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs uppercase tracking-[0.25em] text-slate-500">
                        {task.completed ? "Completada" : "Pendiente"}
                      </span>
                      <button
                        className="rounded-3xl bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 hover:text-white active:scale-95"
                        onClick={() => deleteTask(task.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Clear Completed Button */}
            {tasks.some((task) => task.completed) ? (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-400">
                  Puedes limpiar las tareas completadas para mantener tu lista ordenada.
                </p>
                <button
                  className="inline-flex items-center justify-center rounded-3xl border border-rose-500/20 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 active:scale-95"
                  onClick={clearCompleted}
                >
                  Limpiar completadas
                </button>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
