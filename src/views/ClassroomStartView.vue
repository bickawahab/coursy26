<!--
Sidan där man väljer om man ska gå med i gemensamt 
quiz eller skapa ett eget quiz.
-->
<template>
  <header>
    
    <div class="logo">
      <img src="/img/logo.png">
      Hitta din civilingenjörsutbildning
      <img src="../assets/logo.svg">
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
  </header>
  <h1>{{ uiLabels.QUIZFORCLASSROOM }}</h1>
  <div class="classroom-options">
  <section>
  <h2>{{ uiLabels.JOINACLASSROOM }}</h2>
  <label>
    <p>
      <h4>{{ uiLabels.WRITEPOLLID }}</h4>
      </p>
    <input type="text" v-model="newPollId" placeholder="Poll-ID">
  </label>
  <!-- istället för att skickas vidare direkt med router-link kontrollerar vi id med en metod -->
   <button v-on:click="controllPollId"> <!--lyssnar efter klick, anropar controllPollId-->
    {{ uiLabels.participateInPoll }} <!--vad som står på knappen-->
   </button>
   <p v-if="errorMessage" style="color:red">{{ errorMessage }}</p>
  </section>
  
  <section>
<h2> {{ uiLabels.CREATECLASSROOM }}</h2>
<h4> {{ uiLabels.CREATECLASSROOMDESCRIPTION }}</h4>
    <router-link to="/create/">
      <button>{{ uiLabels.createPoll }}</button>
    </router-link>
</section>
</div>
</template>

<script>
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'ClassroomStartView',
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
  header {
    background-color: rgb(37, 138, 47);
    width: 100%;
    display: grid;
    grid-template-columns: 2em minmax(0, 1fr) auto;
    align-items: center;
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
 
}
</style>
