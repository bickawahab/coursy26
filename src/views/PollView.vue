<!-- Vyn där eleven svarar på frågorna -->

<template>

  <div class="switch-language">
    <button v-on:click="switchLanguage('sv')" aria-label="Svenska">
      <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Flag_of_Sweden.svg/1280px-Flag_of_Sweden.svg.png?utm_source=sv.wikipedia.org&utm_campaign=index&utm_content=thumbnail" alt="">
    </button>

    <button v-on:click="switchLanguage('en')" aria-label="English">
      <img src="https://cdn.pixabay.com/photo/2012/04/10/16/14/union-jack-26119_960_720.png" alt="">
    </button>
  </div>

  <main class="student-quiz">

    <p v-if="!quizFinished" class="classroom-code">
      {{ uiLabels.classroomCode }}: {{ pollId }}
    </p>

    <!-- Elevens slutresultat -->

    <section v-if="quizFinished" class="status-card">

      <div class="status-icon">
        <GraduationCap :size="30" />
      </div>

      <template v-if="!showPersonalResult">

        <h1>{{ uiLabels.quizCompleted }}</h1>

        <p v-if="!resultsUnlocked">
          {{ uiLabels.LookAtScreen }}
        </p>

        <p v-else>
          {{ uiLabels.PersonalResultReady }}
        </p>

        <button v-on:click="revealPersonalResult"
          v-bind:disabled="!resultsUnlocked">
          {{ uiLabels.ShowPersonalResult }}
        </button>

        <p v-if="!resultsUnlocked" class="status-note">
          {{ uiLabels.WaitingForUnlock }}
        </p>

      </template>

      <template v-else>

        <h1>{{ uiLabels.YourMatching }}</h1>

        <h2 v-if="personalProgram" class="personal-program">
          {{ personalProgram }}
        </h2>

        <p v-else>{{ uiLabels.NoMatching }}</p>

        <!-- Navigation efter avslutat quiz -->

        <div class="result-actions">
         <h2 v-if="personalProgram">
          {{ uiLabels.curiousAboutMatch }}
         </h2>
         <a v-if="personalProgram" class="program-button"
         href="https://www.uu.se/utbildning/amnesomraden/ingenjor"
         target="_blank">
        {{ uiLabels.readMoreProgram }}
        </a>
          <router-link to="/jamfor" class="compare-button">
            {{ uiLabels.comparePrograms }} →
          </router-link>

          <router-link to="/" class="home-link">
            ← {{ uiLabels.backToHome }}
          </router-link>

        </div>

      </template>

    </section>
    
    <!-- Läraren visar klassens svar -->

    <section v-else-if="questionClosed" class="status-card">

      <div class="status-icon">
        <Presentation :size="30" />
      </div>

      <h1>{{ uiLabels.classroomQuestionResults }}</h1>
      <p>{{ uiLabels.WaitingNextQuestion }}</p>

    </section>

    <!-- Eleven har svarat -->

    <section v-else-if="hasAnswered" class="status-card">

      <div class="status-icon">
        <Check :size="30" />
      </div>

      <h1>{{ uiLabels.ThankForAnswer?.[ThanksMessageIndex] }}</h1>
      <p>{{ uiLabels.WaitingResult }}</p>

    </section>

    <!-- Aktuell fråga -->

    <div v-else class="student-question">
      <QuestionComponent
        v-bind:question="question"
        v-on:answer="submitAnswer($event)"
      />
    </div>

    <div v-if="quizFinished && showPersonalResult" class="ambassador">
      <h3>{{ uiLabels.curiousAboutStudentLife }}</h3>
      <p>{{ uiLabels.ambassadorContactText }}</p>
      <a href="mailto:studentambassador@uu.se">
        studentambassador@uu.se
      </a>
    </div>
  </main>
</template>

<script>
// @ is an alias to /src
import QuestionComponent from '@/components/QuestionComponent.vue';
import io from 'socket.io-client';
import { GraduationCap, Presentation, Check } from '@lucide/vue';
import questions from '../../server/data/questions.json';
import courses from '../../server/data/all_courses.json';
import programNames from '../../server/data/program_names_sv.json';
import matching from '../../server/data/matching.json';
const { interestsByQuestion, subjectsByInterest } = matching;
const socket = io();

export default {
  name: 'PollView',
  components: {
    QuestionComponent,
    GraduationCap,
    Presentation,
    Check
  },
  data: function () {
    const playerId = localStorage.getItem("playerId")

    return {
      playerId: playerId,
      question: { //aktuell fråga som visas
        q: "",
        a: [],
      },
      personalAnswers: {},
      personalProgram: "",
      personalProgramCode: "",
      pollId: "inactive poll",
      submittedAnswers: {},
      hasAnswered: false,
      questionClosed: false, //om läraren tryckt på visa svar
      ThanksMessageIndex: -1, //vilket tack meddelande som ska visas
      quizFinished: false,
      resultsUnlocked: false,
      showPersonalResult: false,
      uiLabels: {},
      lang: localStorage.getItem("lang") || "en"
    }
  },
  created: function () {
    this.pollId = this.$route.params.id;

    socket.on("questionClosed", () => {
      this.questionClosed = true;
      this.hasAnswered = true;
    });
    
    socket.on("questionUpdate", q => {
      this.question = q;
      this.hasAnswered = false; 
      this.questionClosed = false;
      this.ThanksMessageIndex = (this.ThanksMessageIndex + 1) % 3;

      // Extra koll på frontend: har eleven redan svarat på just denna fråga?
      const saved = localStorage.getItem(`answered_${this.pollId}_${q.id}`);
      if (saved === "true") {
        this.hasAnswered = true;
      }
    });

    socket.on("personalAnswers", answers =>{
      this.personalAnswers = {};
      for (const[questionId, answerIndex] of Object.entries(answers)){
        const question = questions.find(q => q.id === Number(questionId));

        if(question && question.a[answerIndex]) {
          this.personalAnswers[questionId] = question.a[answerIndex].id;
        }
      }
    });

    // Om servern säger att eleven redan har svarat vid omladdning:
    socket.on("alreadyAnswered", () => {
      this.hasAnswered = true;
    });

    socket.on("submittedAnswersUpdate", answers => this.submittedAnswers = answers);
    socket.on("uiLabels", labels => this.uiLabels = labels);
    socket.on("quizEnded", () => {
      this.quizFinished = true;
    });
    socket.on("resultsUnlocked", () => {
      this.resultsUnlocked = true;
    });
  
    socket.on("pollPhase", phase => {
     this.questionClosed = phase === "results";
     this.quizFinished = phase === "finished" || phase === "unlocked";
     this.resultsUnlocked = phase === "unlocked";
    });
    socket.emit("getUILabels", this.lang);
    socket.emit("joinPoll", { pollId: this.pollId, playerId: this.playerId });
  },
  methods: {
 
     compareProgramsForInterest: function (interest) {
      const programScores = [];
      const lengthAnswer = Number(this.personalAnswers[1]); //svaret första frågan

      // Object.entries gör om namnfilen till en lista med par av programkod och namnlista.
        const programs = Object.entries(programNames)

        // Välj civilingenjörsprogrammen/högeskole. Koder med understreck väljs bort.
        .filter(([code, [name]]) => {
          if (code.includes("_")) return false;

          const isCiving = name.startsWith("Civilingenjörsprogrammet i ");
          const isHing = name.startsWith("Högskoleingenjörsprogrammet i ");

          if (lengthAnswer === 1) return isHing;   // 3 år -> bara högskoleingenjör
          if (lengthAnswer === 2) return isCiving; // 5 år -> bara civilingenjör
          return isCiving || isHing;  })
       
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
personalMatch: function(){
const totalsByProgram = new Map ();
for (const [questionId, answerId] of Object.entries(this.personalAnswers)){
  const interest = interestsByQuestion[questionId]?.[answerId];
  if (!interest || !subjectsByInterest[interest]) continue;

  const programScores = this.compareProgramsForInterest(interest);

  for (const {code, name, score} of programScores) {
    if (!Number.isFinite(score)) continue;

    const previousScore = totalsByProgram.get(code)?.score ?? 0;
    totalsByProgram.set(code, {
      code, name, score: previousScore + score
    })
  }
}
const ranking = [...totalsByProgram.values()]
.sort((a,b) => b.score - a.score);

this.personalProgram=ranking[0]?.name || "";
this.personalProgramCode = ranking[0]?.code||"";
},

    submitAnswer: function (answer) {
      if (this.hasAnswered || this.questionClosed) return;

      const question = questions.find(q => q.id === this.question.id);

      if (question && question.a[answer]) {
        this.personalAnswers[question.id] = question.a[answer].id;
      }

      this.hasAnswered = true;
      localStorage.setItem(`answered_${this.pollId}_${this.question.id}`, "true");

      socket.emit("submitAnswer", {
        pollId: this.pollId,
        answer: answer,
        playerId: this.playerId
      });
    },
    revealPersonalResult: function () {
      if (!this.resultsUnlocked) return;
      this.personalMatch()
      this.showPersonalResult = true;
    },

    switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    }, 
  }
}
</script>

<style scoped>

/* Elevens quizvy */

.student-quiz {
  max-width: 760px;
  margin: 0 auto;
  padding: 30px;
  box-sizing: border-box;
}

.classroom-code {
  color: var(--primary);
  font-weight: bold;
  text-align: center;
  margin: 0 0 30px;
}

/* Fråga och svarsalternativ */

.student-question :deep(.question-text) {
  font-size: clamp(28px, 4vw, 42px);
  text-align: center;
  margin: 20px 0 30px;
  overflow-wrap: anywhere;
}

.student-question :deep(.answer-button) {
  font-size: 18px;
}

/* Vänteläge och resultat */

.status-card {
  max-width: 500px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 30px;
  text-align: center;
}

.status-card h1 {
  font-size: clamp(28px, 4vw, 36px);
  margin: 0;
  overflow-wrap: anywhere;
}

.status-card p {
  margin: 0;
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 12px;
}

.status-note {
  color: var(--text-muted);
  font-size: 14px;
}

/* Knapp för personlig matchning */

.status-card button {
  width: 100%;
  background-color: var(--primary);
  color: var(--white);
  border: none;
  border-radius: 6px;
  padding: 14px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.status-card button:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.status-card button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Personligt resultat */

.personal-program {
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 12px;
  padding: 20px;
  overflow-wrap: anywhere;
  margin: 0;
}

/* Navigation efter avslutat quiz */

.result-actions h2{
  margin: 0px;
}

.result-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
}

.compare-button, .program-button{
  box-sizing: border-box;
  width: 100%;
  padding: 16px 20px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: bold;
  text-align: center;
  transition: background-color 0.3s ease;
}
.compare-button{
  background-color: var(--primary);
  color:var(--white)
}
.program-button{
  background-color: var(--white);
  color:var(--primary);
  border: 1px solid var(--primary)
}
.program-button:hover {
  background-color: var(--accent);
}

.compare-button:hover {
  background-color: var(--primary-hover);
}

.home-link {
  color: var(--primary);
  text-decoration: none;
}

.home-link:hover {
  text-decoration: underline;
}

.ambassador{
  max-width: 500px;
  margin: 30px auto 0;
  text-align: center;
}
.ambassador h3 {
  font-size: 16px;
  margin: 0 0 10px;
}
.ambassador p{
  color:var(--text-muted);
  font-size: 15px;
  line-height: 1.5;
  margin: 0 0 10px
}

.ambassador a{
color: var(--primary);
font-size: 15px;
text-decoration: underline;
}



/* Mobilanpassning */

@media (max-width: 768px) {
  .student-quiz {
    padding: 20px;
  }

  .status-card {
    padding: 24px;
  }

  .student-question :deep(.answer-button) {
    font-size: 16px;
  }
}

</style>
