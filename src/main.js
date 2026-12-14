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
