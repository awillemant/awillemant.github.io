// Loaded from external aircraftData.js
let chart = null;

// Initialize dropdown & default inputs on page load
window.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('aircraft-select');
  aircraftData.forEach((plane, idx) => {
    const option = document.createElement('option');
    option.value = idx;
    option.textContent = plane.name;
    select.appendChild(option);
  });

  // Default loading is F-GDJF (Warrior II), and the standard inputs from the excel file
  initChart();
  resetDefaults();
  
  // Dynamic resize of ECharts
  window.addEventListener('resize', () => {
    if (chart) chart.resize();
  });
});

// Populate initial default values
function resetDefaults() {
  document.getElementById('aircraft-select').value = 0;
  onAircraftChange();
  
  // Default inputs matching the excel:
  // Pilote avant: 100 kg, Pax arrière: 30 kg, Carburant: 159.5 L, Bagages: 10 kg
  applyPreset(100, 30, 159.5, 10);
}

// Adapt form limits based on selected plane
function onAircraftChange() {
  const planeIdx = parseInt(document.getElementById('aircraft-select').value);
  const plane = aircraftData[planeIdx];

  // Update Fuel Max and baggage max attributes on inputs/sliders
  const fuelLiters = document.getElementById('fuel-liters');
  const fuelSlider = document.getElementById('fuel-liters-slider');
  fuelLiters.max = plane.params.carburantMax;
  fuelSlider.max = plane.params.carburantMax;
  document.getElementById('fuel-hint').textContent = `Limite max : ${plane.params.carburantMax} L (densité ${plane.params.densite})`;

  const baggage = document.getElementById('baggage');
  const baggageSlider = document.getElementById('baggage-slider');
  baggage.max = plane.params.bagagesMax;
  baggageSlider.max = plane.params.bagagesMax;
  document.getElementById('baggage-hint').textContent = `Limite max : ${plane.params.bagagesMax} kg`;

  // Read current values and enforce limits if they exceed new max
  if (parseFloat(fuelLiters.value) > plane.params.carburantMax) {
    fuelLiters.value = plane.params.carburantMax;
    fuelSlider.value = plane.params.carburantMax;
  }
  if (parseFloat(baggage.value) > plane.params.bagagesMax) {
    baggage.value = plane.params.bagagesMax;
    baggageSlider.value = plane.params.bagagesMax;
  }

  calculateAndUpdate();
}

// Apply preset configurations
function applyPreset(pilot, pax, fuel, bag) {
  document.getElementById('pilot-front').value = pilot;
  document.getElementById('pilot-front-slider').value = pilot;
  
  document.getElementById('pax-rear').value = pax;
  document.getElementById('pax-rear-slider').value = pax;
  
  document.getElementById('fuel-liters').value = fuel;
  document.getElementById('fuel-liters-slider').value = fuel;
  
  document.getElementById('baggage').value = bag;
  document.getElementById('baggage-slider').value = bag;

  calculateAndUpdate();
}

// Synchro between Range Slider and Numeric Input
function syncInput(id) {
  const sliderVal = document.getElementById(`${id}-slider`).value;
  document.getElementById(id).value = sliderVal;
  calculateAndUpdate();
}

// Synchro between Numeric Input and Range Slider
function syncSlider(id) {
  const inputVal = parseFloat(document.getElementById(id).value) || 0;
  document.getElementById(`${id}-slider`).value = inputVal;
  calculateAndUpdate();
}

// Ray-casting Point-in-polygon algorithm
function isPointInPolygon(pt, poly) {
  const x = pt[0], y = pt[1];
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

// Helper to round numbers like Excel
function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

function calculateAndUpdate() {
  const planeIdx = parseInt(document.getElementById('aircraft-select').value);
  const plane = aircraftData[planeIdx];

  // Read values
  const pilotMass = parseFloat(document.getElementById('pilot-front').value) || 0;
  const paxRearMass = parseFloat(document.getElementById('pax-rear').value) || 0;
  const fuelLiters = parseFloat(document.getElementById('fuel-liters').value) || 0;
  const baggageMass = parseFloat(document.getElementById('baggage').value) || 0;

  // Fuel weight conversion: Mass = Vol * density
  const fuelMass = round2(fuelLiters * plane.params.densite);
  document.getElementById('fuel-mass-equiv').textContent = `Masse équivalente : ${fuelMass.toFixed(1)} kg`;

  // Constants
  const emptyMass = plane.params.masseVide;
  const emptyArm = plane.params.masseVideBL;
  const emptyMoment = round2(emptyMass * emptyArm);

  const pilotArm = plane.params.piloteBL;
  const pilotMoment = round2(pilotMass * pilotArm);

  const paxArm = plane.params.passagersARBL;
  const paxMoment = round2(paxRearMass * paxArm);

  const fuelArm = plane.params.carburantBL;
  const fuelMoment = round2(fuelMass * fuelArm);

  const baggageArm = plane.params.bagagesBL;
  const baggageMoment = round2(baggageMass * baggageArm);

  // Ramp Totals
  const rampMass = round2(emptyMass + pilotMass + paxRearMass + fuelMass + baggageMass);
  const rampMoment = round2(emptyMoment + pilotMoment + paxMoment + fuelMoment + baggageMoment);
  const rampArm = rampMass > 0 ? round2(rampMoment / rampMass) : 0;
  const rampCGcm = round2(rampArm * 100);

  // Conso
  const consoMass = plane.params.consoMasse;
  const consoArm = plane.params.consoBL;
  const consoMoment = round2(consoMass * consoArm);

  // Takeoff Totals
  const takeoffMass = round2(rampMass + consoMass);
  const takeoffMoment = round2(rampMoment + consoMoment);
  const takeoffArm = takeoffMass > 0 ? round2(takeoffMoment / takeoffMass) : 0;
  const takeoffCGcm = round2(takeoffArm * 100);

  // Zero Fuel Totals (trajectory visualization)
  const zfwMass = round2(emptyMass + pilotMass + paxRearMass + baggageMass);
  const zfwMoment = round2(emptyMoment + pilotMoment + paxMoment + baggageMoment);
  const zfwArm = zfwMass > 0 ? round2(zfwMoment / zfwMass) : 0;
  const zfwCGcm = round2(zfwArm * 100);

  // Update calculation table
  document.getElementById('row-empty-mass').textContent = emptyMass.toFixed(2);
  document.getElementById('row-empty-arm').textContent = emptyArm.toFixed(2);
  document.getElementById('row-empty-moment').textContent = emptyMoment.toFixed(2);

  document.getElementById('row-pilot-mass').textContent = pilotMass.toFixed(2);
  document.getElementById('row-pilot-arm').textContent = pilotArm.toFixed(2);
  document.getElementById('row-pilot-moment').textContent = pilotMoment.toFixed(2);

  document.getElementById('row-pax-mass').textContent = paxRearMass.toFixed(2);
  document.getElementById('row-pax-arm').textContent = paxArm.toFixed(2);
  document.getElementById('row-pax-moment').textContent = paxMoment.toFixed(2);

  document.getElementById('row-fuel-volume').textContent = `${fuelLiters.toFixed(1)} L`;
  document.getElementById('row-fuel-mass').textContent = fuelMass.toFixed(2);
  document.getElementById('row-fuel-arm').textContent = fuelArm.toFixed(2);
  document.getElementById('row-fuel-moment').textContent = fuelMoment.toFixed(2);

  document.getElementById('row-baggage-mass').textContent = baggageMass.toFixed(2);
  document.getElementById('row-baggage-arm').textContent = baggageArm.toFixed(2);
  document.getElementById('row-baggage-moment').textContent = baggageMoment.toFixed(2);

  document.getElementById('row-ramp-mass').textContent = rampMass.toFixed(2);
  document.getElementById('row-ramp-arm').textContent = rampArm.toFixed(3);
  document.getElementById('row-ramp-moment').textContent = rampMoment.toFixed(2);

  document.getElementById('row-conso-mass').textContent = consoMass.toFixed(2);
  document.getElementById('row-conso-arm').textContent = consoArm.toFixed(2);
  document.getElementById('row-conso-moment').textContent = consoMoment.toFixed(2);

  document.getElementById('row-takeoff-mass').textContent = takeoffMass.toFixed(2);
  document.getElementById('row-takeoff-arm').textContent = takeoffArm.toFixed(3);
  document.getElementById('row-takeoff-moment').textContent = takeoffMoment.toFixed(2);

  // Limits Verification
  const normalPoly = [];
  for (let i = 0; i < plane.params.sch_x.length; i++) {
    normalPoly.push([plane.params.sch_x[i], plane.params.sch_y[i]]);
  }

  const utilityPoly = [
    [plane.params.limite_x[0], plane.params.sch_y[0]],  // Bottom-Left
    [plane.params.limite_x[0], plane.params.limite_y[0]], // Top-Left
    [plane.params.limite_x[1], plane.params.limite_y[1]], // Top-Right
    [plane.params.limite_x[1], plane.params.sch_y[4]],  // Bottom-Right
  ];

  const inNormal = isPointInPolygon([takeoffCGcm, takeoffMass], normalPoly);
  const inUtility = isPointInPolygon([takeoffCGcm, takeoffMass], utilityPoly);

  // Errors detection
  const errors = [];
  if (takeoffMass > plane.params.masseMax) {
    errors.push(`Masse au décollage supérieure au maximum autorisé (${takeoffMass.toFixed(1)} kg / Max ${plane.params.masseMax} kg)`);
  }
  if (fuelLiters > plane.params.carburantMax) {
    errors.push(`Quantité de carburant supérieure au maximum autorisé (${fuelLiters.toFixed(1)} L / Max ${plane.params.carburantMax} L)`);
  }
  if (baggageMass > plane.params.bagagesMax) {
    errors.push(`Masse de bagages supérieure au maximum autorisé (${baggageMass.toFixed(1)} kg / Max ${plane.params.bagagesMax} kg)`);
  }
  
  // Find min/max CG at takeoff mass for Normal Envelope (for user assistance)
  let minCGNormal = 0;
  const w = takeoffMass;
  const y2 = plane.params.sch_y[1]; // e.g. 885
  const y3 = plane.params.sch_y[2]; // e.g. 1107
  const x1 = plane.params.sch_x[0]; // e.g. 210.75
  const x3 = plane.params.sch_x[2]; // e.g. 224.2
  if (w <= y2) {
    minCGNormal = x1;
  } else if (w <= y3) {
    minCGNormal = x1 + (w - y2) * (x3 - x1) / (y3 - y2);
  } else {
    minCGNormal = x3;
  }
  const maxCGNormal = 236.25;

  if (!inNormal) {
    if (takeoffCGcm < minCGNormal) {
      errors.push(`Centrage au décollage trop AVANT (${takeoffCGcm.toFixed(2)} cm / Min requis : ${minCGNormal.toFixed(2)} cm)`);
    } else if (takeoffCGcm > maxCGNormal) {
      errors.push(`Centrage au décollage trop ARRIÈRE (${takeoffCGcm.toFixed(2)} cm / Max requis : ${maxCGNormal.toFixed(2)} cm)`);
    } else if (takeoffMass < plane.params.sch_y[0]) {
      errors.push(`Masse totale inférieure au minimum de l'enveloppe de centrage (${takeoffMass.toFixed(1)} kg)`);
    } else if (takeoffMass > plane.params.masseMax) {
      // Already added weight error, but centrage is technically invalid too
      errors.push(`Centrage invalide car masse hors enveloppe`);
    } else {
      errors.push(`Centrage hors enveloppe pour une raison indéterminée`);
    }
  }

  // Update alert box styling and text
  const statusCard = document.getElementById('status-card');
  const statusIcon = document.getElementById('status-icon');
  const statusTitle = document.getElementById('status-title');
  const statusDesc = document.getElementById('status-desc');

  if (errors.length > 0) {
    statusCard.className = "status-alert danger";
    statusIcon.textContent = "❌";
    statusTitle.textContent = "Vol non autorisé / Alerte de sécurité";
    
    let descHtml = "Veuillez corriger les anomalies suivantes :<ul>";
    errors.forEach(err => {
      descHtml += `<li>${err}</li>`;
    });
    descHtml += "</ul>";
    statusDesc.innerHTML = descHtml;
  } else {
    if (inUtility) {
      statusCard.className = "status-alert success";
      statusIcon.textContent = "✓";
      statusTitle.textContent = "Centrage et Masse conformes (Catégorie Utilitaire & Normale)";
      statusDesc.innerHTML = `L'appareil est configuré pour des opérations de voltige ou d'entraînement de base.<br>Masse décollage : <strong>${takeoffMass.toFixed(1)} kg</strong> (Max utilitaire : ${plane.params.limite_y[0]} kg, Max normale : ${plane.params.masseMax} kg). Centrage : <strong>${takeoffCGcm.toFixed(2)} cm</strong>.`;
    } else {
      statusCard.className = "status-alert success";
      statusIcon.textContent = "✓";
      statusTitle.textContent = "Centrage et Masse conformes (Catégorie Normale)";
      statusDesc.innerHTML = `L'appareil est configuré pour des opérations standard de transport de passagers.<br>Masse décollage : <strong>${takeoffMass.toFixed(1)} kg</strong> (Max : ${plane.params.masseMax} kg). Centrage : <strong>${takeoffCGcm.toFixed(2)} cm</strong> (Limites à cette masse : ${minCGNormal.toFixed(2)} à ${maxCGNormal.toFixed(2)} cm).`;
    }
  }

  // Update Chart with new points
  if (chart) {
    updateChartData(plane, rampCGcm, rampMass, takeoffCGcm, takeoffMass, zfwCGcm, zfwMass, inNormal);
  }
}

// Initialize ECharts Instance
function initChart() {
  const container = document.getElementById('chart-container');
  chart = echarts.init(container);
}

// Build or Update the Chart options
function updateChartData(plane, rampCG, rampMass, takeoffCG, takeoffMass, zfwCG, zfwMass, isValid) {
  // Create envelope points list
  const envelopePoints = [];
  for (let i = 0; i < plane.params.sch_x.length; i++) {
    envelopePoints.push([plane.params.sch_x[i], plane.params.sch_y[i]]);
  }
  envelopePoints.push([plane.params.sch_x[0], plane.params.sch_y[0]]); // Close loop

  // Create utility limit points list
  const utilityPoints = [
    [plane.params.limite_x[0], plane.params.sch_y[0]],  // Bottom-Left
    [plane.params.limite_x[0], plane.params.limite_y[0]], // Top-Left
    [plane.params.limite_x[1], plane.params.limite_y[1]], // Top-Right
    [plane.params.limite_x[1], plane.params.sch_y[4]],  // Bottom-Right
    [plane.params.limite_x[0], plane.params.sch_y[0]]   // Close loop
  ];

  const pointColor = isValid ? '#10b981' : '#ef4444';

  const option = {
    title: {
      text: 'Enveloppe de Centrage (Masses vs. CG)',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: function (params) {
        if (params.seriesName === 'Points de Vol') {
          return `<strong>${params.data.name}</strong><br/>CG : ${params.data.value[0].toFixed(2)} cm<br/>Masse : ${params.data.value[1].toFixed(1)} kg`;
        }
        if (params.seriesName === 'Enveloppe Normale') {
          return `Limite Enveloppe Normale`;
        }
        if (params.seriesName === 'Enveloppe Utilitaire') {
          return `Limite Enveloppe Utilitaire`;
        }
        return '';
      }
    },
    legend: {
      bottom: 10,
      data: ['Enveloppe Normale', 'Enveloppe Utilitaire', 'Trajectoire de Vol'],
      selectedMode: false
    },
    grid: {
      left: '10%',
      right: '5%',
      top: '12%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: 'CG (cm)',
      nameLocation: 'center',
      nameGap: 30,
      min: 200,
      max: 245,
      splitLine: {
        show: true,
        lineStyle: {
          color: '#e2e8f0',
          type: 'dashed'
        }
      },
      axisLabel: {
        formatter: '{value}'
          }
    },
    yAxis: {
      type: 'value',
      name: 'Masse (kg)',
      min: 500,
      max: 1250,
      splitLine: {
        show: true,
        lineStyle: {
          color: '#e2e8f0'
        }
      }
    },
    series: [
      // 1. Normal Envelope Area
      {
        name: 'Enveloppe Normale',
        type: 'line',
        data: envelopePoints,
        symbol: 'none',
        lineStyle: {
          color: '#0284c7',
          width: 2.5
        },
        areaStyle: {
          color: 'rgba(2, 132, 199, 0.05)'
        },
        z: 1
      },
      // 2. Utility Envelope Area
      {
        name: 'Enveloppe Utilitaire',
        type: 'line',
        data: utilityPoints,
        symbol: 'none',
        lineStyle: {
          color: '#f59e0b',
          width: 1.5,
          type: 'dashed'
        },
        areaStyle: {
          color: 'rgba(245, 158, 11, 0.03)'
        },
        z: 2
      },
      // 3. Fuel Burning Trajectory Line
      {
        name: 'Trajectoire de Vol',
        type: 'line',
        data: [
          [rampCG, rampMass],
          [takeoffCG, takeoffMass],
          [zfwCG, zfwMass]
        ],
        symbol: 'none',
        lineStyle: {
          color: '#1e3a8a',
          width: 3
        },
        z: 3
      },
      // 4. Custom Flight Points
      {
        name: 'Points de Vol',
        type: 'scatter',
        data: [
          {
            name: 'Roulage (Ramp)',
            value: [rampCG, rampMass],
            itemStyle: {
              color: '#ffffff',
              borderColor: '#1e3a8a',
              borderWidth: 2
            },
            symbol: 'circle',
            symbolSize: 10
          },
          {
            name: 'Décollage (Takeoff)',
            value: [takeoffCG, takeoffMass],
            itemStyle: {
              color: pointColor,
              borderColor: '#ffffff',
              borderWidth: 1.5,
              shadowColor: 'rgba(0,0,0,0.3)',
              shadowBlur: 5
            },
            symbol: 'circle',
            symbolSize: 14
          },
          {
            name: 'Sans Carburant (Zero Fuel)',
            value: [zfwCG, zfwMass],
            itemStyle: {
              color: '#1e3a8a',
              borderColor: '#ffffff',
              borderWidth: 1
            },
            symbol: 'rect',
            symbolSize: 8
          }
        ],
        z: 4
      }
    ]
  };

  chart.setOption(option);
}