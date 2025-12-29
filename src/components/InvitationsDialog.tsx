import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Check, X, Mail } from 'lucide-react';
import { Invitation, Project, Profile } from '@/lib/supabase-utils';

interface InvitationsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invitations: (Invitation & { projects: Project; inviter: Profile })[];
  onUpdate: () => void;
}

export default function InvitationsDialog({ open, onOpenChange, invitations, onUpdate }: InvitationsDialogProps) {
  const handleResponse = async (invitationId: string, projectId: string, profileId: string, accept: boolean) => {
    try {
      const { error: updateError } = await supabase
        .from('invitations')
        .update({ status: accept ? 'accepted' : 'declined', responded_at: new Date().toISOString() })
        .eq('id', invitationId);

      if (updateError) throw updateError;

      if (accept) {
        const { error: memberError } = await supabase
          .from('project_members')
          .insert({ project_id: projectId, profile_id: profileId });

        if (memberError) throw memberError;
      }

      toast.success(accept ? 'Einladung angenommen!' : 'Einladung abgelehnt');
      onUpdate();
    } catch (error: any) {
      toast.error(error.message || 'Fehler bei der Verarbeitung');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" /> Einladungen
          </DialogTitle>
        </DialogHeader>
        {invitations.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Keine Einladungen vorhanden</p>
        ) : (
          <div className="space-y-3">
            {invitations.map((inv) => (
              <Card key={inv.id} className="bg-secondary border-border">
                <CardContent className="p-4">
                  <p className="font-medium text-foreground mb-1">{inv.projects?.name}</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    Eingeladen von {inv.inviter?.display_name || inv.inviter?.username}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => handleResponse(inv.id, inv.project_id, inv.invited_user_id, true)}
                    >
                      <Check className="w-4 h-4 mr-1" /> Annehmen
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleResponse(inv.id, inv.project_id, inv.invited_user_id, false)}
                    >
                      <X className="w-4 h-4 mr-1" /> Ablehnen
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
