<!-- Första sidan på hemsidan -->
<template>
    <h1>{{ uiLabels.homeHeading }}</h1>
    <p>{{ uiLabels.homeSubHeading }}</p>
    <router-link to="/single">
        <button>{{ uiLabels.individualQuiz }}</button>
    </router-link>
    <router-link to="/classroom">
        <button>{{ uiLabels.classroomQuiz }}</button>
    </router-link>
    <router-link to="/compare">
        <button>{{ uiLabels.comparePrograms }}</button>
    </router-link>
    <button v-on:click="switchLanguage">
        {{ uiLabels.changeLanguage }}</button>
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
      
    }
  },
  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
  },
  
  methods: {
    switchLanguage: function() {
      if (this.lang === "en") {
        this.lang = "sv"
      }
      else {
        this.lang = "en"
      }
      localStorage.setItem( "lang", this.lang );
      socket.emit( "getUILabels", this.lang );
    },
  }
}
</script>