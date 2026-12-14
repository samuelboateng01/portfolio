/* All portfolio content lives here. Edit this file and every page updates.
   (It is a .js file rather than .json so it also works when you open the pages straight from disk.) */
window.PORTFOLIO = {
    name: 'SAMUEL kWADJO BOATENG',
    title: 'Samuel Kwadjo Boateng | Portfolio',

    // Fix this path once the photo is copied into the project folder, e.g. 'images/profile.jpeg'
    photo: {
        src: "../Pratice html/images/sammie's profssional image.jpeg",
        alt: 'Samuel Kwadjo Boateng',
    },

    roles: [
        'Software Engineering student',
        'AI developer in training',
        'Builder of useful things',
        'Anime fan',
    ],

    pages: [
        { id: 'home', label: 'Home', file: 'index' },
        { id: 'about', label: 'About', file: 'about' },
        { id: 'projects', label: 'Projects', file: 'projects' },
    ],

    bio:
        'I am a Software Engineering and Artificial Intelligence student at CodeTrain Africa, ' +
        'passionate about building innovative software solutions and developing AI-powered applications. ' +
        'I am committed to gaining practical skills in software development, machine learning, and ' +
        'problem-solving to address real-world challenges through technology. I continuously seek ' +
        'opportunities to learn, grow, and apply my knowledge through hands-on projects. My goal is to ' +
        'become a skilled software engineer and AI developer, creating impactful solutions and ' +
        'contributing to the advancement of technology.',

    programmes: ['Software Engineering', 'Artificial Intelligence (AI)'],
    institution: 'CodeTrain Africa',

    hobbies: [
        'Technology and AI Exploration',
        'Software development',
        'Watching Anime',
        'Continuous learning and Self development',
    ],

    skills: ['HTML', 'Problem solving', 'Critical Thinking', 'Teamwork and Collaboration'],

    education: [
        { institution: 'CodeTrain Africa', programme: 'Software Engineering And AI', year: '2026', status: 'In Progress' },
        { institution: 'Ghana Communication Technology University', programme: 'BSc Information Technology', year: '2024', status: 'In Progress' },
    ],

    projects: ['TO-DO List', 'Portfolio Website', 'Expense Tracker', 'E-commerce website'],

    stack: [
        { language: 'HTML 5', domain: 'Frontend', level: 'Intermediate' },
        { language: 'Tailwind CSS', domain: 'Frontend', level: 'Intermediate' },
        { language: 'JavaScript', domain: 'Programming', level: 'Beginner' },
    ],

    links: [
        { label: 'CodeTrain Africa', url: 'https://codetrainafrica.com', style: 'primary' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/samuel-boateng-4b6738392?trk=contact-info', style: 'secondary' },
    ],

    contact: {
        heading: 'Contact me',
        submitLabel: 'Send message',
        fields: [
            { id: 'name', label: 'Full name', type: 'text' },
            { id: 'email', label: 'Email', type: 'email' },
            { id: 'message', label: 'Message', type: 'textarea', placeholder: 'Your message here' },
        ],
    },
};