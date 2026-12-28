import { readFileSync } from "node:fs";

const { subjectsByInterest } = JSON.parse(
  readFileSync(new URL("./data/matching.json", import.meta.url), "utf8")
);

function sockets(io, socket, data, staticData) {
  
  socket.on('getUILabels', function(lang) {
    socket.emit('uiLabels', staticData.getUILabels(lang));
  });

  socket.on('getRandomCourseQuestion', function(lang) {
    socket.emit('randomCourseQuestion', staticData.getRandomCourseQuestion(lang));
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

  socket.on('addQuestion', function(d) {
    data.addQuestion(d.pollId, {q: d.q, a: d.a});
    socket.emit('questionUpdate', data.activateQuestion(d.pollId));
  });
  
socket.on('checkPoll', function(pollId, callback) {
    callback(data.pollExists(pollId));
});


socket.on('joinPoll', function(d) {
  // Hantera både om det kommer en sträng (lärarvyn) eller ett objekt (elevvyn)
  const pollId = typeof d === 'string' ? d : d.pollId;
  const playerId = typeof d === 'object' ? d.playerId : null;

  socket.join(pollId);
  socket.emit("participantsUpdate", data.getParticipants(pollId));
  socket.emit('questionUpdate', data.activateQuestion(pollId));
  socket.emit('submittedAnswersUpdate', data.getSubmittedAnswers(pollId));

  // Om en elev återansluter och redan har svarat på frågan, säg till frontend
  if (playerId && data.hasPlayerAnswered(pollId, playerId)) {
    socket.emit('alreadyAnswered');
  }
});

  socket.on('participateInPoll', function(d) {
    data.participateInPoll(d.pollId, d.name);
    io.to(d.pollId).emit('participantsUpdate', data.getParticipants(d.pollId));
  });
  socket.on('startPoll', function(pollId) {
    io.to(pollId).emit('startPoll');
  })
  socket.on('runQuestion', function(d) {
    let question = data.activateQuestion(d.pollId, d.questionNumber);
    io.to(d.pollId).emit('questionUpdate', question);
    io.to(d.pollId).emit('submittedAnswersUpdate', data.getSubmittedAnswers(d.pollId));
  });

  socket.on('closeQuestion', function(d) {
  io.to(d.pollId).emit('questionClosed');
});

 socket.on('endQuiz', function(d) {
  const answers = data.getAllSubmittedAnswers(d.pollId);
  socket.emit('classAnswers', answers);
  io.to(d.pollId).emit('quizEnded');
});

socket.on('unlockResults', function(d) {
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