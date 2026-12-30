<!--hantera quizfrågor i klassrummet-->
<template>

  <!-- Navigering -->
  <div class="top-bar">
    <div class="backToHome">
      <router-link to="/">
        ← {{ uiLabels.backToHome }}
      </router-link>
    </div>

    <div class="switch-language">
      <button v-on:click="switchLanguage('sv')" aria-label="Svenska">
        <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Flag_of_Sweden.svg/1280px-Flag_of_Sweden.svg.png?utm_source=sv.wikipedia.org&utm_campaign=index&utm_content=thumbnail" alt="">
      </button>

      <button v-on:click="switchLanguage('en')" aria-label="English">
        <img src="https://cdn.pixabay.com/photo/2012/04/10/16/14/union-jack-26119_960_720.png" alt="">
      </button>
    </div>
  </div>

  <main class="teacher-quiz">

    <div v-if="currentQuestion && !quizFinished">

      <!-- Visar hur långt klassen kommit -->
      <div class="quiz-progress">
        <div class="progress-tracker">
          <div class="progress-fill"
            :style="{ width: ((currentQuestionIndex + 1) / questions.length * 100) + '%' }">
          </div>
        </div>

        <span class="question-number">
          {{ uiLabels.Question }}
          {{ currentQuestionIndex + 1 }}
          {{ uiLabels.Of }}
          {{ questions.length }}
        </span>
      </div>

      <h1>{{ currentQuestion.q }}</h1>

      <!-- Svarsalternativ -->
      <div v-if="!showResults">
        <div class="answers">
          <div v-for="(answer, index) in currentQuestion.a"
            :key="index" class="answer-options">

            <span class="answer-letter">
              {{ String.fromCharCode(65 + index) }}
            </span>

            <span>{{ answer }}</span>
          </div>
        </div>

        <div class="quiz-actions">
          <div class="answer-counter">
            {{ uiLabels.AnswerCount }}:
            <strong>{{ totalSubmittedAnswers }} / {{ totalParticipants }}</strong>
          </div>

          <button v-on:click="revealResults">
            {{ uiLabels.showResults }}
          </button>
        </div>
      </div>

      <!-- Klassens svar på frågan -->
      <div v-else>
        <div class="results-card">
          <BarsComponent
            v-bind:labels="currentQuestion.a"
            v-bind:data="submittedAnswers"
          />
        </div>

        <div class="quiz-actions">
          <button v-on:click="nextQuestion">
            {{ uiLabels.nextQuestion }} →
          </button>
        </div>
      </div>

    </div>

    <!-- Klassens slutresultat -->
    <div v-else class="class-result">

      <h1>{{ uiLabels.quizCompleted }}</h1>

      <div class="results-card">
        <h2>{{ uiLabels.ClassMatching }}</h2>

        <div v-if="classProgram" class="best-match">
          {{ classProgram }}
          <a class="program-link"
          href="https://www.uu.se/utbildning/amnesomraden/ingenjor"
          target="_blank">
          {{ uiLabels.linkText }}
        </a>

        </div>

        <p v-else>{{ uiLabels.CalculatingResult }}</p>

        <div v-if="classProgram" class="unlock-result">
          <p>{{ uiLabels.Unlock }}</p>

          <button v-on:click="unlockedResults"
            v-bind:disabled="resultUnlocked">
            {{ resultUnlocked
              ? uiLabels.ResultsUnlocked
              : uiLabels.UnlockResults }}
          </button>
        </div>
      </div>
       
      <div v-if="classProgram" class="results-card ambassador-card">
      <h2>{{ uiLabels.nextStep }}</h2>
      <p>{{ uiLabels.learnMore }}</p>

       <a
    href="mailto:studentambassadör@uu.se?subject=Förfrågan om studentambassadör"
    class="ambassador-button"
      >
      {{ uiLabels.bookMeeting }}
      </a>
      </div>



    </div>

  </main>

</template>

<script>
import BarsComponent from '@/components/BarsComponent.vue';
import questions from '../../server/data/questions.json';
import courses from '../../server/data/all_courses.json';
import programNames from '../../server/data/program_names_sv.json';
import matching from '../../server/data/matching.json';
import io from 'socket.io-client';
const socket = io("localhost:3000");
const { interestsByQuestion, subjectsByInterest } = matching;

export default {
  name: 'ClassroomQuizView',
  components: {
    BarsComponent
  },

  data: function () {
    return {
      questions: questions, //importerar frågorna från questions.json
      currentQuestionIndex: 0, //index för att hålla reda på vilken fråga som visas
      lang: localStorage.getItem("lang") || "en",
      uiLabels: {},
      pollId: "",
      participants: [], //alla elever som är med i quizet
      submittedAnswers: {}, //hur många som svarat på varje alternativ
      showResults: false,
      classAnswers: [], //alla klassens svar
      classProgram: "" ,//klassens matching
      resultUnlocked: false,//om eleverna kan se sina svar
      quizFinished: false,
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
    socket.on("pollPhase", phase => {
      this.showResults = phase === "results";
      this.quizFinished = phase === "finished" || phase === "unlocked";
      this.resultUnlocked = phase === "unlocked";
    })
    socket.on( "participantsUpdate", p => {this.participants = p } ); //lyssnar uppdatering deltagarlistan
    socket.on( "submittedAnswersUpdate", sa => {this.submittedAnswers = sa || {}} ); //lyssnar uppdatering av svaren, || för att undvika undefined
    socket.on("currentQuestionIndex", index =>{
      this.currentQuestionIndex = index;
    })
    socket.on('classAnswers', answers => {
    this.classAnswers =answers;
  console.log("klassens samtliga svar:",this.classAnswers);
  this.classMatch();
  });
   
    this.pollId = this.$route.params.id;
    socket.emit("joinPoll", this.pollId)
    
  },

  computed: {
    currentQuestion: function () {
      const question = this.questions[this.currentQuestionIndex];

      if (!question) {
        return null;
    }

      return {
        q: question.q[this.lang],
        a: question.a.map(a => a[this.lang])
      }},
      totalParticipants: function () { //hur många deltagare som är med i quizet
        return this.participants.length;
      },
        totalSubmittedAnswers: function () {
            return Object.values(this.submittedAnswers).reduce((sum, count) => sum + count, 0);
        } //räknar ihop alla svar som har skickats in, reduce summerar alla värden
    },

  methods: {
      compareProgramsForInterest: function (interest) {
      const programScores = [];
//kollar om fler har valt högskole då går man efter det och vice versa, om lika så spelar det ingen roll
      const lengthAnswers = this.classAnswers[0] || {};
      const hogskole = Number(lengthAnswers[0] || 0);
      const civil= Number(lengthAnswers[1] || 0);

      let lengthAnswer = 3;
      if (hogskole >civil){
        lengthAnswer = 1;
      } else if (civil>hogskole){
        lengthAnswer=2;
      }

      // Object.entries gör om namnfilen till en lista med par av programkod och namnlista.
        const programs = Object.entries(programNames)

        // Välj civilingenjörsprogrammen. Koder med understreck väljs bort.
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
  return programScores;
},

classMatch: function(){
const totaltsByProgram = new Map();

//gå igenom alla frågor
for (const [questionIndex, answers] of this.classAnswers.entries()) {
  const question = this.questions[questionIndex];
  for (const [answerIndex, count] of Object.entries (answers)) {
    const answerId = question.a[answerIndex]?.id;
    const interest = interestsByQuestion[question.id]?.[answerId]

    if (!interest || !subjectsByInterest[interest]) continue;

    for (const {code, name, score} of this.compareProgramsForInterest(interest)) {
      if (!Number.isFinite(score)) continue;

      const previousScore = totaltsByProgram.get(code)?.score ?? 0;
       totaltsByProgram.set(code, {
        name, score:previousScore + score * count
       });
      
    }
  }
}
const ranking = [... totaltsByProgram.values()]
.sort((a, b) => b.score - a.score);

this.classProgram = ranking[0]?.name || "";

  console.table(ranking);

  console.log("Klassens matchning:", this.classProgram);
},

unlockedResults: function () {
  socket.emit("unlockResults", {
    pollId: this.pollId
  });
  this.resultUnlocked = true;
},
    nextQuestion: function () { //byta till nästa fråga
      this.showResults = false;
      this.submittedAnswers = {};
      this.currentQuestionIndex++;
      this.sendQuestion(); //skicka nästa fråga till servern
      
    },

    sendQuestion: function (){ //metod för att skicka frågan till servern
        if (this.currentQuestion) {
            socket.emit("runQuestion", 
            {pollId: this.pollId, //skicka pollid och frågan
                 questionNumber: this.currentQuestionIndex});
        } else {
          socket.emit("endQuiz", { pollId: this.pollId });
        }
    },

    revealResults: function () {
      this.showResults = true;
      socket.emit("closeQuestion", { pollId: this.pollId });
    },
    switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    },

    
}}
</script>

<style scoped>

/* Navigering */

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px;
}

/* Quizets layout */

.teacher-quiz {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px;
  box-sizing: border-box;
}

.teacher-quiz h1 {
  font-size: clamp(30px, 4vw, 48px);
  line-height: 1.25;
  margin: 35px 0;
}

/* Progressbar */

.quiz-progress {
  display: flex;
  align-items: center;
  gap: 16px;
}

.progress-tracker {
  flex: 1;
  height: 8px;
  background-color: var(--border);
  border-radius: 20px;
  padding: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--primary);
  border-radius: 20px;
  transition: width 0.3s ease;
}

.question-number {
  color: var(--text-muted);
  font-size: 15px;
  white-space: nowrap;
}

/* Svarsalternativ */

.answers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.answer-options {
  display: flex;
  align-items: center;
  gap: 16px;
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 24px;
  font-size: 20px;
  line-height: 1.5;
  text-align: left;
}

.answer-letter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 8px;
  font-weight: bold;
}

/* Svarsräknare och knappar */

.quiz-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 30px;
}

.answer-counter {
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 8px;
  padding: 14px 20px;
  font-size: 18px;
}

.teacher-quiz button{
  background-color: var(--primary);
  color: var(--white);
  border: none;
  border-radius: 6px;
  padding: 16px 30px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.teacher-quiz button:hover:not(:disabled), .amabssador-button:hover {
  background-color: var(--primary-hover);
}

.teacher-quiz button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Klassens resultat */

.results-card {
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 30px;
}

.class-result {
  max-width: 850px;
  margin: 0 auto;
}

.best-match {
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 12px;
  padding: 24px;
  font-family: var(--font-heading);
  font-size: 30px;
  font-weight: bold;
  overflow-wrap: anywhere;
}

.unlock-result {
  margin-top: 24px;
}
.program-link{
  display:block;
  margin-top: 16px;
  font-family: inherit;
  font-size: 16px;
  font-weight: normal;
  color: var(--primary);
  text-decoration: underline;
  transition: color 0.3s ease;

}

.program-link:hover{
  color:var(--primary-hover)
}

.ambassador-card{
  margin-top: 24px;
}

.ambassador-card p{
  line-height: 1.6;
  margin-bottom: 24px;
}

.ambassador-button{
    display: inline-block;
  background-color: var(--white);
  color: var(--primary);
  border: 1px solid var(--primary);
  border-radius: 6px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  text-decoration: none;
  box-sizing: border-box;
  transition: background-color 0.3s ease;
}
/* Mobilanpassning */

@media (max-width: 768px) {
  .teacher-quiz {
    padding: 20px;
  }

  .answers {
    grid-template-columns: 1fr;
  }

  .answer-options {
    padding: 16px;
    font-size: 17px;
  }

  .results-card {
    padding: 20px;
  }

  .quiz-actions {
    flex-direction: column;
  }

  .teacher-quiz button,
  .amabssador-button{
    width: 100%;
  }
}

</style>