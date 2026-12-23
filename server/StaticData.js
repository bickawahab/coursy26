//information som inte ändras när programmet körs
'use strict';
import {readFileSync} from "fs";

const loadJSON = fileName => //läser in JSON-filer från data-mappen och returnerar dem som objekt
  JSON.parse(readFileSync(new URL(`./data/${fileName}`, import.meta.url), "utf8"));

function StaticData() {
  this.questions= loadJSON("questions.json"); //frågor som används i quiz och poll, egenskap hos objektet
  this.studyData = {
    courses: loadJSON("all_courses.json"),
    programNames: {
      en: loadJSON("program_names_en.json"),
      sv: loadJSON("program_names_sv.json")
    },
    courseNames: {
      en: loadJSON("course_names_en.json"),
      sv: loadJSON("course_names_sv.json")
    },
    classificationsProfiles_en: loadJSON("classifications-profiles_en.json")
  };
}
StaticData.prototype.getUILabels = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";

  return loadJSON(`labels-${lang}.json`);
}
//språk på frågorna
StaticData.prototype.getQuestions = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";
  return this.questions.map(question => ({
    id:question.id,
    q: question.q[lang],
    a: question.a.map(answer => answer[lang])
  }));
}

StaticData.prototype.getRandomCourseQuestion = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";

  const courses = this.studyData.courses;
  const courseNames = this.studyData.courseNames[lang];
  const programNames = this.studyData.programNames[lang];

  // Choose a random course from all_courses.json
  const courseIds = Object.keys(courses);
  const courseIndex = Math.floor(Math.random() * courseIds.length);
  const courseId = courseIds[courseIndex];
  const course = courses[courseId];
  const courseName = courseNames[courseId]?.[0] || courseId;

  // Get the names of programs that include this course.
  const includedProgramNames = [];
  for (const entry of course.in_programs || []) {
    const programName = programNames[entry.program]?.[0] || entry.program;
    if (!includedProgramNames.includes(programName)) {
      includedProgramNames.push(programName);
    }
  }

  // this should never happen but just to be safe
  if (includedProgramNames.length === 0) {
    throw new Error(`${courseId} is not in any program!`);
  }

  // Randomly choose one included program as the correct answer.
  const correctProgramIndex = Math.floor(Math.random() * includedProgramNames.length);
  const correctProgramName = includedProgramNames[correctProgramIndex];

  // Gather program names from the dictionary for possible wrong answers.
  const allProgramNames = [];
  for (const programId of Object.keys(programNames)) {
    const programName = programNames[programId]?.[0] || programId;
    if (!allProgramNames.includes(programName)) {
      allProgramNames.push(programName);
    }
  }
  // Filter out the included program names to get wrong options.
  const wrongNames = allProgramNames.filter(
    name => !includedProgramNames.includes(name)
  );


  // Pick three wrong answers, then place the correct answer at a random position.
  const answers = [];
  for (let i = 0; i < 3; i++) {
    const wrongAnswerIndex = Math.floor(Math.random() * wrongNames.length);
    const wrongAnswer = wrongNames.splice(wrongAnswerIndex, 1)[0];
    answers.push(wrongAnswer);
  }

  const correctAnswerPosition = Math.floor(Math.random() * (answers.length + 1));
  answers.splice(correctAnswerPosition, 0, correctProgramName);

  return {
    q: lang === "sv"
      ? `Vilket program innehåller kursen ${courseName}?`
      : `Which program includes the course ${courseName}?`,
    a: answers
  };
};

// Få kurserna från programmen för jämförelse, med val av första och sista termin. Returnerar ett objekt med två egenskaper: common och profiles. common är en lista med kurser som är obligatoriska för programmet, medan profiles är ett objekt där nycklarna är profilnamn och värdena är listor med kurser som är obligatoriska för den profilen.

const loggedAmbiguousCourses = new Set();

StaticData.prototype.getProgramCourses = function (
  programCode,
  firstSemester = 1,
  lastSemester = 6
) {
  const engineeringPrograms = [
    "TEL2Y", "TES2Y", "TIE2Y", "TIT2Y", "TKT2Y",
    "TMB2Y", "TMV2Y", "TST2Y", "TTF2Y", "TTM2Y",

    "TBY1Y", // Byggteknik
    "TEL1Y", // Elektroteknik
    "TKK1Y", // Kärnkraftteknik
    "TMA1Y", // Maskinteknik
    "TME1Y"  // Medicinsk teknik
  ];

  const common = [];
  const profiles = {};

  if (!engineeringPrograms.includes(programCode)) {
    return { common, profiles };
  }

  const { courses, courseNames } = this.studyData;

  for (const [code, course] of Object.entries(courses)) {
    const requiredPeriods = course.in_programs
      .filter(entry => entry.program === programCode)
      .flatMap(entry => entry["semester-period"])
      .filter(period =>
        period.semester >= firstSemester &&
        period.semester <= lastSemester &&
        period.courseType === "mandatory" ||

        // Specialfall för TMB2Y där 1DL034 är ett alternativt val i period 3 för maskininlärningsprofilen.
        (
          programCode === "TMB2Y" &&
          period.courseType === "alternative" &&
          period.choiceGroup === "machine-learning" &&
          code === "1DL034"
        )
      );

    if (requiredPeriods.length === 0) {
      continue;
    }

    const courseInfo = {
      code,
      name: courseNames.sv[code]?.[0] ?? code,
      credits: course.credits,
      classifications: course.classifications
    };

    if (requiredPeriods.some(period => !period.profile)) {
      common.push(courseInfo);
      continue;
    }

    const courseProfiles = new Set(
      requiredPeriods.map(period => period.profile)
    );

    for (const profile of courseProfiles) {
      if (!profiles[profile]) {
        profiles[profile] = [];
      }

      profiles[profile].push(courseInfo);
    }
  }

  return { common, profiles };
};
  // TEST!!!
StaticData.prototype.getProgramBreakdown = function (programCode, subjectsByInterest) {
  const { common, profiles } = this.getProgramCourses(programCode);
  const segments = new Map();
  const categoryByCourse = {}; // Här lägger vi eventuella manuella kursval.

  for (const course of common) {
    // "Datavetenskap G2F" blir "Datavetenskap".
    const subjects = (course.classifications ?? []).map(classification =>
      classification.split(/\s+[AG](?:[12][A-Z]|XX)\b/i)[0].trim()
    );

        // Ta bort dubbletter innan vi bedömer hur många ämnesetiketter kursen har.
    let subjectsToMatch = [...new Set(subjects)];

    // Hoppa över STS-etiketten när kursen också har ett annat ämne.
    if (subjectsToMatch.length > 1) {
      subjectsToMatch = subjectsToMatch.filter(
        subject => subject !== "System i teknik och samhälle"
      );
    }

    // Hoppa över den breda etiketten Teknik om ett annat ämne finns kvar.
    // Reglerteknik I behåller Teknik eftersom det är den enda etiketten kvar.
    if (subjectsToMatch.length > 1) {
      subjectsToMatch = subjectsToMatch.filter(subject => subject !== "Teknik");
    }

    // Hitta kategorier som matchar minst en av kursens kvarvarande etiketter.
    // Varje kategori kommer med en gång, även om flera av dess etiketter matchar.
    const matchingCategories = Object.entries(subjectsByInterest)
      .filter(([, labels]) => labels.some(label => subjectsToMatch.includes(label)))
      .map(([category]) => category);

    // Kolla om vi redan har valt en huvudkategori manuellt för kurskoden.
    const manualCategory = categoryByCourse[course.code];

    // Skriv ut tvetydiga kurser en gång per serverstart så att vi kan granska dem.
    if (
      !manualCategory &&
      matchingCategories.length > 1 &&
      !loggedAmbiguousCourses.has(course.code)
    ) {
      console.log(
        `${course.code} ${course.name} matchar ${matchingCategories.join(", ")}`
      );
      loggedAmbiguousCourses.add(course.code);
    }

    // Välj den manuella kategorin först, annars första matchningen i mappningen.
    // Om ingen kategori matchar hamnar kursen under Oklassificerat.
    const category = manualCategory ?? matchingCategories[0] ?? "Oklassificerat";

      if (!segments.has(category)) {
    segments.set(category, { label: category, credits: 0, courses: [] });
  }

  const segment = segments.get(category);
  segment.credits += course.credits;
  segment.courses.push(course);
  }

  // Stapeln räknar en profils hp (för STS och K)
  const profileTotals = Object.values(profiles).map(courses =>
  courses.reduce((total, course) => total + course.credits, 0)
);

  const profileCredits = profileTotals[0] ?? 0;
  const totalCredits = common.reduce(
    (total, course) => total + course.credits, profileCredits
  );

  return [
    ...segments.values(),
    ...(profileCredits > 0
      ? [{ label: "Profilering", credits: profileCredits, profiles }]
      : [])
  ].map(segment => ({
    ...segment,
    percent: totalCredits ? segment.credits / totalCredits * 100 : 0
  }));
};

export { StaticData };
