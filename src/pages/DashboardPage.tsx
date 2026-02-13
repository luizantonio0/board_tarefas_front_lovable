import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import type { TaskBoardResponseDTO, TaskBoardCreationDTO } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Plus, LayoutDashboard, LogOut, Trash2, Pencil, Columns3 } from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [boards, setBoards] = useState<TaskBoardResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editBoard, setEditBoard] = useState<TaskBoardResponseDTO | null>(null);
  const [form, setForm] = useState({ title: '', description: '' });
  const [saving, setSaving] = useState(false);

  const fetchBoards = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // The API doesn't have a list-all-boards endpoint, so we get user data
      // which includes taskBoards. We'll use getUserByLogin.
      const userData = await api.getUserByLogin(user.login);
      // If user has board IDs, fetch each. For now we'll try to get from user data.
      // Based on the User schema, user has taskBoards array.
      // But UserResponseDTO doesn't include taskBoards. We may need to adapt.
      // For now, let's store board references locally.
      const storedBoardIds: string[] = JSON.parse(localStorage.getItem(`boards_${user.id}`) || '[]');
      const boardPromises = storedBoardIds.map(id => api.getBoard(id).catch(() => null));
      const results = await Promise.all(boardPromises);
      setBoards(results.filter(Boolean) as TaskBoardResponseDTO[]);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBoards(); }, [user]);

  const addBoardId = (id: string) => {
    if (!user) return;
    const key = `boards_${user.id}`;
    const ids: string[] = JSON.parse(localStorage.getItem(key) || '[]');
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem(key, JSON.stringify(ids));
    }
  };

  const removeBoardId = (id: string) => {
    if (!user) return;
    const key = `boards_${user.id}`;
    const ids: string[] = JSON.parse(localStorage.getItem(key) || '[]');
    localStorage.setItem(key, JSON.stringify(ids.filter(i => i !== id)));
  };

  const handleCreate = async () => {
    if (!user) return;
    setSaving(true);
    try {
      //todo: trocar id por user.id, depois dos testes, e garantir que o backend esteja aceitando o id do autor corretamente
      const data: TaskBoardCreationDTO = { title: form.title, description: form.description, author: "7fa5fddb-16e8-4d08-9500-520a1c73a81d" };
      const board = await api.createBoard(data);
      addBoardId(board.id);
      setBoards(prev => [...prev, board]);
      setShowCreate(false);
      setForm({ title: '', description: '' });
      toast({ title: 'Board criado com sucesso!' });
    } catch (err: any) {
      toast({ title: 'Erro ao criar board', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editBoard) return;
    setSaving(true);
    try {
      const updated = await api.updateBoard({ id: editBoard.id, title: form.title, description: form.description });
      setBoards(prev => prev.map(b => b.id === updated.id ? updated : b));
      setEditBoard(null);
      setForm({ title: '', description: '' });
      toast({ title: 'Board atualizado!' });
    } catch (err: any) {
      toast({ title: 'Erro ao atualizar', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteBoard(id);
      removeBoardId(id);
      setBoards(prev => prev.filter(b => b.id !== id));
      toast({ title: 'Board deletado!' });
    } catch (err: any) {
      toast({ title: 'Erro ao deletar', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">TaskBoard</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Olá, {user?.name}</span>
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-6xl p-4">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-foreground">Meus Boards</h2>
          <Button onClick={() => { setForm({ title: '', description: '' }); setShowCreate(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Novo Board
          </Button>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <Card key={i}><CardHeader><Skeleton className="h-6 w-3/4" /><Skeleton className="mt-2 h-4 w-full" /></CardHeader></Card>
            ))}
          </div>
        ) : boards.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Columns3 className="mb-4 h-16 w-16 text-muted-foreground/50" />
            <h3 className="text-lg font-medium text-foreground">Nenhum board ainda</h3>
            <p className="mb-4 text-sm text-muted-foreground">Crie seu primeiro board para começar a organizar tarefas</p>
            <Button onClick={() => { setForm({ title: '', description: '' }); setShowCreate(true); }}>
              <Plus className="mr-2 h-4 w-4" /> Criar Board
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map(board => (
              <Card key={board.id} className="group cursor-pointer transition-shadow hover:shadow-md" onClick={() => navigate(`/board/${board.id}`)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{board.title}</CardTitle>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100" onClick={e => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setForm({ title: board.title, description: board.description }); setEditBoard(board); }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(board.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription>{board.description || 'Sem descrição'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">{board.taskColumns?.length || 0} colunas</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Create/Edit Modal */}
      <Dialog open={showCreate || !!editBoard} onOpenChange={open => { if (!open) { setShowCreate(false); setEditBoard(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editBoard ? 'Editar Board' : 'Novo Board'}</DialogTitle>
            <DialogDescription>{editBoard ? 'Atualize as informações do board' : 'Crie um novo board de tarefas'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Título</label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Nome do board" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Descrição</label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Descrição do board" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); setEditBoard(null); }}>Cancelar</Button>
            <Button onClick={editBoard ? handleUpdate : handleCreate} disabled={saving || !form.title}>
              {saving ? 'Salvando...' : editBoard ? 'Salvar' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
