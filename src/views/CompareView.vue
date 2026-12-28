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
     av {{ getProgramTotalCredits(leftProgram) }} hp.
   </p>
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
    av {{ getProgramTotalCredits(rightProgram) }} hp.
  </p>
</div>
    </section>

<!-- Båda programmens ämnesstaplar med en gemensam kurslista som öppnas vid valt ämne -->
  <div
  v-if="leftSegments.length || rightSegments.length"
  class="subject-comparison"
>
  <div class="subject-pair">
  <div
    v-for="column in [
      { side: 'left', segments: leftSegments },
      { side: 'right', segments: rightSegments }
    ]"
    :key="column.side"
  >
    <div
      v-for="segment in sortSegments(column.segments)"
      :key="segment.label"
      class="subject-item"
      
    >
      <button
        type="button"
        class="subject-button"
        :style="{
        height: `${(segment.credits / 180) * (540 - (column.segments.length - 1) * 6)}px`
        }"
        :aria-expanded="coursePreview?.label === segment.label"
        @click="togglePreview(column.side, segment.label)"
        @keydown.esc="closePreview"
      >
        <span
          class="subject-color"
          :style="{ backgroundColor: getSubjectColor(segment.label) }"
          aria-hidden="true"
          @pointerenter="previewSubject($event, column.side, segment.label)"
          @pointerleave="leavePreview"
        ></span>
        <span>
          {{ segment.label }} {{ ((segment.credits / 180) * 100).toFixed(1) }} %
        </span>
      </button>

    <Teleport to="body">
      <div
        v-if="coursePreview?.label === segment.label"
        class="course-card"
        :class="{
          'course-card--hover': coursePreview?.fromHover,
          'course-card--left': column.side === 'left'
            && rightSegments.some(item => item.label === segment.label),
          'course-card--right': column.side === 'right'
            && leftSegments.some(item => item.label === segment.label)
        }"
        :style="{ borderTopColor: getSubjectColor(segment.label) }"
      >
        <strong>{{ segment.label }}</strong>

        <template v-if="segment.profiles">
          <div v-for="(courses, profile) in segment.profiles" :key="profile">
            <h4>{{ profile }}</h4>
            <ul class="subject-courses">
              <li v-for="course in courses" :key="course.code">
                <span>{{ course.name }}</span>
                <span>{{ course.credits }} hp</span>
              </li>
            </ul>
          </div>
        </template>

        <ul v-else class="subject-courses">
          <li v-for="course in segment.courses" :key="course.code">
            <span>{{ course.name }}</span>
            <span>{{ course.countedCredits ?? course.credits }} hp</span>
          </li>
        </ul>
       </div>
      </Teleport>
     </div>
   </div>
 </div>
</div>
</div>

    </main>
    </template>

<script>
import io from 'socket.io-client';
import programNamesSv from '../../server/data/program_names_sv.json';
import programNamesEn from '../../server/data/program_names_en.json';
const socket = io();

// Definierar ordningen på ämnena för att få snygg färgordning 
const subjectOrder = [
  "Fysik",              // Gul
  "Ekonomi",            // Orange
  "Matematik",          // Röd
  "Teknik",             // Rosa
  "Data och IT",        // Mörklila
  "Samhällsvetenskap",
  "Energi",             // Turkos
  "Biologi",            // Klargrön
  "Kemi",               // Mörkgrön
  "Miljö",
  "Profilering",
  "Oklassificerat",
];

export default {
  data() {
  const programs = Object.keys(programNamesSv).filter(code => {
    const name = programNamesSv[code][0];

    return name.startsWith("Civilingenjörsprogrammet") ||
        name.startsWith("Högskoleingenjörsprogrammet");
    
  }).sort((a, b) => {
    const nameA = programNamesSv[a][0];
    const nameB = programNamesSv[b][0];

    return nameA.localeCompare(nameB, "sv");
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
    coursePreview: null,
    previewOpenTimer: null,
    
  }
},

computed: {
  programNames: function (){
    return this.lang === "sv"
    ? programNamesSv
    : programNamesEn
  },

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
  
    getProgramTotalCredits(programCode) {
    return programCode === "TKK1Y" ? 60 : 180;  // för att hantera det specialfallet med TKK1Y som har 60 hp istället för 180 hp
},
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
            "Matematik": "#F2545B",        // Röd
            "Data och IT": "#A17AF4",     // Lila
            "Fysik": "#F9DB4E",           // Solgul
            "Kemi": "#39AD80",            // Grön
            "Biologi": "#83D65D",         // Klargrön
            "Teknik": "#F783BC",          // Rosa
            "Samhällsvetenskap": "#5AA8F5", // Blå
            "Energi": "#35C9CE",          // Turkos
            "Miljö": "#C2DF64",           // Ljus gulgrön
            "Ekonomi": "#FF9F43",         // Orange
            "Profilering": "#A1B3CC",     // Blågrå
            "Oklassificerat": "#D1D5DB"   // Ljusgrå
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
 // Sorterar segmenten enligt subjectOrder

    sortSegments(segments) {
      const position = (label) => {
        const index = subjectOrder.indexOf(label);
        return index === -1 ? subjectOrder.length : index;
      };

      return [...segments].sort(
        (a, b) => position(a.label) - position(b.label)
      );
},

    previewSubject(event, side, label) {
      if (event.pointerType !== "mouse") return;

      clearTimeout(this.previewOpenTimer);
      this.previewOpenTimer = setTimeout(() => {
        this.coursePreview = { side, label, fromHover: true };
      }, 400);
 },

    leavePreview(event) {
      if (event.pointerType === "mouse") {
        this.closePreview();
      }
 },

    closePreview() {
      clearTimeout(this.previewOpenTimer);
      this.coursePreview = null;
 },

    togglePreview(side, label) {
      const isOpen = this.coursePreview?.label === label;
      this.closePreview();

      if (!isOpen) {
        this.coursePreview = { side, label };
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

  --comparison-gap: 1.5rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--comparison-gap);
  width: min(85%, 1200px);
  margin-inline: auto;

}

.comparison-instruction {
  text-align: center;
}

.subject-comparison {
  grid-column: 1 / -1;
}

.subject-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--comparison-gap);
}

.subject-button {
  display: grid;
  grid-template-columns: clamp(1.5rem, 5vw, 3.5rem) minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.subject-color {
  display: block;
  width: 100%;
  border-radius: 4px;
  box-shadow: 0 2px 5px #0002;
  transition: box-shadow 150ms ease, filter 150ms ease;
}

.subject-color:hover,
.subject-button:focus-visible .subject-color {
  box-shadow: 0 4px 12px #0004, 0 0 0 2px #0002;
  filter: brightness(1.06);
}

.subject-button.is-open {
  font-weight: 700;
}

.shared-course-panel {
  margin: 0.5rem 0;
  padding: 1rem;
  border-top: 3px solid;
  background: white;
  scroll-margin-top: 24px;
}

.shared-course-panel .subject-pair > :nth-child(2) {
  padding-left: 1rem;
  border-left: 1px solid #e8dedb;
}

.subject-courses {
  margin: 0;
  padding: 0;
  list-style: none;
}

.subject-courses li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  gap: 0.75rem;
  padding: 0.35rem 0;
}

.close-course-panel {
  display: block;
  width: 44px;
  height: 44px;
  margin: 0.75rem auto 0;
  border: 1px solid currentColor;
  border-radius: 50%;
  background: white;
  color: #780d24;
  font-size: 1.5rem;
  cursor: pointer;
}

.subject-button:focus-visible,
.close-course-panel:focus-visible {
  outline: 2px solid #780d24;
  outline-offset: 3px;
}

.subject-color {
  align-self: stretch;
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

.subject-item {
  position: relative;
}

.subject-item + .subject-item {
  margin-top: 6px;
}

.course-card {
  position: fixed;
  z-index: 10;
  top: 20vh;
  left: 50%;
  transform: translateX(-50%);
  box-sizing: border-box;
  width: min(calc(100vw - 2rem), 24rem);
  max-height: 70vh;
  overflow: auto;
  padding: 0.75rem 1rem;
  border-top: 3px solid;
  border-radius: 0 0 0.5rem 0.5rem;
  background: white;
  box-shadow: 0 4px 16px #0002;
}

.course-card--hover {
  pointer-events: none;
}

.course-card--left,
.course-card--right {
  width: min(calc((100vw - 3rem) / 2), 24rem);
}

.course-card--left {
  left: calc(50% - 0.5rem);
  transform: translateX(-100%);
}

.course-card--right {
  left: calc(50% + 0.5rem);
  transform: none;
}

@media (max-width: 600px) {
  .course-card--left,
  .course-card--right {
    left: 50%;
    width: min(calc(100vw - 2rem), 24rem);
    transform: translate(-50%, -50%);
  }

  .course-card--left {
    top: 27%;
  }

  .course-card--right {
    top: 73%;
  }
}

</style>
