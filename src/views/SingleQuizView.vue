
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
      uiLabels: {},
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
    switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    },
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
<style scoped>

</style>
