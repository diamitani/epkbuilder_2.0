export enum EpkStatus {
  DRAFT = 'draft',
  GENERATED = 'generated',
  EXPORTED = 'exported'
}

export enum TemplateChoice {
  MINIMAL = 'Template A (Minimal)',
  BOLD = 'Template B (Bold)',
  IMAGE_FORWARD = 'Template C (Image Forward)'
}

export interface EpkProject {
  id: string;
  user_id: string;
  artist_name: string;
  project_title: string;
  genre: string;
  location: string;
  tagline: string;
  template_choice: TemplateChoice;
  status: EpkStatus;
  created_at: string;
  updated_at: string;
}

export interface EpkMedia {
  id: string;
  file_url: string;
  media_type: 'photo' | 'logo' | 'cover_art';
  caption?: string;
}

export interface EpkContent {
  bio: {
    raw: {
      story: string;
      influences: string;
      milestones: string;
      achievements: string;
    };
    ai?: {
      headline: string;
      short_bio: string;
      long_bio: string;
      pull_quote: string;
    };
  };
  social: {
    raw: {
      instagram: string;
      tiktok: string;
      youtube: string;
      spotify: string;
      website: string;
      stats: string;
    };
    ai?: {
      summary: string;
      engagement_summary: string;
    };
  };
  booking: {
    raw: {
      services: string[];
      pricing: string;
      availability: string;
      contact_name: string;
      contact_email: string;
      contact_phone: string;
    };
    ai?: {
      headline: string;
      services_copy: string;
      pricing_copy: string;
      booking_cta: string;
    };
  };
  rider: {
    raw: {
      setup_desc: string;
      tech_needs: string;
      hospitality: string;
    };
    ai?: {
      summary: string;
      tech_summary: string;
      hospitality_summary: string;
    };
  };
  branding: {
    raw: {
      colors: string;
      vibe: string;
    };
  };
  press: {
    raw: {
      quotes: string;
    }
  }
}

export interface FullEpkData {
  project: EpkProject;
  content: EpkContent;
  media: EpkMedia[];
}
