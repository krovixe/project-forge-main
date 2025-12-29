import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Plus, 
  Briefcase, 
  FileText, 
  Users, 
  Bell, 
  Settings, 
  LogOut,
  Sparkles,
  Building2,
  Shield,
  Ambulance,
  Car,
  Folder,
  ChevronRight
} from 'lucide-react';
import { getProjects, getPendingInvitations, Project, Invitation, Profile } from '@/lib/supabase-utils';
import CreateProjectDialog from '@/components/CreateProjectDialog';
import InvitationsDialog from '@/components/InvitationsDialog';
import { Badge } from '@/components/ui/badge';

const projectTypeIcons: Record<string, React.ComponentType<any>> = {
  roleplay: Folder,
  faction: Shield,
  company: Building2,
  startup: Sparkles,
  other: Briefcase,
};

const projectTypeLabels: Record<string, string> = {
  roleplay: 'Roleplay',
  faction: 'Fraktion',
  company: 'Unternehmen',
  startup: 'Startup',
  other: 'Sonstiges',
};

export default function Dashboard() {
  const { user, profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [invitations, setInvitations] = useState<(Invitation & { projects: Project; inviter: Profile })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showInvitations, setShowInvitations] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (profile) {
      loadData();
    }
  }, [profile]);

  const loadData = async () => {
    if (!profile) return;
    
    setIsLoading(true);
    try {
      const [projectsData, invitationsData] = await Promise.all([
        getProjects(profile.id),
        getPendingInvitations(profile.id),
      ]);
      setProjects(projectsData);
      setInvitations(invitationsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-gold flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">ProjectHub</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setShowInvitations(true)}
            >
              <Bell className="w-5 h-5" />
              {invitations.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs font-bold rounded-full flex items-center justify-center">
                  {invitations.length}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Hallo, {profile?.display_name || profile?.username || 'User'}! 👋
          </h1>
          <p className="text-muted-foreground">
            Willkommen in deinem Dashboard. Hier siehst du alle deine Projekte.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-card border-border animate-slide-up" style={{ animationDelay: '0ms' }}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{projects.length}</p>
                <p className="text-sm text-muted-foreground">Projekte</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border animate-slide-up" style={{ animationDelay: '100ms' }}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">0</p>
                <p className="text-sm text-muted-foreground">Rechnungen</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border animate-slide-up" style={{ animationDelay: '200ms' }}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">1</p>
                <p className="text-sm text-muted-foreground">Team-Mitglieder</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Projects Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-foreground">Deine Projekte</h2>
            <Button variant="gold" onClick={() => setShowCreateProject(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Neues Projekt
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <Card className="bg-card border-border border-dashed">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-secondary mx-auto mb-4 flex items-center justify-center">
                  <Briefcase className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Noch keine Projekte
                </h3>
                <p className="text-muted-foreground mb-6">
                  Erstelle dein erstes Projekt, um loszulegen.
                </p>
                <Button variant="gold" onClick={() => setShowCreateProject(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Projekt erstellen
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project, index) => {
                const Icon = projectTypeIcons[project.type] || Briefcase;
                return (
                  <Card 
                    key={project.id} 
                    className="bg-card border-border hover:border-primary/50 transition-all cursor-pointer group animate-scale-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                    onClick={() => navigate(`/project/${project.id}`)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {projectTypeLabels[project.type]}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {project.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {project.description || 'Keine Beschreibung'}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          Erstellt: {new Date(project.created_at).toLocaleDateString('de-DE')}
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <CreateProjectDialog 
        open={showCreateProject} 
        onOpenChange={setShowCreateProject}
        onSuccess={loadData}
      />
      
      <InvitationsDialog
        open={showInvitations}
        onOpenChange={setShowInvitations}
        invitations={invitations}
        onUpdate={loadData}
      />
    </div>
  );
}
