import { FullEpkData, EpkStatus, TemplateChoice } from "../types";

// Initial Mock Data
const MOCK_PROJECTS: FullEpkData[] = [
  {
    project: {
      id: "1",
      user_id: "user_123",
      artist_name: "Neon Horizon",
      project_title: "Summer 2025 Tour Kit",
      genre: "Synthwave",
      location: "Los Angeles, CA",
      tagline: "Retro sounds for the modern future.",
      template_choice: TemplateChoice.BOLD,
      status: EpkStatus.GENERATED,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    content: {
      bio: {
        raw: { story: "", influences: "", milestones: "", achievements: "" },
        ai: {
          headline: "Neon Horizon: The Future is Now",
          short_bio: "A synthwave duo redefining the retro soundscape with modern production.",
          long_bio: "Formed in the neon-lit streets of LA, Neon Horizon brings 80s nostalgia...",
          pull_quote: "The most electrifying act since the invention of the synthesizer."
        }
      },
      social: {
        raw: { instagram: "@neonhorizon", tiktok: "", youtube: "", spotify: "", website: "neonhorizon.com", stats: "10k followers" },
        ai: { summary: "Rapidly growing digital footprint.", engagement_summary: "Over 10k engaged fans across platforms." }
      },
      booking: {
        raw: { services: [], pricing: "", availability: "", contact_name: "Manager", contact_email: "mgmt@neon.com", contact_phone: "" },
        ai: { headline: "Book the Experience", services_copy: "Available for festivals and clubs.", pricing_copy: "Contact for rates.", booking_cta: "Let's make magic happen." }
      },
      rider: {
        raw: { setup_desc: "", tech_needs: "", hospitality: "" },
        ai: { summary: "Standard DJ Setup", tech_summary: "2x CDJ 3000, 1x DJM 900", hospitality_summary: "Water, Towels, Tequila." }
      },
      branding: { raw: { colors: "Pink, Cyan", vibe: "Cyberpunk" } },
      press: { raw: { quotes: "" } }
    },
    media: [
        { id: "m1", file_url: "https://picsum.photos/800/800", media_type: "photo", caption: "Live at The Roxy" }
    ]
  }
];

export const getProjects = async (): Promise<FullEpkData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...MOCK_PROJECTS]), 500);
  });
};

export const getProjectById = async (id: string): Promise<FullEpkData | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_PROJECTS.find(p => p.project.id === id)), 300);
  });
};

export const saveProject = async (data: FullEpkData): Promise<void> => {
    return new Promise((resolve) => {
        const index = MOCK_PROJECTS.findIndex(p => p.project.id === data.project.id);
        if (index >= 0) {
            MOCK_PROJECTS[index] = data;
        } else {
            MOCK_PROJECTS.push(data);
        }
        setTimeout(resolve, 600);
    });
};

export const createNewProject = (): FullEpkData => {
    return {
        project: {
            id: crypto.randomUUID(),
            user_id: "user_123",
            artist_name: "",
            project_title: "Untitled Project",
            genre: "",
            location: "",
            tagline: "",
            template_choice: TemplateChoice.MINIMAL,
            status: EpkStatus.DRAFT,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        content: {
            bio: { raw: { story: "", influences: "", milestones: "", achievements: "" } },
            social: { raw: { instagram: "", tiktok: "", youtube: "", spotify: "", website: "", stats: "" } },
            booking: { raw: { services: [], pricing: "", availability: "", contact_name: "", contact_email: "", contact_phone: "" } },
            rider: { raw: { setup_desc: "", tech_needs: "", hospitality: "" } },
            branding: { raw: { colors: "", vibe: "" } },
            press: { raw: { quotes: "" } }
        },
        media: []
    }
}
