<!-- Skapa klassrum med pollid
 visar pollid och elever som ansluter-->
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
  <main class="teacher-view">
    <h1> {{ uiLabels.ClassroomLobby }}</h1>

    <p v-if="!pollId" role="status">Creating poll…</p>

    <template v-else>. </template>
    <p>
      <h2 class="poll-code">
          Poll-ID: <strong>{{ pollId }} </strong> 
      </h2>
    </p>

    <section>
      <h2> {{uiLabels.Participants}}:({{ pollData.participants?.length || 0 }})</h2>
      
      <p v-if="!pollData.participants?.length">
         {{ uiLabels.Waiting }}
      </p>

      <ul v-else class="player-list">
          <li v-for="(player, index) in pollData.participants" :key="index">
              <h3> {{ player.name }} </h3>
          </li>
      </ul>
    </section>
      <div>
      <p>
    <button v-on:click="startPoll" :disabled="!pollId">
        {{ uiLabels.startQuiz }}
    </button>
      </p>
      <p>
    <router-link v-bind:to="'/result/' + pollId">{{ uiLabels.showResults }}</router-link> 
      </p>
  </div>
  </main>
</template>

<script>
import io from 'socket.io-client';
const socket = io();

export default {
  name: 'CreateView',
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
  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.on("pollData", (data, pollId) => {
    this.pollData = data;
    this.pollId = pollId;
    this.$router.replace({ query: { pollId } });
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
    const existingPollId = this.$route.query.pollId; // Läs koden i adressen.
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
      // Be servern skapa en poll. Servern väljer koden.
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
