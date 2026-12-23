<!--jämföra program-->
<template>
  <main>
    <div class="top-bar">
      <div class="backToHome">
    <router-link to="/">
      ← {{ uiLabels.backToHome }}
    </router-link>
    </div>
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

    </div>

    <h1>{{ uiLabels.comparePrograms }}</h1>

<div class="comparison">
      <section class="program-field">
        <h2 v-if="leftProgram">{{ programNames[leftProgram][0] }}</h2>

        <button v-if="!editingLeft" type="button" @click="openLeftProgram">
          {{ leftProgram ? uiLabels.changeProgram : uiLabels.chooseProgram }}
        </button>

        <template v-else>
          <select
            ref="leftProgramSelect"
            v-model="leftProgram"
            :aria-label="uiLabels.firstProgram"
            @change="editingLeft = false"
        >
            <option value="" disabled>{{ uiLabels.chooseProgram }}</option>
            <option v-for="program in programs" :key="program" :value="program">
              {{ programNames[program][0] }}
            </option>
        </select>
        <button type="button" @click="editingLeft = false">
          {{ uiLabels.cancelProgramChange }}
        </button>
      </template>

<!-- Här börjar ämnesfördelningen för vänster program -->

<div v-if="leftSegments.length">
   <h3>Ämnesfördelning år 1–3</h3>
   <p>
     för
     {{ leftSegments.reduce((sum, segment) => sum + segment.credits, 0) }}
     av 180 hp.
   </p>

  <div class="program-bar">
    <button
      v-for="segment in leftSegments"
      :key="segment.label"
      type="button"
      :style="{
        height: `${segment.percent}%`,
        backgroundColor: getSubjectColor(segment.label)
      }"
      :aria-label="segment.label"
      @click="openLeftSegment = segment"
    ></button>
  </div>

  <ul>
    <li v-for="segment in leftSegments" :key="segment.label">
      <button type="button" @click="openLeftSegment = segment">
        {{ segment.label }} · {{ segment.percent.toFixed(1) }} %
      </button>
    </li>
  </ul>

  <div v-if="openLeftSegment">
    <h4>{{ openLeftSegment.label }}</h4>

    <template v-if="openLeftSegment.profiles">
      <div v-for="(courses, profile) in openLeftSegment.profiles" :key="profile">
        <h5>{{ profile }}</h5>
        <ul>
          <li v-for="course in courses" :key="course.code">
            {{ course.name }} ({{ course.code }}) · {{ course.credits }} hp
          </li>
        </ul>
      </div>
    </template>

    <ul v-else>
      <li v-for="course in openLeftSegment.courses" :key="course.code">
       {{ course.name }} ({{ course.code }}) · {{ course.credits }} hp
      </li>
    </ul>
  </div>
</div>
    </section>

    <section class="program-field">
      <h2 v-if="rightProgram">{{ programNames[rightProgram][0] }}</h2>

      <button v-if="!editingRight" type="button" @click="openRightProgram">
        {{ rightProgram ? uiLabels.changeProgram : uiLabels.chooseProgram }}
      </button>

      <template v-else>
        <select
          ref="rightProgramSelect"
          v-model="rightProgram"
          :aria-label="uiLabels.secondProgram"
          @change="editingRight = false"
        >
          <option value="" disabled>{{ uiLabels.chooseProgram }}</option>
          <option v-for="program in programs" :key="program" :value="program">
            {{ programNames[program][0]}}
          </option>
        </select>
        <button type="button" @click="editingRight = false">
          {{ uiLabels.cancelProgramChange }}
        </button>
      </template>

<!-- Här börjar ämnesfördelningen för höger program -->

<div v-if="rightSegments.length">
   <h3>Ämnesfördelning år 1–3</h3>
   <p>
    för
     {{ rightSegments.reduce((sum, segment) => sum + segment.credits, 0) }}
    av 180 hp.
  </p>

  <div class="program-bar">
    <button
      v-for="segment in rightSegments"
      :key="segment.label"
      type="button"
      :style="{
        height: `${segment.percent}%`,
        backgroundColor: getSubjectColor(segment.label)
      }"
      :aria-label="segment.label"
      @click="openRightSegment = segment"
    ></button>
  </div>

  <ul>
    <li v-for="segment in rightSegments" :key="segment.label">
      <button type="button" @click="openRightSegment = segment">
        {{ segment.label }} · {{ segment.percent.toFixed(1) }} %
      </button>
    </li>
  </ul>

  <div v-if="openRightSegment">
    <h4>{{ openRightSegment.label }}</h4>

    <template v-if="openRightSegment.profiles">
      <div v-for="(courses, profile) in openRightSegment.profiles" :key="profile">
        <h5>{{ profile }}</h5>
        <ul>
          <li v-for="course in courses" :key="course.code">
            {{ course.name }} ({{ course.code }}) · {{ course.credits }} hp
          </li>
        </ul>
      </div>
    </template>

    <ul v-else>
      <li v-for="course in openRightSegment.courses" :key="course.code">
       {{ course.name }} ({{ course.code }}) · {{ course.credits }} hp
      </li>
    </ul>
  </div>
</div>
    </section>
</div>

    </main>
    </template>

<script>
import io from 'socket.io-client';
import programNamesSv from '../../server/data/program_names_sv.json';
import programNamesEn from '../../server/data/program_names_en.json';
const socket = io();

export default {
  data() {
  const programs = Object.keys(programNamesSv).filter(code => {
    const name = programNamesSv[code][0];

    return name.startsWith("Civilingenjörsprogrammet") ||
        name.startsWith("Högskoleingenjörsprogrammet");
    });
  const { left, right } = this.$route.query

  return {
    editingLeft: false,
    editingRight: false,
    programs,
    leftProgram: programs.includes(left) ? left : "",
    rightProgram: programs.includes(right) ? right : "",
    uiLabels: {},
    lang: localStorage.getItem("lang") || "en",
    
    leftSegments: [],
    rightSegments: [],
    openLeftSegment: null,
    openRightSegment: null,
  }
},

computed: {
  programNames: function (){
    return this.lang === "sv"
    ? programNamesSv
    : programNamesEn
  }
},

  created: function () {
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.emit( "getUILabels", this.lang );
  },

  watch: {
  leftProgram: {
    immediate: true,
    handler(programCode) {
      this.loadBreakdown(programCode, "leftProgram", "leftSegments");
    }
  },
  rightProgram: {
    immediate: true,
    handler(programCode) {
      this.loadBreakdown(programCode, "rightProgram", "rightSegments");
    }
  }
},

  
  methods: {
    async openLeftProgram() {
        this.editingLeft = true;
        await this.$nextTick();

        const select = this.$refs.leftProgramSelect;
        select.focus();
        select.showPicker?.();
},

    async openRightProgram() {
        this.editingRight = true;
        await this.$nextTick();

        const select = this.$refs.rightProgramSelect;
        select.focus();
        select.showPicker?.();
},
    switchLanguage: function(language) {
      this.lang = language;
      localStorage.setItem( "lang", this.lang ); //sparar språkval i localStorage så att det finns kvar när man navigerar till andra sidor
      socket.emit( "getUILabels", this.lang );
    },
    getSubjectColor(label) {
        const colors = {
            "Matematik": "#C62828",        // Röd
            "Data och IT": "#651B48",     // Mörkt plommonröd
            "Fysik": "#EBC342",           // Gul
            "Kemi": "#135A32",            // Mörkgrön
            "Biologi": "#54BC40",         // Klargrön
            "Teknik": "#E77FA8",          // Rosa
            "Samhällsvetenskap": "#4169A1", // Blå
            "Energi": "#1BB7B0",          // Turkos
            "Miljö": "#8D7F3B",           // Olivgrön
            "Ekonomi": "#E87822",         // Orange
            "Profilering": "#7151A1",     // Lila
            "Oklassificerat": "#A1A1AA"   // Grå
        };

        return colors[label] ?? "#A1A1AA";
},
    loadBreakdown(programCode, programField, segmentsField) {
      this[segmentsField] = [];

      if (programCode) {
       socket.emit("getProgramBreakdown", programCode, segments => {
         if (this[programField] === programCode) {
           this[segmentsField] = segments;
         }
    });
}
},
  }
}
</script>

<style scoped>

.top-bar {
  display:flex; /* placerar knappar brevid varandra */
  justify-content: space-between;
  align-items: center;
  padding: 10px
}

.comparison {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 150px;
  margin-top: 60px;
}

.program-bar {
  display: flex;
  flex-direction: column;
  width: 56px;
  height: 240px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
}

.program-bar button {
  flex-shrink: 0;
  width: 100%;
  padding: 0;
  border: 0;
  cursor: pointer;
}

</style>
