// Every personal fact on the site lives here. Edit this file to update the home page.
export const profile = {
  name: 'Gabriel Engström',
  headline: 'I like maths, markets and code.',
  lead: 'Financial mathematics student looking for a quant internship in summer 2027.',
  status: 'Open to internships, summer 2027',
  about:
    'I study applied physics and electrical engineering at Linköping University, with a master’s profile in financial mathematics. I like taking messy data, building a model on it and testing honestly whether the idea holds up.',
  next: 'In the longer term I want to work as a researcher in systematic investing.',
  offwork: 'Outside of work I like to travel, cook, train, ski, play golf, scuba dive and run half marathons.',
  email: 'gabrielengstrom@hotmail.com',
  linkedin: 'https://www.linkedin.com/in/gabriel-engstrom',
  github: 'https://github.com/GabbeBytes19',
  cv: '/cv/Gabriel_Engstrom_CV.pdf',
};

// [label, icon name in the simple-icons package]
export const stack = [
  { title: 'Programming languages', items: [
    ['Python', 'siPython'], ['C++', 'siCplusplus'], ['SQL', ''], ['R', 'siR'], ['MATLAB', ''], ['Julia', 'siJulia'], ['TypeScript', 'siTypescript'],
  ] },
  { title: 'Packages and tools', items: [
    ['NumPy', 'siNumpy'], ['pandas', 'siPandas'], ['Polars', 'siPolars'], ['SciPy', 'siScipy'], ['scikit-learn', 'siScikitlearn'], ['Matplotlib', ''], ['Requests', ''], ['pytest', 'siPytest'], ['Jupyter Notebook', 'siJupyter'],
    ['React', 'siReact'], ['Git', 'siGit'], ['Bash', 'siGnubash'], ['Linux', 'siLinux'], ['Excel', ''],
  ] },
];

// link = [text, address], optional
// full = a long name that is kept on one line
type Row = { when: string; title: string; role: string; full?: string; text: string; link?: [string, string] };

export const experience: Row[] = [
  {
    when: 'Summer 2026',
    title: 'Qualcomm',
    role: 'Interim intern, software engineering',
    text: 'Extended an in-house tool that generates ground-truth data, used to train the team’s machine learning models for road-object detection. Worked in a two-person team with Python, React and TypeScript. Several of the features became part of the users’ daily work.',
  },
  {
    when: '2026 – now',
    title: 'Unitalent',
    role: 'Software consultant, part-time',
    text: 'Client projects alongside my studies, including two interactive exhibits and an aircraft engine sound for the science museum Fenomenmagasinet. The work ranges from web interfaces to NUC mini computers and microcontrollers.',
    link: ['See the museum exhibits', '/work/frukostdator/'],
  },
  {
    when: '2022 – 2024',
    title: 'Allakando',
    role: 'Study coach, mathematics',
    text: 'Tutored students from primary school to university level.',
  },
];

export const education: Row[] = [
  {
    when: '2023 – 2028',
    title: 'Linköping University',
    role: 'M.Sc. Applied Physics and Electrical Engineering',
    text: 'Master’s profile in financial mathematics.\nExpected graduation 2028.\nMember of LiU AI Society.',
  },
  {
    when: 'Autumn 2026',
    title: 'NYCU, Taiwan',
    role: 'Exchange semester',
    full: 'National Yang Ming Chiao Tung University',
    text: 'Courses:\nStochastic Processes\nMachine Learning & FinTech\nFinancial Management and Investment\nExperimental Design',
  },
  {
    when: '2022 – 2023',
    title: 'Luleå University of Technology',
    role: 'Industrial engineering and management, first year',
    text: 'Dropped out and switched to Applied Physics and Electrical Engineering in Linköping for the love of mathematics. Member of Luleå Capital Management, the student investment society. Wrote its newsletter and led weekly market meetings.',
  },
];
