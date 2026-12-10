<template>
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

    <button v-on:click="switchLanguage">
      {{ uiLabels.changeLanguage }}
    </button>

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
    switchLanguage: function () {
      if (this.lang === "en") {
        this.lang = "sv"
      }
      else {
        this.lang = "en"
      }
      localStorage.setItem("lang", this.lang);
      socket.emit("getUILabels", this.lang);
    }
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