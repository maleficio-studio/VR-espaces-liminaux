// src/main.js
import AFRAME from "aframe";
import "./style.css";

AFRAME.registerComponent("preload-bureau-sounds", {
  init() {
    const sonsMeuble = Array.from(
      { length: 8 },
      (_, index) => `#son-meuble-${index + 1}`,
    );

    this.el.querySelectorAll(".groupe-eleve").forEach((bureau) => {
      const son = sonsMeuble[Math.floor(Math.random() * sonsMeuble.length)];
      bureau.setAttribute(
        "sound",
        `src: ${son}; on: bureau-deplace; volume: 0.5; refDistance: 1.5; rolloffFactor: 1.5`,
      );
    });
  },
});

AFRAME.registerComponent("regard-transforme-salle", {
  init() {
    this.transformerSalle = this.transformerSalle.bind(this);
    this.demarrerReticule = this.demarrerReticule.bind(this);
    this.reinitialiserReticule = this.reinitialiserReticule.bind(this);
    this.el.addEventListener("click", this.transformerSalle);
    this.el.addEventListener("fusing", this.demarrerReticule);
    this.el.addEventListener("mouseleave", this.reinitialiserReticule);
  },

  remove() {
    this.el.removeEventListener("click", this.transformerSalle);
    this.el.removeEventListener("fusing", this.demarrerReticule);
    this.el.removeEventListener("mouseleave", this.reinitialiserReticule);
  },

  demarrerReticule() {
    document.querySelector("a-cursor")?.emit("sphere-fusing");
  },

  reinitialiserReticule() {
    document.querySelector("a-cursor")?.emit("sphere-reset");
  },

  transformerSalle() {
    this.reinitialiserReticule();
    if (this.dejaTransformee) return;
    this.dejaTransformee = true;

    const bureaux = document.querySelectorAll(".groupe-eleve");
    const centreX = 0;
    const centreZ = -5.85;
    const bureauxParArc = [8, 11, 14];
    const debutsArcs = [0, bureauxParArc[0], bureauxParArc[0] + bureauxParArc[1]];
    const rayons = [5.8, 8, 10.2];
    bureaux.forEach((bureau, index) => {
      const arc = bureauxParArc.findIndex(
        (nombre, arcIndex) => index < debutsArcs[arcIndex] + nombre,
      );
      const place = index - debutsArcs[arc];
      const angle = (-90 + place * (180 / (bureauxParArc[arc] - 1))) * (Math.PI / 180);
      const rayon = rayons[arc];
      const x = centreX + rayon * Math.sin(angle);
      const z = centreZ + rayon * Math.cos(angle);
      const positionActuelle = bureau.getAttribute("position");
      const rotationActuelle = bureau.getAttribute("rotation") || { x: 0, y: 0, z: 0 };

      bureau.setAttribute(
        "animation",
        `property: position; from: ${positionActuelle.x} ${positionActuelle.y} ${positionActuelle.z}; to: ${x} 0 ${z}; dur: 1800; easing: easeInOutSine; startEvents: bureau-deplace`,
      );
      bureau.setAttribute(
        "animation__orientation",
        `property: rotation; from: ${rotationActuelle.x} ${rotationActuelle.y} ${rotationActuelle.z}; to: 0 ${angle * (180 / Math.PI)} 0; dur: 1800; easing: easeInOutSine; startEvents: bureau-deplace`,
      );
      bureau.emit("bureau-deplace");
    });
  },
});

window.addEventListener("DOMContentLoaded", () => {
  const ecran = document.getElementById("ecran-entree");
  const bouton = document.getElementById("btn-entrer");

  bouton.addEventListener("click", () => {
    ecran.style.opacity = "0";
    setTimeout(() => ecran.remove(), 1000);

    const scene = document.querySelector("a-scene");
    if (
      scene.audioListener &&
      scene.audioListener.context.state === "suspended"
    ) {
      scene.audioListener.context.resume();
    }

    document.querySelectorAll("[sound]").forEach((el) => {
      const composantSon = el.components.sound;
      if (composantSon && composantSon.data.autoplay && !composantSon.isPlaying) {
        composantSon.playSound();
      }
    });
  });
});
