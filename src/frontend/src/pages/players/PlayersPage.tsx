import { useState } from 'react';
import { useGetAllPlayers, useKickPlayer, useBanPlayer, useMessagePlayer, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search, UserX, Ban, MessageSquare, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Player } from '../../backend';

export default function PlayersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [actionDialog, setActionDialog] = useState<'kick' | 'ban' | 'message' | null>(null);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');

  const { data: players = [], isLoading } = useGetAllPlayers();
  const { data: isAdmin } = useIsCallerAdmin();
  const kickPlayer = useKickPlayer();
  const banPlayer = useBanPlayer();
  const messagePlayer = useMessagePlayer();

  const filteredPlayers = players.filter(player =>
    player.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleKick = async () => {
    if (!selectedPlayer) return;
    await kickPlayer.mutateAsync({ playerId: selectedPlayer.id, reason });
    setActionDialog(null);
    setSelectedPlayer(null);
    setReason('');
  };

  const handleBan = async () => {
    if (!selectedPlayer) return;
    await banPlayer.mutateAsync({ playerId: selectedPlayer.id, reason });
    setActionDialog(null);
    setSelectedPlayer(null);
    setReason('');
  };

  const handleMessage = async () => {
    if (!selectedPlayer) return;
    await messagePlayer.mutateAsync({ playerId: selectedPlayer.id, message });
    setActionDialog(null);
    setSelectedPlayer(null);
    setMessage('');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarColor = (name: string) => {
    const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="glass-card p-6 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">Players</h1>
          <Badge variant="outline" className="text-lg">
            {players.filter(p => p.status === 'online').length} Online
          </Badge>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search players..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          </div>
        ) : filteredPlayers.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No players found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlayers.map((player) => (
              <div key={player.id} className="glass-card p-4 rounded-lg space-y-3 hover:scale-105 transition-transform">
                <div className="flex items-center space-x-3">
                  <Avatar className={cn('w-12 h-12', getAvatarColor(player.name))}>
                    <AvatarFallback>{getInitials(player.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">{player.name}</h3>
                    <div className="flex items-center space-x-2 text-sm">
                      <Badge variant={player.status === 'online' ? 'default' : 'secondary'}>
                        {player.status}
                      </Badge>
                      <span className="text-muted-foreground">Ping: {Number(player.ping)}ms</span>
                    </div>
                  </div>
                </div>

                {isAdmin && player.status === 'online' && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPlayer(player);
                        setActionDialog('kick');
                      }}
                      className="flex-1"
                    >
                      <UserX className="w-4 h-4 mr-1" />
                      Kick
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPlayer(player);
                        setActionDialog('ban');
                      }}
                      className="flex-1"
                    >
                      <Ban className="w-4 h-4 mr-1" />
                      Ban
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedPlayer(player);
                        setActionDialog('message');
                      }}
                      className="flex-1"
                    >
                      <MessageSquare className="w-4 h-4 mr-1" />
                      Message
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Kick Dialog */}
      <Dialog open={actionDialog === 'kick'} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kick Player</DialogTitle>
            <DialogDescription>
              Kick {selectedPlayer?.name} from the server
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleKick} disabled={kickPlayer.isPending}>
              {kickPlayer.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Kick'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban Dialog */}
      <Dialog open={actionDialog === 'ban'} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban Player</DialogTitle>
            <DialogDescription>
              Permanently ban {selectedPlayer?.name} from the server
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleBan} disabled={banPlayer.isPending}>
              {banPlayer.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ban'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Dialog */}
      <Dialog open={actionDialog === 'message'} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Message</DialogTitle>
            <DialogDescription>
              Send a private message to {selectedPlayer?.name}
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button onClick={handleMessage} disabled={!message.trim() || messagePlayer.isPending}>
              {messagePlayer.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
