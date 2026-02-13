import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, type DropResult } from '@hello-pangea/dnd';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { TaskBoardResponseDTO, TaskResponseDTO, TaskColumnResponseDTO, TaskStatus } from '@/types/api';
import KanbanColumn from '@/components/kanban/KanbanColumn';
import CreateTaskModal from '@/components/modals/CreateTaskModal';
import CreateColumnModal from '@/components/modals/CreateColumnModal';
import TaskDetailModal from '@/components/modals/TaskDetailModal';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus } from 'lucide-react';

// Fixed (front-end only) column definitions
const FIXED_COLUMNS: { id: string; title: string; status: TaskStatus; color: string }[] = [
  { id: '__CREATED', title: '🟡 Criadas', status: 'CREATED', color: 'bg-amber-50 text-amber-900' },
  { id: '__STARTED', title: '🔵 Iniciadas', status: 'STARTED', color: 'bg-blue-50 text-blue-900' },
];

const FIXED_COLUMNS_END: { id: string; title: string; status: TaskStatus; color: string }[] = [
  { id: '__COMPLETED', title: '✅ Concluídas', status: 'COMPLETED', color: 'bg-emerald-50 text-emerald-900' },
  { id: '__CANCELLED', title: '❌ Canceladas', status: 'CANCELLED', color: 'bg-red-50 text-red-900' },
];

export default function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [board, setBoard] = useState<TaskBoardResponseDTO | null>(null);
  const [allTasks, setAllTasks] = useState<TaskResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [createTaskCol, setCreateTaskCol] = useState<string | undefined>(undefined);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCreateColumn, setShowCreateColumn] = useState(false);
  const [editColumn, setEditColumn] = useState<{ id: string; title: string; description: string } | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskResponseDTO | null>(null);

  const fetchBoard = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getBoard(id);
      setBoard(data);
      // Collect all tasks from all columns + tasks without column (status-based)
      const columnTasks = data.taskColumns?.flatMap(c => c.tasks || []) || [];
      // Deduplicate by id
      const taskMap = new Map<string, TaskResponseDTO>();
      columnTasks.forEach(t => taskMap.set(t.id, t));
      setAllTasks(Array.from(taskMap.values()));
    } catch (err: any) {
      toast({ title: 'Erro ao carregar board', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => { fetchBoard(); }, [fetchBoard]);

  // Get tasks for a fixed column (by status, excluding those in IN_PROGRESS columns)
  const getFixedColumnTasks = (status: TaskStatus) => {
    return allTasks.filter(t => t.status === status);
  };

  // Get tasks for an IN_PROGRESS column
  const getColumnTasks = (colId: string) => {
    const col = board?.taskColumns?.find(c => c.id === colId);
    return col?.tasks || [];
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) return;

    const destId = destination.droppableId;
    const task = allTasks.find(t => t.id === draggableId);
    if (!task) return;

    try {
      if (destId.startsWith('__')) {
        // Moving to fixed column → update status
        const statusMap: Record<string, TaskStatus> = {
          '__CREATED': 'CREATED',
          '__STARTED': 'STARTED',
          '__COMPLETED': 'COMPLETED',
          '__CANCELLED': 'CANCELLED',
        };
        const newStatus = statusMap[destId];
        if (newStatus) {
          await api.updateTask({ id: task.id, status: newStatus });
        }
      } else {
        // Moving to IN_PROGRESS column → changeColumn
        await api.changeTaskColumn({ taskId: task.id, taskColumnId: destId });
      }
      await fetchBoard();
    } catch (err: any) {
      toast({ title: 'Erro ao mover tarefa', description: err.message, variant: 'destructive' });
    }
  };

  const handleDeleteColumn = async (colId: string) => {
    try {
      await api.deleteColumn(colId);
      toast({ title: 'Coluna deletada!' });
      fetchBoard();
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    }
  };

  const openCreateTaskInColumn = (colId?: string) => {
    setCreateTaskCol(colId);
    setShowCreateTask(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/40 p-4">
        <Skeleton className="mb-4 h-8 w-48" />
        <div className="flex gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-96 w-72 shrink-0 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <p className="text-muted-foreground">Board não encontrado</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="flex items-center gap-3 px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">{board.title}</h1>
            {board.description && <p className="text-xs text-muted-foreground">{board.description}</p>}
          </div>
          <div className="ml-auto">
            <Button size="sm" variant="outline" onClick={() => setShowCreateColumn(true)}>
              <Plus className="mr-1 h-3.5 w-3.5" /> Coluna
            </Button>
          </div>
        </div>
      </header>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-4">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4">
            {/* Fixed: CREATED */}
            {FIXED_COLUMNS.map(col => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={col.title}
                tasks={getFixedColumnTasks(col.status)}
                color={col.color}
                isFixed
                onAddTask={() => openCreateTaskInColumn()}
                onTaskClick={setSelectedTask}
              />
            ))}

            {/* Dynamic IN_PROGRESS columns */}
            {board.taskColumns?.map(col => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={`🟢 ${col.title}`}
                tasks={getColumnTasks(col.id)}
                color="bg-violet-50 text-violet-900"
                onAddTask={() => openCreateTaskInColumn(col.id)}
                onEditColumn={() => setEditColumn({ id: col.id, title: col.title, description: col.description })}
                onDeleteColumn={() => handleDeleteColumn(col.id)}
                onTaskClick={setSelectedTask}
              />
            ))}

            {/* Fixed: COMPLETED, CANCELLED */}
            {FIXED_COLUMNS_END.map(col => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                title={col.title}
                tasks={getFixedColumnTasks(col.status)}
                color={col.color}
                isFixed
                onTaskClick={setSelectedTask}
              />
            ))}
          </div>
        </DragDropContext>
      </div>

      {/* Modals */}
      <CreateTaskModal
        open={showCreateTask}
        onClose={() => setShowCreateTask(false)}
        boardId={board.id}
        columnId={createTaskCol}
        onCreated={fetchBoard}
      />
      <CreateColumnModal
        open={showCreateColumn || !!editColumn}
        onClose={() => { setShowCreateColumn(false); setEditColumn(null); }}
        boardId={board.id}
        editColumn={editColumn}
        onSaved={fetchBoard}
      />
      <TaskDetailModal
        task={selectedTask}
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onUpdate={fetchBoard}
      />
    </div>
  );
}
