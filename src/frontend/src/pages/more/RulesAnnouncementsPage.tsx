import { useState } from 'react';
import { useGetAllRules, useCreateRule, useUpdateRule, useDeleteRule, useGetAllAnnouncements, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Trash2, Edit } from 'lucide-react';
import { RuleSeverity, AnnouncementType } from '../../backend';
import type { Rule, Announcement } from '../../backend';

export default function RulesAnnouncementsPage() {
  const [ruleDialog, setRuleDialog] = useState<Rule | null>(null);
  const [announcementDialog, setAnnouncementDialog] = useState<Announcement | null>(null);
  const [isCreatingRule, setIsCreatingRule] = useState(false);
  const [isCreatingAnnouncement, setIsCreatingAnnouncement] = useState(false);

  const { data: rules = [], isLoading: rulesLoading } = useGetAllRules();
  const { data: announcements = [], isLoading: announcementsLoading } = useGetAllAnnouncements();
  const { data: isAdmin } = useIsCallerAdmin();

  const createRule = useCreateRule();
  const updateRule = useUpdateRule();
  const deleteRule = useDeleteRule();
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();

  const getSeverityColor = (severity: RuleSeverity) => {
    switch (severity) {
      case RuleSeverity.low: return 'bg-yellow-500';
      case RuleSeverity.medium: return 'bg-orange-500';
      case RuleSeverity.high: return 'bg-red-500';
      case RuleSeverity.critical: return 'bg-red-700';
      default: return 'bg-muted';
    }
  };

  const getSeverityLabel = (severity: RuleSeverity) => {
    switch (severity) {
      case RuleSeverity.low: return 'low';
      case RuleSeverity.medium: return 'medium';
      case RuleSeverity.high: return 'high';
      case RuleSeverity.critical: return 'critical';
      default: return 'unknown';
    }
  };

  const getAnnouncementColor = (type: AnnouncementType) => {
    switch (type) {
      case AnnouncementType.info: return 'bg-blue-500';
      case AnnouncementType.warning: return 'bg-yellow-500';
      case AnnouncementType.alert: return 'bg-red-500';
      case AnnouncementType.event: return 'bg-purple-500';
      default: return 'bg-muted';
    }
  };

  const getAnnouncementLabel = (type: AnnouncementType) => {
    switch (type) {
      case AnnouncementType.info: return 'info';
      case AnnouncementType.warning: return 'warning';
      case AnnouncementType.alert: return 'alert';
      case AnnouncementType.event: return 'event';
      default: return 'unknown';
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="glass-card p-6 rounded-lg">
        <h1 className="text-3xl font-bold gradient-text mb-6">Rules & Announcements</h1>

        <Tabs defaultValue="rules">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="rules">Rules</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="space-y-4 mt-6">
            {isAdmin && (
              <Button
                onClick={() => {
                  setRuleDialog({
                    id: '',
                    title: '',
                    description: '',
                    category: 'General',
                    severity: RuleSeverity.low,
                    createdAt: BigInt(Date.now() * 1000000),
                  });
                  setIsCreatingRule(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Rule
              </Button>
            )}

            {rulesLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
              </div>
            ) : rules.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No rules defined</p>
            ) : (
              <div className="space-y-3">
                {rules.map((rule, index) => (
                  <div key={rule.id} className="glass-card p-4 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-semibold">{index + 1}.</span>
                          <h3 className="font-semibold">{rule.title}</h3>
                          <Badge className={getSeverityColor(rule.severity)}>{getSeverityLabel(rule.severity)}</Badge>
                          <Badge variant="outline">{rule.category}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{rule.description}</p>
                      </div>
                      {isAdmin && (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setRuleDialog(rule);
                              setIsCreatingRule(false);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteRule.mutate(rule.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="announcements" className="space-y-4 mt-6">
            {isAdmin && (
              <Button
                onClick={() => {
                  setAnnouncementDialog({
                    id: '',
                    title: '',
                    message: '',
                    announcementType: AnnouncementType.info,
                    scheduledTime: undefined,
                    createdAt: BigInt(Date.now() * 1000000),
                  });
                  setIsCreatingAnnouncement(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Announcement
              </Button>
            )}

            {announcementsLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
              </div>
            ) : announcements.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No announcements</p>
            ) : (
              <div className="space-y-3">
                {announcements.map((announcement) => (
                  <div key={announcement.id} className="glass-card p-4 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold">{announcement.title}</h3>
                          <Badge className={getAnnouncementColor(announcement.announcementType)}>
                            {getAnnouncementLabel(announcement.announcementType)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{announcement.message}</p>
                        <p className="text-xs text-muted-foreground">
                          Created: {new Date(Number(announcement.createdAt) / 1000000).toLocaleString()}
                        </p>
                      </div>
                      {isAdmin && (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setAnnouncementDialog(announcement);
                              setIsCreatingAnnouncement(false);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteAnnouncement.mutate(announcement.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Rule Dialog */}
      <Dialog open={!!ruleDialog} onOpenChange={() => setRuleDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isCreatingRule ? 'Create Rule' : 'Edit Rule'}</DialogTitle>
          </DialogHeader>
          {ruleDialog && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={ruleDialog.title}
                  onChange={(e) => setRuleDialog({ ...ruleDialog, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={ruleDialog.description}
                  onChange={(e) => setRuleDialog({ ...ruleDialog, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input
                    value={ruleDialog.category}
                    onChange={(e) => setRuleDialog({ ...ruleDialog, category: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Severity</Label>
                  <Select
                    value={ruleDialog.severity}
                    onValueChange={(v) => setRuleDialog({ ...ruleDialog, severity: v as RuleSeverity })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={RuleSeverity.low}>Low</SelectItem>
                      <SelectItem value={RuleSeverity.medium}>Medium</SelectItem>
                      <SelectItem value={RuleSeverity.high}>High</SelectItem>
                      <SelectItem value={RuleSeverity.critical}>Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRuleDialog(null)}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!ruleDialog) return;
                if (isCreatingRule) {
                  await createRule.mutateAsync(ruleDialog);
                } else {
                  await updateRule.mutateAsync({ ruleId: ruleDialog.id, rule: ruleDialog });
                }
                setRuleDialog(null);
              }}
            >
              {isCreatingRule ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Announcement Dialog */}
      <Dialog open={!!announcementDialog} onOpenChange={() => setAnnouncementDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isCreatingAnnouncement ? 'Create Announcement' : 'Edit Announcement'}</DialogTitle>
          </DialogHeader>
          {announcementDialog && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={announcementDialog.title}
                  onChange={(e) => setAnnouncementDialog({ ...announcementDialog, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  value={announcementDialog.message}
                  onChange={(e) => setAnnouncementDialog({ ...announcementDialog, message: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={announcementDialog.announcementType}
                  onValueChange={(v) => setAnnouncementDialog({ ...announcementDialog, announcementType: v as AnnouncementType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={AnnouncementType.info}>Info</SelectItem>
                    <SelectItem value={AnnouncementType.warning}>Warning</SelectItem>
                    <SelectItem value={AnnouncementType.alert}>Alert</SelectItem>
                    <SelectItem value={AnnouncementType.event}>Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAnnouncementDialog(null)}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!announcementDialog) return;
                if (isCreatingAnnouncement) {
                  await createAnnouncement.mutateAsync(announcementDialog);
                } else {
                  await updateAnnouncement.mutateAsync({ announcementId: announcementDialog.id, announcement: announcementDialog });
                }
                setAnnouncementDialog(null);
              }}
            >
              {isCreatingAnnouncement ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
