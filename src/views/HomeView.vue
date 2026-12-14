<!-- Första sidan på hemsidan -->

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
    <h1>{{ uiLabels.homeHeading }}</h1>
    <p>{{ uiLabels.homeSubHeading }}</p>
    <router-link to="/single">
        <button>{{ uiLabels.individualQuiz }}</button>
    </router-link>
    <router-link to="/classroom">
        <button>{{ uiLabels.classroomQuiz }}</button>
    </router-link>
    <router-link to="/jamfor">
        <button>{{ uiLabels.comparePrograms }}</button>
    </router-link>

    
</template>

<script>
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'HomeView',
  data: function () {
    return {
      uiLabels: {},
      lang: localStorage.getItem( "lang") || "en",
      //lang håller koll på valt språk. localStorage sparar språkval, med default språk som engelska om inget har valts
    }
  },
  created: function () { //lyssnar efter uiLabels, uppdaterar uiLabels med labels som skickas från servern. skickar getUILabels med valt språk till servern
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
  }, //created körs när komponenten skapas, används för att initiera data och hämta information från servern
  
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

</style>