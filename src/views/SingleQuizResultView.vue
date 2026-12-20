<template>
  <main class="result-page">
    <div class="top-bar">
  <div class="backToHome">
    <router-link to="/">
      ← {{ uiLabels.backToHome }}
    </router-link>
    </div>
     <div class="switch-language">
    <button v-on:click="switchLanguage('sv')" aria-label="Svenska" > 
      <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Flag_of_Sweden.svg/1280px-Flag_of_Sweden.svg.png?utm_source=sv.wikipedia.org&utm_campaign=index&utm_content=thumbnail">
        <!-- aria-label är så synskadade ska kunna förstå vad knappen gör -->     
     </button>
     <button v-on:click="switchLanguage('en')" aria-label="English" >
      <img src="https://cdn.pixabay.com/photo/2012/04/10/16/14/union-jack-26119_960_720.png">
        <!-- aria-label är så synskadade ska kunna förstå vad knappen gör -->     
     </button>
    </div>
    </div>
    <header class="result-header">
      <h1>{{ uiLabels.singleQuizResultTitle }}</h1>
        <h3>{{ uiLabels.singleQuizResultSubtitle }}</h3>
    </header>

    <ul class="program-list">
        <li v-for="program in programs" :key="program" class="program-card">
            {{ program }}
        </li>
    </ul>

    <RouterLink
        v-if="programs.length === 2"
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
import matching from '../../server/data/matching.json';
const socket = io();
const { interestsByQuestion, subjectsByInterest } = matching;

export default {
  data() {
    return {
      programs: [],
      uiLabels: {},
      lang: localStorage.getItem("lang") || "en",
    

      quizAnswers: JSON.parse(sessionStorage.getItem("singleQuizAnswers") || "[]"),
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );

    const totalsByProgram = new Map();
    // Gå igenom elevens sparade svar och slå upp vad varje svar betyder.
      for (const answer of this.quizAnswers) {
      const interest = interestsByQuestion[answer.questionId]?.[answer.answerId];

    // Hoppa över svar som ännu saknar en koppling i matching.json.
      if (!interest || !Array.isArray(subjectsByInterest[interest])) continue;

      for (const { code, name, score } of this.compareProgramsForInterest(interest)) {
      // Hämta samma programs tidigare poäng. Börja på noll första gången.
      const previousScore = totalsByProgram.get(code)?.score ?? 0;
      totalsByProgram.set(code, { name, score: previousScore + score });
  }
}
      // Sortera programmen från högst till lägst totalpoäng.
      const ranking = [...totalsByProgram.values()].sort((a, b) => b.score - a.score);
      
      //visar de programmen som fått högst matchningspoängen
      this.programs = ranking.slice(0, 2).map(program => program.name);

      console.table(ranking.map(program => ({
        Program: program.name,
        Totalpoäng: Number(program.score.toFixed(1))

})));
},

  methods: {
    compareProgramsForInterest: function (interest) {
      const programScores = [];

      // Object.entries gör om namnfilen till en lista med par av programkod och namnlista.
        const programs = Object.entries(programNames)

        // Välj civilingenjörsprogrammen. Koder med understreck väljs bort.
        .filter(([code, [name]]) =>
        !code.includes("_") && name.startsWith("Civilingenjörsprogrammet i "))

        // Plocka ut programkoden och det första namnet i namnlistan.
        .map(([code, [name]]) => ({ code, name }));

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

    // Spara programmets poäng för det här intresset.
    programScores.push({ code: program.code, name: program.name, score });
  }
    // Skicka tillbaka alla programpoäng till created().
    return programScores;
},
switchLanguage: function (language) {
  this.lang = language;
  localStorage.setItem("lang", this.lang);
      socket.emit( "getUILabels", this.lang );
    },
  }
}
</script>

<style scoped>
.top-bar{
   display:flex; /* placerar knappar brevid varandra */
  justify-content: space-between;
  align-items: center;
  padding: 10px

}
.program-card {
  background: #f5f5f5;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
}

.program-list {
  list-style: none;
  padding-left: 0;
}
</style>