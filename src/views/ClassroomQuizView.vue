
<template>
    <div v-if="currentQuestion">
      <h2>{{ currentQuestionIndex + 1 }} / {{ questions.length }}</h2>
      <h1>{{ currentQuestion.q }}</h1>
      <div v-for="(answer, index) in currentQuestion.a" :key="index">
          {{ answer }}
      </div>
      <button v-on:click="nextQuestion">Next question</button>
      </div>
    <div v-else>
      <p>{{ lang === "sv" ? "Quizet är klart!" : "Quiz completed!" }}</p>
  </div>
</template>

<script>
import questions from '../../server/data/questions.json';

export default {
  name: 'ClassroomQuizView',

  data: function () {
    return {
      questions: questions, //importerar frågorna från questions.json
      currentQuestionIndex: 0, //index för att hålla reda på vilken fråga som visas
      lang: localStorage.getItem("lang") || "en"
    }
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