import { readFileSync } from "node:fs";

const { subjectsByInterest } = JSON.parse(
  readFileSync(new URL("./data/matching.json", import.meta.url), "utf8")
);

function sockets(io, socket, data, staticData) {
  
    socket.on('getUILabels', function(lang) {
    socket.emit('uiLabels', staticData.getUILabels(lang));
  });

//lyssnar efter event med namn createPoll
  socket.on("createPoll", function ({ lang }) {
    let pollId;//variabel
  do {
    // Slumpa en sexsiffrig kod tills vi hittar en ledig.
    pollId = String(Math.floor(100000 + Math.random() * 900000));
  } while (data.pollExists(pollId)); //kollar om redan finns
  const questions = staticData.getQuestions(lang); //anropar metod i static, hämtar alla färdiga frågor på valt språk
  const poll = data.createPoll(pollId, lang, questions); //skapar poll med frågor på valt språk (via data)
  socket.emit("pollData", poll, pollId); //skickar tbx till createview ett klassrumsobjekt samt pollID
  });

socket.on('checkPoll', function(pollId, callback) {
    callback(data.pollExists(pollId));
});


  // Hantera både om det kommer en sträng (lärarvyn) eller ett objekt (elevvyn)
socket.on('joinPoll', function(d) {
  const pollId = typeof d === 'string' ? d : d.pollId;
  const playerId = typeof d === 'object' ? d.playerId : null;
  
  if (playerId){
    const participant = data.getParticipants(pollId).find(
      player => player.playerId === playerId
    );
    socket.emit("lobbyParticipant", participant || null)
  }

  socket.join(pollId);
  socket.emit("participantsUpdate", data.getParticipants(pollId));
  socket.emit('questionUpdate', data.activateQuestion(pollId));
  socket.emit('submittedAnswersUpdate', data.getSubmittedAnswers(pollId));
  const poll = data.getPoll(pollId);
  socket.emit("currentQuestionIndex", poll.currentQuestion);

  // Om en elev återansluter och redan har svarat på frågan, säg till frontend
  if (playerId && data.hasPlayerAnswered(pollId, playerId)) {
    socket.emit('alreadyAnswered');
  }
 if (playerId) {
  socket.emit("personalAnswers",
    data.getPersonalAnswers(pollId, playerId));
 };
 socket.emit("pollPhase", poll.phase)
 if (!playerId && (poll.phase === "finished" || poll.phase === "unlocked")){
  socket.emit("classAnswers", data.getAllSubmittedAnswers(pollId));
 }
});

  socket.on('participateInPoll', function(d) {
    data.participateInPoll(d.pollId, d.name, d.playerId);
    io.to(d.pollId).emit('participantsUpdate', data.getParticipants(d.pollId));
  });
  socket.on('startPoll', function(pollId) {
    if (!data.setPhase(pollId, "question")) return;
    io.to(pollId).emit('startPoll');
  })
  socket.on('runQuestion', function(d) {
    if (!data.setPhase(d.pollId, "question")) return;
    let question = data.activateQuestion(d.pollId, d.questionNumber);
    io.to(d.pollId).emit('questionUpdate', question);
    io.to(d.pollId).emit('submittedAnswersUpdate', data.getSubmittedAnswers(d.pollId));
  });

  socket.on('closeQuestion', function(d) {
    if (!data.setPhase(d.pollId, "results")) return;
  io.to(d.pollId).emit('questionClosed');
});

 socket.on('endQuiz', function(d) {
  if (!data.setPhase(d.pollId, "finished")) return;
  const answers = data.getAllSubmittedAnswers(d.pollId);
  socket.emit('classAnswers', answers);
  io.to(d.pollId).emit('quizEnded');
});

socket.on('unlockResults', function(d) {
  if (!data.setPhase(d.pollId, "unlocked")) return;
  io.to(d.pollId).emit('resultsUnlocked');
});

socket.on('submitAnswer', function(d) {
  const accepted = data.submitAnswer(d.pollId, d.answer, d.playerId);
  if (accepted) {
    io.to(d.pollId).emit('submittedAnswersUpdate', data.getSubmittedAnswers(d.pollId));
  }
});

socket.on("getProgramBreakdown", function (programCode, reply) {
  reply(staticData.getProgramBreakdown(programCode, subjectsByInterest));
});

}

export { sockets };