async function fetchExternalHTML() {
  const resProb = await fetch("./pages/problem.html");
  const htmlProb = await resProb.text();
  document.getElementById("problem").innerHTML = htmlProb;

  const resSci = await fetch("./pages/science.html");
  const htmlSci = await resSci.text();
  document.getElementById("science").innerHTML = htmlSci;

  const resSol = await fetch("./pages/solution.html");
  const htmlSol = await resSol.text();
  document.getElementById("solution").innerHTML = htmlSol;

  const resPlan = await fetch("./pages/planner.html");
  const htmlPlan = await resPlan.text();
  document.getElementById("planner").innerHTML = htmlPlan;

  const resWork = await fetch("./pages//work-cited.html");
  const htmlWork = await resWork.text();
  document.getElementById("work-cited").innerHTML = htmlWork;

  init();
}

function init() {
  const ctx = document.getElementById("productivityChart").getContext("2d");
  let productivityChart;

  const focusedData = {
    labels: ["Start", "30 min", "60 min", "90 min", "120 min"],
    datasets: [
      {
        label: "Focused Productivity",
        data: [80, 85, 95, 98, 100],
        borderColor: "#c2410c",
        backgroundColor: "rgba(194, 65, 12, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const interruptedData = {
    labels: [
      "Start",
      "15 min",
      "30 min",
      "45 min",
      "60 min",
      "75 min",
      "90 min",
      "105 min",
      "120 min",
    ],
    datasets: [
      {
        label: "Interrupted Productivity",
        data: [80, 85, 40, 55, 30, 45, 25, 35, 20],
        borderColor: "#9ca3af",
        backgroundColor: "rgba(156, 163, 175, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        max: 110,
        title: {
          display: true,
          text: "Productivity Level (%)",
        },
      },
    },
    plugins: {
      legend: {
        display: true,
      },
      tooltip: {
        enabled: true,
      },
    },
  };

  function createChart(data) {
    if (productivityChart) {
      productivityChart.destroy();
    }
    productivityChart = new Chart(ctx, {
      type: "line",
      data: data,
      options: chartOptions,
    });
  }

  createChart(focusedData);

  document
    .getElementById("focusedBtn")
    .addEventListener("click", () => createChart(focusedData));
  document
    .getElementById("interruptedBtn")
    .addEventListener("click", () => createChart(interruptedData));

  const activities = document.querySelectorAll(".activity");
  const dropZones = document.querySelectorAll(".drop-zone");

  let draggedItem = null;

  activities.forEach((item) => {
    item.addEventListener("dragstart", (e) => {
      draggedItem = e.target;
      setTimeout(() => {
        e.target.style.display = "none";
      }, 0);
    });

    item.addEventListener("dragend", (e) => {
      setTimeout(() => {
        draggedItem.style.display = "block";
        draggedItem = null;
      }, 0);
    });
  });

  dropZones.forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("drag-over");
    });
    zone.addEventListener("dragleave", (e) => {
      zone.classList.remove("drag-over");
    });
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("drag-over");
      if (draggedItem) {
        const newItem = draggedItem.cloneNode(true);
        newItem.style.display = "block";
        zone.appendChild(newItem);
        calculateScore(zone.id);
      }
    });
  });

  function calculateScore(timelineId) {
    const timeline = document.getElementById(timelineId);
    const scoreEl = document.getElementById(
      timelineId.replace("timeline", "score")
    );
    const items = timeline.querySelectorAll(".activity");

    let score = 100;
    let lastType = null;

    items.forEach((item) => {
      const currentType = item.dataset.type;
      if (lastType === "high" && currentType === "low") {
        score -= 40;
      } else if (lastType === "low" && currentType === "low") {
        score += 10;
      } else if (lastType === "reset" && currentType === "low") {
        score += 5;
      } else if (currentType === "high") {
        score -= 5;
      }
      lastType = currentType;
    });

    score = Math.max(0, Math.min(150, score));
    scoreEl.textContent = score;

    if (score < 50) scoreEl.className = "text-red-600";
    else if (score < 100) scoreEl.className = "text-yellow-600";
    else scoreEl.className = "text-green-600";
  }

  function resetTimeline(id) {
    const timeline = document.getElementById(`timeline${id}`);
    const scoreEl = document.getElementById(`score${id}`);
    timeline.innerHTML = "";
    scoreEl.textContent = "100";
    if (id === "1") scoreEl.className = "text-red-600";
    else scoreEl.className = "text-green-600";
  }

  document
    .getElementById("reset1")
    .addEventListener("click", () => resetTimeline("1"));
  document
    .getElementById("reset2")
    .addEventListener("click", () => resetTimeline("2"));

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section");

  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;

      if (pageYOffset >= sectionTop - 90) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href").includes(current)) {
        link.classList.add("active");
      }
    });
  });

  //   Clicking will show the hidden work cited links and text, by default it is closed
  document.getElementById("work-show").addEventListener("click", () => {
    workCited.style.display = "block";
    const workSectionHeight = workCited.scrollHeight + "px";

    // transitions are added or removed because of style choices
    if (workCited.style.overflow === "hidden") {
      workCited.style.transition = "none"; // disable transition

      workCited.style.height = workSectionHeight;
      workCited.style.overflow = "visible";
    } else {
      workCited.style.transition = "height 0.3s ease"; // enable transition

      workCited.style.height = "0px";
      workCited.style.overflow = "hidden";
    }
  });
  const workCited = document.getElementById("work-cited");
  workCited.style.height = "0px";
  workCited.style.overflow = "hidden";
}

fetchExternalHTML();
