import { useState } from 'react';
import { useGetAllReports, useGetMyReports, useSubmitReport, useUpdateReportStatus, useIsCallerAdmin } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Flag } from 'lucide-react';
import { ReportStatus } from '../../backend';

export default function ReportsPage() {
  const [submitDialog, setSubmitDialog] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const { data: isAdmin } = useIsCallerAdmin();
  const { data: allReports = [], isLoading: allLoading } = useGetAllReports();
  const { data: myReports = [], isLoading: myLoading } = useGetMyReports();
  const submitReport = useSubmitReport();
  const updateStatus = useUpdateReportStatus();

  const handleSubmit = async () => {
    await submitReport.mutateAsync({ title, description, evidenceRef: null });
    setSubmitDialog(false);
    setTitle('');
    setDescription('');
  };

  const getStatusColor = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.pending: return 'bg-yellow-500';
      case ReportStatus.resolved: return 'bg-green-500';
      case ReportStatus.dismissed: return 'bg-gray-500';
      default: return 'bg-muted';
    }
  };

  const getStatusLabel = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.pending: return 'pending';
      case ReportStatus.resolved: return 'resolved';
      case ReportStatus.dismissed: return 'dismissed';
      default: return 'unknown';
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="glass-card p-6 rounded-lg">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold gradient-text">Reports</h1>
          <Button onClick={() => setSubmitDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Submit Report
          </Button>
        </div>

        <Tabs defaultValue={isAdmin ? 'all' : 'my'}>
          {isAdmin && (
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="all">All Reports</TabsTrigger>
              <TabsTrigger value="my">My Reports</TabsTrigger>
            </TabsList>
          )}

          {isAdmin && (
            <TabsContent value="all" className="space-y-4 mt-6">
              {allLoading ? (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                </div>
              ) : allReports.length === 0 ? (
                <p className="text-center text-muted-foreground py-12">No reports</p>
              ) : (
                <div className="space-y-3">
                  {allReports.map((report) => (
                    <div key={report.id} className="glass-card p-4 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Flag className="w-4 h-4 text-primary" />
                            <h3 className="font-semibold">{report.title}</h3>
                            <Badge className={getStatusColor(report.status)}>{getStatusLabel(report.status)}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{report.description}</p>
                          <p className="text-xs text-muted-foreground">
                            Submitted: {new Date(Number(report.createdAt) / 1000000).toLocaleString()}
                          </p>
                        </div>
                        {report.status === ReportStatus.pending && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateStatus.mutate({ reportId: report.id, status: ReportStatus.resolved })}
                            >
                              Resolve
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateStatus.mutate({ reportId: report.id, status: ReportStatus.dismissed })}
                            >
                              Dismiss
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          )}

          <TabsContent value="my" className="space-y-4 mt-6">
            {myLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
              </div>
            ) : myReports.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No reports submitted</p>
            ) : (
              <div className="space-y-3">
                {myReports.map((report) => (
                  <div key={report.id} className="glass-card p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Flag className="w-4 h-4 text-primary" />
                      <h3 className="font-semibold">{report.title}</h3>
                      <Badge className={getStatusColor(report.status)}>{getStatusLabel(report.status)}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{report.description}</p>
                    <p className="text-xs text-muted-foreground">
                      Submitted: {new Date(Number(report.createdAt) / 1000000).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Submit Report Dialog */}
      <Dialog open={submitDialog} onOpenChange={setSubmitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Report</DialogTitle>
            <DialogDescription>Report a player or issue</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                placeholder="Brief description"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Detailed description of the issue"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitDialog(false)}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={!title.trim() || !description.trim() || submitReport.isPending}
            >
              {submitReport.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
