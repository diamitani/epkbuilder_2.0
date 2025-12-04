import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Eye, Download, FileText, MonitorPlay } from 'lucide-react';
import { getProjects, createNewProject } from '../services/mockDb';
import { FullEpkData, EpkStatus } from '../types';
import { Button, Card } from './Common';

interface EpkListProps {
  onEdit: (id: string) => void;
  onPreview: (id: string) => void;
}

const EpkList: React.FC<EpkListProps> = ({ onEdit, onPreview }) => {
  const [projects, setProjects] = useState<FullEpkData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    const data = await getProjects();
    setProjects(data);
    setLoading(false);
  };

  const handleCreateNew = async () => {
    const newProject = createNewProject();
    // In a real app we'd await saveProject(newProject) but for this flow we just pass ID to edit
    // The Edit component will handle initialization if not found in mock DB, or we push it here.
    // Let's push to mock DB to be safe.
    const { saveProject } = await import('../services/mockDb');
    await saveProject(newProject);
    onEdit(newProject.project.id);
  };

  const handleExport = (type: 'pdf' | 'pptx', project: FullEpkData) => {
    alert(`Starting ${type.toUpperCase()} export for "${project.project.project_title}". \n\n(This is a simulation. A real file would download now.)`);
  };

  if (loading) return <div className="p-8 text-center">Loading EPKs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">EPK Projects</h1>
          <p className="text-gray-500 text-sm">Manage your Electronic Press Kits</p>
        </div>
        <Button onClick={handleCreateNew}>
          <Plus className="w-4 h-4 mr-2" />
          New EPK
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((item) => (
          <Card key={item.project.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-32 bg-gray-100 relative">
               {item.media.length > 0 ? (
                 <img src={item.media[0].file_url} alt="Cover" className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <MonitorPlay className="w-10 h-10" />
                 </div>
               )}
               <div className="absolute top-2 right-2">
                 <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                    item.project.status === EpkStatus.GENERATED ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                 }`}>
                   {item.project.status}
                 </span>
               </div>
            </div>
            
            <div className="p-5">
              <h3 className="font-semibold text-lg text-gray-900 truncate">{item.project.project_title}</h3>
              <p className="text-sm text-gray-500 mb-1">{item.project.artist_name || 'Unknown Artist'}</p>
              <p className="text-xs text-gray-400 mb-4">Last updated: {new Date(item.project.updated_at).toLocaleDateString()}</p>
              
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <Button variant="outline" size="sm" onClick={() => onEdit(item.project.id)} className="flex-1">
                  <Edit2 className="w-3 h-3 mr-1" /> Edit
                </Button>
                {item.project.status !== EpkStatus.DRAFT && (
                    <Button variant="ghost" size="sm" onClick={() => onPreview(item.project.id)} title="Preview">
                        <Eye className="w-4 h-4 text-gray-600" />
                    </Button>
                )}
              </div>
              
              {item.project.status !== EpkStatus.DRAFT && (
                  <div className="flex gap-2 mt-2">
                     <button onClick={() => handleExport('pdf', item)} className="text-xs text-gray-500 hover:text-black flex items-center">
                        <FileText className="w-3 h-3 mr-1" /> PDF
                     </button>
                     <button onClick={() => handleExport('pptx', item)} className="text-xs text-gray-500 hover:text-black flex items-center">
                        <MonitorPlay className="w-3 h-3 mr-1" /> PPTX
                     </button>
                  </div>
              )}
            </div>
          </Card>
        ))}

        {projects.length === 0 && (
            <div className="col-span-full py-12 text-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <p className="text-gray-500">No EPK projects found. Create your first one!</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default EpkList;
