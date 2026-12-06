(function (root) {
  'use strict';

  var SIZE_PRESETS = {
    corporativo: {
      label: 'Corporativo Adulto (XS – 3XL)',
      sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
      measurements_cm: {
        XS: { chest: 46, length: 65 },
        S: { chest: 49, length: 68 },
        M: { chest: 52, length: 71 },
        L: { chest: 55, length: 74 },
        XL: { chest: 58, length: 77 },
        '2XL': { chest: 61, length: 79 },
        '3XL': { chest: 64, length: 81 }
      }
    },
    escolar: {
      label: 'Escolar (4 – 16)',
      sizes: ['4', '6', '8', '10', '12', '14', '16'],
      measurements_cm: {
        '4': { chest: 34, length: 44 },
        '6': { chest: 36, length: 48 },
        '8': { chest: 38, length: 52 },
        '10': { chest: 41, length: 56 },
        '12': { chest: 43, length: 60 },
        '14': { chest: 46, length: 64 },
        '16': { chest: 48, length: 67 }
      }
    },
    deportivo: {
      label: 'Deportivo (10 – 2XL)',
      sizes: ['10', '12', '14', 'S', 'M', 'L', 'XL', '2XL'],
      measurements_cm: {
        '10': { chest: 40, length: 55 },
        '12': { chest: 43, length: 59 },
        '14': { chest: 46, length: 63 },
        S: { chest: 49, length: 68 },
        M: { chest: 52, length: 71 },
        L: { chest: 55, length: 74 },
        XL: { chest: 58, length: 77 },
        '2XL': { chest: 61, length: 79 }
      }
    }
  };

  function sanitizeText(value, maxLen) {
    if (value == null) return '';
    var s = String(value).replace(/\r\n/g, '\n').trim();
    if (maxLen && s.length > maxLen) return s.slice(0, maxLen);
    return s;
  }

  function sanitizeWhatsapp(value) {
    if (value == null) return '';
    var digits = String(value).replace(/[^0-9]/g, '').slice(0, 15);
    if (digits.length < 7) return '';
    if (digits.length === 9 && digits.charAt(0) === '9') {
      return '51' + digits;
    }
    return digits;
  }

  function computeCutMatrix(garments, submissions) {
    var allSizes = [];
    var seenSizes = {};
    (garments || []).forEach(function (g) {
      (g.sizes || []).forEach(function (sz) {
        if (!seenSizes[sz]) {
          seenSizes[sz] = true;
          allSizes.push(sz);
        }
      });
    });

    var rows = (garments || []).map(function (g) {
      var counts = {};
      allSizes.forEach(function (sz) { counts[sz] = 0; });
      return {
        garmentId: g.id,
        garmentName: g.name,
        validSizes: g.sizes || [],
        counts: counts,
        rowTotal: 0
      };
    });

    var rowById = {};
    rows.forEach(function (r) { rowById[r.garmentId] = r; });

    var colTotals = {};
    allSizes.forEach(function (sz) { colTotals[sz] = 0; });
    var grandTotal = 0;

    (submissions || []).forEach(function (sub) {
      (sub.items_json || []).forEach(function (item) {
        var r = rowById[item.garment_id];
        var qty = Number(item.qty || 0);
        if (!r || !qty || qty < 1) return;
        if (typeof r.counts[item.size] === 'number') {
          r.counts[item.size] += qty;
          r.rowTotal += qty;
          colTotals[item.size] += qty;
          grandTotal += qty;
        }
      });
    });

    return {
      allSizes: allSizes,
      rows: rows,
      colTotals: colTotals,
      grandTotal: grandTotal,
      totalPeople: (submissions || []).length
    };
  }

  function suggestSize(garment, chestCm, lengthCm) {
    if (!garment || !garment.sizes || !garment.measurements_cm) return null;
    var hasChest = Number.isFinite(chestCm) && chestCm > 0;
    var hasLength = Number.isFinite(lengthCm) && lengthCm > 0;
    if (!hasChest && !hasLength) return null;

    var bestSize = null;
    var bestScore = Infinity;

    garment.sizes.forEach(function (sz) {
      var m = garment.measurements_cm[sz];
      if (!m) return;
      var diff = 0;
      if (hasChest) {
        var dc = m.chest - chestCm;
        diff += dc < 0 ? Math.abs(dc) * 1.4 : dc;
      }
      if (hasLength) {
        var dl = m.length - lengthCm;
        diff += dl < 0 ? Math.abs(dl) * 1.2 : dl;
      }
      if (diff < bestScore) {
        bestScore = diff;
        bestSize = sz;
      }
    });

    return bestSize;
  }

  function escapeCsvCell(value) {
    var str = value == null ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function buildCampaignCsv(campaign, submissions) {
    var garments = campaign.garments_json || [];
    var matrix = computeCutMatrix(garments, submissions);
    var garmentNameMap = {};
    garments.forEach(function (g) { garmentNameMap[g.id] = g.name; });

    var lines = [];
    lines.push([escapeCsvCell('TallaOK — Matriz de Corte'), escapeCsvCell(campaign.title || 'Campaña')].join(','));
    lines.push([escapeCsvCell('Taller'), escapeCsvCell(campaign.workshop || ''), escapeCsvCell('Cliente'), escapeCsvCell(campaign.client_name || '')].join(','));
    lines.push('');

    var headerRow = ['Prenda'].concat(matrix.allSizes).concat(['Total']).map(escapeCsvCell);
    lines.push(headerRow.join(','));

    matrix.rows.forEach(function (r) {
      var row = [r.garmentName];
      matrix.allSizes.forEach(function (sz) {
        row.push(r.validSizes.indexOf(sz) !== -1 ? String(r.counts[sz]) : '—');
      });
      row.push(String(r.rowTotal));
      lines.push(row.map(escapeCsvCell).join(','));
    });

    var totalRow = ['TOTAL'].concat(matrix.allSizes.map(function (sz) {
      return String(matrix.colTotals[sz]);
    })).concat([String(matrix.grandTotal)]);
    lines.push(totalRow.map(escapeCsvCell).join(','));

    lines.push('');
    lines.push(escapeCsvCell('Detalle nominal de bordado y respuestas'));

    var detailHeader = [
      'N°',
      'Nombre / Participante',
      'Área / Grado',
      'Nombre bordado',
      'Número',
      'Prendas y tallas',
      'Notas'
    ].map(escapeCsvCell);
    lines.push(detailHeader.join(','));

    (submissions || []).forEach(function (sub, idx) {
      var itemsSummary = (sub.items_json || []).map(function (it) {
        var gName = garmentNameMap[it.garment_id] || it.garment_id;
        return gName + ': ' + it.size + ' × ' + it.qty;
      }).join(' | ');

      var row = [
        String(idx + 1),
        sub.person_name || '',
        sub.area_or_grade || '',
        sub.embroidery_name || '',
        sub.embroidery_number || '',
        itemsSummary,
        sub.notes || ''
      ].map(escapeCsvCell);
      lines.push(row.join(','));
    });

    return '\uFEFF' + lines.join('\r\n');
  }

  function buildWhatsAppUrl(phoneDigits, text) {
    var encoded = encodeURIComponent(text || '');
    var digits = sanitizeWhatsapp(phoneDigits);
    if (digits) {
      return 'https://wa.me/' + digits + '?text=' + encoded;
    }
    return 'https://wa.me/?text=' + encoded;
  }

  function buildGroupInviteText(campaign, groupUrl) {
    var title = campaign.title || 'Uniformes';
    var client = campaign.client_name ? ' (' + campaign.client_name + ')' : '';
    var deadline = campaign.deadline_date ? '\nFecha límite: ' + campaign.deadline_date : '';
    return 'Hola, por favor registra tu talla para *' + title + '*' + client + ' con la guía de medidas en cm aquí:\n' + groupUrl + deadline;
  }

  function buildParticipantNotifyText(campaign, submission) {
    var garments = campaign.garments_json || [];
    var nameMap = {};
    garments.forEach(function (g) { nameMap[g.id] = g.name; });
    var summary = (submission.items_json || []).map(function (it) {
      return (nameMap[it.garment_id] || it.garment_id) + ' (' + it.size + ' × ' + it.qty + ')';
    }).join(', ');
    var extra = [];
    if (submission.area_or_grade) extra.push('Área/Grado: ' + submission.area_or_grade);
    if (submission.embroidery_name) extra.push('Bordado: ' + submission.embroidery_name);
    if (submission.embroidery_number) extra.push('N°: ' + submission.embroidery_number);
    return 'Hola, ya registré mi talla en *' + (campaign.title || 'TallaOK') + '*:\n' +
      'Participante: ' + submission.person_name + '\n' +
      'Pedido: ' + summary +
      (extra.length ? '\n' + extra.join(' · ') : '');
  }

  root.TallaOKEngine = {
    SIZE_PRESETS: SIZE_PRESETS,
    sanitizeText: sanitizeText,
    sanitizeWhatsapp: sanitizeWhatsapp,
    computeCutMatrix: computeCutMatrix,
    suggestSize: suggestSize,
    escapeCsvCell: escapeCsvCell,
    buildCampaignCsv: buildCampaignCsv,
    buildWhatsAppUrl: buildWhatsAppUrl,
    buildGroupInviteText: buildGroupInviteText,
    buildParticipantNotifyText: buildParticipantNotifyText
  };
})(window);
