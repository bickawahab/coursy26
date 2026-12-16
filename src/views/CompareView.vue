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
  const programs = Object.keys(programNamesSv) //hämtar programkoden
  .filter(code => programNamesSv[code][0]
  .startsWith("Civilingenjörsprogrammet"));
  const { left, right } = this.$route.query

  return {
    editingLeft: false,
    editingRight: false,
    programs,
    leftProgram: programs.includes(left) ? left : "",
    rightProgram: programs.includes(right) ? right : "",
    uiLabels: {},
    lang: localStorage.getItem("lang") || "en"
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

</style>
