import React, { useState } from 'react';
import type { Task } from '../types';
import { Tag, Button, priorityToColor, Modal, Input, Label, Select } from '../components/UI';
import { TaskStatus, Priority } from '../types';
import { PlusIcon, EditIcon, Trash2Icon } from '../components/Icons';

interface TaskItemProps {
    task: Task;
    onToggleStatus: (id: string) => void;
    onEdit: () => void;
    onDelete: () => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleStatus, onEdit, onDelete }) => (
  <div className="flex items-center p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 group">
    <input 
        type="checkbox" 
        className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-4 cursor-pointer" 
        checked={task.status === TaskStatus.Completed}
        onChange={() => onToggleStatus(task.id)}
    />
    <div className="flex-1">
      <p className={`text-sm font-medium ${task.status === TaskStatus.Completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>{task.title}</p>
      <p className="text-xs text-gray-500 mt-0.5">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
    </div>
    <Tag color={priorityToColor(task.priority)}>{task.priority}</Tag>
    <div className="ml-4 opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
        <Button variant="ghost" size="sm" onClick={onEdit}><EditIcon className="w-4 h-4" /></Button>
        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={onDelete}><Trash2Icon className="w-4 h-4" /></Button>
    </div>
  </div>
);

const TaskList: React.FC<{ title: string; tasks: Task[]; children: (task: Task) => React.ReactNode }> = ({ title, tasks, children }) => (
  <div>
    <h3 className="px-4 text-md font-semibold text-gray-700 my-3">{title} ({tasks.length})</h3>
    <div className="rounded-lg border border-gray-200">
      {tasks.length > 0 ? (
        <div className="divide-y divide-gray-100">
        {tasks.map(task => children(task))}
        </div>
      ) : (
        <p className="p-4 text-sm text-center text-gray-500">No tasks in this category.</p>
      )}
    </div>
  </div>
);

interface TasksPageProps {
    tasks: Task[];
    onToggleStatus: (id: string) => void;
    onAddTask: (task: Omit<Task, 'id'>) => Promise<void>;
    onUpdateTask: (task: Task) => Promise<void>;
    onDeleteTask: (id: string) => Promise<void>;
}

const TasksPage: React.FC<TasksPageProps> = ({ tasks, onToggleStatus, onAddTask, onUpdateTask, onDeleteTask }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openModalForNew = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openModalForEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
        onDeleteTask(id);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const taskData = Object.fromEntries(formData.entries()) as Omit<Task, 'id'>;
    
    try {
        if (editingTask) {
            await onUpdateTask({ ...editingTask, ...taskData });
        } else {
            await onAddTask(taskData);
        }
        setIsModalOpen(false);
    } catch (error) {
        console.error("Failed to save task", error);
        alert("Error: Could not save task.");
    } finally {
        setIsSubmitting(false);
    }
  };
  
  const today = new Date();
  const todayString = today.toISOString().split('T')[0];
  
  const tasksToday = tasks.filter(task => task.dueDate === todayString && task.status !== TaskStatus.Completed);
  const tasksUpcoming = tasks.filter(task => task.dueDate > todayString && task.status !== TaskStatus.Completed);
  const tasksCompleted = tasks.filter(task => task.status === TaskStatus.Completed);

  const renderTaskItem = (task: Task) => (
      <TaskItem 
        key={task.id} 
        task={task} 
        onToggleStatus={onToggleStatus} 
        onEdit={() => openModalForEdit(task)}
        onDelete={() => handleDelete(task.id)}
       />
  );

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
                <p className="text-gray-500 mt-1">Stay on top of your to-do list.</p>
            </div>
            <Button onClick={openModalForNew}>
                <PlusIcon className="w-5 h-5 mr-2" />
                Add Task
            </Button>
        </div>
        
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <TaskList title="Due Today" tasks={tasksToday}>{renderTaskItem}</TaskList>
        <TaskList title="Upcoming" tasks={tasksUpcoming}>{renderTaskItem}</TaskList>
        <TaskList title="Completed" tasks={tasksCompleted}>{renderTaskItem}</TaskList>
      </div>

       <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTask ? 'Edit Task' : 'Add Task'}>
        <form onSubmit={handleFormSubmit}>
            <div className="p-6 space-y-4">
                 <div>
                    <Label htmlFor="title">Task Title</Label>
                    <Input id="title" name="title" defaultValue={editingTask?.title} required/>
                </div>
                <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input id="dueDate" name="dueDate" type="date" defaultValue={editingTask?.dueDate} required/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="priority">Priority</Label>
                        <Select id="priority" name="priority" defaultValue={editingTask?.priority || Priority.Medium}>
                            {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="status">Status</Label>
                        <Select id="status" name="status" defaultValue={editingTask?.status || TaskStatus.Todo}>
                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </Select>
                    </div>
                </div>
            </div>
            <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-2">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Task'}</Button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default TasksPage;
