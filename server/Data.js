'use strict';
// Store data in an object to keep the global namespace clean. In an actual implementation this would be interfacing a database...
function Data() {
  this.polls = {}; }//klassrum, pin som nyckel

/***********************************************
For performance reasons, methods are added to the
prototype of the Data object/class
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures
***********************************************/

//1. Skapa och hantera klassrum
Data.prototype.pollExists = function (pollId) {
  return typeof this.polls[pollId] !== "undefined"
} //om rum redan har pin returneras true

//skapar ett klassrum
Data.prototype.createPoll = function(pollId, lang="en", questions=[]) {
  if (!this.pollExists(pollId)) {
    let poll = {};
    poll.lang = lang;  
    poll.questions = questions;
    poll.answers = questions.map(()=> ({})); //så inte kraschar om någon inte svarar 
    poll.answeredBy = [];
    poll.personalAnswers ={}; //vilka som har svarat
    poll.participants = [];
    poll.currentQuestion = 0;              
    this.polls[pollId] = poll; //lägg till i serverns samling av klassrum
    poll.phase = "lobby";
  }
  return this.polls[pollId];
}

//hämtar befintligt klassrum
Data.prototype.getPoll = function(pollId) {
  if (this.pollExists(pollId)) {
    return this.polls[pollId];
  }
  return {};
}

//2. Hantera deltagare

//lägg till deltagare
Data.prototype.participateInPoll = function(pollId, name, playerId) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    const existingPlayer = poll.participants.find(
      player => player.playerId === playerId);
    
      if(!existingPlayer){
        poll.participants.push({
          name:name,
          playerId:playerId
        })
      }
  }
}

Data.prototype.getParticipants = function(pollId, name) {
  if (this.pollExists(pollId)) { 
    return this.polls[pollId].participants;
  }
  return [];
}

//ändra/hämta aktuell fråga
Data.prototype.activateQuestion = function(pollId, qId = null) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    if (qId !== null) { //qId är frågeindex
      poll.currentQuestion = qId; //om inte null så byter vi fråga
    }
    return poll.questions[poll.currentQuestion];
  }
  return {}
}

Data.prototype.setPhase = function (pollId, phase){
  if (this.pollExists(pollId)) {
     this.polls[pollId].phase = phase;
     return true;
  }
  return false;
}

//3.Hantera elevsvar
// Kollar om spelaren har svarat på frågan så att man inte kan svara flera gånger på samma fråga
Data.prototype.hasPlayerAnswered = function(pollId, playerId) {
  if (this.pollExists(pollId) && playerId) {
    const poll = this.polls[pollId];
    const answered = poll.answeredBy[poll.currentQuestion];
    return answered instanceof Set && answered.has(playerId);
  }
  return false;
}

Data.prototype.submitAnswer = function(pollId, answer, playerId) {
  if (!this.pollExists(pollId) || !playerId) {
    return false;}

    const poll = this.polls[pollId];
    const question = poll.questions[poll.currentQuestion];

    if (!question || !Number.isInteger(answer) || answer < 0 || answer >= question.a.length) {
      return false;
    }
    // Om spelaren redan har svarat på nuvarande fråga: avbryt och returnera false
    if (this.hasPlayerAnswered(pollId, playerId)) {
      return false;
    }
    // Registrera att spelaren nu har svarat på denna fråga
    if (!poll.answeredBy[poll.currentQuestion]) {
        poll.answeredBy[poll.currentQuestion] = new Set();
       }
    poll.answeredBy[poll.currentQuestion].add(playerId);
    

    //skapar ett svarobjekt om elev inte har sedan sparar vi aktuellt svar
    if (!poll.personalAnswers[playerId]){
        poll.personalAnswers[playerId] = {};
      }
    poll.personalAnswers[playerId][question.id] = answer;
  

    if (!poll.answers[poll.currentQuestion]){
      poll.answers[poll.currentQuestion]= {};
    }
    const answers = poll.answers[poll.currentQuestion];
    answers[answer] = ( answers[answer] || 0) + 1;
    return true;
    }
  

//svar för aktuella frågan multi
Data.prototype.getSubmittedAnswers = function(pollId) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    const answers = poll.answers[poll.currentQuestion];
    if (typeof poll.questions[poll.currentQuestion] !== 'undefined') {
      return answers;
    }
  }
  return {}
}
//4. hämta resultat

//hela klassens svar
    Data.prototype.getAllSubmittedAnswers = function(pollId){
    if (this.pollExists(pollId)){
     return this.polls[pollId].answers;
     }
      return []
    }

//specik eleves svar
Data.prototype.getPersonalAnswers = function(pollId, playerId) {
  if (this.pollExists(pollId)){
    return this.polls[pollId].personalAnswers[playerId] || {};
  }
  return {};
}

export { Data };