<!--väntar på att hosten startar pollen-->

<template>

  <!-- Navigering -->
  <div class="top-bar">
    <div v-if="!joined" class="backToHome">
      <router-link to="/classroom">
        ← {{ uiLabels.backToClassroom }}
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

  <main class="student-lobby">

    <p class="classroom-code">
      {{ uiLabels.classroomCode }}: {{ pollId }}
    </p>

    <!-- Innan eleven ansluter -->
    <section v-if="!joined" class="student-card">

      <div class="student-icon">
        <UserRound :size="30" />
      </div>

      <h1>{{ uiLabels.JOINACLASSROOM }}</h1>
      <p>{{ uiLabels.WelcomeMultiPlayer }}</p>

      <form class="name-form" v-on:submit.prevent="participateInPoll">
        <label for="student-name">
          {{ uiLabels.classroomNameLabel }}
        </label>

        <input id="student-name" type="text" v-model="userName" required>

        <button type="submit" :disabled="!userName.trim()">
          {{ uiLabels.classroomJoinAction }} →
        </button>
      </form>

    </section>

    <!-- Efter att eleven anslutit -->
    <section v-else class="student-card">

      <div class="student-icon">
        <Clock :size="30" />
      </div>

      <h1>{{ uiLabels.classroomJoinedTitle }}</h1>

      <p class="student-name">{{ userName }}</p>
      <p>{{ uiLabels.WaitingStudent }}</p>
      <p class="waiting-note">{{ uiLabels.SeeName }}</p>

    </section>

  </main>

</template>

<script>
import io from 'socket.io-client';
import { UserRound, Clock } from '@lucide/vue';
const socket = io();

export default {
  name: 'LobbyView',
  components: { UserRound, Clock },
  data: function () {
    let playerId = localStorage.getItem("playerId");
    if (!playerId) {
      playerId = crypto.randomUUID();
      localStorage.setItem("playerId", playerId);
    }

    return {
      userName: "",
      pollId: "",
      joined: false,
      playerId: playerId,
      uiLabels: {},
      lang: localStorage.getItem("lang") || "en"
      
    }
  },
  created: function () {
    this.pollId = this.$route.params.id;
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.on( "startPoll", () => //lyssnar efter startPoll
    this.$router.push("/poll/" + this.pollId) );
    //navigerar till pollvyn med det aktuella pollid

    socket.on("lobbyParticipant", participant => {
      if (participant) {
        this.userName = participant.name;
        this.joined = true;
      }
    })
    socket.emit( "joinPoll", {pollId: this.pollId, playerId: this.playerId});
    socket.emit( "getUILabels", this.lang );
  },
  methods: {
    participateInPoll: function () {
      socket.emit( "participateInPoll", 
      {pollId: this.pollId, 
        name: this.userName,
       playerId: this.playerId} )
      this.joined = true;
    },
     switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    }, 
  }
}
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

.switch-language {
  margin-left: auto;
}

/* Elevens väntrum */

.student-lobby {
  max-width: 550px;
  margin: 0 auto;
  padding: 30px;
  box-sizing: border-box;
}

.classroom-code {
  color: var(--primary);
  font-weight: bold;
  margin: 0 0 20px;
}

.student-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 30px;
  text-align: center;
}

.student-card h1 {
  font-size: clamp(28px, 4vw, 36px);
  margin: 0;
}

.student-card p {
  margin: 0;
}

.student-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  margin: 0 auto;
  color: var(--primary);
  background-color: var(--accent);
  border-radius: 12px;
}

/* Namninmatning */

.name-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.name-form input {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 16px;
}

.name-form input:focus {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.name-form button {
  background-color: var(--primary);
  color: var(--white);
  border: none;
  border-radius: 6px;
  padding: 14px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.name-form button:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.name-form button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Väntar på läraren */

.student-name {
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 6px;
  padding: 12px;
  font-weight: bold;
  overflow-wrap: anywhere;
}

.waiting-note {
  color: var(--text-muted);
  font-size: 14px;
}

/* Mobilanpassning */

@media (max-width: 768px) {
  .student-lobby {
    padding: 20px;
  }

  .student-card {
    padding: 24px;
  }
}

</style>