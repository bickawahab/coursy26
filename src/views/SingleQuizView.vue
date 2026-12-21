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
    
    <div class="quiz-container">
      <div v-if="currentQuestion">
  
       <!-- Progress bar -->
      <div class="quiz-progress">
        <div class="progress-tracker">
          <div class="progress-fill" :style="{ width: ((currentQuestionIndex + 1) / questions.length * 100) + '%' }">
      </div>
  </div>

    <span class="question-counter">
      {{ currentQuestionIndex +1 }} / {{ questions.length }}
    </span>
  </div>

      <QuestionComponent
        v-bind:question="currentQuestion"
        v-bind:selectedAnswer="previouslySelectedAnswer"
        v-on:answer="selectAnswer"
      />

      <button class="prev-button"
        v-if="currentQuestionIndex > 0"
        v-on:click="previousQuestion">
        ← {{ uiLabels.PrevQuestion}}
      </button>
      </div>
    </div>
</template>

<script>
import QuestionComponent from '../components/QuestionComponent.vue';
import questions from '../../server/data/questions.json';
import io from "socket.io-client";

const socket = io()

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

   created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );},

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

      const selectedIndex = question.a.findIndex(
        a => a.id === savedAnswer.answerId
      );

      return selectedIndex !== -1 ? selectedIndex : null;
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

      const selectedAnswer = question.a[answer];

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
        this.$router.push("/quiz/resultat")
      }
    }
  }
}
</script>
<style scoped>

.question-text {
  font-family: var(--font-heading);
  font-size: 100px;
  color: var(--primary);
  line-height: 1.2;
  margin-bottom: 30px;
}

.quiz-container {
  max-width: 700px;
  margin: 14px auto;
  padding: 0 30px;
  box-sizing: border-box;
}

.quiz-progress {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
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

.question-counter {
  font-size: 15px;
  color: var(--text-muted);
  white-space: nowrap;
}

.prev-button{
  position: fixed;
  bottom: 30px;
  left: 30px;
  margin-top: 15px;
  font-size: 15px;
  background-color:white;
  text-decoration: none; /* Ingen understrykning */
  border: 1px solid var(--primary); 
  border-radius: 20px; /* Ger rundade hörn*/
  padding: 10px 20px /* 10 ovanför/under och 20 på sidorna */
}


</style>
