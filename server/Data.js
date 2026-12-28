'use strict';

// Store data in an object to keep the global namespace clean. In an actual implementation this would be interfacing a database...
function Data() {
  this.polls = {};
  this.polls['test'] = {
    lang: "en",
    questions: [
      {q: "How old are you?", 
       a: ["0-13", "14-18", "19-25", "26-35", "36-45","45-"]
      },
      {q: "How much do you enjoy coding?", 
       a: ["1", "2", "3", "4", "5"]
      }
    ],
    answers: [],
    answeredBy: [],
    currentQuestion: 0,
    participants: []
  }
}

/***********************************************
For performance reasons, methods are added to the
prototype of the Data object/class
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures
***********************************************/

Data.prototype.pollExists = function (pollId) {
  return typeof this.polls[pollId] !== "undefined"
} //om rum redan har pin returneras false

Data.prototype.createPoll = function(pollId, lang="en", questions=[]) {
  if (!this.pollExists(pollId)) {
    let poll = {};
    poll.lang = lang;  
    poll.questions = questions;
    poll.answers = [];
    poll.answeredBy = [];
    poll.participants = [];
    poll.currentQuestion = 0;              
    this.polls[pollId] = poll;
    console.log("poll created", pollId, poll);
  }
  return this.polls[pollId];
}

Data.prototype.getPoll = function(pollId) {
  if (this.pollExists(pollId)) {
    return this.polls[pollId];
  }
  return {};
}

Data.prototype.participateInPoll = function(pollId, name) {
  console.log("participant will be added to", pollId, name);
  if (this.pollExists(pollId)) {
    this.polls[pollId].participants.push({name: name, answers: []})
  }
}

Data.prototype.getParticipants = function(pollId) {
  const poll = this.polls[pollId];
  console.log("participants requested for", pollId);
  if (this.pollExists(pollId)) { 
    return this.polls[pollId].participants
  }
  return [];
}

Data.prototype.addQuestion = function(pollId, q) {
  if (this.pollExists(pollId)) {
    this.polls[pollId].questions.push(q);
  }
}

Data.prototype.activateQuestion = function(pollId, qId = null) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    if (qId !== null) {
      poll.currentQuestion = qId;
    }
    return poll.questions[poll.currentQuestion];
  }
  return {}
}
// Kollar om spelaren har svarat på frågan så att man inte kan svara flera gånger på samma fråga
Data.prototype.hasPlayerAnswered = function(pollId, playerId) {
  if (this.pollExists(pollId) && playerId) {
    const poll = this.polls[pollId];
    const answered = poll.answeredBy[poll.currentQuestion];
    return answered instanceof Set && answered.has(playerId);
  }
  return false;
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
//alla svar multi
    Data.prototype.getAllSubmittedAnswers = function(pollId){
    if (this.pollExists(pollId)){
     return this.polls[pollId].answers;
     }
      return []
    }

Data.prototype.submitAnswer = function(pollId, answer, playerId) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];

    // Om spelaren redan har svarat på nuvarande fråga: avbryt och returnera false
    if (playerId && this.hasPlayerAnswered(pollId, playerId)) {
      console.log("Spelare", playerId, "har redan svarat på fråga", poll.currentQuestion);
      return false;
    }

    // Registrera att spelaren nu har svarat på denna fråga
    if (playerId) {
      if (!poll.answeredBy[poll.currentQuestion]) {
        poll.answeredBy[poll.currentQuestion] = new Set();
      }
      poll.answeredBy[poll.currentQuestion].add(playerId);
    }

    let answers = poll.answers[poll.currentQuestion];
    // skapa svarsobjekt ifall inget svar har skickats
    if (typeof answers !== 'object') {
      answers = {};
      answers[answer] = 1;
      poll.answers[poll.currentQuestion] = answers;
    }
    // skapa svarsegenskap ifall det specifika svaret ännu inte har skickats
    else if (typeof answers[answer] === 'undefined') {
      answers[answer] = 1;
    }
    // om egenskapen redan existerar, öka antalet
    else {
      answers[answer] += 1;
    }

    console.log("answers looks like ", answers, typeof answers);
    return true;
  }
  return false;
}

export { Data };