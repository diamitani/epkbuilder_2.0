import React, { useEffect, useState } from 'react';
import { Download, Share2, ArrowLeft, Mail, ExternalLink, Music2 } from 'lucide-react';
import { getProjectById } from '../services/mockDb';
import { FullEpkData, TemplateChoice } from '../types';
import { Button } from './Common';

interface EpkPreviewProps {
  id: string;
  onBack: () => void;
}

const EpkPreview: React.FC<EpkPreviewProps> = ({ id, onBack }) => {
  const [data, setData] = useState<FullEpkData | null>(null);

  useEffect(() => {
    getProjectById(id).then(setData);
  }, [id]);

  const handleWebhook = () => {
    // Simulate webhook call
    if(!data) return;
    const payload = {
        projectId: data.project.id,
        content: data.content,
        timestamp: new Date().toISOString()
    };
    console.log("Sending payload to Make.com webhook:", payload);
    alert("Success! EPK data sent to your automation webhook.");
  };

  const handleExport = (type: string) => {
    alert(`Generating ${type}... Check your browser downloads shortly.`);
  };

  if (!data) return <div className="p-10 text-center">Loading Preview...</div>;

  const { project, content, media } = data;
  const coverImage = media.find(m => m.media_type === 'cover_art' || m.media_type === 'photo')?.file_url || 'https://picsum.photos/1200/600';

  // --- Styles based on Template ---
  // Simple conditional styling for MVP. 
  const isDark = project.template_choice === TemplateChoice.BOLD;
  const isMinimal = project.project.template_choice === TemplateChoice.MINIMAL;

  const bgClass = isDark ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-900';
  const accentClass = isDark ? 'text-red-500' : 'text-red-600';
  const sectionBg = isDark ? 'bg-zinc-900' : 'bg-gray-50';

  return (
    <div className="relative min-h-screen pb-20">
        {/* Admin Toolbar (Floating or Top) */}
        <div className="sticky top-0 z-50 bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="text-sm text-gray-500 hover:text-black flex items-center">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                </button>
                <span className="text-gray-300">|</span>
                <span className="font-semibold text-sm">{project.project_title}</span>
            </div>
            <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleExport('PDF')}>
                    <Download className="w-4 h-4 mr-2" /> PDF
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleExport('PPTX')}>
                    <Download className="w-4 h-4 mr-2" /> PPTX
                </Button>
                <Button size="sm" variant="secondary" onClick={handleWebhook}>
                    <Share2 className="w-4 h-4 mr-2" /> Automation
                </Button>
            </div>
        </div>

        {/* --- EPK CONTENT START --- */}
        <div className={`${bgClass} font-sans transition-colors duration-500`}>
            
            {/* Hero Section */}
            <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
                <img 
                    src={coverImage} 
                    alt="Hero" 
                    className="absolute inset-0 w-full h-full object-cover opacity-80" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
                
                <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                    <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tighter mb-4 uppercase drop-shadow-lg">
                        {project.artist_name}
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-200 font-light tracking-wide mb-2">
                        {project.genre} | {project.location}
                    </p>
                    <p className="text-lg text-red-500 font-medium italic mt-4">{project.tagline}</p>
                </div>
            </section>

            <div className="max-w-5xl mx-auto px-6 py-16 space-y-24">
                
                {/* Bio */}
                <section className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className={`text-4xl font-bold mb-6 ${accentClass}`}>Biography</h2>
                        <h3 className="text-xl font-medium mb-4 opacity-80">{content.bio.ai?.headline || content.bio.raw.story.slice(0, 50)}</h3>
                        <p className="leading-relaxed opacity-70 mb-6 whitespace-pre-line">
                            {content.bio.ai?.long_bio || content.bio.raw.story}
                        </p>
                    </div>
                    <div className="relative">
                        {content.bio.ai?.pull_quote && (
                            <blockquote className={`text-2xl font-serif italic border-l-4 ${isDark ? 'border-red-500' : 'border-black'} pl-6 py-2`}>
                                "{content.bio.ai.pull_quote}"
                            </blockquote>
                        )}
                        {/* Secondary Image if available */}
                        {media[1] && (
                            <img src={media[1].file_url} className="mt-8 rounded-lg shadow-xl w-full" alt="Bio" />
                        )}
                    </div>
                </section>

                {/* Socials & Stats */}
                <section className={`rounded-2xl p-8 ${sectionBg}`}>
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <h2 className="text-3xl font-bold mb-4">Digital Presence</h2>
                        <p className="opacity-70">{content.social.ai?.summary || "Connect with us online."}</p>
                        <p className={`mt-2 font-semibold ${accentClass}`}>{content.social.ai?.engagement_summary}</p>
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-4">
                        {[
                            { label: 'Instagram', url: content.social.raw.instagram },
                            { label: 'TikTok', url: content.social.raw.tiktok },
                            { label: 'Spotify', url: content.social.raw.spotify },
                            { label: 'Website', url: content.social.raw.website },
                        ].filter(s => s.url).map((social) => (
                            <a 
                                key={social.label} 
                                href={social.url} 
                                target="_blank" 
                                rel="noreferrer"
                                className={`px-6 py-3 rounded-full border flex items-center gap-2 hover:scale-105 transition-transform ${isDark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-white shadow-sm'}`}
                            >
                                <ExternalLink className="w-4 h-4" />
                                {social.label}
                            </a>
                        ))}
                    </div>
                </section>

                {/* Booking & Services */}
                <section className="grid md:grid-cols-2 gap-12">
                     <div>
                        <h2 className={`text-4xl font-bold mb-6 ${accentClass}`}>Booking</h2>
                        <h3 className="text-xl font-medium mb-2">{content.booking.ai?.headline || "Bookings"}</h3>
                        <p className="opacity-70 mb-6">{content.booking.ai?.services_copy || "Available for live performances."}</p>
                        
                        <div className="space-y-4 mb-8">
                            <div className="flex items-center gap-3">
                                <Mail className="w-5 h-5 text-gray-500" />
                                <span>{content.booking.raw.contact_email || "email@example.com"}</span>
                            </div>
                        </div>

                        <Button className="w-full md:w-auto" variant={isDark ? "secondary" : "primary"}>
                            {content.booking.ai?.booking_cta || "Contact Us"}
                        </Button>
                    </div>

                    <div className={`p-8 rounded-xl border ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
                         <h4 className="font-bold text-lg mb-4">Rider & Tech Specs</h4>
                         <div className="space-y-4 text-sm opacity-80">
                            <div>
                                <span className="font-semibold block mb-1">Tech:</span>
                                {content.rider.ai?.tech_summary || content.rider.raw.tech_needs || "Standard setup."}
                            </div>
                            <div>
                                <span className="font-semibold block mb-1">Hospitality:</span>
                                {content.rider.ai?.hospitality_summary || content.rider.raw.hospitality || "Standard rider."}
                            </div>
                         </div>
                         <Button variant="outline" size="sm" className="mt-6 w-full">
                             Download Full Rider
                         </Button>
                    </div>
                </section>

                 {/* Gallery Grid */}
                 {media.length > 0 && (
                     <section>
                         <h2 className="text-2xl font-bold mb-6 opacity-50 uppercase tracking-widest">Gallery</h2>
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                             {media.map((m) => (
                                 <div key={m.id} className="aspect-square bg-gray-900 rounded-lg overflow-hidden">
                                     <img src={m.file_url} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" alt="gallery" />
                                 </div>
                             ))}
                         </div>
                     </section>
                 )}

            </div>
            
             <footer className={`py-12 text-center border-t ${isDark ? 'border-gray-900 bg-black' : 'border-gray-100 bg-gray-50'}`}>
                 <p className="text-sm opacity-50">&copy; {new Date().getFullYear()} {project.artist_name}. Powered by Artispreneur.</p>
             </footer>
        </div>
        {/* --- EPK CONTENT END --- */}
    </div>
  );
};

export default EpkPreview;
