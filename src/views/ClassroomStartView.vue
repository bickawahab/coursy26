<!--
Sidan där man väljer om man ska gå med i gemensamt 
quiz eller skapa ett eget quiz.
-->
<template>

  <!-- Navigering -->
  <div class="top-bar">
    <div class="backToHome">
      <router-link to="/">
        ← {{ uiLabels.backToHome }}
      </router-link>
    </div>

    <div class="switch-language">
      <button v-on:click="switchLanguage('sv')" aria-label="Svenska">
        <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Flag_of_Sweden.svg/1280px-Flag_of_Sweden.svg.png?utm_source=sv.wikipedia.org&utm_campaign=index&utm_content=thumbnail" alt="">
      </button>

      <button v-on:click="switchLanguage('en')" aria-label="English">
        <img src="https://cdn.pixabay.com/photo/2012/04/10/16/14/union-jack-26119_960_720.png" alt="">
      </button>
    </div>
  </div>

  <main class="classroom-start">

    <div class="classroom-intro">
      <h1>{{ uiLabels.QUIZFORCLASSROOM }}</h1>
      <p>{{ uiLabels.classroomIntro }}</p>
    </div>

    <div class="classroom-options">

      <!-- Gå med i ett klassrum -->
      <section class="classroom-card">
        <div class="classroom-icon">
          <Users :size="28" />
        </div>

        <h2>{{ uiLabels.JOINACLASSROOM }}</h2>

        <form class="join-form" v-on:submit.prevent="controllPollId">
          <label for="poll-id">{{ uiLabels.WRITEPOLLID }}</label>

          <input id="poll-id" type="text" v-model="newPollId" placeholder="Poll-ID">

          <p v-if="errorMessage" class="error-message" role="alert">
            {{ errorMessage }}
          </p>

          <button type="submit" class="classroom-button">
            {{ uiLabels.classroomJoinAction }} →
          </button>
        </form>
      </section>

      <!-- Skapa ett klassrum -->
      <section class="classroom-card">
        <div class="classroom-icon">
          <Presentation :size="28" /> <!--importerad ikon-->
        </div>

        <h2>{{ uiLabels.CREATECLASSROOM }}</h2>
        <p>{{ uiLabels.CREATECLASSROOMDESCRIPTION }}</p>

        <router-link to="/create/" class="classroom-button">
          {{ uiLabels.classroomCreateAction }} →
        </router-link> <!--skickar till CreateView-->
      </section>

    </div>
  </main>

</template>

<script>
import io from 'socket.io-client';
import { Users, Presentation } from '@lucide/vue';
const socket = io();

export default {
  name: 'ClassroomStartView',
  components: { Users, Presentation },
  data: function () {
    return {
      newPollId: "",
      lang: localStorage.getItem( "lang") || "en",
      uiLabels: {},
      errorMessage: "" //startvärde errorMessages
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
   
    controllPollId: function (){
      const pollId = this.newPollId.trim(); //ta bort whitespace, lokal variabel
      if (pollId === "") {
        this.errorMessage = "Please enter a poll ID"; //om tomt, visa fel
        return;
      
    }
  socket.emit("checkPoll", pollId, (isValid) => {
    if (isValid) {
      this.errorMessage = "";
      this.$router.push("/lobby/" + pollId); //om giltigt, skicka vidare till lobby 
    } else {
      this.errorMessage = "Invalid poll ID"; //om ogiltigt, visa fel
    }
  })
  }}}

</script>
<style scoped>

/* Navigering */

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px;
}

/* Huvudinnehåll */

.classroom-start {
  max-width: 1000px;
  margin: 0 auto;
  padding: 30px;
  box-sizing: border-box;
}

.classroom-intro {
  text-align: center;
  margin-bottom: 40px;
}

.classroom-intro h1 {
  font-size: clamp(32px, 4vw, 50px);
  margin: 0 0 16px;
}

.classroom-intro p {
  margin: 0;
}

/* Klassrumskort */

.classroom-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.classroom-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 30px;
  text-align: left;
}

.classroom-card h2,
.classroom-card p {
  margin: 0;
}

.classroom-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 10px;
}

/* Inmatning av klassrumskod */

.join-form {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 12px;
}

.join-form input {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  font-size: 16px;
  border: 1px solid var(--border);
  border-radius: 6px;
}

.join-form input:focus {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.error-message {
  color: var(--primary);
  font-size: 14px;
}

/* Knappar */

.classroom-button {
  display: block;
  width: 100%;
  box-sizing: border-box;
  margin-top: auto;
  padding: 14px 20px;
  background-color: var(--primary);
  color: var(--white);
  border: 1px solid var(--primary);
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.classroom-button:hover {
  background-color: var(--primary-hover);
}

/* Mobilanpassning */

@media (max-width: 768px) {
  .classroom-start {
    padding: 20px;
  }

  .classroom-options {
    grid-template-columns: 1fr;
  }

  .classroom-card {
    padding: 24px;
  }
}

</style>