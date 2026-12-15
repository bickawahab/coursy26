<!--hantera quizfrågor i klassrummet-->
<template>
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
    <div v-else>
      <p>{{ uiLabels.quizCompleted }}</p>
  </div>
</template>

<script>
import BarsComponent from '@/components/BarsComponent.vue';
import questions from '../../server/data/questions.json';
import io from 'socket.io-client';
const socket = io("localhost:3000");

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
      showResults: false
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
    socket.on( "participantsUpdate", p => {this.participants = p } ); //lyssnar uppdatering deltagarlistan
    socket.on( "submittedAnswersUpdate", sa => {this.submittedAnswers = sa || {}} ); //lyssnar uppdatering av svaren, || för att undvika undefined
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