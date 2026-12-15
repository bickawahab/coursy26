<template>
  <main>
     <button type="button" @click="switchLanguage(lang === 'sv' ? 'en' : 'sv')">
      {{ uiLabels.changeLanguage }}
     </button>

    <header class="result-header">
      <h1>{{ uiLabels.singleQuizResultTitle }}</h1>
      <p>{{ uiLabels.singleQuizResultSubtitle }}</p>
    </header>

    <ul class="program-list">
        <li v-for="program in programs" :key="program" class="program-card">
            {{ program }}
        </li>
    </ul>

    <RouterLink
        :to="{
            path: '/jamfor',
            query: { left: programs[0], right: programs[1] }
        }"
        class="compare-button"
    >
        {{ uiLabels.comparePrograms }}
    </RouterLink>
    
  </main>
</template>

<script>
import io from 'socket.io-client'; 
import courses from '../../server/data/all_courses.json';
import programNames from '../../server/data/program_names_sv.json';
const socket = io();

export default {
  data() {
    return {
      programs: ["Program A", "Program B"],
      uiLabels: {},
      lang: localStorage.getItem("lang") || "en",

      quizAnswers: JSON.parse(sessionStorage.getItem("singleQuizAnswers") || "[]"),
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );

  // Nycklarna är svarsalternativens ID:n. Svar 3, dvs. Programmering ->>> Data och IT.
  const interestsByQuestion = {
  1: {
    1: "Matematik",
    2: "Fysik",
    3: "Data och IT",
    4: "Kemi",
    5: "Biologi",
    6: "Teknik",
    7: "Samhällsvetenskap",
    8: "Företagsekonomi"
  },

  2: {
    1: "Teknik",
    2: "Miljö",
    3: "Ekonomi"
  }
};

    // Gå igenom elevens sparade svar och slå upp vad varje svar betyder.
      for (const answer of this.quizAnswers) {
      const interest = interestsByQuestion[answer.questionId]?.[answer.answerId];

    // Kör matchningen för de frågor och svar som vi har kopplat till intressen.
      if (interest) {
        console.log(`Elevens intresse från fråga ${answer.questionId}:`, interest);
        this.compareProgramsForInterest(interest);
    }
  }
},

  methods: {

  //Funktionen i sin helhet. Går igenom varje program och dess obligatoriska kurser. För varje kurs räknar matchingCount hur många av kursens ämnesetiketter som matchar elevens intresse.

    compareProgramsForInterest: function (interest) {

      // Object.entries gör om namnfilen till en lista med par av programkod och namnlista.
        const programs = Object.entries(programNames)

        // Välj civilingenjörsprogrammen. Koder med understreck väljs bort.
        .filter(([code, [name]]) =>
        !code.includes("_") && name.startsWith("Civilingenjörsprogrammet i "))

        // Plocka ut programkoden och det första namnet i namnlistan.
        .map(([code, [name]]) => ({ code, name }));

  // Koppla quizets intressen till ämnesklassificeringarna i kursdatan.
    const subjectsByInterest = {
  "Data och IT": [
    "Datavetenskap",
    "Dataanalys",
    "Människa-datorinteraktion",
    "Bildanalys och maskininlärning"
  ],

  "Matematik": [
    "Matematik",
    "Tillämpad beräkningsvetenskap",
    "Finansiell matematik",
    "Matematik (huvudområde vid SLU: Matematisk statistik)"
  ],

  "Fysik": ["Fysik", "Biofysik", "Kvantteknologi"],

  "Kemi": ["Kemi"],

  "Biologi": [
    "Biologi",
    "Bioinformatik",
    "Molekylär bioteknik",
    "Tillämpad bioteknik"
  ],

  "Teknik": [
    "Teknik",
    "Elektroteknik",
    "Inbyggda system",
    "Materialteknik",
    // Skrivvarianter som den nuvarande rensningen lämnar kvar.
    "Teknik A1F Ges i period 1",
    "Teknik Axx"
  ],

  "Elektronik": ["Elektroteknik", "Inbyggda system"],

  "Material": ["Materialteknik", "Materialvetenskap"],

  "Energi": ["Energiteknik", "Förnybar elproduktion", "Batteriteknik"],

  "Samhällsvetenskap": [
    "System i teknik och samhälle",
    "Idéhistoria",
    "Samhällsgeografi",
    "Ekonomisk historia",
    "Kulturgeografi",
    "Teoretisk filosofi"
  ],

  "Företagsekonomi": ["Företagsekonomi", "Industriell teknik"], // ta bort

  "Miljö": [
    "Geovetenskap",
    "Vattenteknik",
    "Geovetenskap (huvudområde vid SLU: Markvetenskap)",
    "Hållbar utveckling",
    "Miljövetenskap (huvudområde vid SLU)"
  ],

  "Ekonomi": ["Företagsekonomi", "Industriell teknik", "Ekonomisk historia"],

  "Läkemedel": [
    "Farmaceutisk kemi",
    "Farmaceutisk vetenskap",
    "Läkemedelsanvändning",
    "Läkemedelsutveckling"
  ]
};

// Hämta ämnena för det intresse som eleven valde.
const matchingSubjects = subjectsByInterest[interest]; // ex. matematik -> matematik, och tillämpad beräkningsvetenslap

// Räkna poängen för ett program i taget.
  for (const program of programs) {

    // Den första räknaren samlar programmets obligatoriska hp i underlaget.
    let totalCredits = 0;

    // Den andra räknaren samlar den del av poängen som matchar elevens intresse.
    let matchingCredits = 0;

    for (const course of Object.values(courses)) {

      // some kollar om minst en post gäller det aktuella programmet och anger att kursen är obligatorisk.
      const isMandatory = course.in_programs.some(entry =>
        entry.program === program.code && entry.mandatory === true
      );

      // Hoppa över kursen om den inte är obligatorisk eller saknar ett positivt antal hp.
      if (!isMandatory || !Number.isFinite(course.credits) || course.credits <= 0) {
        continue;
      }

      // Lägg hela kursens hp i programmets total.
      totalCredits += course.credits;

      // Ta bort extratext så att t.ex. "Datavetenskap G1F" blir "Datavetenskap".
      // Set tar bort upprepade ämnen. Hakparenteserna med ... gör tillbaka resultatet till en lista.
      const subjects = [...new Set(course.classifications.map(label =>
        label.replace(/\s+Anmälningskod\s+.*$/, "").replace(/\s+[GA](?:[1-2][A-Z]|XX)$/, "")
      ))];

      // Behåll de ämnen som hör till elevens intresse och räkna hur många de är.
      const matchingCount = subjects.filter(subject => 	matchingSubjects.includes(subject)).length;

      // Dela kursens hp lika mellan dess ämnesetiketter.
          // Lägg bara till poängen för de etiketter som matchar elevens intresse.
      if (subjects.length > 0) {
        	matchingCredits += course.credits * matchingCount / subjects.length;
      }
    }

    // Gör om andelen matchande högskolepoäng till en poäng på skalan 0–100.
    const score = 100 * 	matchingCredits / totalCredits;

    // Visa en decimal i konsolen. Själva värdet i score är fortfarande ett tal.
    console.log(`${program.name}: ${score.toFixed(1)} matchningspoäng`);
  }
},
switchLanguage: function (language) {
  this.lang = language;
  localStorage.setItem("lang", this.lang);
      socket.emit( "getUILabels", this.lang );
    },
  }
}
</script>