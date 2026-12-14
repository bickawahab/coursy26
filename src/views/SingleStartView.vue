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
  <div class="single-start">

    <router-link to="/">
      {{ uiLabels.backToHome }}
    </router-link>

    <h1>{{ uiLabels.singleHeading }}</h1>
    <p>{{ uiLabels.singleDescription }}</p>

    <h2>{{ uiLabels.quizInstructions }}</h2>

    <p>{{ uiLabels.singleInstruction1 }}</p>
    <p>{{ uiLabels.singleInstruction2 }}</p>
    <p>{{ uiLabels.singleInstruction3 }}</p>

    <router-link to="/single/quiz">
      {{ uiLabels.startQuiz }}
    </router-link>

    <p>{{ uiLabels.singleNote }}</p>

  </div>
</template>

<script>
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'SingleStartView',
  data: function () {
    return {
      uiLabels: {},
      lang: localStorage.getItem("lang") || "en"
    }
  },

  created: function () {
    socket.on("uiLabels", labels => this.uiLabels = labels);
    socket.emit("getUILabels", this.lang);
  },


    methods: { 
    switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    }, //förfrågan skickas till servern med valt språk, servern svarar med uiLabels som uppdaterar komponenten
  }

}
</script>

<style scoped>
.single-start {
  text-align: center;
  max-width: 700px;
  margin: 40px auto;
  padding: 20px;
}
</style>