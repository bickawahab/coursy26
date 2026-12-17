
<template>
  <p class="question-text">{{ question.q }}</p>

  <div class="answer-option">
  <button class="answer-button"
    v-for="(a, index) in question.a"
    v-on:click="answer(index)"
    v-bind:key="index"
    v-bind:class="{ 'selected-answer': index === selectedAnswer }"
  >
    {{ a }}
  </button>
  </div>
</template>

<script>
export default {
  name: 'QuestionComponent',

  props: {
    question: Object,
    selectedAnswer: {
      type: Number,
      default: null
    }
  },

  emits: ["answer"],

  methods: {
    answer: function (answer) {
      this.$emit("answer", answer);
    }
  }
}
</script>

<style scoped>

.answer-option{
  display: flex;
  flex-direction: column;
  max-width: 500px;
  margin: auto
}
.question-text{
  font-size: 24px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
}
.answer-button{
  background-color: rgb(232, 236, 230);
  border: 1px solid black;
  border-radius: 10px;
  padding: 10px;
  font-size: 20px;
  margin: 4px;
}
.selected-answer {
  outline: 2px solid #4CAF50;
  font-weight: bold;
}
</style>
