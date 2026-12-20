<!--hantera quizfrågor i klassrummet-->
<template>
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
    <div v-if="currentQuestion">
        <p class="question-number"> <!-- visar vilken fråga man är på -->
           {{ uiLabels.Question}} 
           {{ currentQuestionIndex + 1 }} 
           {{ uiLabels.Of}} 
           {{ questions.length }}
        </p>

      <h1>{{ currentQuestion.q }}</h1> <!-- visar frågan på sidan -->
      <div v-if="!showResults">
      <div class="answers"> <!--alla fyra alternativ i en behållare-->
        <div v-for="(answer, index) in currentQuestion.a" :key="index" class="answer-options">
            <!--loppa igenom svaren-->
            <span class="answer-letter">
                <!--span för att rama in mindre innehåll,
                blir inte en ny rad-->
                {{ String.fromCharCode(65 + index) }}. <!--omvandlar index till bokstav-->
            </span>

            <span>{{ answer }}</span> <!--Svarstexten-->
        </div>
      </div>
      <div class="answer-counter">
        {{ uiLabels.AnswerCount }}: {{ totalSubmittedAnswers }}/{{ totalParticipants }} 
      </div>
      <button v-on:click="revealResults">{{ uiLabels.showResults }}</button>
      </div>
      <div v-else>
        <BarsComponent v-bind:labels="currentQuestion.a" v-bind:data="submittedAnswers" />
        <button v-on:click="nextQuestion">{{ uiLabels.nextQuestion }}</button>
      </div>
      </div>
    <div v-else class="class-result">
      <h1>{{ uiLabels.quizCompleted}}</h1>
      <h2>{{ uiLabels.ClassMatching }}</h2>

      <div v-if="classProgram" class="best-match">
      {{ classProgram }}
      </div>
      <p v-else>
        {{ uiLabels.CalculatingResult }}
      </p>
   
      <div v-if="classProgram" class="unlock-result">
        <p> {{ uiLabels.Unlock }}</p>
        <button v-on:click="unlockedResults" v-bind:disabled="resultUnlocked">
          {{ resultUnlocked
          ? uiLabels.UnlockResults
           : uiLabels.ResultsUnlocked }}
        </button>
      </div>
     
  </div>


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
      resultUnlocked: false //om eleverna kan se sina svar
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
    socket.on( "participantsUpdate", p => {this.participants = p } ); //lyssnar uppdatering deltagarlistan
    socket.on( "submittedAnswersUpdate", sa => {this.submittedAnswers = sa || {}} ); //lyssnar uppdatering av svaren, || för att undvika undefined
    socket.on('classAnswers', answers => {
    this.classAnswers =answers;
  console.log("klassens samtliga svar:",this.classAnswers);
  this.classMatch();
  });
   
    this.pollId = this.$route.params.id;
    socket.emit("joinPoll", this.pollId)
    this.sendQuestion(); //skicka första frågan när komponenten skapas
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

.top-bar {
  display:flex; /* placerar knappar brevid varandra */
  justify-content: space-between;
  align-items: center;
  padding: 10px
}
.question-number {
    text-align: right;
    font-size: 20px;
    padding-right: 20px;
}

.answer-options {
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid #ccc;
    padding: 10px;
    border-radius: 5px;
    margin-bottom: 10px;
}

.answer-letter {
    font-weight: bold;
    font-size: 18px;
}

.answer-counter {
    background-color: #f0f0f0;
    padding: 10px;
    border-radius: 5px;
    margin-top: 20px;
    text-align: center;
    font-size: 18px;
    font-weight: bold;
}
</style>