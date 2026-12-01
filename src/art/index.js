// Cover art for every post: one hand-drawn SVG subject per post, on a shared retro-print plate.
// Each entry: the post id, its palette and the background motif. The subject lives in <file>.svg.
// Palette roles: plate (background), plate2 (motif on the plate), a and b (spot inks).
// Cream and ink are shared by every cover.

export const ART = {
  'Meta-AI-Agent-Account-Takeover-The-Risk-of-Missing-Authorization-in-Agentic-Workflows': { file: 'agent-key', plate: '#23205a', plate2: '#2e2a72', a: '#ff6b57', b: '#f3cf6b', bg: 'sunburst' },
  'Hacking-AI-Browsers-How-i-hacked-Perplexity': { file: 'comet-browser', plate: '#0f2b3d', plate2: '#16384f', a: '#ffb347', b: '#7fd6c2', bg: 'stars' },
  'Phishing-LLMs': { file: 'hook-mail', plate: '#0e3b3a', plate2: '#14504e', a: '#ff5e7e', b: '#f3cf6b', bg: 'waves' },
  'Attacking-AWS-Cloudtrail-101': { file: 'cloud-trail', plate: '#2b1d3f', plate2: '#3a2856', a: '#ff8a5c', b: '#9ec9ff', bg: 'horizon' },
  '1.2-LDAP-the-AD': { file: 'ldap-funnel', plate: '#10264a', plate2: '#173363', a: '#5fb3ff', b: '#f3cf6b', bg: 'grid' },
  '1.1-Enum-the-AD': { file: 'enum-binoculars', plate: '#0e2238', plate2: '#15304d', a: '#7ad1ff', b: '#ff6b57', bg: 'rings' },
  'Cybersecurity-easy-Huh': { file: 'mountain-easy', plate: '#3a2a1a', plate2: '#4a3622', a: '#f2a541', b: '#f3e7cf', bg: 'rings' },
  'HTB-Business-CTF-2023': { file: 'briefcase-flag', plate: '#142a1e', plate2: '#1c3a2a', a: '#9fef00', b: '#f3cf6b', bg: 'grid' },
  'Certified-Red-Team-Expert-(CRTE-)-Review': { file: 'certificate', plate: '#3d1220', plate2: '#511a2c', a: '#e0464f', b: '#f3cf6b', bg: 'sunburst' },
  'The-Bank-Pirate-CyCTF2022': { file: 'pirate-bank', plate: '#1d2a44', plate2: '#283a5c', a: '#f05d4b', b: '#f3cf6b', bg: 'waves' },
  'Hackthebox-Faculty-Walkthrough': { file: 'chalkboard', plate: '#1f2a22', plate2: '#2b3a2f', a: '#f2a541', b: '#5b7a5f', bg: 'stars' },
  'ASCWG-2022-Quals': { file: 'trophy', plate: '#2a1238', plate2: '#3a1a4e', a: '#ff4f9a', b: '#f3cf6b', bg: 'sunburst' },
  'How-i-found-my-first-0day': { file: 'bug-zero', plate: '#1c1a1a', plate2: '#2a2626', a: '#ff3b3b', b: '#f3cf6b', bg: 'rings' },
  'Hackthebox-Tabby-walkthrough': { file: 'tabby-cat', plate: '#2e2416', plate2: '#3d311e', a: '#ff9a3c', b: '#c99a5b', bg: 'horizon' },
  'HackTheBox-Sharp-Walkthrough': { file: 'sharp-pencil', plate: '#1b2433', plate2: '#243045', a: '#b48cff', b: '#f3cf6b', bg: 'grid' },
  'HackTheBox-Schooled-Walkthrough': { file: 'school', plate: '#3a1f14', plate2: '#4c2a1c', a: '#e0573e', b: '#5ec2a6', bg: 'sunburst' },
  'HackTheBox-BreadCrumbs-Walkthrough': { file: 'breadcrumbs', plate: '#2b1f12', plate2: '#3a2a18', a: '#d9934a', b: '#f3cf6b', bg: 'rings' },
  'Hackthebox-Sneakymailer-Walkthrough': { file: 'sneaky-mail', plate: '#191c2e', plate2: '#232842', a: '#ff6b9a', b: '#f3cf6b', bg: 'stars' },
  'Hack-the-box-jewel-walkthrough': { file: 'jewel', plate: '#12233a', plate2: '#1a3150', a: '#ff4f6d', b: '#6ff0d0', bg: 'rings' },
  'Hackthebox-Anubis-Walkthrough': { file: 'pyramid-key', plate: '#151b33', plate2: '#1e2648', a: '#e9b44c', b: '#f3cf6b', bg: 'stars' },
  'Hackthebox-Buff-Walkthrough': { file: 'dumbbell', plate: '#321a2a', plate2: '#44233a', a: '#ff7a59', b: '#f3cf6b', bg: 'sunburst' },
  'HackTheBox-Traceback-Walkthrough': { file: 'cassette', plate: '#10202a', plate2: '#18303e', a: '#4fe3c1', b: '#ff6b57', bg: 'grid' },
};

// Palettes for posts that don't have their own drawing yet, by topic
export const FALLBACK = {
  'AI security': { plate: '#23205a', plate2: '#2e2a72', a: '#ff6b57', b: '#f3cf6b' },
  'Active Directory': { plate: '#10264a', plate2: '#173363', a: '#5fb3ff', b: '#f3cf6b' },
  Research: { plate: '#2b1d3f', plate2: '#3a2856', a: '#ff8a5c', b: '#9ec9ff' },
  HackTheBox: { plate: '#142a1e', plate2: '#1c3a2a', a: '#9fef00', b: '#f3cf6b' },
  CTF: { plate: '#2a1238', plate2: '#3a1a4e', a: '#ff4f9a', b: '#f3cf6b' },
  default: { plate: '#3a2a1a', plate2: '#4a3622', a: '#f2a541', b: '#f3e7cf' },
};
