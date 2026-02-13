import { Draggable } from '@hello-pangea/dnd';
import type { TaskResponseDTO } from '@/types/api';
import { Badge } from '@/components/ui/badge';
import { Lock, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: TaskResponseDTO;
  index: number;
  onClick: (task: TaskResponseDTO) => void;
}

const statusColors: Record<string, string> = {
  CREATED: 'bg-amber-100 text-amber-800 border-amber-200',
  STARTED: 'bg-blue-100 text-blue-800 border-blue-200',
  IN_PROGRESS: 'bg-violet-100 text-violet-800 border-violet-200',
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200',
};

export default function TaskCard({ task, index, onClick }: TaskCardProps) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            'mb-2 cursor-pointer rounded-lg border bg-card p-3 shadow-sm transition-shadow hover:shadow-md',
            snapshot.isDragging && 'rotate-2 shadow-lg ring-2 ring-primary/30',
          )}
          onClick={() => onClick(task)}
        >
          <div className="mb-2 flex items-start justify-between gap-2">
            <h4 className="text-sm font-medium text-card-foreground leading-tight">{task.name}</h4>
            {task.IsBlocked && <Lock className="h-3.5 w-3.5 shrink-0 text-destructive" />}
          </div>

          {task.description && (
            <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
          )}

          <div className="flex items-center justify-between gap-2">
            <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', statusColors[task.status])}>
              {task.status.replace('_', ' ')}
            </Badge>
            {task.manager && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                <span className="max-w-[80px] truncate">{task.manager.name}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
