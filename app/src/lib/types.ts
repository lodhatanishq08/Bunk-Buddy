export type TaskPriority = "Low" | "Medium" | "High";
export type PlannerTask = {
  id: string;
  title: string;
  note: string;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
};

