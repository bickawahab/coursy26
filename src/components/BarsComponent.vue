<template>
<div class="wrapper">
  <div class="bar-container" v-for="(item, index) in labels" v-bind:key="'a' + index">
    <div class="bar" v-bind:style="{height: ((data?.[index] || 0) * 20) + 'px'}">
      <span> {{ data?.[index]||0 }} </span>
    </div>
    <div class="label"> 
      {{ item }}
    </div>
  </div>
</div>
</template>

<script>
export default {
  name: 'BarsComponent',
  props: {
    labels: Array,
    data: Object
  }
}
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>

.bar-container {
  display: inline-block;
  width: 50px;
  vertical-align: bottom;
  position: relative;
}

.bar span {
  position: relative;
  top: -1.2em;
}

.bar-container .bar {
  background-color: red;
}
.bar-container:nth-child(n) .bar {
  background-color:red;
  color: red;
}
.bar-container:nth-child(2n) .bar {
  background-color:blue;
  color: blue;
}
.bar-container:nth-child(3n) .bar {
  background-color:teal;
  color: teal;
}
.bar-container:nth-child(4n) .bar {
  background-color:purple;
  color: purple;
}
.bar-container:nth-child(5n) .bar {
  background-color:yellow;
  color: yellow;
}
.bar-container .label {
  position: absolute;
  width:20em;
  text-align: right;
  transform: translateX(-18em) rotate(-45deg);
  transform-origin: right top;
  font-size: 0.8em;
  color: black;
}

.wrapper {
  padding:3em;
}
</style>
