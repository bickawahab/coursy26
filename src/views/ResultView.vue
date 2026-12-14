<!--resultat på lärarens skärm -->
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
    lang: {{ lang }}
    {{ question.q }}
  </div>
  <BarsComponent v-bind:labels="question.a" v-bind:data="submittedAnswers"/>

  <span>{{ submittedAnswers }}</span>
</template>

<script>
// @ is an alias to /src
import BarsComponent from '@/components/BarsComponent.vue';
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'ResultView',
  components: {
    BarsComponent
  },
  data: function () {
    return {
      pollId: "",
      question: "",
      submittedAnswers: {},
       uiLabels: {},
      lang: localStorage.getItem("lang") || "en"
    }
  },
  created: function () {
    this.pollId = this.$route.params.id
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.on("submittedAnswersUpdate", update => this.submittedAnswers = update);
    socket.on("questionUpdate", update => this.question = update );
    socket.emit( "getUILabels", this.lang );
    socket.emit( "joinPoll", this.pollId );
  },
   methods: {
     switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    }, 
  }
}
</script>
<style scoped>

</style>
