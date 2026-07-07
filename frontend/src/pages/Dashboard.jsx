import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import Spinner from '../components/Spinner';
import { showToast } from '../components/Toast';

const Dashboard = () => {
  const { user, isFallbackActive } = useAuth();
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Fetch Tasks with filters
  const fetchTasks = useCallback(async (currentSearch, currentStatus) => {
    try {
      setLoading(true);
      const params = {};
      if (currentSearch) params.search = currentSearch;
      if (currentStatus && currentStatus !== 'All') params.status = currentStatus;
      
      const response = await API.get('/tasks', { params });
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      showToast('Could not load tasks, please check server connection', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search typing
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchTasks(search, statusFilter);
    }, 350); // 350ms delay

    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter, fetchTasks]);

  // Create or Update task handler
  const handleFormSubmit = async (taskData) => {
    try {
      if (editingTask) {
        // Update Action
        const taskId = editingTask.id || editingTask._id;
        const response = await API.put(`/tasks/${taskId}`, taskData);
        setTasks((prev) => 
          prev.map((t) => (t.id === taskId || t._id === taskId) ? response.data : t)
        );
        showToast('Task updated successfully', 'success');
      } else {
        // Create Action
        const response = await API.post('/tasks', taskData);
        setTasks((prev) => [response.data, ...prev]);
        showToast('Task created successfully', 'success');
      }
    } catch (error) {
      console.error('Form submission failed:', error);
      showToast(error.response?.data?.message || 'Failed to save task', 'error');
    }
  };

  // Delete task handler
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await API.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id && t._id !== id));
      showToast('Task deleted successfully', 'success');
    } catch (error) {
      console.error('Delete task failed:', error);
      showToast('Failed to delete task', 'error');
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Database Fallback warning banner */}
      {isFallbackActive && (
        <div className="mb-6 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-md flex items-start space-x-3 text-amber-400 animate-slide-down">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <span className="font-semibold block text-sm">Resilient Demo Mode Active</span>
            <p className="text-xs text-amber-400/85 mt-0.5 leading-relaxed">
              MongoDB is currently disconnected. TaskFlow has auto-fallback to local file database storage (`backend/data/db_fallback.json`). All operations are persistent. To test MongoDB Atlas, update the `.env` connection string.
            </p>
          </div>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Welcome, {user?.username} 👋
          </h2>
          <p className="text-slate-400 mt-1.5 text-sm">
            Here is your productivity roadmap. Stay focused, complete tasks.
          </p>
        </div>
        <div>
          <button
            onClick={handleCreateClick}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 border border-transparent rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            Add Task
          </button>
        </div>
      </div>

      {/* Filters and search panel */}
      <div className="glass-card rounded-xl p-4 border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        {/* Search bar */}
        <div className="relative flex-grow max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or description..."
            className="w-full glass-input pl-10"
          />
        </div>

        {/* Tab filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Pending', 'In Progress', 'Completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                statusFilter === tab
                  ? 'bg-brand-500/10 border-brand-500/30 text-brand-400 shadow-md'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Task card list grid */}
      {loading && tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Spinner size="large" />
          <p className="text-slate-400 text-sm mt-3 animate-pulse">Syncing tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        // Empty State card
        <div className="glass-card rounded-2xl border border-slate-800 p-12 text-center max-w-lg mx-auto animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-slate-900/60 border border-slate-800/80 flex items-center justify-center text-slate-500 mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h4 className="text-lg font-bold text-slate-350">No tasks found</h4>
          <p className="text-slate-400 text-sm mt-1 mb-6 leading-relaxed">
            {search || statusFilter !== 'All' 
              ? "We couldn't find any tasks matching your filters. Try adjusting your search query."
              : "No tasks yet. Create your first task to start organizing your workflow!"
            }
          </p>
          {!search && statusFilter === 'All' && (
            <button
              onClick={handleCreateClick}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-lg shadow-md hover:shadow-lg transition-all"
            >
              Create First Task
            </button>
          )}
        </div>
      ) : (
        // Cards Grid
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <TaskCard
              key={task.id || task._id}
              task={task}
              onEdit={handleEditClick}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}

      {/* Task Creation & Modification Modal */}
      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        task={editingTask}
      />
    </div>
  );
};

export default Dashboard;
