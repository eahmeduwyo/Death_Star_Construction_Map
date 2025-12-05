import Map from "https://js.arcgis.com/4.33/@arcgis/core/Map.js";
import MapView from "https://js.arcgis.com/4.33/@arcgis/core/views/MapView.js";
import GeoJSONLayer from "https://js.arcgis.com/4.33/@arcgis/core/layers/GeoJSONLayer.js";
import HeatmapRenderer from "https://js.arcgis.com/4.33/@arcgis/core/renderers/HeatmapRenderer.js";
import LayerList from "https://js.arcgis.com/4.33/@arcgis/core/widgets/LayerList.js";

const url = "./data/construction_sites.geojson"; 

const map = new Map({
  basemap: "gray-vector"
});

const view = new MapView({
  container: "viewDiv",
  map: map,
  center: [-105.59, 41.31],
  zoom: 13,
  wrapAroundEnabled: true
});

const popupTemplate = {
  title: "{ProjectName}",
  content: `
    <b>Type:</b> {Type}<br>
    <b>Contractor:</b> {Contractor}<br>
    <b>Start:</b> {StartDate}<br>
    <b>End:</b> {EndDate}<br>
    <b>Status:</b> {Status}
  `
};

const symbolRenderer = {
  type: "unique-value",
  field: "Type",
  uniqueValueInfos: [
    { value: "Residential", symbol: { type: "simple-marker", color: "#33a02c" }, label: "Residential" },
    { value: "Commercial", symbol: { type: "simple-marker", color: "#1f78b4" }, label: "Commercial" },
    { value: "Infrastructure", symbol: { type: "simple-marker", color: "#e31a1c" }, label: "Infrastructure" }
  ]
};

const constructionLayer = new GeoJSONLayer({
  url: url,
  title: "Construction Sites (Points)",
  renderer: symbolRenderer,
  popupTemplate: popupTemplate
});
map.add(constructionLayer);

const heatmapRenderer = new HeatmapRenderer({
  colorStops: [
    { color: "rgba(63, 40, 102, 0)", ratio: 0 },
    { color: "#fee090", ratio: 0.3 },
    { color: "#fdae61", ratio: 0.5 },
    { color: "#f46d43", ratio: 0.7 },
    { color: "#d73027", ratio: 1 }
  ],
  blurRadius: 12,
  maxPixelIntensity: 25,
  minPixelIntensity: 0
});

const heatmapLayer = new GeoJSONLayer({
  url: url,
  title: "Construction Density Heatmap",
  renderer: heatmapRenderer,
  visible: false
});
map.add(heatmapLayer);

const layerList = new LayerList({ view: view });
view.ui.add(layerList, "top-right");

const buttons = document.querySelectorAll(".filter-btn");
buttons.forEach(btn => {
  btn.addEventListener("click", () => {
    const filterType = btn.dataset.type;
    if (filterType === "All") {
      constructionLayer.definitionExpression = "";
    } else {
      constructionLayer.definitionExpression = `Type='${filterType}'`;
    }
  });
});

const toggle = document.getElementById("heatmapToggle");
toggle.addEventListener("click", () => {
  heatmapLayer.visible = !heatmapLayer.visible;
  toggle.textContent = heatmapLayer.visible ? "Hide Heatmap" : "Show Heatmap";
});

constructionLayer.when(() => {
  constructionLayer.queryFeatures().then(results => {
    results.features.forEach(f => console.log("Loaded Project:", f.attributes.ProjectName));
  });
});
