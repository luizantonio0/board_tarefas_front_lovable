import { Droppable } from '@hello-pangea/dnd';
import type { TaskResponseDTO } from '@/types/api';
import TaskCard from './TaskCard';
import { Button } from '@/components/ui/button';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: TaskResponseDTO[];
  color: string;
  isFixed?: boolean;
  onAddTask?: () => void;
  onEditColumn?: () => void;
  onDeleteColumn?: () => void;
  onTaskClick: (task: TaskResponseDTO) => void;
}

export default function KanbanColumn({
  id, title, tasks, color, isFixed, onAddTask, onEditColumn, onDeleteColumn, onTaskClick,
}: KanbanColumnProps) {
  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-muted/60 border">
      {/* Header */}
      <div className={cn('flex items-center justify-between rounded-t-xl px-3 py-2.5 border-b', color)}>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">{title}</h3>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-background/80 px-1.5 text-[10px] font-medium text-foreground">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          {onAddTask && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onAddTask}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
          )}
          {!isFixed && (onEditColumn || onDeleteColumn) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEditColumn && (
                  <DropdownMenuItem onClick={onEditColumn}>
                    <Pencil className="mr-2 h-3.5 w-3.5" /> Editar
                  </DropdownMenuItem>
                )}
                {onDeleteColumn && (
                  <DropdownMenuItem onClick={onDeleteColumn} className="text-destructive">
                    <Trash2 className="mr-2 h-3.5 w-3.5" /> Deletar
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Task list */}
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              'flex-1 overflow-y-auto p-2 transition-colors min-h-[60px]',
              snapshot.isDraggingOver && 'bg-accent/40',
            )}
          >
            {tasks.map((task, i) => (
              <TaskCard key={task.id} task={task} index={i} onClick={onTaskClick} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
