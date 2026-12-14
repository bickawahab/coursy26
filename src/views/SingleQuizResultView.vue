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
  <main>
     

    <header class="result-header">
      <h1>{{ uiLabels.singleQuizResultTitle }}</h1>
      <p>{{ uiLabels.singleQuizResultSubtitle }}</p>
    </header>

    <ul class="program-list">
        <li v-for="program in programs" :key="program" class="program-card">
            {{ program }}
        </li>
    </ul>

    <RouterLink
        :to="{
            path: '/jamfor',
            query: { left: programs[0], right: programs[1] }
        }"
        class="compare-button"
    >
        {{ uiLabels.comparePrograms }}
    </RouterLink>
    
  </main>
</template>

<script>
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  data() {
    return {
      programs: ["Program A", "Program B"],
      uiLabels: {},
       uiLabels: {},
      lang: localStorage.getItem("lang") || "en",

      quizAnswers: JSON.parse(sessionStorage.getItem("singleQuizAnswers") || "[]"),
    }
  },

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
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