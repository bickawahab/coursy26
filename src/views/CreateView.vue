<!-- Skapa klassrum med pollid
 visar pollid och elever som ansluter-->

<template>
  <!-- Navigering -->
  <div class="top-bar">
    <div class="backToHome">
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

  <main class="teacher-view">
    <h1>{{ uiLabels.ClassroomLobby }}</h1>

    <div class="lobby-grid">

      <!-- Klassrumskod -->
      <section class="lobby-card code-card">
        <h2>{{ uiLabels.classroomCode }}</h2>

        <p v-if="pollId" class="poll-code">
          {{ pollId }}
        </p>

        <p v-else role="status">
          {{ uiLabels.classroomCreating }}
        </p>

        <p>{{ uiLabels.classroomCodeHint }}</p>
      </section>

      <!-- Deltagarlista -->
      <section class="lobby-card">
        <div class="participants-header">
          <h2>{{ uiLabels.Participants }}</h2>

          <span class="participant-count" aria-live="polite">
            {{ pollData.participants?.length || 0 }}
          </span>
        </div>

        <p v-if="!pollData.participants?.length" class="waiting-text">
          {{ uiLabels.Waiting }}
        </p>

        <ul v-else class="player-list">
          <li v-for="(player, index) in pollData.participants" :key="index">
            <UserRound :size="20" />
            <span>{{ player.name }}</span>
          </li>
        </ul>
      </section>

    </div>

    <!-- Starta quizet -->
    <div class="lobby-actions">
      <button v-on:click="startPoll" :disabled="!pollId">
        {{ uiLabels.classroomStartAction }} →
      </button>

      <router-link v-if="pollId" v-bind:to="'/result/' + pollId">
        {{ uiLabels.showResults }}
      </router-link>
    </div>

  </main>

</template>

<script>
import io from 'socket.io-client';
import { UserRound } from '@lucide/vue';
const socket = io();

export default {
  name: 'CreateView',
  components: { UserRound },
  data: function () {
    return {
      lang: localStorage.getItem("lang") || "en",
      pollId: "",
      question: "",
      answers: ["", ""],
      questionNumber: 0,
      pollData: {},
      uiLabels: {},
    }
  },
  //körs när createview skapas
  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.on("pollData", (data, pollId) => {
    this.pollData = data;
    this.pollId = pollId;
    this.$router.replace({ query: { pollId } }); //lägger till pinkoden i webbadressen
      socket.emit("joinPoll", pollId);
});
    socket.on( "participantsUpdate", p => this.pollData.participants = p );
    socket.on( "randomCourseQuestion", question => {
      this.question = question.q;
      this.answers = question.a;
      this.addQuestion();
    });
    socket.emit( "getUILabels", this.lang );
    
    // Läs Poll-ID:t från adressen, t.ex. /create/?pollId=123456.
    //om inte finns körs createpoll via this.creatpol
    const existingPollId = this.$route.query.pollId; 
    if (typeof existingPollId === "string") {
      socket.emit("checkPoll", existingPollId, exists => {
        if (exists) {
          // Visa samma kod och återanslut till samma klassrum.
          this.pollId = existingPollId;
          socket.emit("joinPoll", existingPollId);
          } else {
          // Skapa ett nytt klassrum om servern inte hittar det gamla.
            this.createPoll();
    }
    });
    } else {
          // När läraren går till /create/ utan en kod skapas ett nytt klassrum.
        this.createPoll();
    }
  },

  methods: {
    createPoll: function () {
      // Be servern (socket) skapa en poll. Servern väljer koden.
      socket.emit("createPoll", { lang: this.lang });
    },
      startPoll: function () {
      socket.emit("startPoll", this.pollId);
      this.$router.push("/classroom/quiz/" + this.pollId);
    },
    addQuestion: function () {
      socket.emit("addQuestion", {pollId: this.pollId, q: this.question, a: this.answers } )
    },
    getRandomCourseQuestion: function () {
      socket.emit("getRandomCourseQuestion", this.lang);
    },
    addAnswer: function () {
      this.answers.push("");
    },
    runQuestion: function () {
      socket.emit("runQuestion", {pollId: this.pollId, questionNumber: this.questionNumber})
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

/* Väntrum */

.teacher-view {
  max-width: 1000px;
  margin: 0 auto;
  padding: 30px;
  box-sizing: border-box;
}

.teacher-view h1 {
  font-size: clamp(32px, 4vw, 50px);
  margin: 0 0 40px;
}

.lobby-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.lobby-card {
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 30px;
  min-width: 0;
}

.lobby-card h2,
.lobby-card p {
  margin: 0;
}

/* Klassrumskod */

.code-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 20px;
  text-align: center;
}

.poll-code {
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 12px;
  padding: 20px 10px;
  font-size: clamp(32px, 5vw, 56px);
  font-weight: bold;
  letter-spacing: 4px;
  overflow-wrap: anywhere;
  user-select: all;
}

/* Deltagarlista */

.participants-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.participant-count {
  background-color: var(--accent);
  color: var(--primary);
  border-radius: 20px;
  padding: 6px 14px;
  font-weight: bold;
}

.waiting-text {
  color: var(--text-muted);
  text-align: left;
}

.player-list {
  display: grid;
  gap: 10px;
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 300px;
  overflow-y: auto;
}

.player-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  background-color: var(--background);
  padding: 12px;
  border-radius: 6px;
  text-align: left;
  overflow-wrap: anywhere;
}

.player-list svg {
  color: var(--primary);
  flex-shrink: 0;
}

/* Knappar */

.lobby-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
}

.lobby-actions button {
  background-color: var(--primary);
  color: var(--white);
  border: none;
  border-radius: 6px;
  padding: 16px 40px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.lobby-actions button:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.lobby-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.lobby-actions a {
  color: var(--primary);
}

/* Mobilanpassning */

@media (max-width: 768px) {
  .teacher-view {
    padding: 20px;
  }

  .lobby-grid {
    grid-template-columns: 1fr;
  }

  .lobby-card {
    padding: 24px;
  }

  .lobby-actions button {
    width: 100%;
  }
}

</style>
