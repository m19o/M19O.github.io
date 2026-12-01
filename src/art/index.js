// Cover art for every post: one hand-drawn subject per post, printed as an instrument plate.
// The plate (navy graticule, signal-green ghost, readout, corner marks) is shared; each post sets:
//   file   the subject drawing, src/art/<file>.svg (640 x 360)
//   a, b   its two accent inks
//   bg     the trace behind the subject: reticle, tracks, wire, contour, seismo, floor,
//          guilloche, sine, plot, bars, ruler, radar
//   cx, cy where a reticle or radar is centred (optional)
//   calls  labelled callouts: [label, pointX, pointY, elbowX, elbowY, 'l' | 'r'];
//          the leader runs from the point to the elbow, then the label runs left or right of it

export const ART = {
  'The-Privileges-We-Never-Had-as-Pentesters': { file: 'access-badges', a: '#ff5e7e', b: '#8be9fd', bg: 'guilloche',
    calls: [['NDA + RoE', 134, 150, 40, 64, 'r'], ['whitelisted', 524, 140, 628, 44, 'l']] },
  'Meta-AI-Agent-Account-Takeover-The-Risk-of-Missing-Authorization-in-Agentic-Workflows': { file: 'agent-key', a: '#ff6b57', b: '#f3cf6b', bg: 'reticle', cx: 470, cy: 232,
    calls: [['agent’s key', 372, 226, 340, 42, 'r'], ['victim’s lock', 530, 262, 598, 334, 'l']] },
  'Hacking-AI-Browsers-How-i-hacked-Perplexity': { file: 'comet-browser', a: '#ffb347', b: '#7fd6c2', bg: 'tracks',
    calls: [['hidden note', 440, 280, 466, 336, 'r'], ['Comet', 536, 100, 556, 44, 'r']] },
  'Phishing-LLMs': { file: 'hook-mail', a: '#ff5e7e', b: '#f3cf6b', bg: 'wire',
    calls: [['the email', 226, 262, 184, 198, 'l'], ['model’s summary', 578, 164, 614, 238, 'l']] },
  'Attacking-AWS-Cloudtrail-101': { file: 'cloud-trail', a: '#ff8a5c', b: '#9ec9ff', bg: 'seismo', 
    calls: [['logged API calls', 130, 195, 150, 280, 'r'], ['bypasses', 470, 218, 500, 290, 'r']] },
  '1.2-LDAP-the-AD': { file: 'ldap-funnel', a: '#5fb3ff', b: '#f3cf6b', bg: 'floor', 
    calls: [['ldapsearch', 132, 104, 26, 222, 'r'], ['matching entry', 441, 244, 560, 300, 'l']] },
  '1.1-Enum-the-AD': { file: 'enum-binoculars', a: '#7ad1ff', b: '#ff6b57', bg: 'reticle', 
    calls: [['AD objects', 384, 186, 470, 96, 'r']] },
  'Cybersecurity-easy-Huh': { file: 'mountain-easy', a: '#f2a541', b: '#f3e7cf', bg: 'contour', 
    calls: [['your approach', 318, 190, 200, 92, 'l']] },
  'HTB-Business-CTF-2023': { file: 'briefcase-flag', a: '#9fef00', b: '#f3cf6b', bg: 'floor', 
    calls: [['WatchTower', 363, 92, 300, 60, 'l'], ['Modbus PCAP', 440, 270, 470, 300, 'r']] },
  'Certified-Red-Team-Expert-(CRTE-)-Review': { file: 'certificate', a: '#e0464f', b: '#f3cf6b', bg: 'guilloche', 
    calls: [['exam', 452, 206, 540, 120, 'r']] },
  'The-Bank-Pirate-CyCTF2022': { file: 'pirate-bank', a: '#f05d4b', b: '#f3cf6b', bg: 'sine', 
    calls: [['forgot password', 318, 240, 230, 320, 'l'], ['VIP: $1M', 575, 295, 600, 334, 'l']] },
  'Hackthebox-Faculty-Walkthrough': { file: 'chalkboard', a: '#f2a541', b: '#5b7a5f', bg: 'plot', 
    calls: [['mPDF', 384, 228, 520, 300, 'r']] },
  'ASCWG-2022-Quals': { file: 'trophy', a: '#ff4f9a', b: '#f3cf6b', bg: 'bars', 
    calls: [['methodology', 213, 138, 190, 230, 'l']] },
  'How-i-found-my-first-0day': { file: 'bug-zero', a: '#ff3b3b', b: '#f3cf6b', bg: 'reticle', 
    calls: [['WordPress', 250, 130, 190, 80, 'l'], ['CVE-2021-24970', 345, 215, 440, 300, 'r']] },
  'Hackthebox-Tabby-walkthrough': { file: 'tabby-cat', a: '#ff9a3c', b: '#c99a5b', bg: 'floor', 
    calls: [['Tomcat', 378, 154, 450, 96, 'r'], ['LXD', 200, 280, 140, 220, 'l']] },
  'HackTheBox-Sharp-Walkthrough': { file: 'sharp-pencil', a: '#b48cff', b: '#f3cf6b', bg: 'ruler', 
    calls: [['WCF service', 284, 136, 360, 90, 'r']] },
  'HackTheBox-Schooled-Walkthrough': { file: 'school', a: '#e0573e', b: '#5ec2a6', bg: 'plot', 
    calls: [['Moodle', 208, 216, 150, 260, 'l'], ['XSS', 508, 216, 560, 120, 'r']] },
  'HackTheBox-BreadCrumbs-Walkthrough': { file: 'breadcrumbs', a: '#d9934a', b: '#f3cf6b', bg: 'contour', 
    calls: [['LFI', 539, 241, 590, 300, 'l'], ['JWT cookie', 244, 123, 220, 70, 'l']] },
  'Hackthebox-Sneakymailer-Walkthrough': { file: 'sneaky-mail', a: '#ff6b9a', b: '#f3cf6b', bg: 'radar', 
    calls: [['phishing', 443, 180, 470, 250, 'r']] },
  'Hack-the-box-jewel-walkthrough': { file: 'jewel', a: '#ff4f6d', b: '#6ff0d0', bg: 'reticle', 
    calls: [['Ruby on Rails', 250, 130, 200, 90, 'l'], ['CVE-2020-8165', 364, 234, 440, 300, 'r']] },
  'Hackthebox-Anubis-Walkthrough': { file: 'pyramid-key', a: '#e9b44c', b: '#f3cf6b', bg: 'tracks', 
    calls: [['WinRM', 530, 130, 530, 190, 'r'], ['SMB', 320, 264, 240, 330, 'l']] },
  'Hackthebox-Buff-Walkthrough': { file: 'dumbbell', a: '#ff7a59', b: '#f3cf6b', bg: 'bars', 
    calls: [['Gym Management', 324, 186, 380, 320, 'r'], ['CloudMe', 474, 216, 530, 150, 'r']] },
  'HackTheBox-Traceback-Walkthrough': { file: 'cassette', a: '#4fe3c1', b: '#ff6b57', bg: 'sine', 
    calls: [['smevk webshell', 420, 280, 430, 334, 'r']] },
};

// Accents for posts that don't have their own drawing yet, by topic
export const FALLBACK = {
  'AI security': { a: '#ff6b57', b: '#f3cf6b' },
  'Active Directory': { a: '#5fb3ff', b: '#f3cf6b' },
  Research: { a: '#ff8a5c', b: '#9ec9ff' },
  HackTheBox: { a: '#9fef00', b: '#f3cf6b' },
  CTF: { a: '#ff4f9a', b: '#f3cf6b' },
  default: { a: '#f2a541', b: '#f3e7cf' },
};
