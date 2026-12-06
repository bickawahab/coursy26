<template>
  <header>
    <div v-bind:class="['hamburger', {'close': !hideNav}]" 
         v-on:click="toggleNav">
    </div>
    <div class="logo">
      <img src="/img/logo.png">
      Hitta din civilingenjörsutbildning
      <img src="../assets/logo.svg">
    </div>
  </header>
  <ResponsiveNav v-bind:hideNav="hideNav">
    <button v-on:click="switchLanguage">
      {{ uiLabels.changeLanguage }}
    </button>
    <router-link class="poll-button" to="/create/">
      {{ uiLabels.createPoll }}
    </router-link>
    <a href="">
      {{ uiLabels.about }}
    </a>
    <a href="">FAQ</a>
  </ResponsiveNav>
  <h1>QUIZ FOR CLASSROOM</h1>
  <div class="classroom-options">
  <section>
  <h2>Join a classroom</h2>
  <label>
    <p>
      <h4>Write the poll-ID your teacher has given you</h4>
      </p>
    <input type="text" v-model="newPollId" placeholder="Poll-ID">
  </label>
  <router-link class="poll-button" v-bind:to="'/lobby/' + newPollId">
    <p>
    <button>{{ uiLabels.participatePoll }} </button> </p>
  </router-link>
  </section>
  
  <section>
<h2> Create a classroom</h2>
<h4> Make a quiz for your students</h4>
    <router-link to="/create/">
      <button>{{ uiLabels.createPoll }}</button>
    </router-link>
</section>
</div>
</template>

<script>
import ResponsiveNav from '@/components/ResponsiveNav.vue';
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'StartView',
  components: {
    ResponsiveNav
  },
  data: function () {
    return {
      uiLabels: {},
      newPollId: "",
      lang: localStorage.getItem( "lang") || "en",
      hideNav: true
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
    toggleNav: function () {
      this.hideNav = ! this.hideNav;
    }
  }
}
</script>
<style scoped>
  header {
    background-color: rgb(37, 138, 47);
    width: 100%;
    display: grid;
    grid-template-columns: 2em auto;
  }
  .logo {
    text-transform: uppercase;
    letter-spacing: 0.25em;
    font-size: 2.5rem;
    color: white;
    padding-top:0.2em;
  }
  .logo img {
    height:2.5rem;
    vertical-align: bottom;
    margin-right: 0.5rem; 
  }
  .hamburger {
    color:rgb(209, 58, 58);
    width:1em;
    display: flex;
    align-items: center;
    justify-content: left;
    padding:0.5rem;
    top:0;
    left:0;
    height: 2rem;
    cursor: pointer;
    font-size: 1.5rem;
  }

  .classroom-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2rem;
  max-width: 900px;
  margin: 0 auto;
  padding: 1rem;
  text-align: center;
  border-radius: 30px;
  padding: 2px 2px;
}

.classroom-options section {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 1rem;

  border: 2px solid #006926;
  border-radius: 30px;
  padding: 1.5rem;
  background-color: #d3ffe7;
}

.poll-button {
  font-weight: 700;
  color: white;
}

@media (max-width: 600px) {
  .classroom-options {
    grid-template-columns: 1fr;
  }
}

@media screen and (max-width:50em) {
  .logo {
    font-size: 5vw;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .hamburger::before {
    content: "☰";
  }
  .close::before {
    content: "✕";
  }
  .hide {
    left:-12em;
  }
}
</style>
