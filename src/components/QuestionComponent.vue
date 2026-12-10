
<template>
  <p>{{ question.q }}</p>

  <button
    v-for="a in question.a"
    v-on:click="answer(a)"
    v-bind:key="a"
    v-bind:class="{ 'selected-answer': a === selectedAnswer }"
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
      type: String,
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
