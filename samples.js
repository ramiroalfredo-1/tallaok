(function (root) {
  'use strict';

  var DEMO_CAMPAIGNS = [
    {
      id: 'demo-corporativo-ica',
      buttonLabel: 'Polos Piqué Corporativos — Agroindustria Ica',
      campaign: {
        id: 'demo-corporativo-ica',
        title: 'Polos Piqué y Casacas 2026',
        workshop: 'Confecciones Gamarra Textil SAC',
        workshop_whatsapp: '',
        client_name: 'Agroindustria Sol de Ica',
        deadline_date: '15/12/2026',
        ask_area: true,
        ask_embroidery_name: true,
        ask_embroidery_number: false,
        status: 'open',
        garments_json: [
          {
            id: 'polo-pique',
            name: 'Polo Piqué 20/1',
            sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
            measurements_cm: {
              XS: { chest: 46, length: 65 },
              S: { chest: 49, length: 68 },
              M: { chest: 52, length: 71 },
              L: { chest: 55, length: 74 },
              XL: { chest: 58, length: 77 },
              '2XL': { chest: 61, length: 79 }
            }
          },
          {
            id: 'casaca-polar',
            name: 'Casaca Polar Corporativa',
            sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
            measurements_cm: {
              XS: { chest: 49, length: 64 },
              S: { chest: 52, length: 67 },
              M: { chest: 55, length: 70 },
              L: { chest: 58, length: 73 },
              XL: { chest: 61, length: 76 },
              '2XL': { chest: 64, length: 78 }
            }
          }
        ]
      },
      submissions: [
        { id: 'd1', person_name: 'Carlos Quispe', area_or_grade: 'Planta Empaque', embroidery_name: 'C. QUISPE', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'M', qty: 2 }, { garment_id: 'casaca-polar', size: 'M', qty: 1 }], notes: '' },
        { id: 'd2', person_name: 'Lucía Mendoza', area_or_grade: 'Calidad', embroidery_name: 'L. MENDOZA', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'S', qty: 2 }, { garment_id: 'casaca-polar', size: 'S', qty: 1 }], notes: '' },
        { id: 'd3', person_name: 'Jorge Huamán', area_or_grade: 'Logística', embroidery_name: 'J. HUAMÁN', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'L', qty: 2 }, { garment_id: 'casaca-polar', size: 'L', qty: 1 }], notes: 'Manga estándar' },
        { id: 'd4', person_name: 'Rosa Paredes', area_or_grade: 'Administración', embroidery_name: 'R. PAREDES', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'XS', qty: 2 }, { garment_id: 'casaca-polar', size: 'S', qty: 1 }], notes: '' },
        { id: 'd5', person_name: 'Miguel Torres', area_or_grade: 'Planta Empaque', embroidery_name: 'M. TORRES', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'XL', qty: 2 }, { garment_id: 'casaca-polar', size: 'XL', qty: 1 }], notes: '' },
        { id: 'd6', person_name: 'Elena Vargas', area_or_grade: 'Calidad', embroidery_name: 'E. VARGAS', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'M', qty: 2 }, { garment_id: 'casaca-polar', size: 'M', qty: 1 }], notes: '' },
        { id: 'd7', person_name: 'Pedro Salazar', area_or_grade: 'Mantenimiento', embroidery_name: 'P. SALAZAR', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: '2XL', qty: 2 }, { garment_id: 'casaca-polar', size: '2XL', qty: 1 }], notes: '' },
        { id: 'd8', person_name: 'Andrea Chávez', area_or_grade: 'Logística', embroidery_name: 'A. CHÁVEZ', embroidery_number: '', items_json: [{ garment_id: 'polo-pique', size: 'S', qty: 2 }, { garment_id: 'casaca-polar', size: 'S', qty: 1 }], notes: '' }
      ]
    },
    {
      id: 'demo-escolar-san-martin',
      buttonLabel: 'Uniforme Deportivo — Promo San Martín',
      campaign: {
        id: 'demo-escolar-san-martin',
        title: 'Kit Deportivo Promo 5.º Sec.',
        workshop: 'Taller Sport Lima Norte',
        workshop_whatsapp: '',
        client_name: 'Colegio San Martín de Porres',
        deadline_date: '20/12/2026',
        ask_area: true,
        ask_embroidery_name: true,
        ask_embroidery_number: true,
        status: 'open',
        garments_json: [
          {
            id: 'camiseta',
            name: 'Camiseta Dry-Fit',
            sizes: ['10', '12', '14', 'S', 'M', 'L', 'XL'],
            measurements_cm: {
              '10': { chest: 40, length: 55 },
              '12': { chest: 43, length: 59 },
              '14': { chest: 46, length: 63 },
              S: { chest: 49, length: 68 },
              M: { chest: 52, length: 71 },
              L: { chest: 55, length: 74 },
              XL: { chest: 58, length: 77 }
            }
          },
          {
            id: 'short',
            name: 'Short Deportivo',
            sizes: ['10', '12', '14', 'S', 'M', 'L', 'XL'],
            measurements_cm: {
              '10': { chest: 30, length: 38 },
              '12': { chest: 32, length: 40 },
              '14': { chest: 34, length: 42 },
              S: { chest: 36, length: 44 },
              M: { chest: 38, length: 46 },
              L: { chest: 40, length: 48 },
              XL: { chest: 42, length: 50 }
            }
          }
        ]
      },
      submissions: [
        { id: 's1', person_name: 'Mateo Rojas', area_or_grade: '5.º A', embroidery_name: 'ROJAS', embroidery_number: '10', items_json: [{ garment_id: 'camiseta', size: 'M', qty: 1 }, { garment_id: 'short', size: 'M', qty: 1 }], notes: '' },
        { id: 's2', person_name: 'Valentina Díaz', area_or_grade: '5.º A', embroidery_name: 'VALE', embroidery_number: '7', items_json: [{ garment_id: 'camiseta', size: 'S', qty: 1 }, { garment_id: 'short', size: 'S', qty: 1 }], notes: '' },
        { id: 's3', person_name: 'Sebastián Cruz', area_or_grade: '5.º B', embroidery_name: 'CRUZ', embroidery_number: '9', items_json: [{ garment_id: 'camiseta', size: 'L', qty: 1 }, { garment_id: 'short', size: 'L', qty: 1 }], notes: '' },
        { id: 's4', person_name: 'Camila Flores', area_or_grade: '5.º B', embroidery_name: 'CAMI', embroidery_number: '11', items_json: [{ garment_id: 'camiseta', size: '14', qty: 1 }, { garment_id: 'short', size: '14', qty: 1 }], notes: '' },
        { id: 's5', person_name: 'Diego León', area_or_grade: '5.º A', embroidery_name: 'LEÓN', embroidery_number: '1', items_json: [{ garment_id: 'camiseta', size: 'XL', qty: 1 }, { garment_id: 'short', size: 'L', qty: 1 }], notes: 'Arquero' },
        { id: 's6', person_name: 'Sofía Ramos', area_or_grade: '5.º B', embroidery_name: 'SOFI', embroidery_number: '5', items_json: [{ garment_id: 'camiseta', size: 'S', qty: 1 }, { garment_id: 'short', size: 'S', qty: 1 }], notes: '' }
      ]
    }
  ];

  function cloneDemo(id) {
    var found = DEMO_CAMPAIGNS[0];
    for (var i = 0; i < DEMO_CAMPAIGNS.length; i++) {
      if (DEMO_CAMPAIGNS[i].id === id) {
        found = DEMO_CAMPAIGNS[i];
        break;
      }
    }
    return JSON.parse(JSON.stringify(found));
  }

  root.TallaOKSamples = {
    DEMO_CAMPAIGNS: DEMO_CAMPAIGNS,
    cloneDemo: cloneDemo
  };
})(window);
