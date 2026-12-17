(() => {
  const startBtn = document.getElementById("startBtn");
  const statusNote = document.getElementById("statusNote");
  const particlesContainer = document.getElementById("ambientParticles");

  // Populate subtle floating pollen/sunlight particles in the greenhouse
  if (particlesContainer) {
    const particleCount = 18;
    for (let i = 0; i < particleCount; i += 1) {
      const dot = document.createElement("span");
      dot.className = "particle";
      const size = 3 + Math.random() * 5;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${30 + Math.random() * 65}%`;
      dot.style.animationDuration = `${7 + Math.random() * 8}s`;
      dot.style.animationDelay = `${Math.random() * 6}s`;
      particlesContainer.appendChild(dot);
    }
  }

  if (startBtn && statusNote) {
    startBtn.addEventListener("click", () => {
      statusNote.textContent = "Entering the conservatory...";
      statusNote.classList.add("is-visible");
      startBtn.disabled = true;

      // Placeholder hook for transitioning into the main game view
      window.dispatchEvent(new CustomEvent("herbarium:start"));
    });
  }
})();
