// src/data/credentialsData.js
import { coursePdfs } from "./Courses";

const RAW_STUDIES = [
  {
    title: "Mechatronic Engineer",
    period: "2014-2019",
    status: "graduated",
    university: "Army Forced University ESPE",
  },
];

const RAW_CREDENTIALS = [
  {
    title: "Foundational C# with Microsoft",
    date: "Mar 2026",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/certification/lenin_jimenez/foundational-c-sharp-with-microsoft",
    image: coursePdfs.csharpFoundational ?? null,
  },
  {
    title: "JavaScript Algorithms and Data Structures",
    date: "Dec 2022",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/certification/lenin_jimenez/javascript-algorithms-and-data-structures",
    image: coursePdfs.jsAlgoDs ?? null,
  },
  {
    title: "Hackmakers #FormulaAI Hack 2022: Honorable Mentions Certificate",
    date: "Mar 2022",
    provider: "Hackmakers",
    url: "https://badges.parchment.au/public/assertions/tbLk44dBQ_GTwRo1KRsNBQ",
    image: null,
  },
  {
    title: "OCI Foundations 2021 Associate [1Z0-1085-21]",
    date: "Feb 2022",
    provider: "Oracle",
    url: "https://catalog-education.oracle.com/ords/certview/sharebadge_m?id=57DA537F51BFDC25313319B550020AE6EB1690C8598101BCDB9411E030DE686A",
    image: null,
  },
  {
    title: "Responsive Web Design",
    date: "Feb 2022",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/certification/lenin_jimenez/responsive-web-design",
    image: coursePdfs.responsiveWeb ?? null,
  },
  {
    title: "PI Networks Technic",
    date: "May 2021",
    provider: "Fundación Carlos Slim",
    url: "https://www.linkedin.com/safety/go/?url=https%3A%2F%2Fcapacitateparaelempleo.org%2Fverifica%2Foxk0z2ioo%2F&urlhash=L7IP&mt=B0xDQKjS1BIaOHLRY2ap5ecNdq2kxzbM9FFAG75nSfsm897zjPcLVQP8XtQJFJY9K11ioBHNjjEQ0J-ZMjO4S-39FIgPv5CgpSKgUekqwD3B-b3mko_PVmSGcXNgSD7SZ2nTWfWUMkym_rwKivHfBa9egmWG_icP0B93Jb5aiIx9Hw&isSdui=true&lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3BT3Qu1z66RmaS8lCr9bFdqQ%3D%3D",
    image: null,
  },
  {
    title: "Cisco Certified Network Associate - CCNA",
    date: "Mar 2021",
    provider: "Cisco",
    url: "https://www.credly.com/badges/3853b4bc-3d93-4daf-aa81-fafe6e164b44",
    image: coursePdfs.ccnaEnterprise ?? null,
  },
];

const RAW_COURSES = [
  { name: "Android Studio Essential Training", date: "Nov 20, 2024", url: "https://www.linkedin.com/learning/certificates/104e1499d7821aea4532df82d395f3a6ef120cb4662c2e44700d5f722ce40b76?trk=share_certificate", image: coursePdfs.androidStudio },
  { name: "Practical GitHub Actions", date: "Oct 27, 2025", url: "https://www.linkedin.com/learning/certificates/a062d4cd2d44b145f8143802f3f1b91a0ddc0c502130c07bfcb0fb0438bdfedc?trk=share_certificate", image: coursePdfs.ghActions },
  { name: "Practical GitHub Project Management and Collaboration", date: "Oct 31, 2025", url: "https://www.linkedin.com/learning/certificates/9d873c32b6e2bc311e1e0179db49272ada8ae23f8d24e1eaeb63d8214b8525e0?trk=share_certificate", image: coursePdfs.ghProjectMgmt },
  { name: "Practical GitHub Copilot", date: "Nov 03, 2025", url: "https://www.linkedin.com/learning/certificates/aa13eb310c41dc3590b4c412f845a8e778c0746b9ec3e74a65fce7f6cdae50c8?trk=share_certificate", image: coursePdfs.ghCopilot },
  { name: "Learning Docker", date: "Nov 11, 2025", url: "https://www.linkedin.com/learning/certificates/27f905eb719b8506f895680a3254a2257f3bfa797c3422a273e4d19c548f00b3?trk=share_certificate", image: coursePdfs.learningDocker },
  { name: "Practical GitHub Code Search", date: "Nov 05, 2025", url: "https://www.linkedin.com/learning/certificates/7a21d6c77be71986a59c8984896411d98d6aacef8d6073c7ce3538fc3d10f3ff?trk=share_certificate", image: coursePdfs.ghCodeSearch },
  { name: "Career Essentials in GitHub Professional Certificate", date: "Nov 13, 2025", url: "https://www.linkedin.com/learning/certificates/5052970a042279785a8c46b1cf0090b63d951ddde37f910594d226825656010e?trk=share_certificate", image: coursePdfs.githubCareer },
  { name: "Being a Better Communicator: Grammar, De-jargoning, and Articulation", date: "15 June, 2026", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.betterCommunicator },
  { name: "Getting Started with SQL Server Administration", date: "Aug 3, 2026", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.sqlServerAdmin },
  { name: "SQL: Creating Tables, Selecting, Inserting, and Deleting Data (Interactive)", date: "Aug 23, 2026", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.sqlOps },
  { name: "Kotlin: The Big Picture", date: "6 May, 2026", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.kotlinBigPic },
  { name: "Docker for Software Development: Docker Foundations", date: "16 May, 2026", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.dockerFoundations },
  { name: "Docker Basic Concepts and Configuration", date: "2026", url: "", image: coursePdfs.dockerBasic },
  { name: "Getting Started with the Linux Command Line", date: "29 April, 2021", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.linuxCli },
  { name: "Getting Started with Shell Scripting for Bash and Z Shell", date: "17 April, 2021", url: "https://app.pluralsight.com/profile/lenin-jimenez", image: coursePdfs.shellScripting },
  { name: "CCNA: Enterprise Networking, Security, and Automation", date: "September 06, 2020", url: "https://www.credly.com/badges/3e4e8545-ac79-4a12-97da-a91edaa9458f", image: coursePdfs.ccnaEnterprise },
  { name: "CCNA: Introduction to Networks", date: "May 25, 2020", url: "https://www.credly.com/badges/0875f678-52f7-489c-97fd-6598484a2b62", image: coursePdfs.ccnaIntro },
  { name: "CCNA: Switching, Routing, and Wireless Essentials", date: "Jul 16, 2020", url: "https://www.credly.com/badges/542b3e85-1e42-4d6a-b966-74cd24b5b662", image: coursePdfs.ccnaSwitching },
  { name: "Javascript Algorithms and Data Structures", date: "December 1, 2022", url: "https://www.freecodecamp.org/certification/lenin_jimenez/javascript-algorithms-and-data-structures", image: coursePdfs.jsAlgoDs },
  { name: "Responsive Web Design", date: "Febrary 8, 2022", url: "https://www.freecodecamp.org/certification/lenin_jimenez/responsive-web-design", image: coursePdfs.responsiveWeb },
  { name: "Foundational C# with Microsoft", date: "March 13, 2026", url: "https://www.freecodecamp.org/certification/lenin_jimenez/foundational-c-sharp-with-microsoft", image: coursePdfs.csharpFoundational },
  { name: "Agentic Strategy: Discover, Design, and Prototype", date: "November, 2026", url: "", image: coursePdfs.agenticStrategy },
  { name: "Write your first code using C# (Get Started with C#, Part 1)", date: "March 8, 2026", url: "https://learn.microsoft.com/api/achievements/share/en-us/LeninJimnezTorres-8845/DUVPF69J?sharingId=AAFBF8CAA9A329B6", image: coursePdfs.csharpFirstP1 },
  { name: "Create and run simple C# console applications (Get started with C#, Part 2)", date: "March 9, 2026", url: "https://learn.microsoft.com/api/achievements/share/en-us/LeninJimnezTorres-8845/YPUWWLKR?sharingId=AAFBF8CAA9A329B6", image: coursePdfs.csharpSimpleP2 },
  { name: "Add logic to C# console applications (Get started with C#, Part 3)", date: "March 10, 2026", url: "https://learn.microsoft.com/api/achievements/share/en-us/LeninJimnezTorres-8845/7BWVRTTZ?sharingId=AAFBF8CAA9A329B6", image: coursePdfs.csharpLogicP3 },
  { name: "Work with variable data in C# console applications (Get started with C#, Part 4)", date: "March 2026", url: "", image: coursePdfs.csharpVarsP4 },
  { name: "Create methods in C# console applications (Get started with C#, Part 5)", date: "March 2026", url: "", image: coursePdfs.csharpMethodsP5 },
  { name: "Debug C# console applications (Get started with C#, Part 6)", date: "March 2026", url: "", image: coursePdfs.csharpDebugP6 },
];

let cachedPayload = null;
let warmupPromise = null;

function preloadImage(src) {
  if (!src || typeof window === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = resolve;
    img.onerror = resolve;
    img.src = src;
  });
}

export function warmupCredentialsData() {
  if (cachedPayload) return Promise.resolve(cachedPayload);
  if (warmupPromise) return warmupPromise;
  
  const studies = RAW_STUDIES.map((item, i) => ({
    id: `study-${i}`,
    title: item.title.trim(),
    period: item.period.trim(),
    status: item.status.trim(),
    university: item.university.trim(),
  }));
  
  const credentials = RAW_CREDENTIALS.map((item, i) => ({
    id: `cred-${i}`,
    title: item.title.trim(),
    date: item.date.trim(),
    provider: item.provider.trim(),
    url: item.url.trim(),
    image: item.image,
  }));
  
  const courses = RAW_COURSES
    .filter((item) => item.name.trim().length > 0)
    .map((item, i) => ({
      id: `course-${i}`,
      title: item.name.trim(),
      date: item.date.trim(),
      url: item.url.trim(),
      image: item.image ?? null,
    }));
  
  const uniqueImages = Array.from(
    new Set([...credentials, ...courses].map((x) => x.image).filter(Boolean))
  );
  
  warmupPromise = Promise.all(uniqueImages.map(preloadImage)).then(() => {
    cachedPayload = Object.freeze({ studies, credentials, courses });
    return cachedPayload;
  });
  
  return warmupPromise;
}

export function getCachedCredentialsData() {
  return cachedPayload;
}