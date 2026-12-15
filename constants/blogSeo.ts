// Search titles and descriptions for the blog posts that live in this repo
// (pages/blog/*.tsx). Without these, every post showed the site-wide fallback
// title from _app.tsx, so Google saw them as duplicates of each other.
//
// Titles are written for what people search, not copied from the on-page
// headline: "scratch vs python" is the search that finds the Python post.
// Keep titles under about 60 characters and descriptions under about 155,
// or Google cuts them off.

export type BlogSeo = {
   title: string;
   description: string;
   headline: string;
   datePublished: string;
   image: string;
};

export const BLOG_SEO: Record<string, BlogSeo> = {
   "How-coding-helps-kids": {
      title: "How Coding Helps Kids Get Better at Math | CodeAlgo",
      description:
         "Coding turns variables, coordinates and problem-solving into something kids can see and play with. How it builds math skills, with examples.",
      headline: "How Coding Helps Kids with Math and Problem-Solving",
      datePublished: "2026-03-01",
      image: "/assets/blog/codinghelp2.png",
   },
   "Python-vs-Scratch": {
      title: "Scratch vs Python: Which Should Kids Learn First?",
      description:
         "Scratch or Python for your child? How block coding and text coding differ, what each one teaches, and why Python makes a great next step.",
      headline: "Python vs. Scratch: Which Should My Child Learn First?",
      datePublished: "2026-03-01",
      image: "/assets/blog/python1.png",
   },
   "code-and-play": {
      title: "Why Coding Games Help Kids Learn | CodeAlgo Academy",
      description:
         "How game-based learning keeps kids motivated to code: levels, instant feedback, rewards and a growth mindset, and how CodeAlgo uses them.",
      headline: "Code and Play: The Power of Gamification at CodeAlgo Academy",
      datePublished: "2023-12-01",
      image: "/assets/blog/codingfun.png",
   },
   "guidance-in-coding": {
      title: "How to Help Your Child Learn to Code: A Parent's Guide",
      description:
         "Practical tips for parents: get kids started with coding, make screen time count, build confidence and balance coding with other activities.",
      headline: "Nurturing Youngsters: The Guardian's Guide to Nurturing Coding Skills in Kids",
      datePublished: "2023-12-01",
      image: "/assets/blog/nutrition.png",
   },
   "urgent-need-for-diversity-and-inclusion-in-coding": {
      title: "Why Diversity in Coding Matters | CodeAlgo Academy",
      description:
         "Why tech needs coders from every background: better products, more innovation and a fairer shot at well-paid jobs, starting in childhood.",
      headline: "The Urgent Need for Diversity and Inclusion in Coding",
      datePublished: "2023-12-01",
      image: "/assets/blog/diversity-in-tech.png",
   },
   "2024-startups-to-watch": {
      title: "CodeAlgo Academy: A Startland 2024 Startup to Watch",
      description:
         "Startland News picked CodeAlgo Academy as a Kansas City startup to watch. The founders on using coding games to bring more underrepresented kids into tech.",
      headline: "2024 Startups to Watch: CodeAlgo Academy gamifies coding to build equity into new wave of software engineers",
      datePublished: "2023-11-15",
      image: "/assets/blog/2024-startups-to-watch.jpg",
   },
};
