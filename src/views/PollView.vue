<!--Vyn där elevens svarar på frågorna-->
<template>
  <div>
    <p>{{ pollId }}</p>

    <!-- 1. Visas när läraren klickat vidare efter sista frågan -->
    <div v-if="quizFinished">
      <h2>Quizet är klart!</h2>
      <p>Tack för att du deltog.</p>
    </div>

    <!-- 2. Visas medan eleven väntar på nästa fråga -->
    <div v-else-if="hasAnswered">
      <h2>Svar registrerat!</h2>
      <p>Invänta nästa fråga på lärarens skärm...</p>
    </div>

    <!-- 3. Visas medan frågan är öppen -->
    <div v-else>
      <QuestionComponent 
        v-bind:question="question"
        v-on:answer="submitAnswer($event)"
      />
    </div>
  </div>
</template>

<script>
// @ is an alias to /src
import QuestionComponent from '@/components/QuestionComponent.vue';
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'PollView',
  components: {
    QuestionComponent
  },
  data: function () {
    return {
      question: { //aktuell fråga som visas
        q: "",
        a: []
      },
      pollId: "inactive poll",
      submittedAnswers: {},
      hasAnswered: false,
      quizFinished: false,
    }
  },
  created: function () {
    this.pollId = this.$route.params.id;
    
    socket.on("questionUpdate", q => {
      this.question = q;
      this.hasAnswered = false; 
    });

    // När läraren klickar på "Visa svar":
    socket.on("questionClosed", () => {
      this.hasAnswered = true; //
    });

    socket.on("submittedAnswersUpdate", answers => this.submittedAnswers = answers);
    socket.on("uiLabels", labels => this.uiLabels = labels);
    socket.on("quizEnded", () => {
      this.quizFinished = true;
    });
    socket.emit("getUILabels", this.lang);
    socket.emit("joinPoll", this.pollId);
  },
  methods: {
    submitAnswer: function (answer) {
      socket.emit("submitAnswer", {pollId: this.pollId, answer: answer});
      this.hasAnswered = true; // <--- NY RAD: gå till vänteskärmen direkt efter klick!
    }
  }
}
</script>
