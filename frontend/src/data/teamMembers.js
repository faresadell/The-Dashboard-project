// Seed data for the About Us page. Sourced from the team's intake sheet.
// Admin edits made through the page UI overlay this list via localStorage.

// Team photos are bundled in the repo under frontend/public/team/ so they are
// committed with the project and render for anyone who clones and runs it —
// no external hosting or login required. Each file is named after the member's
// id (e.g. /team/mohamed-ezzat.jpg). A member with no photo yet shows initials..

// Google Drive "open?id=…" links can't be used as <img src>. Convert to the
// thumbnail endpoint, which serves the file as an image with a size hint.
// (Kept for the admin editor, which still accepts pasted Drive links.)
export const driveImage = (idOrUrl, size = 480) => {
    if (!idOrUrl) return '';
    const match = String(idOrUrl).match(/[-\w]{25,}/);
    const id = match ? match[0] : idOrUrl;
    return `https://drive.google.com/thumbnail?id=${id}&sz=w${size}`;
};

export const DEFAULT_ABOUT_COPY = {
    eyebrow: 'About OSC',
    heading: 'The team behind Orchestration Security Center',
    intro:
        'We are a graduation team of five engineers building a deterministic, ' +
        'AI-assisted security platform for small and mid-sized businesses — turning ' +
        'noisy scanner output into a handful of prioritized actions.',
};

// Fill in photo / linkedin / email as they are collected. Empty values are hidden.
export const DEFAULT_TEAM = [
    {
        id: 'mohamed-ezzat',
        name: 'Mohamed Ezzat Ahmed',
        role: 'Project Team Leader & Developer',
        bio: 'Leads the team and owns end-to-end delivery across the stack.',
        email: '',
        linkedin: 'https://www.linkedin.com/in/mohamed-ezzat-network',
        photo: '/team/mohamed-ezzat.jpg',
    },
    {
        id: 'amr-yasser',
        name: 'Amr Yasser Mohamed Shouib',
        role: 'AI, Orchestration & Risk Engineer',
        bio: 'Builds the AI analysis, orchestration flow and risk scoring.',
        email: '',
        linkedin: 'https://www.linkedin.com/in/amr-shouib',
        photo: '/team/amr-yasser.jpg',
    },
    {
        id: 'ahmed-ayman',
        name: 'Ahmed Ayman Mohamed Elhelawy',
        role: 'Frontend & Data Visualization Engineer',
        bio: 'Designs the dashboard interface, charts and network topology.',
        email: '',
        linkedin: 'https://www.linkedin.com/in/ahmed-ayman-004b84252',
        photo: '/team/ahmed-ayman.jpg',
    },
    {
        id: 'mohamed-mahmoud',
        name: 'Mohamed Mahmoud Ibrahim',
        role: 'Backend & SIEM Monitoring Engineer',
        bio: 'Owns the API, data layer and threat monitoring pipeline.',
        email: '',
        linkedin: 'https://www.linkedin.com/in/mohamed-mahmoud-248b35285',
        photo: '/team/mohamed-mahmoud.jpg',
    },
    {
        id: 'fares-adel',
        name: 'Fares Adel Atta Ahmed',
        role: 'Security Scanning, QA & Testing Engineer',
        bio: 'Runs vulnerability scanning and keeps the platform tested end to end.',
        email: '',
        linkedin: 'https://www.linkedin.com/in/fares-adell2007',
        photo: '/team/fares-adel.jpg',
    },
];
