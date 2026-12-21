<!-- Första sidan på hemsidan -->


<template>
  <div class="home-page">

    <!-- Sidhuvud -->
    <header class="home-header">

      <div class="branding">
      <router-link to="/" class="logo-link" aria-label="Till startsidan">
      <img src="/img/uu-logo.png"
            class="logo"
            alt="Uppsala universitet">
      </router-link>

      <div class="brand-text">
      <span class="brand-name"> UU Match </span>
      <span class= "sub-brand"> Engineering </span>
      </div>
    </div>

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
          <p class="quiz-info">
            ◷ 5 minutes · No registration
          </p>
        </div>

        <!-- Tillfällig plats för eventuell bild -->
        <div class="hero-illustration" >
              <img src="/img/students.jpg" alt="Engineering students">
      </div>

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
const socket = io();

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
  padding: 12px max(30px, calc((100% - 1200px) / 2));
  background-color: var(--white);
  border-bottom: 3px solid var(--primary);
  position: sticky; /* gör att sidhuvudet följer med när användaren scrollar */
  top: 0; /* håller sidhuvudet längst upp i webbläsaren. */
  z-index: 100; /* ser till att sidhuvudet ligger framför övrigt innehåll */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); /* skugga */
}

.branding {
  display: flex;
  align-items: center;
  gap: 20px;
}

.logo {
  height: 65px;
  width: auto;
  object-fit: contain;
  border: 1px solid var(--border);
  padding: 8px;
  border-radius: 8px;

}

.brand-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  border-left: 1px solid var(--border);
  padding-left: 20px;

}
.brand-name {
  font-family: var(--font-heading);
  font-size: 30px;
  font-weight: bold;
  color: var(--primary);
  line-height: 1.1;
}

.sub-brand {
  font-family: var(--font-body);
  font-size: 16px;
  color: #555555;
}

/* Huvudinnehåll */

.home-content {
  box-sizing: border-box;
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px;
}

/* Huvudsektion */

.hero {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 50px;
  padding: 30px 0 40px;
}

.hero-text  {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  text-align: left;
}

.hero-text .quiz-info {
  font-size: 15px;
  color: var(--text-muted);
  margin: 0;
  margin-top: -12px;
  align-self: flex-start;
}

.hero-text h1 {
  font-size: clamp(28px, 3.2vw, 46px);
  line-height: 1.2;
  overflow-wrap: anywhere;
  margin: 0;
}

.hero-text p {
  margin: 0;
  margin-bottom: 10px;
}

.primary-button {
  background-color: var(--primary);
  color: var(--white);
  width: fit-content;
  padding: 16px 18px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  transition: background-color 0.3s ease,
              border-color 0.3s ease,
              transform 0.3s ease,
              box-shadow 0.3s ease;
}

.primary-button:hover {
  border-color: var(--primary);
  background-color: var(--primary-hover);
  transform: translateY(-3px); /* Rör sig 3 pixlar uppåt */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12); /* 4 -> skuggning i mitten, 12 -> oskärpa, 12 -> opacitet*/
}
/* Tillfällig bildyta */

.hero-illustration img {
  width: 100%;
  height: 350px;
  object-fit: cover;
  border-radius: 12px;
}

/* Klassrumsquiz och jämförelse */

.secondary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  padding-top: 30px;
  border-top: 1px solid var(--border)
}

.feature-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 25px;
  border: 1px solid var(--border);
  background-color: var(--white);
  border-radius: 16px;
  text-decoration: none;
  color: var(--text);
  text-align: left;

  /* Mjuk övergång mellan kortets vanliga tillstånd och hover */
  transition: background-color 0.3s ease,
              border-color 0.3s ease,
              transform 0.3s ease,
              box-shadow 0.3s ease;
}


.feature-card h2 {
  margin: 0;
}

/* Visuell återkoppling när användaren för muspekaren över kortet */
.feature-card:hover {
  border-color: var(--primary);
  background-color: var(--accent);
  transform: translateY(-3px); /* Rör sig 3 pixlar uppåt */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12); /* 4 -> skuggning i mitten, 12 -> oskärpa, 12 -> opacitet*/
}

.feature-card p {
  color: var(--text);
  margin: 0;
}

.feature-card span {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
  margin-top: auto;
  padding-top: 10px;
}

/* Mobilanpassning */

@media (max-width: 768px) {

  .home-header {
    padding: 16px;
  }

  .home-content {
    padding: 24px 30px;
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
