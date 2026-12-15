// src/main.js
import AFRAME from "aframe";
import "./style.css";

AFRAME.registerComponent("couleur-modele", {
  schema: {
    color: { type: "color", default: "#ffffff" },
    roughness: { type: "number", default: 0.8 },
  },

  init() {
    this.appliquerCouleur = this.appliquerCouleur.bind(this);
    this.el.addEventListener("model-loaded", this.appliquerCouleur);
    this.appliquerCouleur();
  },

  update() {
    this.appliquerCouleur();
  },

  remove() {
    this.el.removeEventListener("model-loaded", this.appliquerCouleur);
  },

  appliquerCouleur() {
    const modele = this.el.getObject3D("mesh");
    if (!modele) return;

    modele.traverse((objet) => {
      if (!objet.isMesh) return;

      const materiaux = Array.isArray(objet.material)
        ? objet.material
        : [objet.material];

      materiaux.forEach((materiau) => {
        if (!materiau?.color) return;
        materiau.color.set(this.data.color);
        if ("roughness" in materiau) materiau.roughness = this.data.roughness;
        if ("metalness" in materiau) materiau.metalness = 0;
        materiau.needsUpdate = true;
      });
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
    const rayons = [6.3, 8.7];

    bureaux.forEach((bureau, index) => {
      const arc = Math.floor(index / 10);
      const place = index % 10;
      const angle = (-75 + place * (150 / 9)) * (Math.PI / 180);
      const rayon = rayons[arc];
      const x = centreX + rayon * Math.sin(angle);
      const z = centreZ + rayon * Math.cos(angle);
      const positionActuelle = bureau.getAttribute("position");
      const rotationActuelle = bureau.getAttribute("rotation") || { x: 0, y: 0, z: 0 };

      bureau.setAttribute(
        "animation",
        `property: position; from: ${positionActuelle.x} ${positionActuelle.y} ${positionActuelle.z}; to: ${x} 0 ${z}; dur: 1800; easing: easeInOutSine`,
      );
      bureau.setAttribute(
        "animation__orientation",
        `property: rotation; from: ${rotationActuelle.x} ${rotationActuelle.y} ${rotationActuelle.z}; to: 0 ${angle * (180 / Math.PI)} 0; dur: 1800; easing: easeInOutSine`,
      );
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
