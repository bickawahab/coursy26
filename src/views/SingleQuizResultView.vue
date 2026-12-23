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
  <li
    v-for="(code, index) in programs"
    :key="code"
    class="program-card"
  >
    <span class="match-label">
      Match {{ index + 1 }}
    </span>

    <h2>{{ getProgramName(code) }}</h2>
  </li>
</ul>

    <RouterLink
      v-if="programs.length === 2"
      :to="{
        path: '/jamfor',
        query: {
          left: getProgramName(programs[0]),
          right: getProgramName(programs[1])
        }
      }"
      class="compare-button"
    >
      {{ uiLabels.comparePrograms }} →
    </RouterLink>

    <!-- Läs mer om utbildningarna -->

    <section v-if="programs.length" class="more-info">

      <h2>{{ uiLabels.curiousAboutMatch }}</h2>

      <a
        href="https://www.uu.se/utbildning/amnesomraden/ingenjor"
        target="_blank"
        rel="noopener noreferrer"
        class="program-link"
      >
        {{ uiLabels.readMoreProgram }} ↗
      </a>

    </section>

    <!-- Kontakt med studentambassadör -->

    <section v-if="programs.length" class="ambassador">

      <h2>{{ uiLabels.curiousAboutStudentLife }}</h2>

      <p>{{ uiLabels.ambassadorContactText }}</p>

      <a href="mailto:studentambassador@uu.se">
        studentambassador@uu.se
      </a>

    </section>

  </main>

</template>

<script>
import io from 'socket.io-client'; 
import courses from '../../server/data/all_courses.json';
import programNamesSv from '../../server/data/program_names_sv.json';
import programNamesEn from '../../server/data/program_names_en.json';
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
        const rawInterest = interestsByQuestion[answer.questionId]?.[answer.answerId];
        if (!rawInterest) continue;

        // Gör om till en lista oavsett om svaret har 1 intresse eller flera
        const interests = Array.isArray(rawInterest) ? rawInterest : [rawInterest];

        for (const interest of interests) {
          // Hoppa över om intresset saknas i subjectsByInterest
          if (!Array.isArray(subjectsByInterest[interest])) continue;

          for (const { code, name, score } of this.compareProgramsForInterest(interest)) {
            // Hämta samma programs tidigare poäng. Börja på noll första gången.
            const previousScore = totalsByProgram.get(code)?.score ?? 0;
            totalsByProgram.set(code, { code, name, score: previousScore + score });
          }
        }
      }

      // Sortera programmen från högst till lägst totalpoäng.
      const ranking = [...totalsByProgram.values()].sort((a, b) => b.score - a.score);
      
      //visar de programmen som fått högst matchningspoängen
      this.programs = ranking.slice(0, 2).map(program => program.code);

      console.table(ranking.map(program => ({
        Program: program.name,
        Totalpoäng: Number(program.score.toFixed(1))

})));
},

  methods: {
    compareProgramsForInterest: function (interest) {
      const programScores = [];

      const lengthAnswer = Number(
        this.quizAnswers.find(a => Number(a.questionId) === 1)?.answerId
      );

      // Object.entries gör om namnfilen till en lista med par av programkod och namnlista.
        const programs = Object.entries(programNamesSv)

        // Koder med understreck väljs bort. Filtrera på 3 år eller 5 år.
        .filter(([code, [name]]) => {
          if (code.includes("_")) return false;

          const isCiving = name.startsWith("Civilingenjörsprogrammet i ");
          const isHing = name.startsWith("Högskoleingenjörsprogrammet i ");

          if (lengthAnswer === 1) return isHing;   // 3 år -> bara högskoleingenjör
          if (lengthAnswer === 2) return isCiving; // 5 år -> bara civilingenjör
          return isCiving || isHing;               // Spelar ingen roll -> båda
        })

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
      socket.emit("getUILabels", this.lang);
    }, // <-- kolla att det finns ett kommatecken här!

    getProgramName: function (code) {
      const names = this.lang === 'en' ? programNamesEn : programNamesSv;
      return names[code]?.[0] || programNamesSv[code]?.[0] || code;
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

/* Placerar programkorten bredvid varandra */
.program-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  max-width: 1000px;
  margin: 30px auto;
  padding: 0 30px;
  list-style: none;
  box-sizing: border-box;
  list-style: none;
}

.program-card {
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 25px;
  text-align: left;
}

.compare-button {
  display: inline-block;
  color: var(--white);
  background-color: var(--primary);
  text-decoration: none;
  border-radius: 6px;
  padding: 16px 32px;
  font-weight: 600;
  transition: background-color 0.3s ease,
              transform 0.3s ease,
              box-shadow 0.3s ease;
}

  .compare-button:hover {
  background-color: var(--primary-hover);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

/* Läs mer och kontakt */

.more-info,
.ambassador {
  max-width: 700px;
  width: calc(100% - 40px);
  box-sizing: border-box;
  margin: 30px auto;
  padding: 24px;
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  text-align: center;
}

.more-info h2,
.ambassador h2 {
  margin-top: 0;
  overflow-wrap: anywhere;
}

.program-link,
.ambassador a {
  color: var(--primary);
  overflow-wrap: anywhere;
}

.program-link:hover,
.ambassador a:hover {
  color: var(--primary-hover);
}

/* Mobilanpassning */

@media (max-width: 768px) {

  .top-bar {
    flex-wrap: wrap;
  }

  .result-header {
    padding: 0 20px;
  }

  .result-header h1 {
    font-size: 30px;
    overflow-wrap: anywhere;
  }

  .program-list {
    grid-template-columns: 1fr;
    padding: 0 20px;
  }

  .program-card h2 {
    overflow-wrap: anywhere;
  }

  .compare-button {
    display: block;
    box-sizing: border-box;
    width: calc(100% - 40px);
    margin: 0 auto;
    text-align: center;
  }
}

</style>