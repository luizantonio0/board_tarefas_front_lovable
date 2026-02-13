import { useState } from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { TaskColumnCreationDTO, TaskColumnUpdateDTO } from '@/types/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  boardId: string;
  editColumn?: { id: string; title: string; description: string } | null;
  onSaved: () => void;
}

export default function CreateColumnModal({ open, onClose, boardId, editColumn, onSaved }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [title, setTitle] = useState(editColumn?.title || '');
  const [description, setDescription] = useState(editColumn?.description || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (editColumn) {
        const data: TaskColumnUpdateDTO = { id: editColumn.id, title, description };
        await api.updateColumn(data);
        toast({ title: 'Coluna atualizada!' });
      } else {
        const data: TaskColumnCreationDTO = { title, description, author: user.id, taskBoard: boardId };
        await api.createColumn(data);
        toast({ title: 'Coluna criada!' });
      }
      setTitle('');
      setDescription('');
      onClose();
      onSaved();
    } catch (err: any) {
      toast({ title: 'Erro', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editColumn ? 'Editar Coluna' : 'Nova Coluna'}</DialogTitle>
          <DialogDescription>{editColumn ? 'Atualize os dados da coluna' : 'Crie uma nova coluna IN_PROGRESS'}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Título</label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nome da coluna" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Descrição</label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Descrição" rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={saving || !title}>{saving ? 'Salvando...' : editColumn ? 'Salvar' : 'Criar'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
