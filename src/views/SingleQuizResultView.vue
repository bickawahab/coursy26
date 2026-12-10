<template>
  <main>
     <button type="button" @click="switchLanguage">
      {{ uiLabels.changeLanguage }}
     </button>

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
      lang: localStorage.getItem("lang") || "en",

      quizAnswers: JSON.parse(sessionStorage.getItem("singleQuizAnswers") || "[]"),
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