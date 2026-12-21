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
      <span class="info-icon" >
         <Lightbulb :size="24" />
      </span>
    <div>
    <h3>{{ uiLabels.intrestHeading }}</h3>
    <p>{{ uiLabels.singleInstruction1 }}</p>
    </div>
</div>
     <div class="info-row">
      <span class="info-icon" >
        <Compass :size="24" />
      </span>
      <div>
    <h3>{{ uiLabels.matchHeading }}</h3>
    <p>{{ uiLabels.singleInstruction2 }}</p>
      </div>
  </div>

<div class="info-row">
      <span class="info-icon" >
        <GraduationCap :size="24" />
      </span>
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
import { Lightbulb, Compass, GraduationCap } from '@lucide/vue';

const socket = io();

export default {
  name: 'SingleStartView',

  components: { Lightbulb, Compass, GraduationCap},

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

h1 {
  font-size: 50px;
}

.top-bar {
  display:flex; /* placerar knappar brevid varandra */
  justify-content: space-between;
  align-items: center;
  padding: 10px
}

.quiz-info{
  border: 1px solid var(--border);
  background-color: var(--white);
  border-radius: 16px ;
  padding: 20px;
  margin-bottom: 20px;
  text-decoration: none;
  text-align: left;
}
.quiz-info h2 {
  font-size: 25px;
  margin-top: 0;
  margin-bottom: 28px;
}
.single-start {
  text-align: center;
  max-width: 800px;
  margin: 10px auto;
  padding: 0 30px 30px;
  box-sizing: border-box;
}

  .quiz.info{
    border: 1px solid 
  }

  .info-row{
    display: flex;
    align-items: center;
    gap: 20px;
    text-align: left;
    margin-bottom: 24px;

  }

  .info-icon{
    font-size: 30px;
    background-color: var(--accent);
    color: var(--primary);
    border-radius: 10px;
    width: 48px;
    height: 48px;
    display: flex; /* Aktiverar Flexbox, så vi kan styra placeringen av innehållet inuti ett element. */
    align-items: center; /* alignar vertikalt*/
    justify-content: center; /* alignar horsionellt*/
  }
  .info-row h3 {
    font-size: 18px;
    margin: 0 0 4px;
  }

  .info-row p {
  margin: 0;
  line-height: 1.5;
  }
  .start{
    border-radius: 16px;
    text-align: center;
    padding: 10px 0;
    margin-top: 20px /* Avstånd till övre rutan */
  }

  .start p {
  color: var(--text-muted);
  font-size: 15px;
  margin: 0 0 16px;
  }

  .start a {
  display: inline-block;
  color: var(--white);
  background-color: var(--primary);
  text-decoration: none;
  border-radius: 6px;
  padding: 16px 32px;
  font-weight: 600;
  transition: background-color 0.3s ease,
              transform 0.3s ease,
              box-shadow 0.3s ease;
}

  .start a:hover {
  background-color: var(--primary-hover);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.intro p {
  white-space: pre-line;
  margin-bottom: 30px;
}
</style>