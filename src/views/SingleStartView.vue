<template>
  <div class="top-bar">
  <div class="backToHome">
    <router-link to="/">
      ← {{ uiLabels.backToHome }}
    </router-link>
    </div>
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

    </div>


  <div class="single-start">
    <div class="intro">
    <h1>{{ uiLabels.singleHeading }}</h1>
    <p>{{ uiLabels.singleDescription }}</p>
    </div>

    <div class="quiz-info">
     <h2>{{ uiLabels.quizInstructions }}</h2>
     

     <div class="info-row">
      <span class="info-icon" >💡</span>
    <div>
    <h3>{{ uiLabels.intrestHeading }}</h3>
    <p>{{ uiLabels.singleInstruction1 }}</p>
    </div>
</div>
     <div class="info-row">
      <span class="info-icon" >🧭</span>
      <div>
    <h3>{{ uiLabels.matchHeading }}</h3>
    <p>{{ uiLabels.singleInstruction2 }}</p>
      </div>
  </div>

<div class="info-row">
      <span class="info-icon" >🎓</span>
    <div>
    <h3>{{ uiLabels.compareHeading }}</h3>
    <p>{{ uiLabels.singleInstruction3 }}</p>
   </div>
    </div>
    </div>
    <div class="start">
      <p>{{ uiLabels.singleNote }}</p>
    <router-link to="/single/quiz">
      {{ uiLabels.startQuiz }}
    </router-link>
  </div>
  </div>

</template>

<script>
import io from 'socket.io-client';
const socket = io();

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
.top-bar {
  display:flex; /* placerar knappar brevid varandra */
  justify-content: space-between;
  align-items: center;
  padding: 10px
}

.quiz-info{
  border: 1px solid green;
  border-radius: 16px ;
  padding: 20px;
  margin-bottom: 20;
  text-align: left;
}
.quiz-info h2 {
  font-size: 25px;
  margin-top: 0;
  margin-bottom: 20px;
}
.single-start {
  text-align: center;
  max-width: 700px;
  margin: 40px auto;
  padding: 20px;
}

  .quiz.info{
    border: 1px solid 
  }

  .info-row{
    display: flex;
    align-items: center;
    gap: 20px;
    text-align: left;
  }

  .info-icon{
    font-size: 30px;
  }
  .info-row h3 {
    margin: 0 0 5px;
  }
  .start{
    background-color: rgb(180, 211, 128);
    border-radius: 30px;
    padding: 30px;
    margin-top: 10px /* Avstånd till övre rutan */
  }

  .start a{
    display:inline-block; /* Gör att länken kan utformas som en knapp */
    color:black;
    background-color:rgb(68, 130, 50);
    text-decoration: none; /* Ingen understrykning */
    border: 1px solid;
    border-radius: 20px; /* Ger rundade hörn*/
    padding: 10px 20px /* 10 ovanför/under och 20 på sidorna */
  }

</style>