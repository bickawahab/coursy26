
<template>
  <div>
    <div v-if="currentQuestion">
      <p>{{ currentQuestionIndex + 1 }} / {{ questions.length }}</p>

      <QuestionComponent
        v-bind:question="currentQuestion"
        v-bind:selectedAnswer="previouslySelectedAnswer"
        v-on:answer="selectAnswer"
      />

      <button
        v-if="currentQuestionIndex > 0"
        v-on:click="previousQuestion"
      >
        {{ lang === "sv" ? "Föregående fråga" : "Previous question" }}
      </button>
    </div>

    <div v-else>
      <p>{{ lang === "sv" ? "Quizet är klart!" : "Quiz completed!" }}</p>

      <RouterLink to="/quiz/resultat">
        {{ lang === "sv" ? "Se mitt resultat" : "See my results" }}
      </RouterLink>
    </div>
  </div>
</template>

<script>
import QuestionComponent from '../components/QuestionComponent.vue';
import questions from '../../server/data/questions.json';

export default {
  name: 'SingleQuizView',

  components: {
    QuestionComponent
  },

  data: function () {
    return {
      questions: questions,
      currentQuestionIndex: 0,
      answers: [],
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
      }
    },

    previouslySelectedAnswer: function () {
      const question = this.questions[this.currentQuestionIndex];
      const savedAnswer = this.answers[this.currentQuestionIndex];

      if (!question || !savedAnswer) {
        return null;
      }

      const selectedAnswer = question.a.find(
        a => a.id === savedAnswer.answerId
      );

      return selectedAnswer ? selectedAnswer[this.lang] : null;
    }
  },

  methods: {
    previousQuestion: function () {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--;
      }
    },

    selectAnswer: function (answer) {
      const question = this.questions[this.currentQuestionIndex];

      if (!question) {
        return;
      }

      const selectedAnswer = question.a.find(a => a[this.lang] === answer);

      if (!selectedAnswer) {
        return;
      }

      this.answers[this.currentQuestionIndex] = {
        questionId: question.id,
        answerId: selectedAnswer.id
      };

      this.currentQuestionIndex++;

      if (this.currentQuestionIndex === this.questions.length) {
        sessionStorage.setItem("singleQuizAnswers", JSON.stringify(this.answers));
      }
    }
  }
}
</script>
