<!--Vyn där elevens svarar på frågorna-->
<!--Vyn där elevens svarar på frågorna-->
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
    <p>{{ pollId }}</p>

    <!-- 1. Visas när läraren klickat vidare efter sista frågan -->
    <div v-if="quizFinished">
      <h2>{{ uiLabels.quizCompleted}}</h2>
      <p>{{ uiLabels.Thankss }}</p>
    </div>

    <!-- 2. Visas medan eleven väntar på nästa fråga -->
    <div v-else-if="hasAnswered">
      <h2>{{ uiLabels.Noteds }}</h2>
      <p>{{ uiLabels.WaitingNextQuestion }}</p>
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
const socket = io();

export default {
  name: 'PollView',
  components: {
    QuestionComponent
  },
  data: function () {
    return {
      question: { //aktuell fråga som visas
        q: "",
        a: [],
         uiLabels: {},
      lang: localStorage.getItem("lang") || "en"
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
    
      socket.emit("submitAnswer", {pollId: this.pollId, answer: answer})
    },
     switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    }, 
  }
}
</script>
