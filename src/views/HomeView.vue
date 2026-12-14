<!-- Första sidan på hemsidan -->


<template>
  <div class="home-page">

    <!-- Sidhuvud -->
    <header class="home-header">
      <span class="logo">Coursy</span>

      <div class="switch-language">
        <button v-on:click="switchLanguage('sv')" aria-label="Svenska">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Flag_of_Sweden.svg/1280px-Flag_of_Sweden.svg.png?utm_source=sv.wikipedia.org&utm_campaign=index&utm_content=thumbnail" alt="">
        </button>

        <button v-on:click="switchLanguage('en')" aria-label="English">
          <img src="https://cdn.pixabay.com/photo/2012/04/10/16/14/union-jack-26119_960_720.png" alt="">
        </button>
      </div>
    </header>

    <main class="home-content">

      <!-- Huvudsektion -->
      <section class="hero">

        <div class="hero-text">
          <h1>{{ uiLabels.homeHeading }}</h1>
          <p>{{ uiLabels.homeSubHeading }}</p>

          <router-link to="/single" class="primary-button">
            {{ uiLabels.startQuiz }} →
          </router-link>
        </div>

        <!-- Tillfällig plats för eventuell bild -->
        <div class="hero-illustration" aria-hidden="true"></div>

      </section>

      <!-- Klassrumsquiz och jämförelse -->
      <section class="secondary-grid">

        <router-link to="/classroom" class="feature-card">
          <h2>{{ uiLabels.classroomQuiz }}</h2>
          <p>{{ uiLabels.homeClassroomDescription }}</p>
          <span>{{ uiLabels.homeContinue }} →</span>
        </router-link>

        <router-link to="/jamfor" class="feature-card">
          <h2>{{ uiLabels.comparePrograms }}</h2>
          <p>{{ uiLabels.homeCompareDescription }}</p>
          <span>{{ uiLabels.homeCompareAction }} →</span>
        </router-link>

      </section>

    </main>
  </div>
</template>


<script>
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'HomeView',
  data: function () {
    return {
      uiLabels: {},
      lang: localStorage.getItem("lang") || "en",
    }
  },

  created: function () {
    socket.on("uiLabels", labels => this.uiLabels = labels);
    socket.emit("getUILabels", this.lang);
  },

  methods: {
    switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem("lang", this.lang);
      socket.emit("getUILabels", this.lang);
    },
  }
}
</script>


<style scoped>

/* Sidhuvud */

.home-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 40px;
}

.logo {
  font-size: 28px;
  font-weight: bold;
}

/* Huvudinnehåll */

.home-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 30px;
}

/* Huvudsektion */

.hero {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 50px;
  padding: 60px 0;
}

.hero-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  text-align: left;
}

.hero-text h1 {
  font-size: clamp(28px, 3.2vw, 46px);
  line-height: 1.2;
  overflow-wrap: anywhere;
  margin: 0;
}

.hero-text p {
  font-size: 18px;
  line-height: 1.6;
  margin: 0;
}

.primary-button {
  box-sizing: border-box;
  width: 100%;
  padding: 20px;
  background: #eeeeee;
  border-radius: 12px;
  text-align: center;
  text-decoration: none;
  color: inherit;
  font-weight: bold;
}

/* Tillfällig bildyta */

.hero-illustration {
  min-height: 350px;
  background: #f5f5f5;
  border-radius: 24px;
}

/* Klassrumsquiz och jämförelse */

.secondary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  padding-top: 30px;
  border-top: 1px solid #dddddd;
}

.feature-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 25px;
  border: 1px solid #dddddd;
  border-radius: 16px;
  text-decoration: none;
  color: inherit;
  text-align: left;
}

.feature-card h2,
.feature-card p {
  margin: 0;
}

.feature-card span {
  margin-top: auto;
  text-decoration: underline;
}

/* Mobilanpassning */

@media (max-width: 768px) {

  .home-header {
    padding: 16px;
  }

  .home-content {
    padding: 20px;
  }

  .hero {
    grid-template-columns: 1fr;
    gap: 30px;
    padding: 20px 0 40px;
  }

  .secondary-grid {
    grid-template-columns: 1fr;
  }

  .hero-illustration {
    display: none;
  }
}

</style>
