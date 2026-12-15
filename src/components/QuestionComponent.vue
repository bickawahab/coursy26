
<template>
  <p>{{ question.q }}</p>

  <button
    v-for="(a, index) in question.a"
    v-on:click="answer(index)"
    v-bind:key="index"
    v-bind:class="{ 'selected-answer': index === selectedAnswer }"
  >
    {{ a }}
  </button>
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
.selected-answer {
  outline: 2px solid #4CAF50;
  font-weight: bold;
}
</style>
