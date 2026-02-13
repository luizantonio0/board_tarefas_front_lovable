import { useState } from 'react';
import type { TaskResponseDTO, TaskUpdateDTO } from '@/types/api';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Lock, Unlock, Trash2, Pencil, Calendar, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  task: TaskResponseDTO | null;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const statusColors: Record<string, string> = {
  CREATED: 'bg-amber-100 text-amber-800',
  STARTED: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-violet-100 text-violet-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function TaskDetailModal({ task, open, onClose, onUpdate }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [blockReason, setBlockReason] = useState('');
  const [showBlock, setShowBlock] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!task) return null;

  const startEdit = () => {
    setForm({ name: task.name, description: task.description });
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: TaskUpdateDTO = { id: task.id, name: form.name, description: form.description };
      await api.updateTask(data);
      toast({ title: 'Tarefa atualizada!' });
      setEditing(false);
      onUpdate();
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.deleteTask(task.id);
      toast({ title: 'Tarefa deletada!' });
      onClose();
      onUpdate();
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    }
  };

  const handleBlock = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await api.blockTask({ taskId: task.id, userId: user.id, reasonBlocked: blockReason });
      toast({ title: 'Tarefa bloqueada!' });
      setShowBlock(false);
      setBlockReason('');
      onUpdate();
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleUnblock = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await api.unblockTask({ taskId: task.id, userId: user.id, reasonUnblocked: 'Desbloqueada' });
      toast({ title: 'Tarefa desbloqueada!' });
      onUpdate();
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (d: string | null) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {editing ? (
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="text-lg font-semibold" />
            ) : (
              <>
                {task.name}
                {task.IsBlocked && <Lock className="h-4 w-4 text-destructive" />}
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            <Badge variant="outline" className={cn('mt-1', statusColors[task.status])}>{task.status.replace('_', ' ')}</Badge>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {editing ? (
            <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} />
          ) : (
            <p className="text-sm text-muted-foreground">{task.description || 'Sem descrição'}</p>
          )}

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>Criador: {task.creator?.name || '—'}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>Manager: {task.manager?.name || '—'}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Criada: {formatDate(task.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Na coluna: {formatDate(task.enteredCurrentColumnAt)}</span>
            </div>
          </div>

          {/* Block section */}
          {task.blocked && task.blocked.length > 0 && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
              <h4 className="mb-1 text-sm font-medium text-destructive">Bloqueios</h4>
              {task.blocked.filter(b => b.blocked).map(b => (
                <p key={b.id} className="text-xs text-muted-foreground">• {b.reasonBlocked}</p>
              ))}
            </div>
          )}

          {showBlock && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Motivo do bloqueio</label>
              <Input value={blockReason} onChange={e => setBlockReason(e.target.value)} placeholder="Descreva o motivo" />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleBlock} disabled={saving || !blockReason}>Bloquear</Button>
                <Button size="sm" variant="outline" onClick={() => setShowBlock(false)}>Cancelar</Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-wrap gap-2">
          {editing ? (
            <>
              <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={startEdit}><Pencil className="mr-1 h-3.5 w-3.5" /> Editar</Button>
              {task.IsBlocked ? (
                <Button variant="outline" size="sm" onClick={handleUnblock} disabled={saving}><Unlock className="mr-1 h-3.5 w-3.5" /> Desbloquear</Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowBlock(true)}><Lock className="mr-1 h-3.5 w-3.5" /> Bloquear</Button>
              )}
              <Button variant="destructive" size="sm" onClick={handleDelete}><Trash2 className="mr-1 h-3.5 w-3.5" /> Deletar</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
