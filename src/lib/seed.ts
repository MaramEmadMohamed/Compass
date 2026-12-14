// Starting content for the local (browser-only) Compass. Ported from the old backend seeder.

export const DIRECTION_QUESTIONS: {
  text: string;
  category: string;
  options: [string, string, number][]; // [text, direction, weight]
}[] = [
  {
    text: "Which part of a project do you enjoy the most?",
    category: "Interests",
    options: [
      ["Designing the data and the logic behind it", "Backend Development", 20],
      ["Building the screens people actually click", "Frontend Development", 20],
      ["Finding patterns in numbers and reports", "Data Science & Analysis", 20],
      ["Making sure everything runs and never goes down", "DevOps & Cloud", 20],
    ],
  },
  {
    text: "When something breaks, what is the first thing you do?",
    category: "Problem solving",
    options: [
      ["Read the logs and trace the request", "Backend Development", 15],
      ["Check what looks wrong on the page", "Frontend Development", 15],
      ["Look at the data going in and out", "Data Science & Analysis", 15],
      ["Reproduce it in a clean environment", "DevOps & Cloud", 15],
    ],
  },
  {
    text: "Which task would you volunteer for in a team project?",
    category: "Teamwork",
    options: [
      ["Writing the API endpoints", "Backend Development", 15],
      ["Matching the design pixel by pixel", "Frontend Development", 15],
      ["Preparing the charts for the presentation", "Data Science & Analysis", 15],
      ["Setting up the repository and the deployment", "DevOps & Cloud", 15],
      ["Deciding which features matter most", "Product Management", 15],
    ],
  },
  {
    text: "Which of these would you most like to build on your own?",
    category: "Interests",
    options: [
      ["A mobile app people use every day", "Mobile Development", 20],
      ["A website that looks exactly the way you designed it", "Frontend Development", 15],
      ["A system that processes millions of records", "Backend Development", 15],
      ["A model that predicts something useful", "Machine Learning & AI", 20],
    ],
  },
  {
    text: "Which subject do you actually enjoy studying?",
    category: "Strengths",
    options: [
      ["Databases and data structures", "Backend Development", 15],
      ["Statistics and probability", "Data Science & Analysis", 15],
      ["Networks and operating systems", "Cybersecurity", 15],
      ["Human-computer interaction and design", "UI/UX Design", 15],
    ],
  },
  {
    text: "How do you like working best?",
    category: "Work style",
    options: [
      ["Deep in code, mostly alone", "Backend Development", 10],
      ["Close to users and their feedback", "Product Management", 15],
      ["Visually, with colours and layouts", "UI/UX Design", 15],
      ["Keeping systems stable for everyone else", "DevOps & Cloud", 15],
    ],
  },
  {
    text: "What would you be proudest of shipping?",
    category: "Motivation",
    options: [
      ["An app in the store with real users", "Mobile Development", 20],
      ["A dashboard that answered a real question", "Data Science & Analysis", 15],
      ["A system that stayed up under heavy load", "DevOps & Cloud", 15],
      ["A feature that made an app feel effortless", "Frontend Development", 15],
    ],
  },
  {
    text: "Which kind of course would you sign up for next?",
    category: "Growth",
    options: [
      ["Advanced SQL and system design", "Backend Development", 15],
      ["Deep learning with Python", "Machine Learning & AI", 20],
      ["Ethical hacking and web security", "Cybersecurity", 20],
      ["Design systems in Figma", "UI/UX Design", 20],
      ["Product strategy and user research", "Product Management", 20],
    ],
  },
];

export const DIRECTION_CATALOG: Record<
  string,
  { signals: string[]; skills: [string, number, number][]; description: string }
> = {
  "Backend Development": {
    signals: ["Systems thinking", "Debugging instinct", "Structured problem solving"],
    skills: [["API design", 85, 100], ["SQL and data modelling", 80, 90], ["Testing and debugging", 75, 85]],
    description:
      "You like building the parts users do not see: data, logic and APIs. Start with C# and ASP.NET Core or Node, get comfortable with SQL and databases, then add authentication, testing and deployment.",
  },
  "Frontend Development": {
    signals: ["Visual detail", "Empathy for the user", "Fast iteration"],
    skills: [["HTML and CSS craft", 85, 100], ["JavaScript and frameworks", 80, 90], ["Accessibility", 70, 80]],
    description:
      "You care about what people actually see and touch. Go deep on HTML, CSS and JavaScript, then React or Next.js, accessibility and responsive layout, and learn to turn a design into a working page.",
  },
  "Full Stack Development": {
    signals: ["End-to-end thinking", "Breadth over depth", "Shipping instinct"],
    skills: [["One language end to end", 80, 100], ["Database basics", 75, 90], ["Deployment", 70, 85]],
    description:
      "You want to build the whole thing yourself. Pick one language for both sides (C# or TypeScript), learn a database, and ship two small end-to-end projects before going deeper.",
  },
  "Mobile Development": {
    signals: ["Product feel", "Attention to detail", "Patience with devices"],
    skills: [["Mobile UI patterns", 80, 100], ["State management", 75, 90], ["Store release", 65, 80]],
    description:
      "You want apps people carry with them. Start with Flutter or React Native if you want one codebase, or Kotlin/Swift if you want to go platform-native, and ship one small app to a real device.",
  },
  "Data Science & Analysis": {
    signals: ["Curiosity about numbers", "Statistical reasoning", "Clear storytelling"],
    skills: [["Python and pandas", 85, 100], ["Statistics", 80, 90], ["Data storytelling", 75, 85]],
    description:
      "You like finding the story in data. Strengthen Python, pandas and SQL, learn statistics properly, then practise on real datasets and present the findings, not just the notebook.",
  },
  "Machine Learning & AI": {
    signals: ["Mathematical patience", "Experimentation", "Model intuition"],
    skills: [["Linear algebra and calculus", 85, 100], ["Classic machine learning", 80, 90], ["Deep learning", 70, 80]],
    description:
      "You want models that learn. Build the maths and Python base first, then work through classic ML, then deep learning, and keep a portfolio of small trained models with clear results.",
  },
  "DevOps & Cloud": {
    signals: ["Reliability mindset", "Automation habit", "Calm under failure"],
    skills: [["Linux and networking", 80, 100], ["CI/CD pipelines", 80, 90], ["Cloud platform depth", 75, 85]],
    description:
      "You like making systems run reliably. Learn Linux, Git, Docker and CI/CD, then one cloud provider properly, and practise deploying and monitoring a real application.",
  },
  Cybersecurity: {
    signals: ["Adversarial thinking", "Methodical analysis", "Clear ethics"],
    skills: [["Networking fundamentals", 85, 100], ["Web security", 80, 90], ["Incident response", 70, 80]],
    description:
      "You think like an attacker to protect the system. Start with networking and operating-system basics, then web security, then practise on legal labs and CTF challenges.",
  },
  "UI/UX Design": {
    signals: ["Systems thinking", "Empathy", "Visual communication"],
    skills: [["User interviews", 85, 100], ["Wireframing and prototyping", 80, 90], ["Visual design systems", 75, 85]],
    description:
      "You care how products feel to use. Learn user research, wireframing and prototyping in Figma, and pair it with enough front-end knowledge to hand off work that can be built.",
  },
  "Product Management": {
    signals: ["Prioritisation", "User empathy", "Clear writing"],
    skills: [["Problem framing", 85, 100], ["User research", 80, 90], ["Roadmapping", 70, 85]],
    description:
      "You like deciding what to build and why. Practise writing clear problem statements, talking to users, and breaking features into small shippable pieces; a technical base makes you far more effective.",
  },
};

export const FALLBACK_DESCRIPTION =
  "Your answers point this way. Turn it into one concrete project, a small one you can finish in a few weeks, and let the result tell you whether to go deeper.";
