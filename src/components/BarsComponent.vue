<template>

  <div class="results-chart">
    <div v-for="(item, index) in labels" :key="index"
      class="bar-column">

      <div class="bar-plot">

        <div class="bar-fill"
          :style="{ height: percentage(index) + '%' }">

          <div class="bar-value">
            <strong>{{ percentage(index) }}%</strong>
            <span>({{ data?.[index] || 0 }})</span>
          </div>

        </div>

      </div>

      <div class="bar-label">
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
  },

  computed: {
    totalAnswers: function () {
      return (this.labels || []).reduce((total, item, index) =>
        total + (Number(this.data?.[index]) || 0), 0);
    }
  },

  methods: {
    percentage: function (index) {
      if (!this.totalAnswers) {
        return 0;
      }

      return Math.round(
        (Number(this.data?.[index] || 0) / this.totalAnswers) * 100
      );
    }
  }
}
</script>

<style scoped>

/* Diagrammets layout */

.results-chart {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 10px 0;
}

.bar-column {
  flex: 1;
  min-width: 100px;
  text-align: center;
}

/* Staplar */

.bar-plot {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  height: 240px;
  padding-top: 50px;
  box-sizing: content-box;
  border-bottom: 1px solid var(--border);
}

.bar-fill {
  position: relative;
  width: 70%;
  max-width: 110px;
  transition: height 0.5s ease;
}

/* Animation när resultatet visas */

.bar-fill::before {
  content: "";
  position: absolute;
  inset: 0;
  background-color: var(--primary);
  border-radius: 8px 8px 0 0;
  transform-origin: bottom;
  animation: grow-bar 0.6s ease-out;
}

@keyframes grow-bar {
  from {
    transform: scaleY(0);
  }

  to {
    transform: scaleY(1);
  }
}

/* Procent och antal svar */

.bar-value {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
  color: var(--primary);
  font-size: 20px;
  white-space: nowrap;
}

.bar-value span {
  color: var(--text-muted);
  font-size: 14px;
}

/* Svarsalternativ under staplarna */

.bar-label {
  margin-top: 12px;
  font-size: 16px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

/* Mobilanpassning */

@media (max-width: 768px) {
  .results-chart {
    gap: 12px;
  }

  .bar-column {
    min-width: 90px;
  }

  .bar-plot {
    height: 180px;
  }

  .bar-label {
    font-size: 14px;
  }
}

/* Anpassning för användare som föredrar mindre rörelse */

@media (prefers-reduced-motion: reduce) {
  .bar-fill::before {
    animation: none;
  }

  .bar-fill {
    transition: none;
  }
}

</style>