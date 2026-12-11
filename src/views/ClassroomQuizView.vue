<!--hantera quizfrågor i klassrummet-->
<template>
    <div v-if="currentQuestion">
        <p class="question-number"> <!-- visar vilken fråga man är på -->
           {{ uiLabels.Question}} 
           {{ currentQuestionIndex + 1 }} 
           {{ uiLabels.Of}} 
           {{ questions.length }}
        </p>

      <h1>{{ currentQuestion.q }}</h1> <!-- visar frågan på sidan -->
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

      <button v-on:click="nextQuestion">Next question</button>
      </div>
    <div v-else>
      <p>{{ lang === "sv" ? "Quizet är klart!" : "Quiz completed!" }}</p>
  </div>
</template>

<script>
import questions from '../../server/data/questions.json';
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'ClassroomQuizView',

  data: function () {
    return {
      questions: questions, //importerar frågorna från questions.json
      currentQuestionIndex: 0, //index för att hålla reda på vilken fråga som visas
      lang: localStorage.getItem("lang") || "en",
      uiLabels: {},
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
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
      }}
    },

  methods: {
    nextQuestion: function () { //byta till nästa fråga
       this.currentQuestionIndex++;
      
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
</style>