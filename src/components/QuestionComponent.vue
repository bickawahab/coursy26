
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
  max-width: 700px;
  gap: 10px;
  margin: auto
}

.question-text {
  font-family: var(--font-heading);
  font-size: 50px;
  font-weight: bold;
  color: var(--primary);
  text-align: left;
  line-height: 1.2;
  margin-bottom: 0 0 30px;
}

.answer-button{
  background-color: var(--white);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 14px 18px;
  font-size: 20px;
  line-height: 1.5;
  text-align: left;
  margin: 4px;
  display: flex;
  justify-content: left;
  transition: background-color 0.3s ease,
              transform 0.3s ease,
              box-shadow 0.3s ease;
}

.answer-button:hover {
  border-color: var(--primary);
  background-color: var(--accent);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(255, 177, 177, 0.12);
}

.selected-answer {
  outline: 2px solid var(--primary);
  font-weight: bold;
}
</style>
