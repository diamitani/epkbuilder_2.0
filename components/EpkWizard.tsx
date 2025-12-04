import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Wand2, Save, Upload, CheckCircle } from 'lucide-react';
import { getProjectById, saveProject } from '../services/mockDb';
import { generateEpkContent } from '../services/geminiService';
import { FullEpkData, EpkStatus, TemplateChoice } from '../types';
import { Button, Input, Textarea, Card } from './Common';

interface EpkWizardProps {
  id: string;
  onBack: () => void;
  onPreview: (id: string) => void;
}

const STEPS = [
  "Basics",
  "Story",
  "Socials",
  "Press & Media",
  "Booking",
  "Rider",
  "Branding"
];

const EpkWizard: React.FC<EpkWizardProps> = ({ id, onBack, onPreview }) => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [data, setData] = useState<FullEpkData | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const load = async () => {
      const p = await getProjectById(id);
      if (p) setData(JSON.parse(JSON.stringify(p))); // Deep copy
      setLoading(false);
    };
    load();
  }, [id]);

  const updateField = (section: keyof FullEpkData['content'], field: string, value: any) => {
    if (!data) return;
    const newData = { ...data };
    
    // @ts-ignore - dynamic access is safe here due to structure
    newData.content[section].raw[field] = value;
    
    setData(newData);
    setIsDirty(true);
  };

  const updateProjectField = (field: keyof FullEpkData['project'], value: any) => {
    if (!data) return;
    setData({
      ...data,
      project: {
        ...data.project,
        [field]: value
      }
    });
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!data) return;
    await saveProject({
        ...data,
        project: { ...data.project, updated_at: new Date().toISOString() }
    });
    setIsDirty(false);
  };

  const handleGenerateAI = async () => {
    if (!data) return;
    setGenerating(true);
    try {
        await handleSave(); // Save current state first
        const generatedContent = await generateEpkContent(data);
        
        const updatedData: FullEpkData = {
            ...data,
            project: { ...data.project, status: EpkStatus.GENERATED },
            content: {
                ...data.content,
                bio: { ...data.content.bio, ai: generatedContent.bio_section },
                social: { ...data.content.social, ai: generatedContent.social_section },
                booking: { ...data.content.booking, ai: generatedContent.booking_section },
                rider: { ...data.content.rider, ai: generatedContent.rider_section },
            }
        };

        await saveProject(updatedData);
        setData(updatedData);
        alert("EPK Generated Successfully! Redirecting to preview...");
        onPreview(id);
    } catch (e) {
        alert("Failed to generate EPK. Please try again.");
    } finally {
        setGenerating(false);
    }
  };

  const addMedia = () => {
    if(!data) return;
    // Simulate upload
    const newMedia = {
        id: crypto.randomUUID(),
        file_url: `https://picsum.photos/800/600?random=${Math.floor(Math.random() * 100)}`,
        media_type: 'photo' as const,
        caption: 'New Upload'
    };
    setData({
        ...data,
        media: [...data.media, newMedia]
    });
    setIsDirty(true);
  };

  if (loading || !data) return <div className="p-10 text-center">Loading Project...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
            <button onClick={onBack} className="mr-4 p-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
                <h2 className="text-2xl font-bold text-gray-900">{STEPS[step]}</h2>
                <p className="text-gray-500 text-sm">Step {step + 1} of {STEPS.length}</p>
            </div>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={handleSave} disabled={!isDirty}>
                <Save className="w-4 h-4 mr-2" />
                {isDirty ? 'Save Changes' : 'Saved'}
            </Button>
            {step === STEPS.length - 1 && (
                <Button onClick={handleGenerateAI} isLoading={generating} className="bg-gradient-to-r from-indigo-600 to-purple-600 border-none text-white">
                    <Wand2 className="w-4 h-4 mr-2" />
                    Generate EPK
                </Button>
            )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 h-2 rounded-full mb-8">
        <div 
            className="bg-black h-2 rounded-full transition-all duration-300" 
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <div className="hidden md:block col-span-3 space-y-2">
            {STEPS.map((s, idx) => (
                <button 
                    key={s} 
                    onClick={() => setStep(idx)}
                    className={`block w-full text-left px-4 py-2 rounded-md text-sm ${
                        step === idx ? 'bg-gray-100 font-semibold text-black' : 'text-gray-500 hover:text-gray-900'
                    }`}
                >
                    {idx + 1}. {s}
                </button>
            ))}
        </div>

        {/* Form Content */}
        <Card className="col-span-1 md:col-span-9 p-6">
            
            {/* Step 1: Basics */}
            {step === 0 && (
                <div className="space-y-4">
                    <Input 
                        label="Artist / Band Name" 
                        value={data.project.artist_name}
                        onChange={(e) => updateProjectField('artist_name', e.target.value)}
                        placeholder="e.g. The Midnight Echo"
                    />
                    <Input 
                        label="Project Title" 
                        value={data.project.project_title}
                        onChange={(e) => updateProjectField('project_title', e.target.value)}
                        placeholder="e.g. 2025 Press Kit"
                    />
                     <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label="Genre" 
                            value={data.project.genre}
                            onChange={(e) => updateProjectField('genre', e.target.value)}
                        />
                        <Input 
                            label="Location" 
                            value={data.project.location}
                            onChange={(e) => updateProjectField('location', e.target.value)}
                        />
                    </div>
                    <Input 
                        label="Tagline" 
                        value={data.project.tagline}
                        onChange={(e) => updateProjectField('tagline', e.target.value)}
                        placeholder="A short, catchy one-liner."
                    />
                </div>
            )}

            {/* Step 2: Story */}
            {step === 1 && (
                <div className="space-y-4">
                    <Textarea 
                        label="Artist Biography / Story" 
                        value={data.content.bio.raw.story}
                        onChange={(e) => updateField('bio', 'story', e.target.value)}
                        placeholder="Tell us your story. Where are you from? How did you start?"
                        className="h-32"
                    />
                    <Textarea 
                        label="Key Influences" 
                        value={data.content.bio.raw.influences}
                        onChange={(e) => updateField('bio', 'influences', e.target.value)}
                        placeholder="Who inspires your sound?"
                    />
                    <Textarea 
                        label="Notable Achievements / Milestones" 
                        value={data.content.bio.raw.achievements}
                        onChange={(e) => updateField('bio', 'achievements', e.target.value)}
                        placeholder="Awards, big shows, viral moments..."
                    />
                </div>
            )}

            {/* Step 3: Socials */}
            {step === 2 && (
                <div className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label="Instagram Handle" 
                            value={data.content.social.raw.instagram}
                            onChange={(e) => updateField('social', 'instagram', e.target.value)}
                            placeholder="@username"
                        />
                        <Input 
                            label="TikTok Handle" 
                            value={data.content.social.raw.tiktok}
                            onChange={(e) => updateField('social', 'tiktok', e.target.value)}
                            placeholder="@username"
                        />
                    </div>
                    <Input 
                        label="Spotify Artist Link" 
                        value={data.content.social.raw.spotify}
                        onChange={(e) => updateField('social', 'spotify', e.target.value)}
                    />
                    <Input 
                        label="Website" 
                        value={data.content.social.raw.website}
                        onChange={(e) => updateField('social', 'website', e.target.value)}
                    />
                     <Textarea 
                        label="Key Stats (Followers, Streams, etc.)" 
                        value={data.content.social.raw.stats}
                        onChange={(e) => updateField('social', 'stats', e.target.value)}
                        placeholder="e.g. 100k Monthly Listeners on Spotify, 50k IG Followers..."
                    />
                </div>
            )}

            {/* Step 4: Media */}
            {step === 3 && (
                <div className="space-y-6">
                    <div>
                        <h3 className="font-medium text-gray-900 mb-2">Photos & Visuals</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                            {data.media.map((m) => (
                                <div key={m.id} className="relative aspect-square bg-gray-100 rounded-md overflow-hidden group">
                                    <img src={m.file_url} className="w-full h-full object-cover" alt="media" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <span className="text-white text-xs">Uploaded</span>
                                    </div>
                                </div>
                            ))}
                            <button 
                                onClick={addMedia}
                                className="aspect-square border-2 border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center text-gray-500 hover:border-black hover:text-black transition-colors"
                            >
                                <Upload className="w-6 h-6 mb-1" />
                                <span className="text-xs">Upload Mock</span>
                            </button>
                        </div>
                    </div>

                    <Textarea 
                        label="Press Quotes" 
                        value={data.content.press.raw.quotes}
                        onChange={(e) => updateField('press', 'quotes', e.target.value)}
                        placeholder={'"Best new act of 2025" - Pitchfork'}
                    />
                </div>
            )}

             {/* Step 5: Booking */}
             {step === 4 && (
                <div className="space-y-4">
                    <Textarea 
                        label="Services Offered" 
                        value={data.content.booking.raw.services}
                        onChange={(e) => updateField('booking', 'services', e.target.value)} // Simplified for demo, treating as string
                        placeholder="Live Set, DJ Set, Songwriting..."
                    />
                     <Input 
                        label="Pricing Guidance" 
                        value={data.content.booking.raw.pricing}
                        onChange={(e) => updateField('booking', 'pricing', e.target.value)}
                        placeholder="Contact for rates / Starting at $500"
                    />
                     <Input 
                        label="Availability (Regions/Dates)" 
                        value={data.content.booking.raw.availability}
                        onChange={(e) => updateField('booking', 'availability', e.target.value)}
                    />
                    <div className="p-4 bg-gray-50 rounded-md space-y-3">
                        <h4 className="font-medium text-sm">Contact Info</h4>
                        <Input 
                            label="Contact Name" 
                            value={data.content.booking.raw.contact_name}
                            onChange={(e) => updateField('booking', 'contact_name', e.target.value)}
                        />
                        <Input 
                            label="Email" 
                            value={data.content.booking.raw.contact_email}
                            onChange={(e) => updateField('booking', 'contact_email', e.target.value)}
                        />
                    </div>
                </div>
            )}

            {/* Step 6: Rider */}
            {step === 5 && (
                <div className="space-y-4">
                    <Textarea 
                        label="Show Setup Description" 
                        value={data.content.rider.raw.setup_desc}
                        onChange={(e) => updateField('rider', 'setup_desc', e.target.value)}
                        placeholder="Solo performer with backing tracks and guitar."
                    />
                     <Textarea 
                        label="Tech Needs (Inputs, Monitors)" 
                        value={data.content.rider.raw.tech_needs}
                        onChange={(e) => updateField('rider', 'tech_needs', e.target.value)}
                        placeholder="1 Vocal Mic, 1 DI for Guitar, 2 Monitors..."
                    />
                     <Textarea 
                        label="Hospitality (Travel, Food)" 
                        value={data.content.rider.raw.hospitality}
                        onChange={(e) => updateField('rider', 'hospitality', e.target.value)}
                        placeholder="Water on stage, vegan meal option..."
                    />
                </div>
            )}

            {/* Step 7: Branding */}
            {step === 6 && (
                <div className="space-y-4">
                    <Input 
                        label="Color Palette / Preferences" 
                        value={data.content.branding.raw.colors}
                        onChange={(e) => updateField('branding', 'colors', e.target.value)}
                        placeholder="Black, Red, Gold"
                    />
                    <Input 
                        label="Vibe Keywords" 
                        value={data.content.branding.raw.vibe}
                        onChange={(e) => updateField('branding', 'vibe', e.target.value)}
                        placeholder="Dark, Moody, Cinematic, Energetic"
                    />
                    
                    <div className="pt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Select Template</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {Object.values(TemplateChoice).map((t) => (
                                <button
                                    key={t}
                                    onClick={() => updateProjectField('template_choice', t)}
                                    className={`p-4 border rounded-lg text-left text-sm transition-all ${
                                        data.project.template_choice === t 
                                        ? 'border-black ring-1 ring-black bg-gray-50' 
                                        : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="font-medium mb-1">{t}</div>
                                    <div className="text-xs text-gray-500">Preview Layout</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Navigation */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between">
                <Button variant="ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Previous
                </Button>
                
                {step < STEPS.length - 1 ? (
                    <Button onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))}>
                        Next <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                ) : (
                    <Button 
                        onClick={handleGenerateAI} 
                        isLoading={generating}
                        className="bg-black text-white hover:bg-gray-800"
                    >
                        <Wand2 className="w-4 h-4 mr-2" />
                        Generate with AI
                    </Button>
                )}
            </div>

        </Card>
      </div>
    </div>
  );
};

export default EpkWizard;
